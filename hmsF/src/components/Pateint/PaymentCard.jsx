import React, { useEffect, useMemo, useState } from "react";
import { CreditCard, Receipt, RefreshCw } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { apiFetch } from "../../utils/api";

// Replace this with your actual UPI ID when you're ready.
const UPI_ID = "8446783531@fam";
const PAYEE_NAME = "MediCare Plus";

function PaymentCard({ PATIENT, APPOINTMENTS = [] }) {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [utrValues, setUtrValues] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const [messages, setMessages] = useState({});

  const [activeBill, setActiveBill] = useState(null);

  const completedAppointments = useMemo(
    () =>
      APPOINTMENTS.filter(
        (appointment) => appointment.status === "COMPLETED",
      ).sort((a, b) => {
        const dateDifference =
          new Date(b.date).getTime() - new Date(a.date).getTime();

        return dateDifference || b.id - a.id;
      }),
    [APPOINTMENTS],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadBills() {
      if (!PATIENT?.id) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const results = await Promise.all(
          completedAppointments.map(async (appointment) => {
            const billResponse = await apiFetch(
              `/patient/bills/${appointment.id}?patientId=${PATIENT.id}`,
            );

            if (!billResponse.ok) {
              if (billResponse.status === 404) return null;
              throw new Error("Unable to load one of your bills.");
            }

            const bill = await billResponse.json();

            let payment = null;

            const paymentResponse = await apiFetch(
              `/patient/payments/${appointment.id}?patientId=${PATIENT.id}`,
            );

            if (paymentResponse.ok) {
              payment = await paymentResponse.json();
            } else if (paymentResponse.status !== 404) {
              throw new Error("Unable to load payment status.");
            }

            return { ...bill, payment };
          }),
        );

        if (!cancelled) {
          setBills(results.filter(Boolean));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong while loading bills.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBills();

    return () => {
      cancelled = true;
    };
  }, [PATIENT?.id, completedAppointments]);

  function createUpiLink(bill) {
    const params = new URLSearchParams({
      pa: UPI_ID,
      pn: PAYEE_NAME,
      am: Number(bill.totalAmount).toFixed(2),
      cu: "INR",
      tn: `Payment for ${bill.appointmentToken}`,
    });

    return `upi://pay?${params.toString()}`;
  }

  async function submitUtr(bill) {
    const referenceNumber = (utrValues[bill.billId] || "").trim();

    if (referenceNumber.length < 6 || referenceNumber.length > 50) {
      setMessages((previous) => ({
        ...previous,
        [bill.billId]: {
          type: "error",
          text: "Enter a valid UTR/reference number (6–50 characters).",
        },
      }));
      return;
    }

    setSubmittingId(bill.billId);
    setMessages((previous) => ({
      ...previous,
      [bill.billId]: null,
    }));

    try {
      const response = await apiFetch(
        `/patient/payments/${bill.appointmentId}?patientId=${PATIENT.id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ referenceNumber }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit payment reference.");
      }

      setBills((previous) =>
        previous.map((item) =>
          item.billId === bill.billId ? { ...item, payment: data } : item,
        ),
      );

      setUtrValues((previous) => ({
        ...previous,
        [bill.billId]: "",
      }));

      setMessages((previous) => ({
        ...previous,
        [bill.billId]: {
          type: "success",
          text: "Reference submitted. Your payment is awaiting admin verification.",
        },
      }));
    } catch (err) {
      setMessages((previous) => ({
        ...previous,
        [bill.billId]: {
          type: "error",
          text: err.message,
        },
      }));
    } finally {
      setSubmittingId(null);
    }
  }

  async function refreshPaymentStatus(bill) {
    try {
      const response = await apiFetch(
        `/patient/payments/${bill.appointmentId}?patientId=${PATIENT.id}`,
      );

      if (response.status === 404) {
        setBills((previous) =>
          previous.map((item) =>
            item.billId === bill.billId ? { ...item, payment: null } : item,
          ),
        );
        return;
      }

      if (!response.ok) {
        throw new Error("Could not refresh payment status.");
      }

      const payment = await response.json();

      setBills((previous) =>
        previous.map((item) =>
          item.billId === bill.billId ? { ...item, payment } : item,
        ),
      );
    } catch (err) {
      setMessages((previous) => ({
        ...previous,
        [bill.billId]: {
          type: "error",
          text: err.message,
        },
      }));
    }
  }

  function getPaymentStatus(bill) {
    if (bill.status === "PAID") return "VERIFIED";
    return bill.payment?.status || "NOT_SUBMITTED";
  }

  if (loading) {
    return (
      <article className="pd-payment-card" id="Payment">
        <p>Loading your bills...</p>
      </article>
    );
  }

  return (
    <article
      className="pd-payment-card"
      aria-label="Payment information"
      id="Payment"
    >
      <div className="pd-pay-header">
        <p className="pd-pay-eyebrow">Payments & Invoices</p>
        <CreditCard size={25} />
      </div>

      <h3>Payment details</h3>

      {error && <p className="pd-payment-error">{error}</p>}

      {!error && bills.length === 0 && (
        <p>
          Your finalized bills will appear here after your consultation is
          completed.
        </p>
      )}

      <div className="pd-bills-list">
        {bills.map((bill) => {
          const paymentStatus = getPaymentStatus(bill);
          const canSubmit =
            bill.status === "FINALIZED" &&
            (!bill.payment || paymentStatus === "REJECTED");

          const qrConfigured =
            UPI_ID !== "YOUR_UPI_ID@bank" && UPI_ID.includes("@");

          return (
            <section className="pd-single-bill" key={bill.billId}>
              <div className="pd-bill-heading">
                <div>
                  <p className="pd-pay-eyebrow">
                    Appointment {bill.appointmentToken}
                  </p>
                  <h4>
                    <Receipt size={17} /> Invoice #{bill.billId}
                  </h4>
                </div>

                <span
                  className={`pd-payment-status ${paymentStatus.toLowerCase()}`}
                >
                  {paymentStatus === "NOT_SUBMITTED"
                    ? "Payment due"
                    : paymentStatus.replace("_", " ")}
                </span>
              </div>

              <div className="pd-pay-breakdown">
                {bill.items.map((item) => (
                  <div className="pd-pay-line" key={item.id}>
                    <span className="pd-pay-line-desc">
                      {item.description}
                      {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                    </span>
                    <span className="pd-pay-line-val">
                      ₹{Number(item.lineTotal).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pd-pay-total">
                <span>Total payable</span>
                <strong>₹{Number(bill.totalAmount).toFixed(2)}</strong>
              </div>

              {paymentStatus === "PENDING" && (
                <p className="pd-payment-pending">
                  Your UTR has been submitted. Awaiting admin verification.
                </p>
              )}

              {paymentStatus === "VERIFIED" && (
                <p className="pd-payment-success">
                  Payment verified successfully. Your 24-hour patient access has
                  been activated.
                </p>
              )}

              {paymentStatus === "REJECTED" && (
                <p className="pd-payment-error">
                  Your previous payment submission was rejected. You can submit
                  a new reference after checking your transaction.
                </p>
              )}

              {canSubmit && (
                <button
                  type="button"
                  className="pd-pay-btn pd-pay-now-btn"
                  onClick={() => setActiveBill(bill)}
                >
                  <CreditCard size={18} />
                  Pay Now · ₹{Number(bill.totalAmount).toFixed(2)}
                </button>
              )}

              {paymentStatus === "PENDING" && (
                <button
                  type="button"
                  className="pd-payment-refresh"
                  onClick={() => refreshPaymentStatus(bill)}
                >
                  <RefreshCw size={15} /> Refresh payment status
                </button>
              )}

              {messages[bill.billId] && (
                <p
                  className={
                    messages[bill.billId].type === "success"
                      ? "pd-payment-success"
                      : "pd-payment-error"
                  }
                >
                  {messages[bill.billId].text}
                </p>
              )}
            </section>
          );
        })}
      </div>

      {activeBill && (
        <div className="pd-payment-overlay" onClick={() => setActiveBill(null)}>
          <section
            className="pd-payment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pd-payment-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="pd-modal-close"
              onClick={() => setActiveBill(null)}
              aria-label="Close payment window"
            >
              ×
            </button>

            <div className="pd-modal-icon">
              <CreditCard size={27} />
            </div>

            <p className="pd-modal-eyebrow">SECURE PAYMENT</p>

            <h2 id="pd-payment-modal-title">Complete your payment</h2>

            <p className="pd-modal-token">
              Appointment {activeBill.appointmentToken}
            </p>

            <div className="pd-modal-amount">
              <span>Total amount</span>
              <strong>₹{Number(activeBill.totalAmount).toFixed(2)}</strong>
            </div>

            {UPI_ID !== "YOUR_UPI_ID@bank" && UPI_ID.includes("@") ? (
              <>
                <div className="pd-modal-qr">
                  <QRCodeSVG
                    value={createUpiLink(activeBill)}
                    size={210}
                    level="M"
                  />
                </div>

                <p className="pd-modal-instruction">
                  Open any UPI app and scan this QR code.
                </p>

                <p className="pd-modal-upi">
                  Pay to: <strong>{PAYEE_NAME}</strong>
                  <br />
                  UPI ID: <strong>{UPI_ID}</strong>
                </p>
              </>
            ) : (
              <p className="pd-payment-error">
                UPI ID has not been configured yet.
              </p>
            )}

            <div className="pd-modal-divider" />

            <label htmlFor={`utr-${activeBill.billId}`}>
              Transaction reference / UTR
            </label>

            <input
              id={`utr-${activeBill.billId}`}
              type="text"
              value={utrValues[activeBill.billId] || ""}
              onChange={(event) =>
                setUtrValues((previous) => ({
                  ...previous,
                  [activeBill.billId]: event.target.value,
                }))
              }
              placeholder="Enter your UTR number"
              maxLength={50}
            />

            <button
              type="button"
              className="pd-modal-submit"
              onClick={() => submitUtr(activeBill)}
              disabled={
                submittingId === activeBill.billId ||
                UPI_ID === "YOUR_UPI_ID@bank"
              }
            >
              {submittingId === activeBill.billId
                ? "Submitting..."
                : "Submit payment reference"}
            </button>

            {messages[activeBill.billId] && (
              <p
                className={
                  messages[activeBill.billId].type === "success"
                    ? "pd-payment-success"
                    : "pd-payment-error"
                }
              >
                {messages[activeBill.billId].text}
              </p>
            )}

            <p className="pd-modal-disclaimer">
              Your payment will remain pending until the hospital admin verifies
              the transaction.
            </p>
          </section>
        </div>
      )}

      <p className="pd-payment-disclaimer">
        Payment is confirmed only after the hospital admin verifies the
        transaction against the actual bank/UPI receipt. Scanning a QR code or
        submitting a UTR does not itself confirm payment.
      </p>
    </article>
  );
}

export default PaymentCard;
