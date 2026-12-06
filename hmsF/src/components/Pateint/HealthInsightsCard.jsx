import React from "react";

function HealthInsightsCard({ HEALTH_TIPS = [] }) {
  return (
    <article className="pd-card" aria-label="Health insights and reminders">
      <div className="pd-card-header">
        <div>
          <p className="pd-eyebrow">Your Records</p>
          <h2 className="pd-card-title">Health Insights</h2>
        </div>
      </div>

      {HEALTH_TIPS.length > 0 ? (
        <ul className="pd-insights-list" role="list">
          {HEALTH_TIPS.map((tip, index) => (
            <li
              key={`${tip.title}-${index}`}
              className={`pd-insight-item pd-insight-${tip.type}`}
            >
              <span className="pd-insight-emoji" aria-hidden="true">
                {tip.emoji}
              </span>

              <div className="pd-insight-content">
                <p className="pd-insight-title">{tip.title}</p>
                <p className="pd-insight-desc">{tip.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pd-empty-text">
          Your health insights will appear here as your records are updated.
        </p>
      )}
    </article>
  );
}

export default HealthInsightsCard;
