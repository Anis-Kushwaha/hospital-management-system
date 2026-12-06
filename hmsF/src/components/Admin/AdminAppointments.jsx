import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { apiFetch } from "../../utils/api";

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [assigningDoctorId, setAssigningDoctorId] = useState(null);
  const [openStatusMenu, setOpenStatusMenu] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const [rescheduleAppointment, setRescheduleAppointment] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newSlot, setNewSlot] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  });

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
  }, []);

  // =========================
  // FETCH DOCTORS
  // =========================

  const fetchDoctors = async () => {
    try {
      const response = await apiFetch("/admin/doctors");

      if (!response.ok) {
        throw new Error("Failed to fetch doctors");
      }

      const data = await response.json();
      setDoctors(data);
    } catch (error) {
      console.error("Error fetching doctors:", error);
    }
  };

  // =========================
  // FETCH APPOINTMENTS
  // =========================

  const fetchAppointments = async () => {
    try {
      const response = await apiFetch("/appointments/admin");

      if (!response.ok) {
        throw new Error("Failed to fetch appointments");
      }

      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // UPDATE APPOINTMENT STATUS
  // =========================

  const updateStatus = async (id, newStatus) => {
    try {
      setUpdatingId(id);

      const response = await apiFetch(
        `/appointments/admin/${id}/status?status=${newStatus}`,
        {
          method: "PUT",
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to update appointment status");
      }

      const updatedAppointment = await response.json();

      setAppointments((previousAppointments) =>
        previousAppointments.map((appointment) =>
          appointment.id === id ? updatedAppointment : appointment,
        ),
      );

      setOpenStatusMenu(null);
    } catch (error) {
      console.error("Status update failed:", error);
      alert(error.message || "Unable to update appointment status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // =========================
  // CANCEL APPOINTMENT
  // =========================

  const handleCancelAppointment = async (appointment) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel appointment ${appointment.token || `#${appointment.id}`}?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionError("");

      const response = await apiFetch(
        `/appointments/admin/${appointment.id}/cancel`,
        { method: "PUT" },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to cancel appointment");
      }

      const updatedAppointment = await response.json();

      setAppointments((previousAppointments) =>
        previousAppointments.map((item) =>
          item.id === appointment.id ? updatedAppointment : item,
        ),
      );
      setOpenStatusMenu(null);
    } catch (error) {
      console.error("Appointment cancellation failed:", error);
      alert(error.message || "Unable to cancel appointment.");
    } finally {
      setActionLoading(false);
    }
  };

  // =========================
  // RESCHEDULE APPOINTMENT
  // =========================

  const openRescheduleModal = (appointment) => {
    setActionError("");
    setNewDate(appointment.date || "");
    setNewSlot(appointment.slot || "");
    setRescheduleAppointment(appointment);
  };

  const closeRescheduleModal = () => {
    if (actionLoading) return;
    setRescheduleAppointment(null);
    setNewDate("");
    setNewSlot("");
    setActionError("");
  };

  const handleRescheduleAppointment = async (event) => {
    event.preventDefault();

    if (!rescheduleAppointment) return;

    if (!newDate || !newSlot.trim()) {
      setActionError("Please enter both the new date and time slot.");
      return;
    }

    if (
      newDate === rescheduleAppointment.date &&
      newSlot.trim() === rescheduleAppointment.slot
    ) {
      setActionError("Choose a different date or time slot.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      const response = await apiFetch(
        `/appointments/admin/${rescheduleAppointment.id}/reschedule`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            date: newDate,
            slot: newSlot.trim(),
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to reschedule appointment");
      }

      const updatedAppointment = await response.json();

      setAppointments((previousAppointments) =>
        previousAppointments.map((item) =>
          item.id === rescheduleAppointment.id ? updatedAppointment : item,
        ),
      );

      setRescheduleAppointment(null);
      setNewDate("");
      setNewSlot("");
      setActionError("");
    } catch (error) {
      console.error("Appointment rescheduling failed:", error);
      setActionError(error.message || "Unable to reschedule appointment.");
    } finally {
      setActionLoading(false);
    }
  };

  // =========================
  // OPEN / CLOSE STATUS MENU
  // =========================

  const toggleStatusMenu = (event, appointmentId) => {
    if (openStatusMenu === appointmentId) {
      setOpenStatusMenu(null);
      return;
    }

    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();

    setMenuPosition({
      top: rect.bottom + 8,
      left: rect.right,
    });

    setOpenStatusMenu(appointmentId);
  };

  // =========================
  // STATUS CSS CLASS
  // =========================

  const getStatusClass = (status) => {
    switch (status) {
      case "WAITING":
        return "status waiting";

      case "DOCTOR_ASSIGNED":
        return "status doctor-assigned";

      case "IN_CONSULTATION":
        return "status in-consultation";

      case "COMPLETED":
        return "status completed";

      case "CANCELLED":
        return "status cancelled";

      case "RESCHEDULED":
        return "status rescheduled";

      default:
        return "status";
    }
  };

  // =========================
  // STATUS LABEL
  // =========================

  const getStatusLabel = (status) => {
    switch (status) {
      case "WAITING":
        return "Waiting";

      case "DOCTOR_ASSIGNED":
        return "Doctor Assigned";

      case "IN_CONSULTATION":
        return "In Consultation";

      case "COMPLETED":
        return "Completed";

      case "CANCELLED":
        return "Cancelled";

      case "RESCHEDULED":
        return "Rescheduled";

      default:
        return status;
    }
  };

  // =========================
  // STATUS ACTION UI
  // =========================

  const renderStatusActions = (appointment) => {
    const isOpen = openStatusMenu === appointment.id;
    const isUpdating = updatingId === appointment.id;
    const isLocked =
      appointment.status === "COMPLETED" ||
      appointment.status === "IN_CONSULTATION" ||
      appointment.status === "CANCELLED";

    return (
      <div className="status-action-wrapper">
        <span className={getStatusClass(appointment.status)}>
          {getStatusLabel(appointment.status)}
        </span>

        <button
          className="status-change-btn"
          disabled={isUpdating || isLocked}
          onClick={(event) => toggleStatusMenu(event, appointment.id)}
        >
          {isLocked ? "Locked" : isUpdating ? "Updating..." : "Change"}
        </button>

        {isOpen &&
          !isUpdating &&
          !isLocked &&
          createPortal(
            <div
              className="status-menu"
              style={{
                top: `${menuPosition.top}px`,
                left: `${menuPosition.left}px`,
              }}
            >
              {appointment.status !== "WAITING" && (
                <button
                  className="status-option waiting-option"
                  onClick={() => updateStatus(appointment.id, "WAITING")}
                >
                  <span>🕒</span>
                  Move to Waiting
                </button>
              )}
            </div>,
            document.body,
          )}
      </div>
    );
  };

  // =========================
  // ASSIGN / REMOVE DOCTOR
  // =========================

  const handleDoctorChange = (appointment, value) => {
    if (value === "REMOVE") {
      removeDoctor(appointment.id);
      return;
    }

    if (value) {
      assignDoctor(appointment.id, value);
    }
  };

  const assignDoctor = async (appointmentId, doctorId) => {
    try {
      setAssigningDoctorId(appointmentId);

      const response = await apiFetch(
        `/appointments/admin/${appointmentId}/assign-doctor/${doctorId}`,
        { method: "PUT" },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to assign doctor");
      }

      const updatedAppointment = await response.json();

      setAppointments((previousAppointments) =>
        previousAppointments.map((appointment) =>
          appointment.id === appointmentId ? updatedAppointment : appointment,
        ),
      );
    } catch (error) {
      console.error("Doctor assignment failed:", error);
      alert(error.message || "Unable to assign doctor.");
    } finally {
      setAssigningDoctorId(null);
    }
  };

  const removeDoctor = async (appointmentId) => {
    try {
      setAssigningDoctorId(appointmentId);

      const response = await apiFetch(
        `/appointments/admin/${appointmentId}/remove-doctor`,
        { method: "PUT" },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to remove doctor");
      }

      const updatedAppointment = await response.json();

      setAppointments((previousAppointments) =>
        previousAppointments.map((appointment) =>
          appointment.id === appointmentId ? updatedAppointment : appointment,
        ),
      );
    } catch (error) {
      console.error("Remove doctor failed:", error);
      alert(error.message || "Unable to remove doctor.");
    } finally {
      setAssigningDoctorId(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-appointments">
        <p>Loading appointments...</p>
      </div>
    );
  }

  return (
    <div className="admin-appointments">
      <div className="appointments-header">
        <div>
          <h2>Appointments</h2>
          <p>Monitor and manage all hospital appointments</p>
        </div>

        <button
          className="refresh-btn"
          onClick={() => {
            fetchAppointments();
            fetchDoctors();
          }}
        >
          Refresh
        </button>
      </div>

      <div className="appointments-card">
        <div className="table-wrapper">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Token</th>
                <th>Patient / Email / Phone</th>
                <th>Department</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Assigned Doctor</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan="9" className="no-data">
                    No appointments found
                  </td>
                </tr>
              ) : (
                appointments.map((appointment, index) => (
                  <tr
                    key={appointment.id}
                    className="appointment-row"
                    style={{
                      animationDelay: `${index * 0.15}s`,
                    }}
                  >
                    <td>{appointment.id}</td>

                    <td>
                      <span className="token">{appointment.token}</span>
                    </td>

                    <td>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "4px",
                          minWidth: "180px",
                        }}
                      >
                        <strong>{appointment.name || "N/A"}</strong>
                        <span style={{ fontSize: "12px", color: "#64748b" }}>
                          {appointment.email || "Email not available"}
                        </span>
                        <span style={{ fontSize: "12px", color: "#64748b" }}>
                          {appointment.phone || "Phone not available"}
                        </span>
                      </div>
                    </td>
                    <td>{appointment.department}</td>
                    <td>{appointment.date}</td>
                    <td>{appointment.slot}</td>

                    <td>{renderStatusActions(appointment)}</td>

                    <td>
                      {["COMPLETED", "IN_CONSULTATION", "CANCELLED"].includes(
                        appointment.status,
                      ) ? (
                        <div className="completed-doctor">
                          {appointment.doctor?.name || "N/A"}
                        </div>
                      ) : (
                        <select
                          className="doctor-select"
                          value={appointment.doctor?.id || ""}
                          disabled={assigningDoctorId === appointment.id}
                          onChange={(e) =>
                            handleDoctorChange(appointment, e.target.value)
                          }
                        >
                          <option value="" disabled>
                            {assigningDoctorId === appointment.id
                              ? "Updating..."
                              : "Select Doctor"}
                          </option>

                          {doctors
                            .filter(
                              (doctor) =>
                                doctor.active &&
                                doctor.department === appointment.department,
                            )
                            .map((doctor) => (
                              <option key={doctor.id} value={doctor.id}>
                                {doctor.name}
                              </option>
                            ))}

                          {appointment.doctor && (
                            <option value="REMOVE">Remove Doctor</option>
                          )}
                        </select>
                      )}
                    </td>

                    <td>
                      <div className="appointment-row-actions">
                        {![
                          "COMPLETED",
                          "IN_CONSULTATION",
                          "CANCELLED",
                        ].includes(appointment.status) ? (
                          <>
                            <button
                              type="button"
                              className="appointment-action-btn reschedule-action-btn"
                              disabled={
                                actionLoading ||
                                assigningDoctorId === appointment.id
                              }
                              onClick={() => openRescheduleModal(appointment)}
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              className="appointment-action-btn cancel-action-btn"
                              disabled={
                                actionLoading ||
                                assigningDoctorId === appointment.id
                              }
                              onClick={() =>
                                handleCancelAppointment(appointment)
                              }
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <span className="action-unavailable">No actions</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {rescheduleAppointment && (
        <div
          className="reschedule-modal-overlay"
          onClick={closeRescheduleModal}
        >
          <div
            className="reschedule-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reschedule-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="reschedule-modal-title">Reschedule Appointment</h3>
            <p>
              Update the date and time for{" "}
              <strong>
                {rescheduleAppointment.token || `#${rescheduleAppointment.id}`}
              </strong>
              .
            </p>

            <form onSubmit={handleRescheduleAppointment}>
              <label htmlFor="reschedule-date">New date</label>
              <input
                id="reschedule-date"
                type="date"
                value={newDate}
                min={(() => {
                  const today = new Date();
                  today.setMinutes(
                    today.getMinutes() - today.getTimezoneOffset(),
                  );
                  return today.toISOString().split("T")[0];
                })()}
                onChange={(event) => setNewDate(event.target.value)}
                required
              />

              <label htmlFor="reschedule-slot">New time slot</label>
              <input
                id="reschedule-slot"
                type="text"
                value={newSlot}
                onChange={(event) => setNewSlot(event.target.value)}
                placeholder="e.g. 10:00 AM - 10:30 AM"
                maxLength={100}
                required
              />

              {actionError && <p className="reschedule-error">{actionError}</p>}

              <div className="reschedule-modal-actions">
                <button
                  type="button"
                  className="reschedule-close-btn"
                  onClick={closeRescheduleModal}
                  disabled={actionLoading}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="reschedule-save-btn"
                  disabled={actionLoading}
                >
                  {actionLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAppointments;
