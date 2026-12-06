import React from "react";
import {
  CheckCircle,
  Activity,
  User,
  Calendar,
  FileText,
  FlaskConical,
  Pill,
} from "lucide-react";

function formatDate(dateString) {
  if (!dateString) return "Date unavailable";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function PatientAppointmentCard({ APPOINTMENTS = [] }) {
  return (
    <article className="pd-card" aria-label="Appointment history">
      <div className="pd-card-header">
        <div>
          <p className="pd-eyebrow">Medical Records</p>
          <h2 className="pd-card-title">Appointment History</h2>
        </div>
      </div>

      {APPOINTMENTS.length === 0 ? (
        <p>No appointment history available.</p>
      ) : (
        <div className="pd-appt-history">
          {APPOINTMENTS.map((appointment) => {
            const consultation = appointment.consultation;

            const date = new Date(`${appointment.date}T00:00:00`);
            const day = Number.isNaN(date.getTime()) ? "--" : date.getDate();

            const month = Number.isNaN(date.getTime())
              ? ""
              : date
                  .toLocaleDateString("en-IN", {
                    month: "short",
                  })
                  .toUpperCase();

            return (
              <div className="pd-appt-grid" key={appointment.id}>
                <div className="pd-card-header">
                  <span className="pd-eyebrow">
                    Token: {appointment.token || "N/A"}
                  </span>

                  <span className="pd-status-badge pd-status-confirmed">
                    <CheckCircle size={11} />
                    {appointment.status?.replaceAll("_", " ") || "Unknown"}
                  </span>
                </div>

                <div className="pd-appt-featured">
                  <div className="pd-date-block">
                    <span className="pd-date-day">{day}</span>
                    <span className="pd-date-month">{month}</span>
                  </div>

                  <div className="pd-appt-time-block">
                    <div className="pd-appt-time">
                      {appointment.slot || "Time unavailable"}
                    </div>
                    <div className="pd-appt-room">
                      {formatDate(appointment.date)}
                    </div>
                  </div>
                </div>

                <div className="pd-appt-detail">
                  <Activity size={14} className="pd-appt-detail-icon" />
                  <div>
                    <span className="pd-detail-label">Department</span>
                    <span className="pd-detail-val">
                      {appointment.department || "Not available"}
                    </span>
                  </div>
                </div>

                <div className="pd-appt-detail">
                  <User size={14} className="pd-appt-detail-icon" />
                  <div>
                    <span className="pd-detail-label">Doctor</span>
                    <span className="pd-detail-val">
                      {appointment.doctor?.name || "Not assigned"}
                    </span>
                  </div>
                </div>

                <div className="pd-appt-detail">
                  <Calendar size={14} className="pd-appt-detail-icon" />
                  <div>
                    <span className="pd-detail-label">Reason</span>
                    <span className="pd-detail-val">
                      {appointment.reason || "Not specified"}
                    </span>
                  </div>
                </div>

                {consultation && (
                  <div className="pd-consultation-record">
                    <div className="pd-record-heading">
                      <FileText size={17} />
                      <h3>Consultation Record</h3>
                    </div>

                    {consultation.diagnosis && (
                      <div className="pd-medical-record-item">
                        <span className="pd-detail-label">Diagnosis</span>
                        <p>{consultation.diagnosis}</p>
                      </div>
                    )}

                    {consultation.notes && (
                      <div className="pd-medical-record-item">
                        <span className="pd-detail-label">Doctor's Notes</span>
                        <p>{consultation.notes}</p>
                      </div>
                    )}

                    {consultation.startedAt && (
                      <div className="pd-medical-record-item">
                        <span className="pd-detail-label">
                          Consultation Started
                        </span>
                        <p>
                          {new Date(consultation.startedAt).toLocaleString(
                            "en-IN",
                          )}
                        </p>
                      </div>
                    )}

                    {consultation.completedAt && (
                      <div className="pd-medical-record-item">
                        <span className="pd-detail-label">
                          Consultation Completed
                        </span>
                        <p>
                          {new Date(consultation.completedAt).toLocaleString(
                            "en-IN",
                          )}
                        </p>
                      </div>
                    )}

                    {consultation.tests?.length > 0 && (
                      <div className="pd-medical-record-item">
                        <div className="pd-record-heading">
                          <FlaskConical size={16} />
                          <span>Prescribed Tests</span>
                        </div>

                        <ul className="pd-medical-list">
                          {consultation.tests.map((test) => (
                            <li key={test.id}>{test.testName}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {consultation.prescriptions?.length > 0 && (
                      <div className="pd-medical-record-item">
                        <div className="pd-record-heading">
                          <Pill size={16} />
                          <span>Prescriptions</span>
                        </div>

                        <ul className="pd-medical-list">
                          {consultation.prescriptions.map((prescription) => (
                            <li key={prescription.id}>
                              <strong>{prescription.medicineName}</strong>
                              <p>Dosage: {prescription.dosage}</p>
                              {prescription.duration && (
                                <p>Duration: {prescription.duration}</p>
                              )}
                              {prescription.instructions && (
                                <p>Instructions: {prescription.instructions}</p>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
}

export default PatientAppointmentCard;
