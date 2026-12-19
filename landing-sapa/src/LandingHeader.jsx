import React, { useEffect, useState } from "react";
import { logoUrl } from "../../src/config/assets.js";
import BackToTop from "../../src/components/layout/BackToTop.jsx";
import { waCta } from "../../src/lib/cta-tracking.js";

/* Header riêng của landing: cùng class và giao diện với header website chính,
   nhưng menu chỉ dẫn tới các mục trên chính trang này. Landing chạy ở tên miền
   khác, nên các link /routes/, /booking/… của header gốc sẽ hỏng ở đây. */
export const landingSections = [
  ["Overview", "#overview"],
  ["Vehicles", "#vehicles"],
  ["Pricing", "#pricing"],
  ["Experience", "#experience"],
  ["FAQ", "#faq"],
  // About: trượt xuống footer (logo + giới thiệu + QR WhatsApp), yêu cầu 19/12/2026.
  ["About", "#about"],
];

export default function LandingHeader({ whatsappHref, requestProps }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const goToSection = (event, href) => {
    setMenuOpen(false);
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", href);
  };

  const goHome = (event) => {
    event.preventDefault();
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  const request = (location, id) => {
    const props = requestProps(location, id);
    return { ...props, onClick: (event) => { setMenuOpen(false); props.onClick(event); } };
  };

  return (
    <>
      <header className="hlt-header">
        <div className="hlt-header-inner">
          <a className="hlt-brand" href="#home" onClick={goHome} onContextMenu={(event) => event.preventDefault()}>
            <img className="hlt-brand-logo" src={logoUrl} alt="Hoang Luxury Travel’s logo private transfer in Northern Viet Nam" draggable="false" />
            <div className="hlt-brand-text">
              <strong>HOANG</strong>
              <span>LUXURY TRAVEL</span>
            </div>
          </a>

          <nav id="primary-navigation" className={`hlt-nav${menuOpen ? " is-open" : ""}`}>
            {landingSections.map(([label, href]) => (
              <a href={href} key={label} onClick={(event) => goToSection(event, href)}>{label}</a>
            ))}
          </nav>

          <button
            className="hlt-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>

          <a className="hlt-header-cta" href={whatsappHref} target="_blank" rel="noopener noreferrer" {...waCta("header", "whatsapp_header")}>
            <span className="hlt-phone-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M6.62 10.79c1.44 2.83 3.76 5.15 6.59 6.59l2.2-2.2c.31-.31.77-.42 1.18-.28 1.3.43 2.7.66 4.11.66.72 0 1.3.58 1.3 1.3v3.44c0 .72-.58 1.3-1.3 1.3C10.28 22.1 1.9 13.72 1.9 3.3 1.9 2.58 2.48 2 3.2 2h3.45c.72 0 1.3.58 1.3 1.3 0 1.41.23 2.8.66 4.11.13.4.03.86-.29 1.18l-1.7 2.2Z" />
              </svg>
            </span>
            <span>WhatsApp Now</span>
          </a>
        </div>
      </header>

      <div className={`hlt-nav-backdrop${menuOpen ? " is-open" : ""}`} onClick={() => setMenuOpen(false)} aria-hidden="true" />

      <aside id="mobile-navigation" className={`hlt-mobile-drawer${menuOpen ? " is-open" : ""}`} aria-label="Mobile Navigation">
        <button className="hlt-mobile-drawer-close" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="hlt-mobile-drawer-header">
          <span className="hlt-mobile-drawer-title">M E N U</span>
          <div className="hlt-mobile-drawer-title-line" />
        </div>

        <nav className="hlt-mobile-drawer-nav">
          {landingSections.map(([label, href]) => (
            <a className="hlt-mobile-nav-link" href={href} key={label} onClick={(event) => goToSection(event, href)}>
              <span>{label}</span>
            </a>
          ))}
        </nav>

        <div className="hlt-mobile-drawer-footer">
          <img src={logoUrl} alt="" className="hlt-mobile-drawer-watermark" aria-hidden="true" />
          <p className="hlt-mobile-drawer-slogan">PRIVATE - SAFE - LUXURY</p>
        </div>
      </aside>

      <BackToTop />
    </>
  );
}
