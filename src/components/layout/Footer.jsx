import React from "react";
import { footerFlourishDividerUrl, logoUrl, whatsappQrUrl } from "../../config/assets.js";
import { catalogPageUrl, feedbackPageUrl, whatsappUrl } from "../../data.js";
import { privacyPolicyPath, termsPath } from "../../config/policies.js";
import { bookingCta, catalogCta, waCta } from "../../lib/cta-tracking.js";

// Footer chỉ hiện 2 mục như thiết kế cũ: Privacy Policy, Terms of Service — mỗi mục
// là một trang riêng (23/11/2026).
const policyLinks = () => [
  <a key="privacy" href={privacyPolicyPath}>Privacy Policy</a>,
  <a key="terms" href={termsPath}>Terms of Service</a>,
];

export default function Footer({ whatsappHref = whatsappUrl } = {}) {
  const isHomePage = window.location.pathname.replace(/\/+$/, "") === "";
  const sectionHref = (href) => isHomePage ? href : `/${href}`;

  return (
    <footer className="hlt-footer hlt-footer-compact">
      {/* Desktop Footer Grid - 100% Intact */}
      <div className="hlt-container hlt-footer-grid hlt-footer-desktop-view">
        <div className="hlt-footer-brand">
          <div className="hlt-footer-brand-heading">
            <img src={logoUrl} alt="Hoang Luxury Travel" width="92" height="92" />
            <div className="hlt-footer-brand-wordmark">
              <strong>Hoang</strong>
              <span>Luxury Travel</span>
            </div>
          </div>
          {/* Hàng 2 của lưới footer (subgrid): bắt đầu ngang dòng đầu các cột link. */}
          <div className="hlt-footer-brand-body">
            <p>
              {/* Dấu cách trước <br>: bản máy tính ẩn <br> để chữ tự xuống dòng,
                  thiếu nó thì "international" và "travelers" dính liền. */}
              Private car services for international{" "}<br />
              travelers in Northern Vietnam.
            </p>
            {/* div thay vì span/strong/p: các rule .hlt-footer-brand span|strong|p là selector con cháu */}
            <div className="hlt-footer-licence">
              <div className="hlt-footer-licence-name">HOANG LUXURY TRAVEL</div>
              <div className="hlt-footer-licence-meta">REGISTERED BUSINESS · VIETNAM</div>
              <div className="hlt-footer-licence-no">Transport licence No. 15260263</div>
            </div>
          </div>
        </div>

        <div className="hlt-footer-col">
          <div className="hlt-footer-title">Quick Links</div>
          <div className="hlt-footer-col-body">
            <a href={sectionHref("#home")}>Home</a>
            <a href={sectionHref("#routes")}>Routes</a>
            <a href={catalogPageUrl} {...catalogCta("footer", "catalog_footer")}>Catalog</a>
            <a href="/booking/" {...bookingCta("footer", "booking_footer", { route: null })}>Booking</a>
            <a href={feedbackPageUrl}>Feedback</a>
          </div>
        </div>

        <div className="hlt-footer-col">
          <div className="hlt-footer-title">Services</div>
          <div className="hlt-footer-col-body">
            <a href={sectionHref("#services")}>Airport Transfer</a>
            <a href={sectionHref("#services")}>Long-Distance Private Transfer</a>
            <a href={sectionHref("#services")}>Custom Private Trip</a>
            <a href={sectionHref("#services")}>Business Partner Transfer</a>
            <a href="/routes/">Private Transfer Routes</a>
          </div>
        </div>

        <div className="hlt-footer-col hlt-footer-contact">
          <div className="hlt-footer-title">Contact Us</div>
          <div className="hlt-footer-col-body">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat via WhatsApp at +84 839 779 888" {...waCta("footer", "whatsapp_footer_phone")}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.8-.4 1.2-.3 1.3.4 2.6.6 4 .6.7 0 1.3.6 1.3 1.3v3.5c0 .7-.6 1.3-1.3 1.3C10.3 22.1 1.9 13.7 1.9 3.4c0-.7.6-1.3 1.3-1.3h3.5c.7 0 1.3.6 1.3 1.3 0 1.4.2 2.7.6 4 .1.4 0 .8-.3 1.2l-1.7 2.2Z" />
              </svg>
              +84.839.779.888
            </a>
            <a href="mailto:info@hoangluxury.travel">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 6.5h17v11h-17z" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              info@hoangluxury.travel
            </a>
            <span className="hlt-footer-address">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z" />
                <circle cx="12" cy="9" r="2.4" />
              </svg>
              Noi Bai International Airport Ha Noi VN
            </span>
            <a
              href="https://www.youtube.com/@HoangLuxuryTravel"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="6" width="18" height="12" rx="4" />
                <path d="m10 9 5 3-5 3V9Z" />
              </svg>
              youtube.com/@HoangLuxuryTravel
            </a>
          </div>
        </div>

        <div className="hlt-footer-qr">
          <div className="hlt-footer-qr-frame">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat via WhatsApp" {...waCta("footer", "whatsapp_footer_qr", { text: "WhatsApp QR" })}>
              <img src={whatsappQrUrl} alt="QR code to contact Hoang Luxury Travel on WhatsApp" loading="lazy" decoding="async" />
            </a>
            <p>WhatsApp</p>
          </div>
          <div className="hlt-footer-legal" aria-label="Legal information">
            {policyLinks()}
          </div>
        </div>
      </div>

      {/* Mobile Footer View - Matching Reference Image */}
      <div className="hlt-container hlt-footer-mobile-view">
        {/* Top Floating Card: Brand + QR */}
        <div className="hlt-footer-mobile-card">
          <div className="hlt-footer-mobile-card-brand">
            <img src={logoUrl} alt="Hoang Luxury Travel" className="hlt-footer-mobile-logo" />
            <div className="hlt-footer-mobile-brand-text">
              <strong>HOANG</strong>
              <span>LUXURY TRAVEL</span>
            </div>
            <div className="hlt-footer-mobile-brand-divider">
              <span className="hlt-footer-mobile-brand-diamond" />
            </div>
            <p className="hlt-footer-mobile-tagline">
              Private car services for international travelers in Northern Vietnam.
            </p>
            <div className="hlt-footer-mobile-licence">
              <strong>HOANG LUXURY TRAVEL</strong>
              <span>REGISTERED BUSINESS · VIETNAM</span>
              <span>Transport licence No. 15260263</span>
            </div>
          </div>

          <div className="hlt-footer-mobile-card-divider">
            <span className="hlt-footer-mobile-card-diamond" />
          </div>

          <div className="hlt-footer-mobile-card-qr">
            <div className="hlt-footer-mobile-qr-box">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat via WhatsApp" {...waCta("footer", "whatsapp_footer_qr_mobile", { text: "WhatsApp QR" })}>
                <img src={whatsappQrUrl} alt="QR code to contact Hoang Luxury Travel on WhatsApp" loading="lazy" decoding="async" />
              </a>
              <p>WhatsApp</p>
            </div>
          </div>
        </div>

        {/* Contact Us Section */}
        <div className="hlt-footer-mobile-contact-section">
          <div className="hlt-footer-mobile-contact-title">CONTACT US</div>
          <div className="hlt-footer-mobile-title-divider">
            <span className="hlt-footer-mobile-title-diamond" />
          </div>

          <div className="hlt-footer-mobile-contact-list">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat via WhatsApp at +84 839 779 888" className="hlt-footer-mobile-contact-item" {...waCta("footer", "whatsapp_footer_phone_mobile")}>
              <div className="hlt-footer-mobile-icon-circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <span>+84.839.779.888</span>
            </a>

            <a href="mailto:info@hoangluxury.travel" className="hlt-footer-mobile-contact-item">
              <div className="hlt-footer-mobile-icon-circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <polyline points="3 7 12 13 21 7" />
                </svg>
              </div>
              <span>info@hoangluxury.travel</span>
            </a>

            <div className="hlt-footer-mobile-contact-item hlt-footer-mobile-address" onClickCapture={(event) => event.preventDefault()}>
              <div className="hlt-footer-mobile-icon-circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <span className="hlt-footer-address">Noi Bai International Airport Ha Noi VN</span>
            </div>

            <a
              href="https://www.youtube.com/@HoangLuxuryTravel"
              target="_blank"
              rel="noopener noreferrer"
              className="hlt-footer-mobile-contact-item"
            >
              <div className="hlt-footer-mobile-icon-circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="6" width="20" height="12" rx="3" />
                  <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" />
                </svg>
              </div>
              <span>youtube.com/@HoangLuxuryTravel</span>
            </a>
          </div>
        </div>

        {/* Bottom Flourish Ornament Divider + Privacy Policy */}
        <div className="hlt-footer-mobile-bottom">
            <img src={footerFlourishDividerUrl} alt="" className="hlt-footer-flourish-img" aria-hidden="true" loading="lazy" />

          <div className="hlt-footer-mobile-legal" aria-label="Legal information">
            {policyLinks()}
          </div>
        </div>
      </div>
    </footer>
  );
}
