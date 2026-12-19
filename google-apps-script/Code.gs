/**
 * Hoang Luxury Travel - Google Apps Script nhận dữ liệu từ website.
 *
 * Một Web App duy nhất phục vụ hai biểu mẫu, phân biệt bằng tham số `form`:
 *   - form trống hoặc "booking"  -> ghi vào tab Bookings
 *   - form = "feedback"          -> ghi vào tab Feedback
 *   - form = "error-log"         -> ghi vào tab Errors (khách gửi form bị lỗi)
 *
 * Cài đặt (Project Settings > Script properties):
 *   SPREADSHEET_ID   id của Google Sheet. Bỏ qua được nếu project gắn sẵn
 *                    vào file Sheet (mở bằng Extensions > Apps Script).
 *   SHEET_NAME       tuỳ chọn, mặc định "Bookings"
 *   FEEDBACK_SHEET_NAME tuỳ chọn, mặc định "Feedback" (hỗ trợ FEEDBACK_SHEET cũ)
 *   ERROR_SHEET_NAME tuỳ chọn, mặc định "Errors"
 *   ERROR_LOG_HOURLY_LIMIT tuỳ chọn, mặc định 100 dòng log lỗi mỗi giờ (tối đa 1000).
 *   FEEDBACK_HOURLY_LIMIT tuỳ chọn, mặc định 30 feedback mới mỗi giờ (giới hạn riêng,
 *                    không dùng chung với booking).
 *
 * Sau khi sửa file này phải Deploy > Manage deployments > New version,
 * nếu không website vẫn gọi vào bản cũ.
 */

/* ------------------------------------------------------------------ *
 * Cấu hình cột
 * ------------------------------------------------------------------ */

// Tiêu đề cột tab Bookings, đúng thứ tự A -> Y của Sheet đang dùng (cập nhật 19/12/2026):
// Source và Internal Note là 2 cột cuối cùng.
const BOOKING_HEADERS = [
  "Booking ID",            // A
  "Submitted At",          // B
  "Full Name",             // C
  "Country",               // D
  "Whatsapp Number",       // E
  "Passengers",            // F
  "Luggage",               // G
  "Departure Date",        // H
  "Return Date",           // I
  "Flight Number",         // J
  "Pickup time",           // K
  "Pick-up Location",      // L
  "Drop-off Location",     // M
  "Journey Type",          // N
  "Note (Special Requirements)", // O
  "Status",                // P
  "Device",                // Q
  "Browser language",      // R
  "Browser (estimated)",   // S
  "IP City (estimated)",   // T
  "IP Region (estimated)", // U
  "IP Country (estimated)",// V
  "Location Source",       // W
  "Source",                // X
  "Internal Note",         // Y
];

// Tiêu đề cột tab Feedback, đúng thứ tự A -> D trong file mẫu.
const FEEDBACK_HEADERS = [
  "Booking ID", // A
  "Rating",     // B
  "Feedback",   // C
  "Note",       // D
];

// Tab Errors: mỗi lần khách gửi Booking/Feedback thất bại là một dòng. Không có dữ
// liệu khách: chỉ nhóm lỗi, mã HTTP, thiết bị, trình duyệt, đường dẫn trang.
const ERROR_HEADERS = [
  "Received At",    // A  giờ Việt Nam, lúc Apps Script nhận log
  "Occurred At",    // B  giờ Việt Nam, lúc khách gặp lỗi (log gửi lại sau khi có mạng)
  "Form",           // C  booking / feedback
  "Error Category", // D  validation / server / network / unknown
  "HTTP Status",    // E
  "Device",         // F
  "Browser",        // G
  "Page",           // H
  "Report ID",      // I
  "Note",           // J  ghi chú xử lý (nhập tay)
];
const ERROR_CATEGORIES = ["validation", "server", "network", "unknown"];
const ERROR_SHEET_MAX_ROWS = 5000;
const ERROR_SHEET_TRIM_ROWS = 500; // đầy thì xoá 500 dòng cũ nhất

