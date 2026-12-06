import { useEffect, useState } from "react";
import "./AdminOverview.css";
import { apiFetch } from "../../utils/api";

function AdminOverview() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

const [appointmentResponse, doctorResponse] = await Promise.all([
  apiFetch("/appointments/admin"),
  apiFetch("/admin/doctors"),
]);

        if (!appointmentResponse.ok || !doctorResponse.ok) {
          throw new Error("Unable to load dashboard data.");
        }

        const appointmentData = await appointmentResponse.json();
        const doctorData = await doctorResponse.json();

        setAppointments(appointmentData);
        setDoctors(doctorData);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const countStatus = (status) =>
    appointments.filter((appointment) => appointment.status === status).length;

  const activeDoctors = doctors.filter((doctor) => doctor.active).length;

  const stats = [
    {
      title: "Total Appointments",
      value: appointments.length,
      icon: "📅",
      color: "blue",
    },
    {
      title: "Waiting",
      value: countStatus("WAITING"),
      icon: "⏳",
      color: "orange",
    },
    {
      title: "Doctor Assigned",
      value: countStatus("DOCTOR_ASSIGNED"),
      icon: "👨‍⚕️",
      color: "purple",
    },
    {
      title: "In Consultation",
      value: countStatus("IN_CONSULTATION"),
      icon: "🩺",
      color: "cyan",
    },
    {
      title: "Completed",
      value: countStatus("COMPLETED"),
      icon: "✓",
      color: "green",
    },
    {
      title: "Cancelled",
      value: countStatus("CANCELLED"),
      icon: "✕",
      color: "red",
    },
    {
      title: "Total Doctors",
      value: doctors.length,
      icon: "👨‍⚕️",
      color: "indigo",
    },
    {
      title: "Active Doctors",
      value: activeDoctors,
      icon: "●",
      color: "green",
    },
  ];

  const recentAppointments = [...appointments]
    .sort((a, b) => {
      const dateComparison = (b.date || "").localeCompare(a.date || "");
      return dateComparison !== 0 ? dateComparison : (b.id || 0) - (a.id || 0);
    })
    .slice(0, 5);

  if (loading) {
    return <div className="admin-overview-message">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="admin-overview-error">
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="admin-overview">
      <div className="overview-heading">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Monitor your hospital's activity at a glance.</p>
        </div>
        <span className="overview-live">Live database data</span>
      </div>

      <div className="overview-stats-grid">
        {stats.map((stat) => (
          <div className={`overview-stat-card ${stat.color}`} key={stat.title}>
            <div className="overview-stat-top">
              <span>{stat.title}</span>
              <span className="overview-stat-icon">{stat.icon}</span>
            </div>
            <h3>{stat.value}</h3>
          </div>
        ))}
      </div>

      <section className="overview-recent-section">
        <div className="overview-section-heading">
          <div>
            <h3>Recent Appointments</h3>
            <p>Latest five appointments in the system</p>
          </div>
          <span>{appointments.length} total</span>
        </div>

        {recentAppointments.length === 0 ? (
          <p className="overview-empty">No appointments found.</p>
        ) : (
          <div className="overview-table-wrapper">
            <table className="overview-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Doctor</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.token || "-"}</td>
                    <td>{appointment.name || "-"}</td>
                    <td>{appointment.department || "-"}</td>
                    <td>{appointment.date || "-"}</td>
                    <td>{appointment.doctor?.name || "Not assigned"}</td>
                    <td>
                      <span
                        className={`overview-status ${(
                          appointment.status || ""
                        ).toLowerCase()}`}
                      >
                        {(appointment.status || "-").replaceAll("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminOverview;
