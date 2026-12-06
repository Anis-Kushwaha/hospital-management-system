import React from "react";
import {
  Calendar,
  CheckCircle,
  Bell,
  Phone,
  CreditCard,
  Heart,
} from "lucide-react";
import { FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

function PatientHeroSection({ PATIENT, APPOINTMENT }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("patient");
    navigate("/");
  };

  return (
    <section className="pd-hero" aria-label="Patient overview">
      <div className="pd-hero-orb1" aria-hidden="true" />
      <div className="pd-hero-orb2" aria-hidden="true" />

      <div className="pd-hero-inner">
        <div className="pd-hero-left">
          <div className="pd-health-pill">
            <span className="pd-health-dot" />
            Patient Account
          </div>

          <h1 className="pd-hero-name">Welcome Back, {PATIENT.name} 👋</h1>

          <p className="pd-patient-id">Patient ID: P{PATIENT.id}</p>

          <div className="pd-appt-chip">
            <Calendar size={14} className="pd-appt-chip-icon" />

            <span>
              {APPOINTMENT
                ? `Next Appointment — ${APPOINTMENT.displayDate} · ${APPOINTMENT.slot}`
                : "No appointments booked yet"}
            </span>

            {APPOINTMENT && (
              <span className="pd-confirmed-pill">
                <CheckCircle size={10} />
                {APPOINTMENT.status}
              </span>
            )}
          </div>

          <div className="pd-hero-actions">
            <button className="pd-hero-btn pd-hero-btn-white">
              <Bell size={14} />
              Reminders
            </button>

            <button className="pd-hero-btn pd-hero-btn-ghost">
              <Phone size={14} />
              Call Clinic
            </button>

            <a href="#Payment" className="pd-hero-btn pd-hero-btn-ghost">
              <CreditCard size={14} />
              Payment
            </a>
          </div>
        </div>

        <div className="pd-hero-right">
          <div className="pd-avatar-shell">
            <div
              className="pd-avatar"
              role="img"
              aria-label={`Avatar for ${PATIENT.name}`}
            >
              {PATIENT.name?.[0]?.toUpperCase()}
            </div>

            <div className="pd-avatar-badge">
              <Heart size={12} />
            </div>
          </div>

          <div className="pd-hero-vitals">
            <div className="pd-vital">
              <span className="pd-vital-val">{PATIENT.email}</span>
              <span className="pd-vital-label">Email</span>
            </div>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default PatientHeroSection;