const BOOKING_STATUSES = [
  "New",
  "Contacted",
  "Quoted",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const JOURNEY_TYPES = [
  "One-way",
  "Round Trip",
  "Multi-day",
  "Custom Request",
];

// Vị trí hàng tiêu đề mặc định khi tab còn trống. Nếu tab đã có dữ liệu,
// script tự dò hàng chứa chữ "Booking ID" nên đổi bố cục vẫn chạy đúng.
const DEFAULT_BOOKING_HEADER_ROW = 2;
const DEFAULT_FEEDBACK_HEADER_ROW = 1;
const HEADER_SCAN_ROWS = 10;

// Mã nguồn khách, ghép vào Booking ID.
const BOOKING_SOURCE_CODES = {
  HLT001: "HLT001", // web nội bộ
  HLT002: "HLT002",
  HLT003: "HLT003",
  HLT004: "HLT004",
  HLT005: "HLT005",
};
const DEFAULT_BOOKING_SOURCE = "HLT001";

/* ------------------------------------------------------------------ *
 * Điểm vào
 * ------------------------------------------------------------------ */

function doGet() {
  return jsonResponse_({ ok: true, service: "Hoang Luxury Travel forms" });
}

function doPost(event) {
  try {
    if (!event || !event.postData || String(event.postData.contents || "").length > 32768) {
      throw new Error("Invalid request size");
    }
    if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(event.postData.type || "")) {
      throw new Error("Unsupported content type");
    }
    const data = event && event.parameter ? event.parameter : {};

    // This endpoint is public at Google's gateway, but writes are server-only.
    // CAPTCHA is verified by forms-proxy; never accept a browser-supplied verdict.
    requireProxy_(data.proxySecret);
    if (event.parameters) Object.keys(event.parameters).forEach(function (key) {
      if (event.parameters[key].length !== 1) throw new Error("Duplicate field");
    });

    // Bẫy bot: nhận im lặng, không lưu.
    if (data.website) return jsonResponse_({ ok: true });

    const formType = String(data.form || "booking").trim().toLowerCase();
    if (formType !== "booking" && formType !== "feedback" && formType !== "error-log") throw new Error("Invalid form");
    validateFieldBounds_(data);
    if (formType === "error-log") return saveErrorLog_(data);
    return formType === "feedback" ? saveFeedback_(data) : saveBooking_(data);
  } catch (error) {
    // Never echo exceptions: they may contain spreadsheet IDs or customer data.
    console.error("HLT form request rejected or failed");
    return jsonResponse_({ ok: false, error: "Unable to process request. Please contact us via WhatsApp." });
  }
}

/* ------------------------------------------------------------------ *
 * Tab Bookings
 * ------------------------------------------------------------------ */

