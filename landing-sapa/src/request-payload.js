import { transferOptionById } from "./transfer-options.js";

/* Dựng dữ liệu gửi forms proxy → Google Apps Script (tab Bookings) từ form
   Request Availability. Chỉ dùng các trường Apps Script cho phép
   (validateFieldBounds_), gửi thêm trường lạ thì cả yêu cầu bị từ chối.
   Apps Script bắt buộc pickup / dropoff: form landing không hỏi, nên điền sẵn theo
   tuyến; đội điều hành xác nhận địa chỉ cụ thể qua WhatsApp. */

export const landingLabel = "Landing page vn.hoangluxurytravel.com (Hanoi - Sapa)";
export const maxPassengers = 6; // parsePassengers_ trong Apps Script chỉ nhận 1–6
export const maxSuitcases = 10;

// Ngày hôm nay theo giờ Việt Nam (Apps Script so sánh theo Asia/Ho_Chi_Minh).
export function todayInVietnam(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

// Số WhatsApp: bỏ khoảng trắng, dấu chấm, gạch, ngoặc; bỏ một số 0 đầu khi đã có mã nước.
export function normalizePhone(dialCode, number) {
  const digits = String(number || "").replace(/[\s().-]/g, "");
  if (!/^\d+$/.test(digits)) return "";
  const local = digits.replace(/^0/, "");
  const phone = `${dialCode}${local}`;
  return /^\+[0-9]{6,19}$/.test(phone) && local.length >= 5 ? phone : "";
}

export function validateRequest(form, today = todayInVietnam()) {
  const option = transferOptionById[form.option];
  if (!option) return { field: "option", message: "Please choose a transfer option." };
  if (!form.departureDate) return { field: "departureDate", message: "Please select your departure date." };
  if (form.departureDate < today) return { field: "departureDate", message: "Please select a departure date that is today or later." };
  if (option.needsReturn && !form.returnDate) return { field: "returnDate", message: `Please select your return date for ${option.formTitle}.` };
  if (form.returnDate && form.returnDate < form.departureDate) return { field: "returnDate", message: "Return date cannot be before the departure date." };
  const passengers = Number(form.passengers);
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > maxPassengers) return { field: "passengers", message: "Please select the number of passengers." };
  const suitcases = Number(form.suitcases);
  if (!Number.isInteger(suitcases) || suitcases < 0 || suitcases > maxSuitcases) return { field: "suitcases", message: "Please select your luggage." };
  const name = String(form.fullName || "").trim();
  if (name.length < 2) return { field: "fullName", message: "Please enter your full name." };
  if (name.length > 160 || /[\u0000-\u001F\u007F]/.test(name)) return { field: "fullName", message: "Please check your full name." };
  if (!form.dialCode) return { field: "phone", message: "Please select your country code." };
  if (!normalizePhone(form.dialCode, form.phone)) return { field: "phone", message: "Please enter a valid WhatsApp number." };
  return null;
}

export function buildRequestFields(form, { country = "", device, source, submittedFrom }) {
  const option = transferOptionById[form.option];
  const suitcases = Number(form.suitcases);
  const returning = option.needsReturn || Boolean(form.returnDate);
  return {
    form: "booking",
    fullName: String(form.fullName).trim(),
    country,
    phone: normalizePhone(form.dialCode, form.phone),
    passengers: String(Number(form.passengers)),
    luggage: `${suitcases} suitcase${suitcases === 1 ? "" : "s"} (24-28 inch)`,
    departureDate: form.departureDate,
    returnDate: form.returnDate || "",
    pickup: "Hanoi / Noi Bai Airport (address to confirm via WhatsApp)",
    dropoff: returning ? "Sapa, then return to Hanoi / Noi Bai Airport" : "Sapa (hotel / address to confirm via WhatsApp)",
    journeyType: option.journeyType,
    requirements: `${landingLabel}. Option: ${option.formTitle} - ${option.formPrice || option.price}.`,
    device,
    source,
    submittedFrom,
  };
}
