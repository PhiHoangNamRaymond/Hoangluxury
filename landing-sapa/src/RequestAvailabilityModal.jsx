import React, { useEffect, useId, useRef, useState } from "react";
import { logoUrl } from "../../src/config/assets.js";
import { dialCodes } from "../../src/config/dial-codes.js";
import { getBookingSource } from "../../src/config/booking-source.js";
import { bookingDevice, requestIdFor, submitForm } from "../../src/lib/forms.js";
import { reportFormError } from "../../src/lib/form-error-log.js";
import { trackBookingSubmitSuccess } from "../../src/lib/booking-submit-tracking.js";
import { createBookingFormStartTracker } from "../../src/lib/booking-step-tracking.js";
import LandingTurnstile from "./LandingTurnstile.jsx";
import { transferOptions, transferOptionById } from "./transfer-options.js";
import { buildRequestFields, maxPassengers, maxSuitcases, todayInVietnam, validateRequest } from "./request-payload.js";

/* Form "Request Availability" (popup) theo mẫu mobile khách gửi 19/12/2026:
   lựa chọn dịch vụ kèm giá, ngày đi / về, số khách, hành lý, họ tên, WhatsApp.
   Gửi qua forms proxy như Booking Form của website chính (xác minh Turnstile,
   ghi vào tab Bookings của Google Sheet). */

const initialForm = (option = "one-way") => ({
  option,
  departureDate: "",
  returnDate: "",
  passengers: "1",
  suitcases: "0",
  fullName: "",
  dialIso: "vn",
  phone: "",
});

function Icon({ type }) {
  const paths = {
    calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /><path d="M7.5 13h1.5M11.25 13h1.5M15 13h1.5M7.5 16.5h1.5M11.25 16.5h1.5" /></>,
    person: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c.6-4 3.6-6.5 7.5-6.5s6.9 2.5 7.5 6.5" /></>,
    luggage: <><rect x="4" y="7.5" width="16" height="12.5" rx="2" /><path d="M9 7.5V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2.5M8.5 7.5V20M15.5 7.5V20" /></>,
    chevron: <path d="m6 9 6 6 6-6" />,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.6v.4" /></>,
    lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5" /></>,
    send: <path d="M21.5 2.5 10.6 13.4M21.5 2.5 14.6 21l-4-7.6-7.6-4Z" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    check: <><circle cx="12" cy="12" r="9.5" /><path d="m7.5 12.3 3 3 6-6.3" /></>,
  };
  return <svg className={`lp-icon lp-icon-${type}`} viewBox="0 0 24 24" aria-hidden="true">{paths[type]}</svg>;
}

function WhatsAppGlyph() {
  return (
    <svg className="lp-icon lp-icon-wa" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.6a9.3 9.3 0 0 0-8 14.1L2.8 21.3l4.7-1.2A9.3 9.3 0 1 0 12 2.6Z" />
      <path d="M8.9 7.6c.3-.3.7-.3.9 0l1.1 1.6c.2.3.2.7-.1 1l-.6.6c.6 1.3 1.7 2.4 3 3l.6-.6c.3-.3.7-.3 1-.1l1.6 1.1c.3.2.3.6 0 .9l-.8.9c-.5.5-1.3.7-2 .4a9.6 9.6 0 0 1-5.1-5.1c-.3-.7-.1-1.5.4-2l1-.8Z" />
    </svg>
  );
}

const endpoint = () => import.meta.env.VITE_FORMS_PROXY_URL?.trim() || "";

