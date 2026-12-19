import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
// Thành phần, ảnh và dữ liệu dùng lại (chỉ đọc) từ website chính để landing giống
// hệt trang tuyến Sa Pa → Hạ Long (/routes/sapa-to-halong-bay-private-transfer/).
import { FleetSpecIcon } from "../../src/components/home/Fleet.jsx";
import { fleet as fleetItems, whatsappLink } from "../../src/data.js";
import {
  fleetImages,
  heroBannerUrl,
  journeyBannerAlts,
  journeyBannerBySlug,
  journeyCarIconUrl,
  journeyChauffeurGoldIconUrl,
  journeyCtaMountainsUrl,
  journeyExperienceCityImageAlts,
  journeyExperienceCityImages,
  journeyFactIcons,
  journeyIconBySlug,
  journeyNamedIcons,
  journeyOptionIcons,
  journeyPathCarIconUrl,
  journeyPickupIconUrl,
  journeyVehicleSpecIcons,
  servicesBackgroundUrl,
} from "../../src/config/assets.js";
import {
  journeyExperienceCity,
  journeyExperienceStats,
  journeyFaq,
  intercityTransfers,
  journeyHighlights,
  journeys,
} from "../../src/config/journeys.js";
import { buildBookingEvent, routeIdFromJourneyKey, waCta } from "../../src/lib/cta-tracking.js";
import { faqDetailsProps } from "../../src/lib/faq-tracking.js";
import LandingHeader from "./LandingHeader.jsx";
import LandingFooter from "./LandingFooter.jsx";
import RequestAvailabilityModal from "./RequestAvailabilityModal.jsx";
import { transferOptions } from "./transfer-options.js";

const slug = "sapa-to-ha-long";
// Thẻ Sa Pa – Hạ Long luôn ở ô thứ 3 (như trang tuyến nối tỉnh của website chính).
const routeOthers = intercityTransfers.filter((item) => item.id !== "ha-long");
const routeCards = [...routeOthers.slice(0, 2), intercityTransfers.find((item) => item.id === "ha-long"), ...routeOthers.slice(2)];
const journey = journeys[slug];
const routeId = routeIdFromJourneyKey(slug);
// Landing bỏ tên công ty trong câu chào để bên sale phân biệt khách đến từ quảng cáo
// (web chính: "Hello Hoang Luxury Travel, …").
const whatsappHref = whatsappLink(`Hello, I'd like to inquire about a private transfer from ${journey.origin} to ${journey.destination}.`);
export const requestHash = "#request-availability";

function LineIcon({ type, className }) {
  if (type === "driver") return <img className={className} src={journeyChauffeurGoldIconUrl} alt="" aria-hidden="true" />;
  if (type === "car") return <img className={className} src={journeyCarIconUrl} alt="" aria-hidden="true" />;
  if (journeyNamedIcons[type]) return <img className={className} src={journeyNamedIcons[type]} alt="" data-no-skeleton />;
  // Xe nhìn chính diện + dấu tích (ghi chú dưới Our Vehicles), như trang tuyến.
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M22 40 29 25q3-5 8-5h26q5 0 8 5l7 15M19 40h61" />
      <rect x="10" y="34" width="8" height="6.5" rx="2" />
      <rect x="81" y="34" width="8" height="6.5" rx="2" />
      <path d="M20 41 13 47.5V74q0 3 3 3h20.5M81 41l6.5 6.5V59" />
      <path d="M13 74v6.5q0 3 3 3h6q3 0 3-3V77" />
      <path d="M15 50.5 31 51.5l2.8 7.4-15.5-.8Z" />
      <path d="M66 51.5 81 50.5l-1.4 5" />
      <path d="M34 51h29l-4.5 11.2h-20Z" />
      <path d="M38.2 55.3h20.6M39.8 58.7h17.4" />
      <rect x="36.5" y="65.5" width="23" height="8.5" rx="2" />
      <circle cx="77.4" cy="71.4" r="15.5" />
      <path d="m70 72.2 4.7 4.8 10.3-10.4" />
    </svg>
  );
}

