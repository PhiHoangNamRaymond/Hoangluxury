/* Chặn khách có ngôn ngữ trình duyệt là tiếng Việt (yêu cầu 19/12/2026).

   Lớp chính nằm ở máy chủ: public/.htaccess đọc header Accept-Language và trả
   trang /unavailable/. Đoạn này là lớp dự phòng phía trình duyệt, cho trường hợp
   bản HTML bị lưu cache ở đâu đó hoặc header bị proxy bỏ đi.

   Chỉ xét ngôn ngữ ưu tiên đầu tiên ("vi", "vi-VN"). Khách nước ngoài cài thêm tiếng
   Việt ở vị trí sau không bị chặn. Bot quảng cáo/tìm kiếm không gửi "vi" nên vẫn
   đọc được trang và chỉ thị noindex. */
// BẬT CHẶN lại ngày 19/12/2026 (khách bị chặn thấy trang Xe du lịch có Zalo). Muốn tạm mở:
// đổi thành false, thêm "# " trước 5 luật Accept-Language trong public/.htaccess và bỏ
// khoá "redirects" trong vercel.json.
export const LANGUAGE_GATE_ENABLED = true;

export const unavailablePath = "/unavailable/";

export function isVietnameseBrowser(nav) {
  const primary = (nav?.languages && nav.languages[0]) || nav?.language || "";
  return /^vi(?:-|_|$)/i.test(String(primary).trim());
}

export function enforceLanguageGate(win = window) {
  if (!LANGUAGE_GATE_ENABLED || !isVietnameseBrowser(win.navigator)) return false;
  if (!win.location.pathname.startsWith(unavailablePath)) win.location.replace(unavailablePath);
  return true;
}
