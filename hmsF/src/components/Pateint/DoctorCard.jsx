import React from "react";
import { Phone, Mail, User } from "lucide-react";

function DoctorCard({ DOCTOR }) {
  if (!DOCTOR) {
    return (
      <article className="pd-card pd-doctor-card">
        <p className="pd-eyebrow">Your Physician</p>
        <h3 className="pd-doc-name">Doctor not assigned</h3>
        <p>Your doctor details will appear here after assignment.</p>
      </article>
    );
  }

  const initials = DOCTOR.name
    ?.split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <article className="pd-card pd-doctor-card" aria-label="Assigned doctor">
      <p className="pd-eyebrow">Your Physician</p>

      <div className="pd-doc-avatar-wrap">
        <div className="pd-doc-avatar" role="img">
          {initials}
        </div>
      </div>

      <h3 className="pd-doc-name">{DOCTOR.name}</h3>
      <p className="pd-doc-spec">
        {DOCTOR.specialization || DOCTOR.department || "Doctor"}
      </p>

      <div className="pd-doc-slot">
        <User size={13} />
        <span>{DOCTOR.department || "Department unavailable"}</span>
      </div>

      {DOCTOR.email && (
        <div className="pd-doc-slot">
          <Mail size={13} />
          <span>{DOCTOR.email}</span>
        </div>
      )}

      {DOCTOR.phone && (
        <div className="pd-doc-slot">
          <Phone size={13} />
          <span>{DOCTOR.phone}</span>
        </div>
      )}
    </article>
  );
}

export default DoctorCard;
