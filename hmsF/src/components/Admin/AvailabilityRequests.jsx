import React, { useEffect, useState } from "react";
import "./AvailabilityRequests.css";
import { apiFetch } from "../../utils/api";

function AvailabilityRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchRequests = async () => {
    try {
      const response = await apiFetch("/admin/doctors");

      if (!response.ok) {
        throw new Error("Failed to load doctors");
      }

      const doctors = await response.json();

      setRequests(
        doctors.filter(
          (doctor) =>
            doctor.availabilityRequest === "PENDING_OFFLINE" ||
            doctor.availabilityRequest === "PENDING_ONLINE",
        ),
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const reviewRequest = async (doctorId, approve, requestType) => {
    const action = approve ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this request?`)) {
      return;
    }

    setProcessingId(doctorId);
    setMessage("");

    try {
      const response = await apiFetch(
        `/admin/doctors/${doctorId}/availability-request?approve=${approve}`,
        { method: "PUT" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data === "string" ? data : "Unable to process request",
        );
      }

      setMessage(
        `${requestType === "PENDING_OFFLINE" ? "Offline" : "Online"} request ${approve ? "approved" : "rejected"} successfully.`,
      );

      await fetchRequests();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return <p>Loading availability requests...</p>;
  }

  return (
    <div className="availability-requests-section">
      <div className="availability-requests-header">
        <div>
          <h2>Doctor Availability Requests</h2>
          <p>Review requests submitted by doctors.</p>
        </div>

        <span className="pending-count">{requests.length} Pending</span>
      </div>

      {message && <p className="admin-availability-message">{message}</p>}

      {requests.length === 0 ? (
        <div className="no-availability-requests">
          <h3>No Pending Requests</h3>
          <p>There are currently no availability requests to review.</p>
        </div>
      ) : (
        <div className="availability-table-wrapper">
          <table className="availability-table">
            <thead>
              <tr>
                <th>Doctor ID</th>
                <th>Doctor Name</th>
                <th>Department</th>
                <th>Email</th>
                <th>Request Type</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {requests.map((doctor) => (
                <tr key={doctor.id}>
                  <td>#{doctor.id}</td>
                  <td>{doctor.name}</td>
                  <td>{doctor.department}</td>
                  <td>{doctor.email}</td>

                  <td>
                    <span
                      className={
                        doctor.availabilityRequest === "PENDING_OFFLINE"
                          ? "request-type-offline"
                          : "request-type-online"
                      }
                    >
                      {doctor.availabilityRequest === "PENDING_OFFLINE"
                        ? "Go Offline"
                        : "Come Online"}
                    </span>
                  </td>

                  <td>
                    <div className="availability-actions">
                      <button
                        className="approve-request-btn"
                        disabled={processingId === doctor.id}
                        onClick={() =>
                          reviewRequest(
                            doctor.id,
                            true,
                            doctor.availabilityRequest,
                          )
                        }
                      >
                        Approve
                      </button>

                      <button
                        className="reject-request-btn"
                        disabled={processingId === doctor.id}
                        onClick={() =>
                          reviewRequest(
                            doctor.id,
                            false,
                            doctor.availabilityRequest,
                          )
                        }
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AvailabilityRequests;