export function WhatsAppIcon() {
  return (
    <span className="hlt-hero-whatsapp-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.33 4.95L2.05 22l5.26-1.38a9.9 9.9 0 0 0 4.73 1.2h.01c5.46 0 9.9-4.45 9.9-9.91a9.82 9.82 0 0 0-2.9-7Zm-7 15.24h-.01a8.22 8.22 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.18 8.18 0 0 1 5.83 2.42 8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.73-1.7-.81-.23-.08-.4-.12-.56.12-.17.25-.65.81-.79.98-.15.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28Z" />
      </svg>
    </span>
  );
}

function RouteCtaWhatsAppIcon() {
  return (
    <svg className="hlt-journey-cta-route-wa" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.6a9.3 9.3 0 0 0-8 14.1L2.8 21.3l4.7-1.2A9.3 9.3 0 1 0 12 2.6Z" />
      <path d="M8.9 7.6c.3-.3.7-.3.9 0l1.1 1.6c.2.3.2.7-.1 1l-.6.6c.6 1.3 1.7 2.4 3 3l.6-.6c.3-.3.7-.3 1-.1l1.6 1.1c.3.2.3.6 0 .9l-.8.9c-.5.5-1.3.7-2 .4a9.6 9.6 0 0 1-5.1-5.1c-.3-.7-.1-1.5.4-2l1-.8Z" />
    </svg>
  );
}

const bookingSteps = [
  ["01", "Start Your Booking", "WhatsApp"],
  ["02", "Plan Your Trip", "Route · Vehicle · Final price"],
  ["03", "Confirm & Enjoy", "Driver ready for pick-up"],
];

