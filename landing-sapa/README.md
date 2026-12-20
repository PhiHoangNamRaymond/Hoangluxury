# Landing page Hà Nội – Sa Pa (vn.hoangluxurytravel.com/sapa/)

Landing page cho quảng cáo, dựng từ thiết kế trang
`/routes/hanoi-to-sapa-private-transfer/` của website chính. Đây là project build
riêng: website chính không import gì từ thư mục này, và thư mục này không sửa file
nào của website chính. Landing chỉ import (đọc) CSS, ảnh, dữ liệu và tiện ích tracking
từ `../src` và `../assets`, nên giá, ảnh và giao diện luôn khớp trang tuyến gốc.

## Khác với trang tuyến gốc

- Nút "View Catalog" đổi thành **Request Availability**, mở form popup theo mẫu mobile
  (lựa chọn dịch vụ kèm giá, ngày đi/về, số khách, hành lý, họ tên, WhatsApp).
- Mọi nút "Book via Form" và nút cuối trang cũng mở form này (tên miền landing không có
  trang /booking/ hay /catalog/).
- Header và footer có cùng giao diện với website chính. Menu header dẫn tới các mục
  trên chính trang này. Footer dẫn tới website chính bằng link tuyệt đối.
- Link quảng cáo có thể mở form ngay: `https://vn.hoangluxurytravel.com/sapa/#request-availability`.

## SEO và quyền truy cập

- `noindex, follow`: có trong thẻ meta của `index.html` và header `X-Robots-Tag` trong `.htaccess`.
- `robots.txt` không chặn bot nào (bot phải đọc được trang mới thấy noindex) và không khai báo sitemap.
- Không có canonical. Landing không nằm trong sitemap của website chính, và website chính không có link nào trỏ tới landing.
- **Chặn ngôn ngữ trình duyệt tiếng Việt** (ngôn ngữ ưu tiên đầu tiên là `vi` hoặc `vi-VN`):
  - Máy chủ: `.htaccess` đọc header `Accept-Language` và trả trang `/unavailable/`.
  - Trình duyệt: `src/language-gate.js` chuyển sang `/unavailable/` trước khi vẽ trang và trước khi nạp GTM.
  - Khách nước ngoài có tiếng Việt ở vị trí sau trong danh sách ngôn ngữ vẫn vào được.

## Chạy và build

Cần chạy `npm ci` ở gốc repo một lần (landing dùng chung `node_modules` của repo).

```bash
cd landing-sapa
cp .env.example .env      # điền VITE_FORMS_PROXY_URL, VITE_TURNSTILE_SITE_KEY
npm run dev               # http://localhost:5173
npm run build             # tạo dist/ và kiểm tra noindex, robots, .htaccess
npm run release           # build bản Hostinger (/sapa/) rồi đóng ZIP vào ../releases/landing-sapa/<thời điểm>/
```

## Tải lên Hostinger

Một tên miền cho 2 landing, chia theo thư mục (chủ website chốt 20/12/2026):
`vn.hoangluxurytravel.com/sapa/` (landing này) và `vn.hoangluxurytravel.com/halong/`.
`npm run release` build bằng `scripts/build-hostinger.mjs`: đường dẫn JS, CSS, ảnh, trang Zalo
và luật .htaccess đều có tiền tố `/sapa/` (cấu hình ở `scripts/build-hostinger-config.mjs`).
`npm run build` vẫn là bản Vercel chạy ở gốc tên miền; đừng đóng gói bản đó.

1. Chạy `npm run release`.
2. Trên hPanel → File Manager, mở `domains/hoangluxurytravel.com/public_html/vn/`, tạo thư mục `sapa`.
3. Sao lưu nội dung cũ (nếu có), tải ZIP lên rồi giải nén ngay trong thư mục `vn/sapa/`.
   Phải có `index.html`, `.htaccess`, `robots.txt`, `assets/` và `unavailable/` nằm trực tiếp trong `vn/sapa/`.
4. Không tải lên `src/`, `.env`, `node_modules/` hay mã nguồn.

## Việc cần làm ngoài code, để form gửi được

Form gửi về forms proxy của website chính (`https://hoangluxury.travel/api/forms`) rồi ghi
vào tab Bookings của Google Sheet như Booking Form. Cột Note ghi rõ đơn đến từ landing.

1. **Cloudflare Worker `hlt-booking-forms`**: thêm `https://vn.hoangluxurytravel.com`
   vào biến `FORMS_ALLOWED_ORIGINS` trên Dashboard, và sửa dòng tương ứng trong
   `cloudflare/wrangler.toml` để lần `wrangler deploy` sau không ghi đè mất. Nếu thiếu,
   proxy trả lỗi 403 và form báo không gửi được.
2. **Turnstile**: trên Cloudflare Dashboard → Turnstile → widget đang dùng → Hostname
   Management, thêm `vn.hoangluxurytravel.com`.
3. **Cache Cloudflare** cho zone hoangluxurytravel.com: không bật quy tắc "Cache Everything"
   cho HTML của `vn.`. Nếu HTML bị cache, luật chặn theo ngôn ngữ sẽ không còn tác dụng.
   Mặc định Cloudflare không cache HTML, nên chỉ cần không tự bật quy tắc đó.
4. GTM (`GTM-KCVGVN29`) dùng chung container với website chính. Các sự kiện
   `hlt_booking_form_click`, `hlt_booking_form_start` và `hlt_booking_form_submit_success`
   vẫn phát như ở website chính. Muốn tách số liệu landing thì lọc theo hostname trong GTM/GA4.
