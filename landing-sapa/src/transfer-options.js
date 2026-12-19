import { journeys } from "../../src/config/journeys.js";

/* 4 lựa chọn của tuyến Hà Nội – Sa Pa. Giá lấy thẳng từ config của website chính
   (journeys.sapa.optionPrices), nên landing luôn khớp bảng giá trang tuyến.
   journeyType phải nằm trong JOURNEY_TYPES của Google Apps Script. */
const prices = journeys.sapa.optionPrices;
const packageTitle = journeys.sapa.packageTitle; // "3 Days 2 Nights"

export const transferOptions = [
  {
    id: "one-way",
    icon: "car",
    cardTitle: "One-Way Transfer",
    formTitle: "One-way transfer",
    journeyType: "One-way",
    price: prices[0].vnd,
    usd: prices[0].usd,
    needsReturn: false,
  },
  {
    id: "round-trip",
    icon: "roundTrip",
    cardTitle: "Round Trip",
    formTitle: "Round trip",
    journeyType: "Round Trip",
    price: prices[1].vnd,
    usd: prices[1].usd,
    needsReturn: true,
  },
  {
    id: "multi-day",
    icon: "calendar",
    cardTitle: "3 Days, 2 Nights", // theo mẫu bảng giá 19/12/2026
    formTitle: packageTitle.replace(/ (Days?|Nights?)/g, (word) => word.toLowerCase()),
    journeyType: "Multi-day",
    price: prices[2].vnd,
    usd: prices[2].usd,
    needsReturn: true,
    featured: true,
  },
  {
    id: "personalized",
    icon: "routePins",
    cardTitle: "Custom Itinerary",
    formTitle: "Personalized service",
    journeyType: "Custom Request",
    price: prices[3].vnd, // "Custom Quote" trên thẻ bảng giá
    formPrice: "Custom quote", // theo mẫu form
    usd: null,
    needsReturn: false,
  },
];

export const transferOptionById = Object.fromEntries(transferOptions.map((option) => [option.id, option]));
