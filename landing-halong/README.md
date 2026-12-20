# Landing page Sa Pa – Hạ Long (vn.hoangluxurytravel.com/halong/)

Bản sao của `landing-sapa/` (trạng thái 19/12/2026), đổi sang tuyến `sapa-to-ha-long`
trong `src/config/journeys.js` của website chính: giá 1 chiều (intercityTransfers), ảnh
banner, icon và chữ trên trang đều lấy theo tuyến này. Không sửa file nào của
website chính.

Khác với landing Sapa:
- `slug = "sapa-to-ha-long"` (`src/LandingPage.jsx`, `src/main.jsx`).
- Chỉ 3 lựa chọn: One-Way (giá web chính), Round Trip và Custom Itinerary (báo giá riêng); tuyến này không có gói nhiều ngày.
- Dữ liệu form gửi đi ghi "Landing page Sapa - Ha Long", điểm đón Sapa, điểm trả Ha Long.

Giống landing Sapa (xem `landing-sapa/README.md`): noindex, form Request
Availability, câu chào WhatsApp không có tên công ty, chặn trình duyệt tiếng
Việt (**hiện đang TẠM TẮT**, xem `src/language-gate.js`).

## Lệnh

```bash
cd landing-halong
npm run dev
npm run build
npm run release   # bản Hostinger (/halong/), ZIP vào ../releases/landing-halong/<thời điểm>/
```

## Trước khi chạy thật

1. Tên miền: `vn.hoangluxurytravel.com/halong/` (chốt 20/12/2026). Giải nén ZIP vào
   `domains/hoangluxurytravel.com/public_html/vn/halong/`. Cách build thư mục con: xem README của landing-sapa.
2. Thêm origin `https://vn.hoangluxurytravel.com` vào `FORMS_ALLOWED_ORIGINS` của Worker `hlt-booking-forms`
   và vào hostname của widget Turnstile; nếu không, form sẽ không gửi được.
3. Bật lại chặn tiếng Việt (3 chỗ, ghi trong `src/language-gate.js`).