export default function LandingPage() {
  const [request, setRequest] = useState({ open: false, option: "one-way" });
  const returnFocusRef = useRef(null);

  /* Mọi nút "Request Availability" / "Book via Form" mở form ngay trên trang (không
     còn trang /booking/ hay /catalog/ trên tên miền landing). Vẫn phát
     hlt_booking_form_click như nút Booking của website chính. */
  const openRequest = useCallback((event, option) => {
    if (event) {
      if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      returnFocusRef.current = event.currentTarget;
      const anchor = event.currentTarget;
      if (anchor?.hasAttribute?.("data-hlt-cta-id")) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(buildBookingEvent(anchor, { pageType: "route_detail", routeId }));
      }
    }
    setRequest({ open: true, option: option || "one-way" });
  }, []);

  const closeRequest = useCallback(() => {
    setRequest((current) => ({ ...current, open: false }));
    if (window.location.hash === requestHash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.requestAnimationFrame(() => returnFocusRef.current?.focus?.());
  }, []);

  // Link quảng cáo có thể trỏ thẳng tới form: <tên miền landing Hạ Long>/#request-availability
  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === requestHash) setRequest((current) => ({ ...current, open: true }));
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  const requestProps = (location, id, option) => ({
    href: requestHash,
    role: "button",
    "aria-haspopup": "dialog",
    "data-hlt-cta-location": location,
    "data-hlt-cta-id": id,
    onClick: (event) => openRequest(event, option),
  });

  const heroFacts = journey.heroFacts;
  const facts = [
    [journeyFactIcons.route, "Route", heroFacts.route[0], heroFacts.route[1]],
    [journeyFactIcons.time, "Time", heroFacts.time[0], heroFacts.time[1]],
    [journeyFactIcons.vehicle, "Vehicle", heroFacts.vehicle[0], heroFacts.vehicle[1]],
    [journeyFactIcons.rates, "Rates", heroFacts.rates[0], heroFacts.rates[1]],
  ];
  const heroImage = journeyBannerBySlug[slug] || heroBannerUrl;

  // Đoạn chữ dưới tên tuyến rộng bằng dòng tiêu đề dài nhất (như trang tuyến).
  const heroContentRef = useRef(null);
  useLayoutEffect(() => {
    const content = heroContentRef.current;
    if (!content) return undefined;
    const measure = () => {
      const left = content.getBoundingClientRect().left;
      const range = document.createRange();
      let right = 0;
      content.querySelectorAll(".hlt-journey-title > span").forEach((line) => {
        range.selectNodeContents(line);
        for (const rect of range.getClientRects()) right = Math.max(right, rect.right);
      });
      if (right > left) content.style.setProperty("--hero-title-w", `${Math.ceil(right - left)}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  // Mô tả thẻ bảng giá theo mẫu 19/12/2026 (landing không hiện giá).
  const optionText = {
    "one-way": "Travel from Sapa to Ha Long or from Ha Long to Sapa.",
    "round-trip": "Book both transfers and choose your return date.",
    personalized: "Choose your destinations, travel dates and pick-up times.",
  };

  return (
    <div className="hlt-site hlt-journey-site hlt-landing-site">
      <LandingHeader whatsappHref={whatsappHref} requestProps={requestProps} />

      <main className="hlt-journey">
        <section id="home" className="hlt-journey-hero" style={{ "--journey-hero-img": `url(${heroImage})` }}>
          {journeyBannerAlts[heroImage] && (
            <img className="hlt-journey-hero-alt" src={heroImage} alt={journeyBannerAlts[heroImage]} />
          )}
          <div className="hlt-journey-hero-main">
            <div className="hlt-container">
              <div className="hlt-journey-hero-content" ref={heroContentRef}>
                <h1>
                  <span className="hlt-journey-eyebrow">{journey.eyebrow}</span>{" "}
                  <span className="hlt-journey-title">
                    <span className="hlt-journey-title-origin">{journey.titlePrefix}</span>{" "}
                    <span className="hlt-journey-title-to">To</span>{" "}
                    <span className="hlt-journey-title-accent" style={{ "--dest-len": journey.name.length }}>
                      {journey.name}
                    </span>
                  </span>
                </h1>
                <p className="hlt-journey-lead">{journey.intro}</p>
                <div className="hlt-journey-actions">
                  <a className="hlt-btn hlt-btn-gold" href={whatsappHref} target="_blank" rel="noopener noreferrer" {...waCta("hero", "whatsapp_route_hero")}>
                    <WhatsAppIcon />
                    {/* Hero landing chỉ còn một nút WhatsApp (bỏ Request Availability, 19/12/2026). */}
                    <span>Get A Quote On WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="hlt-journey-hero-facts">
            <div className="hlt-container">
              <div className="hlt-journey-facts">
                {facts.map(([icon, label, value, note]) => (
                  <div className="hlt-journey-fact" key={label}>
                    <img className="hlt-journey-fact-icon" src={icon} alt="" />
                    <div>
                      <span>{label}</span>
                      <strong>{value}</strong>
                      <small>{note}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="overview" className="hlt-journey-section hlt-journey-transit-section">
          <div className="hlt-container">
            <div className="hlt-journey-heading hlt-journey-heading-lined">
              <h2>{journey.transitTitle}</h2>
              <p className="hlt-journey-sub">
                {journey.transitLeadLines.map((line, index) => (
                  <React.Fragment key={line}>
                    {index > 0 && <br />}
                    {line}
                  </React.Fragment>
                ))}
              </p>
            </div>

            <div className="hlt-journey-transit">
              <article className="hlt-journey-point">
                <p className="hlt-journey-point-label">Pick-up in</p>
                <div className="hlt-journey-point-row">
                  <img className="hlt-journey-point-icon" src={journeyIconBySlug[journey.originIconSlug] || journeyPickupIconUrl} alt="" />
                  <div className="hlt-journey-point-info">
                    <div className="hlt-journey-point-name">{journey.originShort}</div>
                    <small>{journey.originNote}</small>
                  </div>
                </div>
              </article>

              <div className="hlt-journey-path" aria-hidden="true">
                <span className="hlt-journey-path-line is-start" />
                <span className="hlt-journey-path-car">
                  <img src={journeyPathCarIconUrl} alt="" />
                </span>
                <span className="hlt-journey-path-line is-end" />
              </div>

              <article className="hlt-journey-point">
                <p className="hlt-journey-point-label">Drop-off in</p>
                <div className="hlt-journey-point-row">
                  <img className="hlt-journey-point-icon" src={journeyIconBySlug[slug]} alt="" />
                  <div className="hlt-journey-point-info">
                    <div className="hlt-journey-point-name">{journey.name}</div>
                    <small>{journey.dropoffNote}</small>
                  </div>
                </div>
              </article>
            </div>

            <div className="hlt-journey-features">
              {journey.features.map(([icon, title, text]) => (
                <article key={title} className="hlt-journey-feature-col">
                  <LineIcon type={icon} className="hlt-journey-feature-icon" />
                  <div className="hlt-journey-feature-text">
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="vehicles" className="hlt-journey-section hlt-journey-vehicles">
          <div className="hlt-container">
            <div className="hlt-journey-heading hlt-journey-heading-lined">
              <h2>Our Vehicles</h2>
            </div>
            <div className="hlt-fleet-grid">
              {fleetItems.map((vehicle) => (
                <article className="hlt-fleet-card" key={vehicle.name}>
                  <div className="hlt-fleet-img">
                    <img src={fleetImages[vehicle.image]} alt={vehicle.alt} />
                  </div>
                  <div className="hlt-fleet-body">
                    <h3>{vehicle.name}</h3>
                    <div className="hlt-fleet-specs">
                      {vehicle.specs.map((spec) => {
                        const journeySpec = vehicle.image === "limoLux" && spec === "Spacious" ? "Recommended" : spec;
                        return (
                          <span key={spec}>
                            {journeyVehicleSpecIcons[journeySpec]
                              ? <img src={journeyVehicleSpecIcons[journeySpec]} alt="" data-no-skeleton />
                              : <FleetSpecIcon spec={journeySpec} />}
                            {journeySpec}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <p className="hlt-journey-vehicle-note">
              <LineIcon type="carCheck" className="hlt-journey-vehicle-note-icon" />
              Hoang Luxury Travel directly manages our own fleet and team of professional drivers to ensure consistent service quality.
            </p>
          </div>
        </section>

        <section id="pricing" className="hlt-journey-section hlt-journey-options">
          <div className="hlt-container">
            {/* "Choose Your Route" theo mẫu PC + mobile 19/12/2026: 4 tuyến nối tỉnh từ
                Sa Pa, thẻ Sa Pa – Hạ Long tô đậm ở ô thứ 3, không hiện giá. Thẻ không
                dẫn đi đâu (landing không link sang trang khác). */}
            <div className="hlt-journey-heading hlt-journey-heading-lined">
              <h2 style={{ "--title-len": "Choose Your Route".length }}>Choose Your Route</h2>
              <p className="hlt-journey-sub">Travel seamlessly between Northern Vietnam&rsquo;s most beautiful destinations.</p>
            </div>

            <div className="hlt-journey-options-grid lp-route-grid">
              {routeCards.map((item) => {
                const isCurrent = item.id === "ha-long";
                return (
                  <article className={`hlt-journey-option hlt-journey-intercity-card lp-route-card${isCurrent ? " is-featured" : ""}`} key={item.id}>
                    {isCurrent && <span className="hlt-journey-option-badge">Popular Route</span>}
                    <img className="hlt-journey-intercity-icon" src={journeyIconBySlug[item.id]} alt="" data-no-skeleton />
                    <span className="lp-route-rule" aria-hidden="true" />
                    <div className="lp-route-text">
                      <h3>{item.title}</h3>
                      <span className="lp-option-divider" aria-hidden="true" />
                      <p>One-way transfer</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="hlt-journey-options-actions">
              <a className="hlt-btn hlt-btn-gold" href={whatsappHref} target="_blank" rel="noopener noreferrer" {...waCta("pricing", "whatsapp_route_pricing")}>
                <WhatsAppIcon />
                {/* Điện thoại ghi ngắn hơn theo mẫu mobile 19/12/2026 (landing.css). */}
                <span className="lp-label-desktop">Get A Quote On WhatsApp</span>
                <span className="lp-label-mobile">Get A Quote On WhatsApp</span>
              </a>
            </div>
          </div>
        </section>

        <section
          id="experience"
          className="hlt-journey-section hlt-journey-experience"
          style={{ "--journey-experience-bg": `url(${servicesBackgroundUrl})` }}
        >
          <div className="hlt-container">
            <div className="hlt-journey-heading hlt-journey-heading-lined is-light">
              <h2>Journey Experience</h2>
            </div>

            <div className="hlt-journey-experience-grid">
              {/* Giống landing Sapa: bộ thẻ nối tỉnh (Door-to-Door), không có thẻ đón ở sân bay. */}
              {journeyExperienceCity.map(([title, text], index) => (
                <article className="hlt-journey-experience-card" key={title}>
                  <img src={journeyExperienceCityImages[index]} alt={journeyExperienceCityImageAlts[index]} loading="lazy" />
                  <div className="hlt-journey-experience-body">
                    <h3>{title}</h3>
                    <p>
                      {Array.isArray(text)
                        ? text.map((line, lineIndex) => (
                            <React.Fragment key={line}>
                              {lineIndex > 0 && <br />}
                              {line}
                            </React.Fragment>
                          ))
                        : text}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div className="hlt-journey-xstats">
              {journeyExperienceStats.map(([icon, value, label]) => (
                <div className="hlt-journey-xstat" key={label}>
                  <LineIcon type={icon} className="hlt-journey-xstat-icon" />
                  <div>
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="highlights" className="hlt-journey-section hlt-journey-details">
          <div className="hlt-container">
            <div className="hlt-journey-heading hlt-journey-heading-lined">
              <h2>Service Highlights</h2>
            </div>
            <div className="hlt-journey-highlights">
              {journeyHighlights.map(([icon, text]) => (
                <div className="hlt-journey-highlight" key={text}>
                  <LineIcon type={icon} className="hlt-journey-highlight-icon" />
                  <span>{text}</span>
                </div>
              ))}
            </div>

            <div id="faq" className="hlt-jfaq-section">
              <div className="hlt-journey-heading hlt-journey-heading-lined">
                <h2>Frequently Asked Questions</h2>
              </div>

              <div className="hlt-jfaq-grid">
                {journeyFaq.map(([question, answer, faqId]) => {
                  const faq = faqDetailsProps(faqId, { pageType: "route_detail", routeId });
                  return (
                    <details key={question} className="hlt-jfaq-item" {...faq.details}>
                      <summary className="hlt-jfaq-summary" {...faq.summary}>
                        <h3 className="hlt-jfaq-q">{question}</h3>
                        <span className="hlt-jfaq-plus" aria-hidden="true">+</span>
                      </summary>
                      <div className="hlt-jfaq-answer">
                        {/* Trang gốc nhắc "click Booking"; trên landing là nút Request Availability. */}
                        <p>{answer.replace("click Booking and fill in", "click Request Availability and fill in")}</p>
                      </div>
                    </details>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* PC: dải CTA và footer chung một nền núi (mẫu 19/12/2026), xem .lp-cta-footer trong landing.css.
          id="about": mục About trên menu dừng đúng đầu nền xanh này. */}
      <div id="about" className="lp-cta-footer">
      <section className="hlt-booking-showcase-footer hlt-journey-cta hlt-journey-cta-route" aria-labelledby="journey-cta-title">
        <img className="hlt-journey-cta-route-img" src={journeyCtaMountainsUrl} alt="" loading="lazy" decoding="async" data-no-skeleton />
        <span className="hlt-journey-cta-route-shade" aria-hidden="true" />
        <div className="hlt-container">
          <div className="hlt-journey-cta-route-inner">
            <header className="hlt-journey-cta-route-head">
              <h2 id="journey-cta-title" className="hlt-journey-cta-route-title">Ready To Start Your Journey?</h2>
              <p>Driver - Vehicle - Pick-up Time confirmed before departure.</p>
            </header>

            <ol className="hlt-journey-cta-steps">
              {bookingSteps.map(([num, title, text], index) => (
                <React.Fragment key={num}>
                  {index > 0 && (
                    <li className="hlt-journey-cta-arrow" aria-hidden="true">
                      <svg viewBox="0 0 32 12">
                        <path d="M1 6h29M24 1l6 5-6 5" />
                      </svg>
                    </li>
                  )}
                  <li className="hlt-journey-cta-step">
                    <h3 className="hlt-journey-cta-step-heading">
                      <span className="hlt-journey-cta-step-num">{num}</span>
                      <span className="hlt-seo-sep">. </span>
                      <span className="hlt-journey-cta-step-title">{title}</span>
                    </h3>
                    <small>{text}</small>
                  </li>
                </React.Fragment>
              ))}
            </ol>

            <div className="hlt-journey-cta-route-actions">
              <a className="hlt-btn hlt-btn-gold" href={whatsappHref} target="_blank" rel="noopener noreferrer" {...waCta("bottom_cta", "whatsapp_route_bottom_cta")}>
                <RouteCtaWhatsAppIcon />
                Get A Quote On WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <LandingFooter whatsappHref={whatsappHref} requestProps={requestProps} />
      </div>

      <RequestAvailabilityModal
        open={request.open}
        initialOption={request.option}
        onClose={closeRequest}
        whatsappHref={whatsappHref}
      />
    </div>
  );
}