function saveBooking_(data) {
  validateBooking_(data);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const request = beginRequest_(data, "booking");
    if (request.duplicate) return jsonResponse_({ ok: true });
    const sheet = getBookingSheet_();
    const headerRow = resolveHeaderRow_(sheet, BOOKING_HEADERS, DEFAULT_BOOKING_HEADER_ROW);
    ensureHeaders_(sheet, headerRow, BOOKING_HEADERS);

    const submittedAt = new Date();
    const noFlight = String(data.noFlight || "").toLowerCase() === "true";
    const source = resolveBookingSource_(data.source);

    const row = [
      createBookingId_(sheet, headerRow, submittedAt, source), // A
      submittedAt,                                             // B
      safeCell_(data.fullName),                                // C
      safeCell_(data.country || data.nationality),             // D
      safeCell_(data.phone),                                   // E
      parsePassengers_(data.passengers),                       // F
      safeCell_(data.luggage),                                 // G
      parseDate_(data.departureDate, "departureDate"),         // H
      parseOptionalDate_(data.returnDate, "returnDate"),       // I
      safeCell_(noFlight ? "No flight" : data.flight),         // J
      safeCell_(noFlight ? "No flight" : data.flightTimeZone), // K
      safeCell_(data.pickup),                                  // L
      safeCell_(data.dropoff),                                 // M
      safeCell_(data.journeyType),                             // N
      safeCell_(data.requirements),                            // O
      "New",                                                   // P
      data.device || "",                                       // Q (blank for older website builds)
      safeCell_(data.browserLanguage),                          // R (trống nếu proxy chưa gửi)
      safeCell_(data.browser || "Unknown"),                     // S
      safeCell_(data.ipCity || "Unknown"),                      // T
      safeCell_(data.ipRegion || "Unknown"),                    // U
      safeCell_(data.ipCountry || "Unknown"),                   // V
      safeCell_(data.locationSource || "Unavailable"),          // W
      source,                                                  // X
      "",                                                      // Y Internal Note (nhân viên tự ghi)
    ];

    const targetRow = Math.max(sheet.getLastRow() + 1, headerRow + 1);
    // Định dạng trước rồi mới ghi, để Sheets không tự đổi chữ thành ngày/số.
    formatBookingRow_(sheet, targetRow, 1);
    sheet.getRange(targetRow, 1, 1, BOOKING_HEADERS.length).setValues([row]);
    SpreadsheetApp.flush();
    finishRequest_(request);
  } finally {
    lock.releaseLock();
  }

  return jsonResponse_({ ok: true });
}

function formatBookingRow_(sheet, firstRow, rowCount) {
  sheet.getRange(firstRow, 1, rowCount, 1).setNumberFormat("@");                 // Booking ID
  sheet.getRange(firstRow, 2, rowCount, 1).setNumberFormat("dd/MM/yyyy HH:mm");  // Submitted At
  sheet.getRange(firstRow, 3, rowCount, 3).setNumberFormat("@");                 // Name / Country / Whatsapp
  sheet.getRange(firstRow, 6, rowCount, 1).setNumberFormat("0");                 // Passengers
  sheet.getRange(firstRow, 7, rowCount, 1).setNumberFormat("@");                 // Luggage
  sheet.getRange(firstRow, 8, rowCount, 2).setNumberFormat("dd/MM/yyyy");        // Departure / Return
  sheet.getRange(firstRow, 10, rowCount, 16).setNumberFormat("@");               // J -> Y
}

/* ------------------------------------------------------------------ *
 * Tab Feedback
 * ------------------------------------------------------------------ */

/** Booking ID đúng dạng HLT-ddMMyy-HLT00x-NNN (18 chữ và số), cùng quy tắc với
 *  src/lib/booking-id.js: chặn feedback gõ bừa / spam gửi thẳng tới script. */
function bookingIdValid_(value) {
  const match = /^HLT-(\d{2})(\d{2})\d{2}-(?:HLT|RKS)\d{3}-\d{3}$/.exec(value);
  if (!match) return false;
  const day = Number(match[1]);
  const month = Number(match[2]);
  return day >= 1 && day <= 31 && month >= 1 && month <= 12;
}

function saveFeedback_(data) {
  const bookingId = String(data.bookingId || "").trim().toUpperCase();
  const feedback = safeCell_(data.feedback || data.experience).trim();
  const rating = parseRating_(data.rating);

  if (!bookingId) throw new Error("Missing bookingId");
  if (!bookingIdValid_(bookingId)) throw new Error("Invalid bookingId");
  if (!feedback) throw new Error("Missing feedback");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const request = beginRequest_(data, "feedback");
    if (request.duplicate) return jsonResponse_({ ok: true });
    const sheet = getFeedbackSheet_();
    const headerRow = resolveHeaderRow_(sheet, FEEDBACK_HEADERS, DEFAULT_FEEDBACK_HEADER_ROW);
    ensureHeaders_(sheet, headerRow, FEEDBACK_HEADERS);

    const row = [bookingId, rating, feedback, ""];
    const targetRow = Math.max(sheet.getLastRow() + 1, headerRow + 1);
    sheet.getRange(targetRow, 1).setNumberFormat("@");
    sheet.getRange(targetRow, 2).setNumberFormat("0");
    sheet.getRange(targetRow, 3, 1, 2).setNumberFormat("@");
    sheet.getRange(targetRow, 1, 1, FEEDBACK_HEADERS.length).setValues([row]);
    SpreadsheetApp.flush();
    finishRequest_(request);
  } finally {
    lock.releaseLock();
  }

  return jsonResponse_({ ok: true });
}