export default function RequestAvailabilityModal({ open, initialOption, onClose, whatsappHref }) {
  const [form, setForm] = useState(() => initialForm(initialOption));
  const [invalidField, setInvalidField] = useState("");
  const [submission, setSubmission] = useState({ state: "idle", message: "" });
  const [token, setToken] = useState("");
  const [verificationReset, setVerificationReset] = useState(0);
  const requestRef = useRef(null);
  const startTrackerRef = useRef(null);
  const dialogRef = useRef(null);
  const headingId = useId();
  const [renderVerification, setRenderVerification] = useState(false);

  // Mở bằng nút của một gói cụ thể: chọn sẵn gói đó (khi chưa gửi thành công).
  useEffect(() => {
    if (!open) return;
    setRenderVerification(true);
    if (initialOption) setForm((current) => ({ ...current, option: initialOption }));
  }, [open, initialOption]);

  // Khoá cuộn trang nền, Esc để đóng, giữ focus trong popup.
  useEffect(() => {
    if (!open) return undefined;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("lp-modal-open");
    const dialog = dialogRef.current;
    window.requestAnimationFrame(() => dialog?.querySelector("[data-autofocus]")?.focus({ preventScroll: true }));
    const onKey = (event) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = [...dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((node) => !node.disabled && node.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.documentElement.classList.remove("lp-modal-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const option = transferOptionById[form.option];
  const today = todayInVietnam();
  // Chọn theo mã nước (iso), vì nhiều nước dùng chung mã gọi (+1 Canada / Mỹ).
  const selectedDial = dialCodes.find((item) => item.iso === form.dialIso) || dialCodes[0];
  const requestForm = { ...form, dialCode: selectedDial.code };

  const update = (name, value) => {
    startTrackerRef.current ??= createBookingFormStartTracker();
    startTrackerRef.current.start();
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === "departureDate" && next.returnDate && next.returnDate < value) next.returnDate = "";
      return next;
    });
    if (invalidField === name || (name === "dialIso" && invalidField === "phone")) setInvalidField("");
    if (submission.state === "error") setSubmission({ state: "idle", message: "" });
  };
  const onField = (event) => update(event.target.name, event.target.value);

  const submit = async (event) => {
    event.preventDefault();
    if (submission.state === "loading") return;
    const formsEndpoint = endpoint();
    const logError = (category, status) => { reportFormError(formsEndpoint, { form: "booking", category, status }); };

    const problem = validateRequest(requestForm, today);
    if (problem) {
      logError("validation");
      setInvalidField(problem.field);
      setSubmission({ state: "error", message: problem.message });
      dialogRef.current?.querySelector(`[name="${problem.field}"]`)?.focus();
      return;
    }
    if (!formsEndpoint) {
      setSubmission({ state: "error", message: "Online requests are being configured. Please contact us via WhatsApp." });
      return;
    }
    if (!token) {
      setSubmission({ state: "error", message: "Verifying your browser… please wait a moment and press Send Request again." });
      return;
    }

    setSubmission({ state: "loading", message: "Sending your request…" });
    const fields = buildRequestFields(requestForm, {
      country: selectedDial.country,
      device: bookingDevice(window.navigator),
      source: getBookingSource(),
      submittedFrom: window.location.origin + window.location.pathname,
    });
    const payload = { ...fields, requestId: requestIdFor(requestRef, fields), turnstileToken: token, clientTimestamp: new Date().toISOString() };

    try {
      await submitForm(formsEndpoint, payload);
      trackBookingSubmitSuccess(payload.requestId);
      requestRef.current = null;
      startTrackerRef.current?.reset();
      setForm(initialForm(form.option));
      setSubmission({ state: "success", message: "" });
    } catch (error) {
      logError(error?.category || "unknown", error?.status);
      setSubmission({ state: "error", message: "We could not send your request. Please try again or contact us via WhatsApp." });
    } finally {
      setToken("");
      setVerificationReset((value) => value + 1);
    }
  };

  const closeAndReset = () => {
    if (submission.state === "success") setSubmission({ state: "idle", message: "" });
    onClose();
  };

  return (
    <div className="lp-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeAndReset(); }}>
      <div className="lp-modal-sheet" role="dialog" aria-modal="true" aria-labelledby={headingId} ref={dialogRef}>
        <button className="lp-modal-close" type="button" aria-label="Close" onClick={closeAndReset}>
          <Icon type="close" />
        </button>

        <div className="lp-modal-scroll">
          <header className="lp-modal-head">
            <img className="lp-modal-logo" src={logoUrl} alt="" aria-hidden="true" data-no-skeleton />
            <h2 id={headingId}>Request Availability</h2>
            <p>Hanoi – Sapa Private Transfer</p>
          </header>

          {submission.state === "success" ? (
            <div className="lp-success" role="status">
              <Icon type="check" />
              <h3>Thank you!</h3>
              <p>Your request has been sent. Our team will contact you via WhatsApp shortly to confirm availability and the details of your journey.</p>
              <button className="lp-submit" type="button" onClick={closeAndReset} data-autofocus>Back to page</button>
              <a className="lp-success-wa" href={whatsappHref} target="_blank" rel="noopener noreferrer" data-hlt-cta-location="request_form" data-hlt-cta-id="whatsapp_request_form_success">
                <WhatsAppGlyph /> Chat with us on WhatsApp
              </a>
            </div>
          ) : (
            <form className="lp-form" onSubmit={submit} noValidate>
              <fieldset className={`lp-field lp-options${invalidField === "option" ? " is-invalid" : ""}`}>
                <legend className="lp-label">Transfer option <span className="lp-req" aria-hidden="true">*</span></legend>
                <div className="lp-option-grid">
                  {transferOptions.map((item, index) => (
                    <label className={`lp-option${form.option === item.id ? " is-selected" : ""}`} key={item.id}>
                      <input
                        type="radio"
                        name="option"
                        value={item.id}
                        checked={form.option === item.id}
                        onChange={onField}
                        {...(index === 0 ? { "data-autofocus": true } : {})}
                      />
                      <span className="lp-radio" aria-hidden="true" />
                      <span className="lp-option-text">
                        <strong>{item.formTitle}</strong>
                        <span>{item.formPrice || item.price}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className={`lp-field${invalidField === "departureDate" ? " is-invalid" : ""}`}>
                <span className="lp-label">Departure date <span className="lp-req" aria-hidden="true">*</span></span>
                <span className={`lp-control lp-date${form.departureDate ? " has-value" : ""}`}>
                  <Icon type="calendar" />
                  <input type="date" name="departureDate" min={today} value={form.departureDate} onChange={onField} required aria-invalid={invalidField === "departureDate"} />
                  <span className="lp-placeholder" aria-hidden="true">Select date</span>
                </span>
              </label>

              <label className={`lp-field${invalidField === "returnDate" ? " is-invalid" : ""}`}>
                <span className="lp-label">
                  Return date {option?.needsReturn && <span className="lp-req" aria-hidden="true">*</span>}
                </span>
                <span className={`lp-control lp-date${form.returnDate ? " has-value" : ""}`}>
                  <Icon type="calendar" />
                  <input type="date" name="returnDate" min={form.departureDate || today} value={form.returnDate} onChange={onField} required={option?.needsReturn} aria-invalid={invalidField === "returnDate"} aria-describedby="lp-return-hint" />
                  <span className="lp-placeholder" aria-hidden="true">{option?.needsReturn ? "Select date" : "Select date (optional)"}</span>
                </span>
                <small className="lp-hint" id="lp-return-hint">Required for Round trip or 3 Days 2 Nights</small>
              </label>

              <div className="lp-row">
                <label className={`lp-field${invalidField === "passengers" ? " is-invalid" : ""}`}>
                  <span className="lp-label">Passengers <span className="lp-req" aria-hidden="true">*</span></span>
                  <span className="lp-control lp-select">
                    <Icon type="person" />
                    <select name="passengers" value={form.passengers} onChange={onField} required>
                      {Array.from({ length: maxPassengers }, (_, i) => i + 1).map((count) => (
                        <option key={count} value={count}>{count} Passenger{count > 1 ? "s" : ""}</option>
                      ))}
                    </select>
                    <Icon type="chevron" />
                  </span>
                </label>

                <label className={`lp-field${invalidField === "suitcases" ? " is-invalid" : ""}`}>
                    <span className="lp-label">Luggage <span className="lp-req" aria-hidden="true">*</span></span>
                    <span className="lp-control lp-select">
                      <Icon type="luggage" />
                      <select name="suitcases" value={form.suitcases} onChange={onField} required aria-describedby="lp-luggage-hint">
                        {Array.from({ length: maxSuitcases + 1 }, (_, i) => i).map((count) => (
                          <option key={count} value={count}>{count} Suitcase{count === 1 ? "" : "s"}</option>
                        ))}
                      </select>
                      <Icon type="chevron" />
                    </span>
                </label>
              </div>
              <p className="lp-hint lp-luggage-hint" id="lp-luggage-hint">
                <Icon type="info" /> 1 suitcase = up to 24–28 inch (≈ 20–23 kg)
              </p>

              <label className={`lp-field${invalidField === "fullName" ? " is-invalid" : ""}`}>
                <span className="lp-label">Full name <span className="lp-req" aria-hidden="true">*</span></span>
                <span className="lp-control">
                  <Icon type="person" />
                  <input type="text" name="fullName" value={form.fullName} onChange={onField} placeholder="Your full name" autoComplete="name" maxLength={160} required aria-invalid={invalidField === "fullName"} />
                </span>
              </label>

              <div className={`lp-field${invalidField === "phone" ? " is-invalid" : ""}`}>
                <label className="lp-label" htmlFor="lp-phone">WhatsApp number <span className="lp-req" aria-hidden="true">*</span></label>
                <div className="lp-phone">
                  <span className="lp-control lp-dial">
                    <WhatsAppGlyph />
                    <span className="lp-dial-code" aria-hidden="true">{selectedDial.code}</span>
                    <Icon type="chevron" />
                    {/* Ô chọn trong suốt phủ lên: hiện gọn mã vùng như mẫu, danh sách đủ tên nước. */}
                    <select name="dialIso" value={form.dialIso} onChange={onField} aria-label="Country code">
                      {dialCodes.map((item) => (
                        <option key={item.iso} value={item.iso}>{item.country} ({item.code})</option>
                      ))}
                    </select>
                  </span>
                  <span className="lp-control lp-phone-number">
                    <input id="lp-phone" type="tel" name="phone" inputMode="tel" value={form.phone} onChange={onField} placeholder="Your WhatsApp number" autoComplete="tel-national" maxLength={20} required aria-invalid={invalidField === "phone"} />
                  </span>
                </div>
              </div>

              {renderVerification && <LandingTurnstile onToken={setToken} resetKey={verificationReset} />}

              {submission.message && (
                <p className={`lp-form-alert${submission.state === "loading" ? " is-info" : ""}`} role={submission.state === "error" ? "alert" : "status"}>
                  {submission.message}
                </p>
              )}

              <button className="lp-submit" type="submit" disabled={submission.state === "loading"}>
                <Icon type="send" />
                <span>{submission.state === "loading" ? "Sending…" : "Send Request"}</span>
              </button>

              <p className="lp-note">
                <Icon type="lock" />
                <span>No payment is required to submit a request. Our team will contact you via WhatsApp to confirm the details.</span>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
