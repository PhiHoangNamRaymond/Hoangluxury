import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { enforceLanguageGate } from "./language-gate.js";
import LandingPage from "./LandingPage.jsx";
// Dùng lại (chỉ đọc) tiện ích của website chính: GTM, nguồn khách, Data Layer CTA,
// khung xương ảnh, chống sao chép. Không sửa file nào ở ../../src.
import { captureBookingSource } from "../../src/config/booking-source.js";
import { setupGtm } from "../../src/lib/gtm.js";
import { routeIdFromJourneyKey, setupCtaTracking } from "../../src/lib/cta-tracking.js";
import { setupImageSkeletons } from "../../src/lib/image-skeleton.js";
import { setupContentProtection } from "../../src/lib/content-protection.js";
import "../../src/styles/index.css";
import "./landing.css";

// Ngôn ngữ trình duyệt tiếng Việt: chuyển sang /unavailable/, không nạp GTM,
// không vẽ trang.
if (!enforceLanguageGate()) {
  setupGtm();
  captureBookingSource();

  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <LandingPage />
    </StrictMode>,
  );

  setupCtaTracking({
    pageType: "route_detail",
    serviceType: "private_transfer",
    pageServiceType: "private_transfer",
    routeId: routeIdFromJourneyKey("sapa-to-ha-long"),
  });
  setupImageSkeletons();
  setupContentProtection(document, { enabled: true });
}