/* ------------------------------------------------------------------ *
 * Tab Errors: log lỗi gửi form
 * ------------------------------------------------------------------ */

function validateErrorLog_(data) {
  const allowed = ["form", "sourceForm", "category", "status", "device", "page", "occurredAt", "reportId", "browser", "proxySecret"];
  Object.keys(data).forEach(function (key) { if (allowed.indexOf(key) < 0) throw new Error("Invalid error log field"); });
  if (data.sourceForm !== "booking" && data.sourceForm !== "feedback") throw new Error("Invalid error log form");
  if (ERROR_CATEGORIES.indexOf(data.category) < 0) throw new Error("Invalid error category");
  if (!/^(\d{3})?$/.test(String(data.status || ""))) throw new Error("Invalid status");
  if (data.device !== "PC" && data.device !== "Mobile") throw new Error("Invalid device");
  if (!/^\/[A-Za-z0-9\/_-]{0,199}$/.test(String(data.page || ""))) throw new Error("Invalid page");
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(String(data.reportId || ""))) throw new Error("Invalid report ID");
  const text = String(data.occurredAt || "");
  const occurred = new Date(text);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(text) || isNaN(occurred.getTime())) throw new Error("Invalid time");
  return occurred;
}

/* Log lỗi KHÔNG giữ khoá chung (getScriptLock) của Booking/Feedback: nhánh này không
   cần CAPTCHA, nên nếu bị gửi dồn dập cũng không được làm chậm hay chặn việc ghi
   booking (audit 25/11/2026). Chống trùng và giới hạn mỗi giờ kiểm tra bằng
   CacheService trước mọi thao tác với Sheet; appendRow tự ghi nguyên khối một dòng.
   Đếm giới hạn không khoá nên có thể vượt vài dòng khi nhiều request cùng lúc. */
function saveErrorLog_(data) {
  const occurred = validateErrorLog_(data);
  const cache = CacheService.getScriptCache();
  const seenKey = "error-log:" + data.reportId;
  // Log gửi lại (sau khi mất mạng) có thể tới hai lần: chỉ ghi một dòng.
  if (cache.get(seenKey)) return jsonResponse_({ ok: true });
  cache.put(seenKey, "1", 21600);

  const limit = Number(PropertiesService.getScriptProperties().getProperty("ERROR_LOG_HOURLY_LIMIT") || "100");
  const hourKey = "error-log-count:" + Math.floor(Date.now() / 3600000);
  const count = Number(cache.get(hourKey) || "0");
  // Quá giới hạn (lỗi hàng loạt hoặc bị spam): nhận nhưng không ghi, trả về ngay.
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000 || count >= limit) return jsonResponse_({ ok: true });
  cache.put(hourKey, String(count + 1), 3600);

  const sheet = getSheetByProperty_("ERROR_SHEET_NAME", "Errors");
  if (!cache.get("error-log-sheet-ready")) {
    ensureHeaders_(sheet, 1, ERROR_HEADERS);
    // Cả cột là văn bản để ngày giờ / mã không bị Sheets tự đổi kiểu.
    sheet.getRange(1, 1, sheet.getMaxRows(), ERROR_HEADERS.length).setNumberFormat("@");
    cache.put("error-log-sheet-ready", "1", 21600);
  }
  // Đầy thì xoá khối dòng cũ nhất, để log mới vẫn được ghi (không im luôn).
  if (sheet.getLastRow() > ERROR_SHEET_MAX_ROWS) sheet.deleteRows(2, ERROR_SHEET_TRIM_ROWS);
  const zone = "Asia/Ho_Chi_Minh";
  sheet.appendRow([
    Utilities.formatDate(new Date(), zone, "dd/MM/yyyy HH:mm:ss"),
    Utilities.formatDate(occurred, zone, "dd/MM/yyyy HH:mm:ss"),
    data.sourceForm, data.category, String(data.status || ""), data.device,
    safeCell_(data.browser || "Unknown"), data.page, data.reportId, "",
  ]);
  return jsonResponse_({ ok: true });
}

