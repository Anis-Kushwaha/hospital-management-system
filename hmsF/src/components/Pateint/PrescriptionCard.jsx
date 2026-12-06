import React from "react";
import { ChevronRight, Pill } from "lucide-react";

function PrescriptionCard({ PRESCRIPTIONS = [] }) {
  return (
    <article className="pd-card" aria-label="Prescription history">
      <div className="pd-card-header">
        <div>
          <p className="pd-eyebrow">Medical Records</p>
          <h2 className="pd-card-title">Prescriptions</h2>
        </div>
      </div>

      {PRESCRIPTIONS.length === 0 ? (
        <p>No prescriptions available yet.</p>
      ) : (
        <ul className="pd-rx-list" role="list">
          {PRESCRIPTIONS.map((rx) => (
            <li key={rx.id} className="pd-rx-item">
              <div className="pd-rx-icon">
                <Pill size={16} />
              </div>

              <div className="pd-rx-info">
                <span className="pd-rx-name">{rx.medicineName}</span>

                <span className="pd-rx-meta">
                  {rx.date} · {rx.doctor}
                </span>

                <span className="pd-rx-meta">Dosage: {rx.dosage}</span>

                {rx.duration && (
                  <span className="pd-rx-meta">Duration: {rx.duration}</span>
                )}

                {rx.instructions && (
                  <span className="pd-rx-meta">
                    Instructions: {rx.instructions}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default PrescriptionCard;
