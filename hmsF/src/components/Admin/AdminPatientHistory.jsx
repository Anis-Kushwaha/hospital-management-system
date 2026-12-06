import React, { useState } from "react";
import "./AdminPatientHistory.css";
import { API_URL } from "../../utils/api";

const AdminPatientHistory = () => {
  const [email, setEmail] = useState("");
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const searchPatients = async (e) => {
    e.preventDefault();

    const searchEmail = email.trim();

    if (!searchEmail) {
      setError("Please enter an email address.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(false);
    setPatients([]);
    setSelectedPatient(null);

    try {
      const response = await fetch(
        `${API_URL}/admin/patients?email=${encodeURIComponent(searchEmail)}`,
      );

      if (!response.ok) {
        throw new Error("Failed to fetch patient history.");
      }

      const data = await response.json();

      setPatients(data);
      setSearched(true);

      if (data.length > 0) {
        setSelectedPatient(data[0]);
      }
    } catch (err) {
      console.error("Patient history error:", err);
      setError(err.message || "Unable to fetch patient history.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "WAITING":
        return "history-status waiting";

      case "DOCTOR_ASSIGNED":
        return "history-status assigned";

      case "IN_CONSULTATION":
        return "history-status consultation";

      case "COMPLETED":
        return "history-status completed";

      case "CANCELLED":
        return "history-status cancelled";

      case "RESCHEDULED":
        return "history-status rescheduled";

      default:
        return "history-status";
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .toLowerCase()
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <div className="admin-patient-history">
      {/* Header */}
      <div className="patient-history-header">
        <div>
          <h2>Patient History</h2>
          <p>
            Search patient accounts and view their complete appointment history.
          </p>
        </div>
      </div>

      {/* Search */}
      <form className="patient-search-card" onSubmit={searchPatients}>
        <div className="patient-search-field">
          <label htmlFor="patient-email">Patient Email Address</label>

          <input
            id="patient-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter registered email address"
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search Patients"}
        </button>
      </form>

      {error && <div className="patient-history-error">{error}</div>}

      {/* Search Results */}
      {loading && (
        <div className="patient-history-message">
          Searching patient records...
        </div>
      )}

      {!loading && searched && patients.length === 0 && (
        <div className="patient-history-message">
          No patient accounts found for this email address.
        </div>
      )}

      {!loading && patients.length > 0 && (
        <>
          <div className="patient-results-heading">
            <div>
              <h3>Matching Patient Accounts</h3>
              <p>{patients.length} patient account(s) found</p>
            </div>
          </div>

          {/* Patient Accounts */}
          <div className="patient-history-list">
            {patients.map((patient) => (
              <button
                key={patient.patientId}
                type="button"
                className={`patient-history-item ${
                  selectedPatient?.patientId === patient.patientId
                    ? "selected"
                    : ""
                }`}
                onClick={() => setSelectedPatient(patient)}
              >
                <div className="patient-history-avatar">
                  {patient.name?.charAt(0)?.toUpperCase() || "P"}
                </div>

                <div className="patient-history-info">
                  <h4>{patient.name}</h4>
                  <p>Patient ID: #{patient.patientId}</p>
                  <p>{patient.phone}</p>
                </div>

                <div className="patient-history-count">
                  <strong>{patient.appointments?.length || 0}</strong>
                  <span>Appointments</span>
                </div>
              </button>
            ))}
          </div>

          {/* Selected Patient Details */}
          {selectedPatient && (
            <div className="selected-patient-section">
              <div className="selected-patient-header">
                <div>
                  <h3>{selectedPatient.name}</h3>
                  <p>Patient ID: #{selectedPatient.patientId}</p>
                </div>

                <span
                  className={`patient-account-status ${
                    selectedPatient.enabled ? "enabled" : "disabled"
                  }`}
                >
                  {selectedPatient.enabled ? "Active" : "Disabled"}
                </span>
              </div>

              <div className="patient-profile-grid">
                <div>
                  <span>Email Address</span>
                  <strong>{selectedPatient.email}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{selectedPatient.phone}</strong>
                </div>

                <div>
                  <span>Account Created</span>
                  <strong>
                    {selectedPatient.createdAt
                      ? new Date(selectedPatient.createdAt).toLocaleDateString()
                      : "N/A"}
                  </strong>
                </div>

                <div>
                  <span>Access Expires</span>
                  <strong>
                    {selectedPatient.accessExpiresAt
                      ? new Date(
                          selectedPatient.accessExpiresAt,
                        ).toLocaleString()
                      : "Not set"}
                  </strong>
                </div>
              </div>

              {/* Appointment History */}
              <div className="patient-appointments-heading">
                <div>
                  <h3>Appointment History</h3>
                  <p>
                    {selectedPatient.appointments?.length || 0} appointment(s)
                    recorded
                  </p>
                </div>
              </div>

              <div className="patient-history-table-wrapper">
                <table className="patient-history-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Token</th>
                      <th>Department</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Doctor</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedPatient.appointments?.length > 0 ? (
                      selectedPatient.appointments.map((appointment) => (
                        <tr key={appointment.appointmentId}>
                          <td>#{appointment.appointmentId}</td>

                          <td>
                            <span className="history-token">
                              {appointment.token || "N/A"}
                            </span>
                          </td>

                          <td>{appointment.department || "N/A"}</td>
                          <td>{appointment.date || "N/A"}</td>
                          <td>{appointment.slot || "N/A"}</td>

                          <td>
                            {appointment.doctorName ? (
                              <div className="history-doctor">
                                <strong>{appointment.doctorName}</strong>
                                <span>
                                  {appointment.doctorSpecialization ||
                                    appointment.doctorDepartment ||
                                    ""}
                                </span>
                              </div>
                            ) : (
                              "Not Assigned"
                            )}
                          </td>

                          <td>
                            <span
                              className={getStatusClass(appointment.status)}
                            >
                              {formatStatus(appointment.status)}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="history-no-data">
                          No appointments found for this patient.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminPatientHistory;
