import React, { useEffect, useState } from "react";
import "./DoctorAvailability.css";
import { apiFetch } from "../../utils/api";

function DoctorAvailability({ doctorId }) {
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [message, setMessage] = useState("");

  const fetchAvailability = async () => {
    try {
      const response = await apiFetch(`/doctors/${doctorId}/availability`);

      if (!response.ok) {
        throw new Error("Unable to fetch availability");
      }

      const data = await response.json();
      setAvailability(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (doctorId) {
      fetchAvailability();
    }
  }, [doctorId]);

  const requestOffline = async () => {
    if (!window.confirm("Are you sure you want to request offline status?")) {
      return;
    }

    setRequesting(true);
    setMessage("");

    try {
      const response = await apiFetch(
        `/doctors/${doctorId}/availability/offline`,
        { method: "PUT" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data === "string" ? data : "Unable to submit request",
        );
      }

      setAvailability(data);
      setMessage("Your offline request has been submitted.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setRequesting(false);
    }
  };

  const requestOnline = async () => {
    if (!window.confirm("Request admin approval to become available?")) {
      return;
    }

    setRequesting(true);
    setMessage("");

    try {
      const response = await apiFetch(
        `/doctors/${doctorId}/availability/online`,
        { method: "PUT" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data === "string" ? data : "Unable to submit request",
        );
      }

      setAvailability(data);
      setMessage("Your online request has been submitted.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setRequesting(false);
    }
  };

  if (loading) return <p>Loading availability...</p>;

  if (!availability) return <p>{message || "Availability unavailable."}</p>;

  const requestStatus = availability.availabilityRequest || "NONE";

  return (
    <div className="doctor-availability-card">
      <div className="availability-heading">
        <div>
          <h3>Availability Status</h3>
          <p>Manage your availability at MediCare Plus</p>
        </div>

        <span
          className={`availability-badge ${
            availability.active ? "online" : "offline"
          }`}
        >
          {availability.active ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="availability-details">
        <div>
          <span>Account Status</span>
          <strong>{availability.active ? "Online" : "Offline"}</strong>
        </div>

        <div>
          <span>Request Status</span>
          <strong className={`request-${requestStatus.toLowerCase()}`}>
            {requestStatus === "PENDING_OFFLINE"
              ? "Pending Approval"
              : requestStatus === "REJECTED"
                ? "Rejected"
                : requestStatus === "OFFLINE"
                  ? "Approved"
                  : "No Request"}
          </strong>
        </div>
      </div>

      {availability.active && requestStatus !== "PENDING_OFFLINE" && (
        <button
          className="request-offline-btn"
          onClick={requestOffline}
          disabled={requesting}
        >
          {requesting ? "Submitting..." : "Request Offline"}
        </button>
      )}

      {!availability.active && requestStatus !== "PENDING_ONLINE" && (
        <button
          className="request-online-btn"
          onClick={requestOnline}
          disabled={requesting}
        >
          {requesting ? "Submitting..." : "Request Online"}
        </button>
      )}

      {requestStatus === "PENDING_OFFLINE" && (
        <p className="availability-info">
          Your offline request is waiting for admin approval.
        </p>
      )}

      {requestStatus === "PENDING_ONLINE" && (
        <p className="availability-info">
          Your online request is waiting for admin approval.
        </p>
      )}

      {message && <p className="availability-message">{message}</p>}
    </div>
  );
}

export default DoctorAvailability;