function parseRating_(value) {
  const text = String(value || "").trim();
  if (!/^[1-5]$/.test(text)) throw new Error("Invalid rating");
  return Number(text);
}

/* ------------------------------------------------------------------ *
 * Thiết lập bảng (chạy tay một lần từ trình soạn thảo Apps Script)
 * ------------------------------------------------------------------ */

function setupSheets() {
  setupBookingsSheet();
  setupFeedbackSheet();
}

function setupBookingsSheet() {
  const sheet = getBookingSheet_();
  const headerRow = resolveHeaderRow_(sheet, BOOKING_HEADERS, DEFAULT_BOOKING_HEADER_ROW);
  ensureHeaders_(sheet, headerRow, BOOKING_HEADERS);
  styleHeaderRow_(sheet, headerRow, BOOKING_HEADERS.length);
  sheet.setFrozenRows(headerRow);

  const rows = sheet.getMaxRows() - headerRow;
  if (rows > 0) formatBookingRow_(sheet, headerRow + 1, rows);

  configureBookingValidations_(sheet, headerRow);
}

function setupFeedbackSheet() {
  const sheet = getFeedbackSheet_();
  const headerRow = resolveHeaderRow_(sheet, FEEDBACK_HEADERS, DEFAULT_FEEDBACK_HEADER_ROW);
  ensureHeaders_(sheet, headerRow, FEEDBACK_HEADERS);
  styleHeaderRow_(sheet, headerRow, FEEDBACK_HEADERS.length);
  sheet.setFrozenRows(headerRow);

  const rows = sheet.getMaxRows() - headerRow;
  if (rows > 0) {
    sheet.getRange(headerRow + 1, 1, rows, 1).setNumberFormat("@");
    sheet.getRange(headerRow + 1, 2, rows, 1).setNumberFormat("0");
    sheet.getRange(headerRow + 1, 3, rows, 2).setNumberFormat("@");
  }
}

function styleHeaderRow_(sheet, headerRow, columnCount) {
  sheet.getRange(headerRow, 1, 1, columnCount)
    .setFontWeight("bold")
    .setFontColor("#FFFFFF")
    .setBackground("#C68A23")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);
}

