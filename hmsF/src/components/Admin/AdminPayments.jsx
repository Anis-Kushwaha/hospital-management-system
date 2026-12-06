import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  UserRound,
  Receipt,
  Search,
  ShieldCheck,
} from "lucide-react";

import "./AdminPayments.css";
import { apiFetch } from "../../utils/api";

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatAmount(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  });
}

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadPendingPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch("/admin/payments/pending");

      const data = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(
          data.message || data.detail || "Unable to load pending payments.",
        );
      }

      const paymentList = Array.isArray(data) ? data : [];

      setPayments(paymentList);

      setSelectedPayment((current) => {
        if (!current) return null;

        return (
          paymentList.find(
            (payment) => payment.paymentId === current.paymentId,
          ) || null
        );
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPendingPayments();
  }, [loadPendingPayments]);

  const filteredPayments = payments.filter((payment) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return true;

    return [
      payment.patientName,
      payment.patientEmail,
      payment.patientPhone,
      payment.appointmentToken,
      payment.referenceNumber,
      String(payment.paymentId),
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  async function reviewPayment(action) {
    if (!selectedPayment) return;

    const paymentId = selectedPayment.paymentId;

    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/admin/payments/${paymentId}/${action}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            remarks: remarks.trim(),
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || data.detail || `Unable to ${action} this payment.`,
        );
      }

      setPayments((previous) =>
        previous.filter((payment) => payment.paymentId !== paymentId),
      );

      setSelectedPayment(null);
      setRemarks("");

      setSuccess(
        action === "verify"
          ? `Payment #${paymentId} verified successfully.`
          : `Payment #${paymentId} rejected successfully.`,
      );
    } catch (err) {
      setError(err.message || "Payment review failed.");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <main className="admin-payments">
      <div className="ap-page-header">
        <div>
          <p className="ap-eyebrow">FINANCE MANAGEMENT</p>
          <h2>Payment Management</h2>
          <p className="ap-subtitle">
            Review patient payment submissions and verify transactions.
          </p>
        </div>

        <button
          type="button"
          className="ap-refresh-btn"
          onClick={loadPendingPayments}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "ap-spinning" : ""} />
          Refresh
        </button>
      </div>

      <div className="ap-summary-grid">
        <div className="ap-summary-card">
          <div className="ap-summary-icon pending">
            <Clock3 size={21} />
          </div>
          <div>
            <p>Pending payments</p>
            <h3>{payments.length}</h3>
          </div>
        </div>

        <div className="ap-summary-card">
          <div className="ap-summary-icon amount">
            <CreditCard size={21} />
          </div>
          <div>
            <p>Pending amount</p>
            <h3>
              {formatAmount(
                payments.reduce(
                  (total, payment) => total + Number(payment.amount || 0),
                  0,
                ),
              )}
            </h3>
          </div>
        </div>

        <div className="ap-summary-card">
          <div className="ap-summary-icon review">
            <ShieldCheck size={21} />
          </div>
          <div>
            <p>Awaiting verification</p>
            <h3>{payments.length}</h3>
          </div>
        </div>
      </div>

      {error && (
        <div className="ap-alert error">
          <XCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="ap-alert success">
          <CheckCircle2 size={18} />
          {success}
          <button type="button" onClick={() => setSuccess("")}>
            ×
          </button>
        </div>
      )}

      <div className="ap-workspace">
        <section className="ap-queue">
          <div className="ap-section-header">
            <div>
              <h3>Payment requests</h3>
              <p>Submissions waiting for admin review</p>
            </div>
            <span className="ap-count">{payments.length} pending</span>
          </div>

          <div className="ap-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search patient, UTR, token..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          {loading ? (
            <div className="ap-empty-state">
              <RefreshCw size={25} className="ap-spinning" />
              <p>Loading payment requests...</p>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="ap-empty-state">
              <CheckCircle2 size={32} />
              <h4>
                {payments.length === 0
                  ? "All caught up!"
                  : "No matching payments"}
              </h4>
              <p>
                {payments.length === 0
                  ? "There are no pending payment submissions right now."
                  : "Try searching with another name, token or UTR."}
              </p>
            </div>
          ) : (
            <div className="ap-payment-list">
              {filteredPayments.map((payment) => (
                <button
                  type="button"
                  key={payment.paymentId}
                  className={`ap-payment-row ${
                    selectedPayment?.paymentId === payment.paymentId
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => {
                    setSelectedPayment(payment);
                    setRemarks("");
                    setError("");
                  }}
                >
                  <div className="ap-row-top">
                    <strong>{payment.patientName}</strong>
                    <span className="ap-pending-badge">Pending</span>
                  </div>

                  <div className="ap-row-middle">
                    <span>{payment.appointmentToken}</span>
                    <strong>{formatAmount(payment.amount)}</strong>
                  </div>

                  <div className="ap-row-bottom">
                    <span>UTR: {payment.referenceNumber}</span>
                    <span>{formatDate(payment.submittedAt)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="ap-details">
          {!selectedPayment ? (
            <div className="ap-select-state">
              <Receipt size={42} />
              <h3>Select a payment</h3>
              <p>
                Choose a payment request from the list to inspect its details
                and take action.
              </p>
            </div>
          ) : (
            <>
              <div className="ap-section-header">
                <div>
                  <p className="ap-eyebrow">PAYMENT REVIEW</p>
                  <h3>Payment #{selectedPayment.paymentId}</h3>
                </div>
                <span className="ap-pending-badge">Pending</span>
              </div>

              <div className="ap-detail-amount">
                <span>Submitted amount</span>
                <strong>{formatAmount(selectedPayment.amount)}</strong>
              </div>

              <div className="ap-detail-group">
                <h4>
                  <UserRound size={17} /> Patient information
                </h4>

                <div className="ap-detail-line">
                  <span>Patient name</span>
                  <strong>{selectedPayment.patientName || "—"}</strong>
                </div>

                <div className="ap-detail-line">
                  <span>Email</span>
                  <strong>{selectedPayment.patientEmail || "—"}</strong>
                </div>

                <div className="ap-detail-line">
                  <span>Phone</span>
                  <strong>{selectedPayment.patientPhone || "—"}</strong>
                </div>
              </div>

              <div className="ap-detail-group">
                <h4>
                  <Receipt size={17} /> Transaction information
                </h4>

                <div className="ap-detail-line">
                  <span>Appointment token</span>
                  <strong>{selectedPayment.appointmentToken || "—"}</strong>
                </div>

                <div className="ap-detail-line">
                  <span>Transaction reference / UTR</span>
                  <strong className="ap-utr">
                    {selectedPayment.referenceNumber || "—"}
                  </strong>
                </div>

                <div className="ap-detail-line">
                  <span>Submitted on</span>
                  <strong>{formatDate(selectedPayment.submittedAt)}</strong>
                </div>

                <div className="ap-detail-line">
                  <span>Bill ID</span>
                  <strong>#{selectedPayment.billId}</strong>
                </div>
              </div>

              <div className="ap-verification-note">
                <ShieldCheck size={19} />
                <p>
                  Verify the UTR and exact credited amount against the actual
                  bank or UPI transaction record before approving.
                </p>
              </div>

              <div className="ap-remarks">
                <label htmlFor="ap-remarks">
                  Admin remarks <span>(optional)</span>
                </label>
                <textarea
                  id="ap-remarks"
                  rows="3"
                  maxLength={500}
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  placeholder="Add a note about this payment review..."
                />
                <small>{remarks.length}/500 characters</small>
              </div>

              <div className="ap-actions">
                <button
                  type="button"
                  className="ap-reject-btn"
                  onClick={() => reviewPayment("reject")}
                  disabled={actionLoading}
                >
                  <XCircle size={17} />
                  {actionLoading ? "Processing..." : "Reject payment"}
                </button>

                <button
                  type="button"
                  className="ap-verify-btn"
                  onClick={() => reviewPayment("verify")}
                  disabled={actionLoading}
                >
                  <CheckCircle2 size={17} />
                  {actionLoading ? "Processing..." : "Verify payment"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default AdminPayments;
