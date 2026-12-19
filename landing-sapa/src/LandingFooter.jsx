import React from "react";
import { logoUrl, whatsappQrUrl } from "../../src/config/assets.js";
import { whatsappUrl } from "../../src/data.js";
import { waCta } from "../../src/lib/cta-tracking.js";
import footerArtUrl from "./assets/footer-rice-terraces.webp";

/* Footer landing theo mẫu PC + mobile 19/12/2026 (PC đổi lần 2 cùng ngày: chung nền núi
   với dải CTA, bỏ tranh ruộng bậc thang, dưới QR là chữ "Scan to chat on WhatsApp"
   thay cho nút; tranh và nút chỉ còn dùng ở mobile):
   - PC: dải xanh đậm, trái logo + câu giới thiệu, giữa tranh núi & ruộng bậc
     thang, phải QR WhatsApp + nút; hàng dưới © bên trái, Privacy | Terms bên phải.
   - Mobile: xếp giữa, logo lớn, tranh, nút WhatsApp có icon, vạch vàng, link
     chính sách, © (không có QR).
   Tranh: ảnh ruộng bậc thang Mù Cang Chải của website chính, chỉnh tông xanh.
   Privacy / Terms chỉ là chữ, không có link (yêu cầu 19/12/2026). Mục About trên menu
   trượt tới khung .lp-cta-footer bọc dải CTA + footer (LandingPage.jsx). Style: landing.css (.lp-footer). */
export default function LandingFooter({ whatsappHref = whatsappUrl }) {
  const year = new Date().getFullYear();

  return (
    <footer className="lp-footer">
      <div className="lp-footer-main">
        <img className="lp-footer-art" src={footerArtUrl} alt="" aria-hidden="true" loading="lazy" decoding="async" data-no-skeleton />

        <div className="hlt-container lp-footer-inner">
          <div className="lp-footer-brand">
            <div className="lp-footer-logo">
              <img src={logoUrl} alt="Hoang Luxury Travel" width="72" height="72" loading="lazy" decoding="async" />
              <div className="lp-footer-wordmark">
                <strong>Hoang</strong>
                <span>Luxury Travel</span>
              </div>
            </div>
            <p>Private car service for international travellers in Northern Vietnam.</p>
          </div>

          <div className="lp-footer-contact">
            <a className="lp-footer-qr" href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat via WhatsApp" {...waCta("footer", "whatsapp_footer_qr", { text: "WhatsApp QR" })}>
              <img src={whatsappQrUrl} alt="QR code to contact Hoang Luxury Travel on WhatsApp" width="104" height="104" loading="lazy" decoding="async" />
            </a>
            <p className="lp-footer-qr-caption">Scan to chat on WhatsApp</p>
            <a className="lp-footer-btn" href={whatsappHref} target="_blank" rel="noopener noreferrer" {...waCta("footer", "whatsapp_footer_button")}>
              <svg className="lp-footer-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.33 4.95L2.05 22l5.26-1.38a9.9 9.9 0 0 0 4.73 1.2h.01c5.46 0 9.9-4.45 9.9-9.91a9.82 9.82 0 0 0-2.9-7Zm-7 15.24h-.01a8.22 8.22 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.18 8.18 0 0 1 5.83 2.42 8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.73-1.7-.81-.23-.08-.4-.12-.56.12-.17.25-.65.81-.79.98-.15.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28Z" />
              </svg>
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      <div className="lp-footer-bottom">
        <div className="hlt-container lp-footer-bottom-inner">
          <p className="lp-footer-copy">© {year} Hoang Luxury Travel</p>
          <p className="lp-footer-legal">
            <span className="lp-footer-legal-item">Privacy Policy</span>
            <span aria-hidden="true">|</span>
            <span className="lp-footer-legal-item">Terms &amp; Conditions</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