function configureBookingValidations_(sheet, headerRow) {
  const rows = sheet.getMaxRows() - headerRow;
  if (rows <= 0) return;

  const journeyRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(JOURNEY_TYPES, true)
    .setAllowInvalid(true)
    .build();
  sheet.getRange(headerRow + 1, 14, rows, 1).setDataValidation(journeyRule);

  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(BOOKING_STATUSES, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(headerRow + 1, 16, rows, 1).setDataValidation(statusRule);
}

/* ------------------------------------------------------------------ *
 * Truy cập bảng tính
 * ------------------------------------------------------------------ */

/**
 * Lấy bảng tính. Ưu tiên Script property SPREADSHEET_ID; nếu chưa đặt mà
 * project gắn trực tiếp vào file Sheet (mở bằng Extensions > Apps Script)
 * thì dùng luôn bảng tính đang mở.
 */
function getSpreadsheet_() {
  const spreadsheetId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (spreadsheetId) return SpreadsheetApp.openById(spreadsheetId);

  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  throw new Error(
    "Chua co bang tinh. Vao Project Settings > Script properties, them SPREADSHEET_ID " +
    "la doan id trong link Google Sheet (phan giua /d/ va /edit)."
  );
}

function getSheetByProperty_(propertyName, fallbackName) {
  const name = PropertiesService.getScriptProperties().getProperty(propertyName) || fallbackName;
  const spreadsheet = getSpreadsheet_();
  return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
}

function getBookingSheet_() {
  return getSheetByProperty_("SHEET_NAME", "Bookings");
}

function getFeedbackSheet_() {
  const name = PropertiesService.getScriptProperties().getProperty("FEEDBACK_SHEET_NAME");
  if (name) {
    const spreadsheet = getSpreadsheet_();
    return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
  }
  return getSheetByProperty_("FEEDBACK_SHEET", "Feedback");
}

/**
 * Dò hàng tiêu đề: tìm trong HEADER_SCAN_ROWS hàng đầu hàng nào có ô đầu tiên
 * trùng tiêu đề cột A. Nhờ vậy thêm/bớt dòng tiêu đề trang trí vẫn chạy đúng.
 */
function resolveHeaderRow_(sheet, headers, defaultRow) {
  const scanRows = Math.min(HEADER_SCAN_ROWS, sheet.getMaxRows());
  if (scanRows > 0) {
    const values = sheet.getRange(1, 1, scanRows, 1).getDisplayValues();
    for (let i = 0; i < values.length; i += 1) {
      if (String(values[i][0] || "").trim().toLowerCase() === headers[0].toLowerCase()) {
        return i + 1;
      }
    }
  }
  return defaultRow;
}

function ensureHeaders_(sheet, headerRow, headers) {
  if (sheet.getMaxColumns() < headers.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
  }

  const range = sheet.getRange(headerRow, 1, 1, headers.length);
  const current = range.getDisplayValues()[0];
  const matches = headers.every(function (header, index) {
    return String(current[index] || "").trim() === header;
  });

  if (!matches) range.setValues([headers]);
}

/* ------------------------------------------------------------------ *
 * Booking ID: HLT-ddMMyy-HLT00x-NNN
 * ------------------------------------------------------------------ */

function createBookingId_(sheet, headerRow, date, source) {
  const timezone = Session.getScriptTimeZone() || "Asia/Ho_Chi_Minh";
  const datePart = Utilities.formatDate(date, timezone, "ddMMyy");
  const datePrefix = "HLT-" + datePart + "-";
  return datePrefix + source + "-" + padBookingSequence_(nextBookingSequence_(sheet, headerRow, datePrefix));
}

function resolveBookingSource_(value) {
  const code = String(value || "").trim().toUpperCase();
  // Mã cũ RKS00x (trước 19/12/2026) đổi sang HLT00x cùng số.
  if (/^RKS\d{3}$/.test(code)) return BOOKING_SOURCE_CODES["HLT" + code.slice(3)] || DEFAULT_BOOKING_SOURCE;
  return BOOKING_SOURCE_CODES[code] || DEFAULT_BOOKING_SOURCE;
}

/** Số thứ tự chạy theo từng ngày, chung mọi mã nguồn (đổi 19/12/2026): đơn thứ
 *  mấy trong ngày trên Sheet thì mang số đó, ví dụ HLT-191226-HLT001-001 rồi
 *  HLT-191226-HLT002-002. Tính cả ID mã cũ RKS00x của cùng ngày. */
function nextBookingSequence_(sheet, headerRow, datePrefix) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= headerRow) return 1;

  const values = sheet.getRange(headerRow + 1, 1, lastRow - headerRow, 1).getDisplayValues();
  let highest = 0;

  for (let i = 0; i < values.length; i += 1) {
    const id = String(values[i][0] || "").trim();
    if (id.indexOf(datePrefix) !== 0) continue;
    const sequence = parseInt(id.slice(id.lastIndexOf("-") + 1), 10);
    if (!isNaN(sequence) && sequence > highest) highest = sequence;
  }

  return highest + 1;
}

function padBookingSequence_(sequence) {
  const text = String(sequence);
  return text.length >= 3 ? text : ("000" + text).slice(-3);
}

