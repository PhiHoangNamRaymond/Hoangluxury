import { approxUsd, formatVnd, intercityTransfers } from "../../src/config/journeys.js";

/* Lựa chọn của tuyến Sa Pa → Hạ Long (tuyến nối tỉnh). Website chính chỉ có giá
   1 chiều cho tuyến này (intercityTransfers, id "ha-long"), không có gói nhiều
   ngày như tuyến Hà Nội – Sa Pa, nên landing có 3 lựa chọn; 2 chiều và tuỳ chỉnh
   báo giá riêng. journeyType phải nằm trong JOURNEY_TYPES của Google Apps Script. */
const oneWayPrice = intercityTransfers.find((item) => item.id === "ha-long").price;

export const transferOptions = [
  {
    id: "one-way",
    icon: "car",
    cardTitle: "One-Way Transfer",
    formTitle: "One-way transfer",
    journeyType: "One-way",
    price: formatVnd(oneWayPrice),
    usd: approxUsd(oneWayPrice),
    needsReturn: false,
  },
  {
    id: "round-trip",
    icon: "roundTrip",
    cardTitle: "Round Trip",
    formTitle: "Round trip",
    journeyType: "Round Trip",
    price: "Custom Quote",
    formPrice: "Custom quote",
    usd: null,
    needsReturn: true,
  },
  {
    id: "personalized",
    icon: "routePins",
    cardTitle: "Custom Itinerary",
    formTitle: "Personalized service",
    journeyType: "Custom Request",
    price: "Custom Quote",
    formPrice: "Custom quote",
    usd: null,
    needsReturn: false,
  },
];

export const transferOptionById = Object.fromEntries(transferOptions.map((option) => [option.id, option]));
