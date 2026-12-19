import React from "react";
import ContentImage from "../ContentImage.jsx";
import useNearViewport from "../../hooks/useNearViewport.js";
import { fleetPhotoProps } from "../../config/home-responsive-images.js";
import {
  curatedMountainDecorationUrl,
  fleetImages,
  routeArtwork,
  routeViewAllButtonUrl,
  vietnamRoutesMapAlt,
  vietnamRoutesMapUrl,
} from "../../config/assets.js";
import { fleet as fleetItems, getJourneyPageUrl, popularRouteArtworkAlts, popularRoutes } from "../../data.js";
import { destinationCta } from "../../lib/cta-tracking.js";

export function FleetSpecIcon({ spec }) {
  const type = spec.toLowerCase();

  if (type.includes("seat")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="6" r="3" /><path d="M6 21v-2a6 6 0 0 1 12 0v2" /></svg>;
  }

  if (type.includes("premium")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3-4.6-4.5 6.4-.9L12 2.8Z" /></svg>;
  }

  if (type.includes("comfort")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 3.5C12 4 6.2 8.3 5.5 15.6c3.9.9 8-.3 10.7-3.2C18.8 9.7 20 6.5 20 3.5Z" /><path d="M4 20c2.2-4.2 5.5-7.1 10.2-9.2" /></svg>;
  }

  if (type.includes("electric")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13.5 2-8 11H12l-1.5 9 8-12H12l1.5-8Z" /></svg>;
  }

  if (type.includes("luxury")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7Z" /><path d="M5 21h14" /></svg>;
  }

  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="13" rx="2" /><path d="M9 7V4h6v3M4 12h16M10 12v2h4v-2" /></svg>;
}