/* ------------------------------------------------------------------ *
 * Kiểm tra dữ liệu và tiện ích
 * ------------------------------------------------------------------ */

function validateBooking_(data) {
  const required = ["fullName", "phone", "departureDate", "pickup", "dropoff", "passengers"];
  for (let i = 0; i < required.length; i += 1) {
    if (!String(data[required[i]] || "").trim()) {
      throw new Error("Missing " + required[i]);
    }
  }
  if (!/^\+?[0-9]{6,19}$/.test(String(data.phone).trim())) throw new Error("Invalid phone");
  parsePassengers_(data.passengers);
  const departure = parseDate_(data.departureDate, "departureDate");
  const today = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
  if (String(data.departureDate).trim() < today) throw new Error("Departure date is in the past");
  const returning = parseOptionalDate_(data.returnDate, "returnDate");
  if (returning && returning < departure) throw new Error("Invalid return date");
  if (JOURNEY_TYPES.indexOf(String(data.journeyType || "").trim()) < 0) throw new Error("Invalid journey type");
  if (data.device && data.device !== "PC" && data.device !== "Mobile") throw new Error("Invalid device");
}

function validateFieldBounds_(data) {
  const limits = { fullName:160, country:120, nationality:120, phone:24, passengers:2,
    luggage:300, departureDate:10, returnDate:10, flight:40, flightTimeZone:40,
    pickup:500, dropoff:500, journeyType:40, device:6, requirements:4000, bookingId:100,
    feedback:4000, experience:4000, rating:1, source:20, website:300,
    submittedFrom:2048, clientTimestamp:40, form:20, noFlight:5,
    proxySecret:256, requestId:36, browser:120, ipCity:120, ipRegion:120,
    ipCountry:120, locationSource:40, browserLanguage:40,
    sourceForm:20, category:20, status:3, page:200, occurredAt:40, reportId:36 };
  Object.keys(data).forEach(function (key) {
    if (!Object.prototype.hasOwnProperty.call(limits, key) ||
        String(data[key]).length > limits[key] || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(String(data[key]))) {
      throw new Error("Invalid field");
    }
  });
}

/* Security metadata stays in a separate private tab; existing columns unchanged.
 * Pending records are deliberately not retried automatically after an uncertain
 * write: operator reconciliation prevents duplicate bookings on partial failure.
 */
function requireProxy_(value) {
  const expected = PropertiesService.getScriptProperties().getProperty("FORMS_PROXY_SECRET") || "";
  if (expected.length < 32 || expected.length > 256 || !constantTimeEqual_(expected, String(value || ""))) throw new Error("Unauthorized proxy");
}

function constantTimeEqual_(a, b) {
  let difference = a.length ^ b.length;
  for (let i = 0; i < a.length; i += 1) difference |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  return difference === 0;
}

function securityHash_(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(value), Utilities.Charset.UTF_8)
    .map(function (byte) { return ("0" + ((byte + 256) % 256).toString(16)).slice(-2); }).join("");
}

function requestFingerprint_(data) {
  const ignored = ["proxySecret", "requestId", "submittedFrom", "clientTimestamp", "browser", "ipCity", "ipRegion", "ipCountry", "locationSource", "browserLanguage"];
  const fields = Object.keys(data).filter(function (key) { return ignored.indexOf(key) < 0; }).sort()
    .map(function (key) { return [key, String(data[key])]; });
  return securityHash_(JSON.stringify(fields));
}

