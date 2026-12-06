import React from "react";

function TokenJourneyCard({ APPOINTMENT, QUEUE }) {
  const status = APPOINTMENT?.status || "WAITING";

  return (
    <article className="pd-token-card" aria-label="Queue status">
      <div className="pd-token-header">
        <div>
          <p className="pd-eyebrow">Doctor Queue Status</p>
          <h2 className="pd-card-title">Your Appointment Journey</h2>
        </div>

        <span className="pd-live-badge">
          <span className="pd-live-dot" />
          Current Status
        </span>
      </div>

      <div className="pd-token-body">
        <div className="pd-arc-container">
          <div className="pd-arc-center">
            <span className="pd-arc-eyebrow">Your Token</span>
            <span className="pd-arc-token">{APPOINTMENT.token || "N/A"}</span>
            <span className="pd-arc-progress">
              {status.replaceAll("_", " ")}
            </span>
          </div>
        </div>

        <div className="pd-token-stats">
          <div className="pd-tstat pd-tstat-featured">
            <span className="pd-tstat-val">
              {QUEUE?.currentlyServingToken || "—"}
            </span>
            <span className="pd-tstat-label">Now Serving</span>
          </div>

          <div className="pd-tstat">
            <span className="pd-tstat-val">{QUEUE?.queuePosition ?? "—"}</span>
            <span className="pd-tstat-label">Your Position</span>
          </div>

          <div className="pd-tstat">
            <span className="pd-tstat-val">{QUEUE?.patientsAhead ?? "—"}</span>
            <span className="pd-tstat-label">Patients Ahead</span>
          </div>
        </div>
      </div>

      <div className="pd-token-footer">
        <div className="pd-progress-meta">
          <span className="pd-progress-meta-label">
            {QUEUE
              ? `${QUEUE.totalPatients} patients in this doctor's queue`
              : "Queue not available"}
          </span>
          <span className="pd-progress-meta-val">
            {APPOINTMENT.displayDate}
          </span>
        </div>
      </div>
    </article>
  );
}

export default TokenJourneyCard;
