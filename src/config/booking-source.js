/* Mã nguồn khách nội bộ, dùng làm phần giữa của Booking ID:
   HLT-<ddMMyy>-<mã nguồn>-<số thứ tự trong ngày>, ví dụ HLT-100826-HLT001-001.

   HLT001 website Hoang Luxury Travel (mặc định)
   HLT002 Facebook / Instagram
   HLT003 khách sạn / đối tác
   HLT004 nền tảng du lịch OTA
   HLT005 Rentunr

   Khách vào thẳng website thì luôn là HLT001. Muốn tách nguồn khác thì gắn
   ?src= vào link chiến dịch, ví dụ /booking/?src=HLT002 hoặc ?utm_source=facebook.
   Mã được nhớ theo phiên truy cập nên khách bấm qua vài trang vẫn giữ nguyên. */
const defaultBookingSource = "HLT001";

const sourceByKeyword = [
  ["facebook", "HLT002"],
  ["instagram", "HLT002"],
  ["fb", "HLT002"],
  ["ig", "HLT002"],
  ["social", "HLT002"],
  ["hotel", "HLT003"],
  ["partner", "HLT003"],
  ["klook", "HLT004"],
  ["getyourguide", "HLT004"],
  ["viator", "HLT004"],
  ["tripadvisor", "HLT004"],
  ["agoda", "HLT004"],
  ["booking.com", "HLT004"],
  ["ota", "HLT004"],
  ["rentunr", "HLT005"],
];

const storageKey = "hlt-booking-source";

const toSourceCode = (value) => {
  const text = String(value || "").trim();

  if (!text) return "";
  if (/^HLT\d{3}$/i.test(text)) return text.toUpperCase();
  // Link chiến dịch cũ còn gắn ?src=RKS00x: đổi sang mã HLT00x cùng số.
  if (/^RKS\d{3}$/i.test(text)) return `HLT${text.slice(3)}`;

  const lowered = text.toLowerCase();
  const match = sourceByKeyword.find(([keyword]) => lowered.includes(keyword));

  return match ? match[1] : "";
};

export function captureBookingSource() {
  if (typeof window === "undefined") return;

  const params = new URLSearchParams(window.location.search);
  const code = toSourceCode(params.get("src")) || toSourceCode(params.get("utm_source"));

  if (!code) return;

  try {
    window.sessionStorage.setItem(storageKey, code);
  } catch {
    // Trình duyệt chặn sessionStorage thì bỏ qua, form vẫn gửi mã mặc định.
  }
}

export function getBookingSource() {
  if (typeof window === "undefined") return defaultBookingSource;

  try {
    return window.sessionStorage.getItem(storageKey) || defaultBookingSource;
  } catch {
    return defaultBookingSource;
  }
}