function beginRequest_(data, form) {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(String(data.requestId || ""))) throw new Error("Invalid request ID");
  const ledger = getSheetByProperty_("FORM_REQUESTS_SHEET_NAME", "Form Requests");
  const headers = ["Request ID", "Fingerprint", "State", "Created At", "Form"];
  ensureHeaders_(ledger, 1, headers);
  const fingerprint = requestFingerprint_(data);
  const count = ledger.getLastRow() - 1;
  const records = count > 0 ? ledger.getRange(2, 1, count, 3).getDisplayValues() : [];
  for (let i = 0; i < records.length; i += 1) {
    if (records[i][0] !== data.requestId) continue;
    if (records[i][1] !== fingerprint || records[i][2] !== "done") throw new Error("Conflicting or pending request");
    return { duplicate: true };
  }
  if (count >= 10000) throw new Error("Request ledger requires operator maintenance");
  enforceFormRate_(data, form);
  const row = ledger.getLastRow() + 1;
  ledger.getRange(row,1,1,5).setValues([[data.requestId,fingerprint,"pending",new Date(),form]]);
  SpreadsheetApp.flush();
  return {ledger:ledger,row:row,key:data.requestId,duplicate:false};
}

function finishRequest_(request) {
  request.ledger.getRange(request.row,3).setValues([["done"]]);
  SpreadsheetApp.flush();
}

function enforceFormRate_(data, form) {
  const properties = PropertiesService.getScriptProperties();
  const now = Date.now();
  const windowId = String(Math.floor(now / 3600000));
  // Salted identifier avoids storing phone numbers/entered IDs in rate records.
  // Feedback is public: its entered Booking ID is not proof of a real booking.
  const subject = securityHash_(properties.getProperty("FORMS_PROXY_SECRET") + ":" + form + ":" + (form === "booking" ? String(data.phone).replace(/^\+/, "") : String(data.bookingId || "").trim().toLowerCase()));
  // Giới hạn chung tách riêng từng form (audit 25/11/2026): feedback công khai không
  // được dùng hết lượt của booking. Feedback mặc định 30/giờ và không vượt mức booking.
  const keys = ["form-rate:global:" + form, "form-rate:" + subject];
  const bookingLimit = Number(properties.getProperty("FORM_HOURLY_LIMIT") || "100");
  const limit = form === "feedback"
    ? Number(properties.getProperty("FEEDBACK_HOURLY_LIMIT") || String(Math.min(30, bookingLimit)))
    : bookingLimit;
  if (!Number.isInteger(limit) || limit < 1 || limit > 5000) throw new Error("Invalid rate configuration");
  const all = properties.getProperties(); let liveSubjects = 0;
  Object.keys(all).filter(function (key) { return key.indexOf("form-rate:") === 0; }).forEach(function (key) {
    const record = JSON.parse(all[key]);
    if (record.window !== windowId) properties.deleteProperty(key);
    else if (key.indexOf("form-rate:global") !== 0) liveSubjects += 1;
  });
  if (liveSubjects >= 500 && !all[keys[1]]) throw new Error("Rate storage full");
  keys.forEach(function (key,index) {
    const saved = properties.getProperty(key);
    const record = saved ? JSON.parse(saved) : {window:windowId,count:0};
    if (record.count >= (index === 0 ? limit : 5)) throw new Error("Form rate limit");
    properties.setProperty(key,JSON.stringify({window:windowId,count:record.count + 1}));
  });
}

function parseDate_(value, fieldName) {
  const text = String(value || "").trim();
  if (!text) throw new Error("Missing " + fieldName);

  const parts = text.split("-");
  if (/^\d{4}-\d{2}-\d{2}$/.test(text) && Number(parts[0]) >= 2000 && Number(parts[0]) <= 2100) {
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (date.getFullYear() === Number(parts[0]) && date.getMonth() === Number(parts[1]) - 1 && date.getDate() === Number(parts[2])) return date;
  }
  throw new Error("Invalid " + fieldName);
}

function parseOptionalDate_(value, fieldName) {
  const text = String(value || "").trim();
  if (!text) return "";
  return parseDate_(text, fieldName);
}

function parsePassengers_(value) {
  const text = String(value || "").trim();
  if (!/^[1-6]$/.test(text)) throw new Error("Invalid passengers");
  return Number(text);
}

function safeCell_(value) {
  const text = String(value == null ? "" : value).trim();
  // Chặn công thức: ô bắt đầu bằng = + - @ sẽ được thêm dấu nháy đơn.
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
