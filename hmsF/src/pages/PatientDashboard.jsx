import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../PatientDashboard.css";

import PatientHeroSection from "../components/Pateint/PatientHeroSection";
import TokenJourneyCard from "../components/Pateint/TokenJourneyCard";
import PatientAppointmentCard from "../components/Pateint/PatientAppointmentCard";
import PrescriptionCard from "../components/Pateint/PrescriptionCard";
import PaymentCard from "../components/Pateint/PaymentCard";
import DoctorCard from "../components/Pateint/DoctorCard";
import HealthInsightsCard from "../components/Pateint/HealthInsightsCard";
import PateintAI from "../components/Pateint/PatientAI";
import { apiFetch } from "./../utils/api";

function formatDate(dateString) {
  if (!dateString) return "Date not available";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function PatientDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      const storedPatient = localStorage.getItem("patient");

      if (!storedPatient) {
        navigate("/");
        return;
      }

      try {
        const patient = JSON.parse(storedPatient);

        if (!patient?.id) {
          localStorage.removeItem("patient");
          navigate("/");
          return;
        }

const response = await apiFetch(
  `/patients/${patient.id}/dashboard`,
);

        const result = await response.json();

        if (!response.ok) {
          if (response.status === 403) {
            localStorage.removeItem("patient");
            navigate("/");
            return;
          }

          throw new Error(result.message || "Unable to load dashboard");
        }

        setDashboard(result);
      } catch (err) {
        console.error("Patient dashboard error:", err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  if (loading) {
    return <div className="pd-root">Loading your dashboard...</div>;
  }

  if (error) {
    return (
      <div className="pd-root">
        <p>Unable to load your dashboard: {error}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  if (!dashboard) return null;

  const patient = dashboard.patient;
  const appointments = dashboard.appointments || [];
  const latestAppointment = dashboard.latestAppointment;

  const appointmentView = latestAppointment
    ? {
        ...latestAppointment,
        displayDate: formatDate(latestAppointment.date),
        doctorName: latestAppointment.doctor?.name || "Not assigned yet",
      }
    : null;

  const prescriptions = appointments.flatMap((appointment) =>
    (appointment.consultation?.prescriptions || []).map((prescription) => ({
      ...prescription,
      date: formatDate(appointment.date),
      doctor: appointment.doctor?.name || "Doctor not assigned",
    })),
  );

  const medicalTests = appointments.flatMap((appointment) =>
    (appointment.consultation?.tests || []).map((test, index) => ({
      ...test,
      uniqueKey: test.id || `${appointment.id}-${index}`,
      appointmentDate: formatDate(appointment.date),
      doctorName: appointment.doctor?.name || "Doctor not assigned",
      token: appointment.token,
    })),
  );

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "COMPLETED",
  ).length;

  const activeAppointments = appointments.filter((appointment) =>
    ["WAITING", "DOCTOR_ASSIGNED", "IN_CONSULTATION"].includes(
      appointment.status,
    ),
  ).length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingAppointments = appointments
    .filter((appointment) => {
      if (!appointment.date) return false;

      const appointmentDate = new Date(`${appointment.date}T00:00:00`);

      return (
        !Number.isNaN(appointmentDate.getTime()) &&
        appointmentDate >= today &&
        !["CANCELLED", "COMPLETED"].includes(appointment.status)
      );
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const nextAppointment = upcomingAppointments[0];

  const healthInsights = [];

  if (nextAppointment) {
    healthInsights.push({
      emoji: "📅",
      type: "reminder",
      title: "Upcoming Appointment",
      desc: `Your next appointment is on ${formatDate(
        nextAppointment.date,
      )} at ${nextAppointment.slot || "the scheduled time"}.`,
    });
  } else {
    healthInsights.push({
      emoji: "📅",
      type: "reminder",
      title: "No Upcoming Appointment",
      desc: "You currently have no upcoming appointments in your records.",
    });
  }

  if (prescriptions.length > 0) {
    healthInsights.push({
      emoji: "💊",
      type: "tip",
      title: "Prescription Records",
      desc: `You have ${prescriptions.length} prescribed medicine record(s). Follow the instructions provided by your doctor.`,
    });
  }

  if (medicalTests.length > 0) {
    healthInsights.push({
      emoji: "🧪",
      type: "hydration",
      title: "Prescribed Medical Tests",
      desc: `${medicalTests.length} test(s) have been prescribed in your consultation records. Check the Medical Tests section for details.`,
    });
  }

  if (appointments.length === 0) {
    healthInsights.push({
      emoji: "ℹ️",
      type: "tip",
      title: "Welcome to Your Dashboard",
      desc: "Your appointment and medical records will appear here after your first consultation.",
    });
  }

  const latestDoctor = latestAppointment?.doctor || null;

  return (
    <div className="pd-root">
      <PatientHeroSection PATIENT={patient} APPOINTMENT={appointmentView} />

      <div className="pd-layout">
        <main className="pd-main">
          {/* Dashboard Summary */}
          <section className="pd-summary-grid">
            <div className="pd-summary-card">
              <span className="pd-summary-icon">📋</span>
              <div>
                <p>Total Appointments</p>
                <h3>{appointments.length}</h3>
              </div>
            </div>

            <div className="pd-summary-card">
              <span className="pd-summary-icon">✅</span>
              <div>
                <p>Completed</p>
                <h3>{completedAppointments}</h3>
              </div>
            </div>

            <div className="pd-summary-card">
              <span className="pd-summary-icon">⏳</span>
              <div>
                <p>Active Appointments</p>
                <h3>{activeAppointments}</h3>
              </div>
            </div>

            <div className="pd-summary-card">
              <span className="pd-summary-icon">🧪</span>
              <div>
                <p>Prescribed Tests</p>
                <h3>{medicalTests.length}</h3>
              </div>
            </div>
          </section>

          {latestAppointment && (
            <>
              <TokenJourneyCard
                APPOINTMENT={appointmentView}
                QUEUE={latestAppointment.queue}
              />

              <PatientAppointmentCard APPOINTMENTS={appointments} />
            </>
          )}

          {!latestAppointment && (
            <div className="pd-card">
              <h2>No appointments yet</h2>
              <p>Your booked appointments will appear here.</p>
            </div>
          )}

          <div className="pd-bottom-row">
            <PrescriptionCard PRESCRIPTIONS={prescriptions} />
            <PaymentCard PATIENT={patient} APPOINTMENTS={appointments} />
          </div>
        </main>

        <aside className="pd-sidebar">
          <DoctorCard DOCTOR={latestDoctor} />

          <HealthInsightsCard HEALTH_TIPS={healthInsights} />

          <PateintAI />

          {/* Medical Tests */}
          <div className="pd-card">
            <div className="pd-card-header">
              <div>
                <p className="pd-eyebrow">Consultation Records</p>
                <h2 className="pd-card-title">Medical Tests</h2>
              </div>
              <span className="pd-test-count">{medicalTests.length}</span>
            </div>

            {medicalTests.length > 0 ? (
              <div className="pd-test-list">
                {medicalTests.map((test) => (
                  <div className="pd-test-item" key={test.uniqueKey}>
                    <div className="pd-test-icon">🧪</div>

                    <div className="pd-test-info">
                      <h4>{test.testName || "Medical Test"}</h4>
                      <p>{test.appointmentDate}</p>
                      <p>Dr. {test.doctorName}</p>
                      {test.token && <span>Token: {test.token}</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pd-empty-state">
                <span>🔬</span>
                <p>No medical tests prescribed yet.</p>
                <small>
                  Tests prescribed during consultations will appear here.
                </small>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default PatientDashboard;
