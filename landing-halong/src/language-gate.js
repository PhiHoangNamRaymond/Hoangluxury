/* Chặn khách có ngôn ngữ trình duyệt là tiếng Việt (yêu cầu 19/12/2026), thêm tiếng
   Trung (zh), Lào (lo), Khmer (km), Miến Điện / Burmese (my) ngày 20/12/2026.
   Chặn theo quốc gia (CN, LA, KH, MM) chỉ làm được ở máy chủ (vercel.json / .htaccess).

   Lớp chính nằm ở máy chủ: public/.htaccess đọc header Accept-Language và trả
   trang /unavailable/. Đoạn này là lớp dự phòng phía trình duyệt, cho trường hợp
   bản HTML bị lưu cache ở đâu đó hoặc header bị proxy bỏ đi.

   Chỉ xét ngôn ngữ ưu tiên đầu tiên ("vi", "zh-CN"…). Khách cài thêm các ngôn ngữ này
   ở vị trí sau không bị chặn. Bot quảng cáo/tìm kiếm không gửi các mã này nên vẫn
   đọc được trang và chỉ thị noindex. */
// BẬT CHẶN lại ngày 19/12/2026 (khách bị chặn thấy trang Xe du lịch có Zalo). Muốn tạm mở:
// đổi thành false, thêm "# " trước 6 luật chặn trong public/.htaccess và bỏ
// khoá "redirects" trong vercel.json.
export const LANGUAGE_GATE_ENABLED = true;

// Bản Vercel chạy ở gốc tên miền ("/"); bản Hostinger chạy trong thư mục con
// (vn.hoangluxurytravel.com/sapa/ hoặc /halong/), Vite đặt BASE_URL theo LANDING_BASE lúc build.
const baseUrl = (import.meta.env && import.meta.env.BASE_URL) || "/";
export const unavailablePath = `${baseUrl}unavailable/`;

export function isBlockedBrowserLanguage(nav) {
  const primary = (nav?.languages && nav.languages[0]) || nav?.language || "";
  return /^(?:vi|zh|lo|km|my)(?:-|_|$)/i.test(String(primary).trim());
}

export function enforceLanguageGate(win = window) {
  if (!LANGUAGE_GATE_ENABLED || !isBlockedBrowserLanguage(win.navigator)) return false;
  if (!win.location.pathname.startsWith(unavailablePath)) win.location.replace(unavailablePath);
  return true;
}

// Tên cũ, giữ để không vỡ chỗ nào còn import.
export const isVietnameseBrowser = isBlockedBrowserLanguage;