export default function Fleet() {
  const [routesRef, routesNear] = useNearViewport();
  // Bản đồ trượt từ trái vào khi đã vào khung nhìn ~20% (yêu cầu 19/12/2026).
  const [mapRef, mapInView] = useNearViewport({ rootMargin: "0px 0px -20% 0px" });
  return (
    <section id="fleet" className="hlt-section hlt-fleet">
      <div className="hlt-container">
        <div className="hlt-fleet-heading">
          <h2><span className="hlt-fleet-kicker hlt-seo-kicker">Our Fleet<span className="hlt-seo-sep"> - </span></span><span className="hlt-seo-heading-main">Premium Vehicle Selection</span></h2>
          <div className="hlt-fleet-heading-ornament" />
        </div>

        <div className="hlt-fleet-grid">
          {fleetItems.map((vehicle) => (
            <article className="hlt-fleet-card" key={vehicle.name}>
              <h3>{vehicle.name}</h3>
              <div className="hlt-fleet-img">
                <ContentImage src={fleetImages[vehicle.image]} {...fleetPhotoProps(vehicle.image, fleetImages[vehicle.image])} alt={vehicle.alt} loading="lazy" decoding="async" />
              </div>
              <div className="hlt-fleet-body">
                <div className="hlt-fleet-specs">
                  {vehicle.specs.map((spec) => (
                    <span key={spec}>
                      <FleetSpecIcon spec={spec} />
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="hlt-fleet-divider" aria-hidden="true" />

        <div className="hlt-route-showcase" id="routes" ref={routesRef}>
          <img
            className="hlt-route-landscape-decoration"
            src={curatedMountainDecorationUrl}
            loading="lazy"
            alt=""
            aria-hidden="true"
          />

          <figure className={`hlt-route-map hlt-route-map--full-vietnam hlt-route-map--slide${mapInView ? " is-in" : ""}`} ref={mapRef}>
            {/* One full-country map for PC and mobile (requested 2026-10-31). */}
            <picture className="hlt-route-map-artwork">
              <img
                src={routesNear ? vietnamRoutesMapUrl : undefined}
                width="1665"
                height="2000"
                alt={vietnamRoutesMapAlt}
                loading="lazy"
                decoding="async"
              />
            </picture>
            <figcaption className="hlt-route-map-caption">
              <span>This is an illustrative travel map.</span>{" "}
              <span>Locations and distances are not shown to scale.</span>
            </figcaption>
          </figure>

          <div className="hlt-route-content">
            <div className="hlt-route-heading">
              <h2><span className="hlt-seo-kicker">Your Journey<span className="hlt-seo-sep"> - </span></span><span className="hlt-seo-heading-main">Private Transfer Routes</span></h2>
              <div className="hlt-route-heading-ornament" />
            </div>

            <div className="hlt-route-grid">
              {popularRoutes.map((route, index) => (
                <a
                  className="hlt-route-card"
                  key={route}
                  href={getJourneyPageUrl(route)}
                  {...destinationCta("routes_map", "route_map_card")}
                  aria-label={`Hanoi / Noi Bai to ${route}`}
                >
                  <span className="hlt-route-number">{String(index + 1).padStart(2, "0")}</span>
                  {routeArtwork[index] ? (
                    <span className="hlt-route-artwork">
                      <img src={routeArtwork[index]} alt={popularRouteArtworkAlts[index]} loading="lazy" decoding="async" />
                    </span>
                  ) : (
                    <span className="hlt-route-mountain" aria-hidden="true">
                      <svg viewBox="0 0 80 42">
                        <path d="M3 37 22 14l10 12L45 6l32 31H3Z" />
                        <path d="m16 37 14-16 10 10 9-12 16 18" />
                      </svg>
                    </span>
                  )}
                  <h3>Hanoi/Noi Bai to <span className="hlt-route-destination">{route === "Ha Long" ? "Halong" : route}</span></h3>
                  <span className="hlt-route-card-ornament" aria-hidden="true" />
                </a>
              ))}
            </div>

            {/* Desktop: Original Image Button */}
            <a
              className="hlt-route-cta hlt-route-cta-image"
              href="/routes/"
              aria-label="View All Routes"
            >
              <img src={routeViewAllButtonUrl} alt="" loading="lazy" />
            </a>

            {/* Mobile: Styled Nautical Compass Button */}
            <a
              className="hlt-route-cta hlt-route-cta-button"
              href="/routes/"
              aria-label="View All Routes"
            >
              <span className="hlt-route-cta-icon" aria-hidden="true">
                <svg viewBox="0 0 32 32">
                  <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  {/* Diagonal smaller points */}
                  <polygon points="16,16 14.8,11.2 16,8.5 17.2,11.2" fill="currentColor" transform="rotate(45 16 16)" />
                  <polygon points="16,16 14.8,11.2 16,8.5 17.2,11.2" fill="currentColor" transform="rotate(135 16 16)" />
                  <polygon points="16,16 14.8,11.2 16,8.5 17.2,11.2" fill="currentColor" transform="rotate(225 16 16)" />
                  <polygon points="16,16 14.8,11.2 16,8.5 17.2,11.2" fill="currentColor" transform="rotate(315 16 16)" />
                  {/* Main 4 points */}
                  <polygon points="16,4 14.2,13.8 16,16" fill="currentColor" />
                  <polygon points="16,4 17.8,13.8 16,16" fill="currentColor" opacity="0.82" />
                  <polygon points="16,28 14.2,18.2 16,16" fill="currentColor" />
                  <polygon points="16,28 17.8,18.2 16,16" fill="currentColor" opacity="0.82" />
                  <polygon points="28,16 18.2,14.2 16,16" fill="currentColor" opacity="0.82" />
                  <polygon points="28,16 18.2,17.8 16,16" fill="currentColor" />
                  <polygon points="4,16 13.8,14.2 16,16" fill="currentColor" opacity="0.82" />
                  <polygon points="4,16 13.8,17.8 16,16" fill="currentColor" />
                </svg>
              </span>
              <span className="hlt-route-cta-label">VIEW ALL ROUTES</span>
              <span className="hlt-route-cta-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </span>
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
