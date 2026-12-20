// Dữ liệu cho các trang tuyến (/journey/<slug>/).
//
// QUAN TRỌNG: journeyExperienceStats là số liệu kinh doanh thật, hiển thị công
// khai và dùng chung cho mọi tuyến (lấy theo bản thiết kế khách gửi).
// `price` hiện không hiển thị trên trang (cột Rates dẫn tới Catalog) nhưng giữ
// lại để dùng khi cần; tuyến chưa có giá để `null`.

// Section Journey Experience: 4 thẻ ảnh (ảnh ghép trong JourneyPage.jsx). Mô tả
// dạng mảng: mỗi phần tử một dòng.
export const journeyExperience = [
  ["Smooth & Comfortable", "Nappa leather seats, spacious comfort, less motion sickness."],
  ["Personal Meet & Greet", "Your driver welcomes you at the airport with a clear name board."],
  ["Luggage Assistance", "Your driver helps load and arrange your luggage."],
  // Hai dòng theo khách (11/11/2026).
  ["Flexible Stops", ["Stop whenever you need", "ATM - Bank - Restroom - Coffee - Photos."]],
];

// Tuyến nối tỉnh (cityPickup) không đón ở sân bay: thẻ đón tận nơi thay cho
// cầm biển tên ở sảnh đến và đứng đầu; ảnh tương ứng ở journeyExperienceCityImages.
const [comfortCard, , luggageCard, stopsCard] = journeyExperience;
export const journeyExperienceCity = [
  ["Door-to-Door", "Private transfers directly from your pick-up point to your destination."],
  luggageCard,
  comfortCard,
  stopsCard,
];

// Dải số liệu dưới 4 thẻ Journey Experience. Icon là LineIcon.
export const journeyExperienceStats = [
  ["ratingStar", "4.9/5", "Guest Rating"],
  ["experiencedDriver", "8+ Years", "Driver Experience"],
  ["countriesGlobe", "20+", "Countries Served"],
  ["customerSupport", "24/7", "Customer Support"],
];

// Dải 4 điểm mạnh dưới hai thẻ đón / trả (theo ảnh mẫu). Icon là LineIcon.
export const journeyFeatures = [
  ["shield", "100% Private", "Your vehicle is reserved exclusively for you."],
  ["driver", "Professional Drivers", "Experienced, courteous and safety-focused."],
  ["flexibleDeparture", "Flexible Departure", "Depart at a time that suits your journey."],
  ["onTimePickup", "On-Time Pick-up", "Pick-up time confirmed before departure."],
];

// Dải "Service Highlights" (theo mẫu). Icon là LineIcon.
export const journeyHighlights = [
  ["politeService", "Polite & Reliable"],
  ["car", "Clean & Brand-new"],
  ["noExtraPickups", "No Extra Pick-Ups"],
  ["bottledWater", "Bottled Water"],
  ["musicOnRequest", "Music on Request"],
  ["allInclusivePricing", "All-Inclusive Pricing"],
];

// [câu hỏi, câu trả lời, faq_id]: faq_id cố định cho Data Layer H2-02 (hlt_faq_open);
// câu dùng chung với trang du thuyền (config/cruises.js) mang cùng mã.
export const journeyFaq = [
  [
    "How can I book and confirm my booking?",
    "You can book your private car with a driver through Hoang Luxury Travel in two simple ways: message us directly via WhatsApp for quick assistance and booking support, or click Booking and fill in your trip details. After receiving your request, our team will contact you to discuss your itinerary, confirm the details, and complete your private transfer booking. Your detailed trip information will be sent in a Booking Confirmation 48 hours before departure. Please review the details, then relax and enjoy your journey.",
    "booking_confirmation",
  ],
  [
    "Is the price all-inclusive? Are there any hidden fees?",
    "Yes, the quoted price includes everything in your agreed itinerary. Pricing depends on your route and specific needs. Our prices are transparent, with no hidden fees. If you request additional services outside the agreed itinerary, we’ll explain any extra charges in advance and only apply them with your approval.",
    "all_inclusive_pricing",
  ],
  [
    "Will I be charged extra if my pickup time changes or my flight is delayed?",
    "No. If your pickup time changes or your flight is delayed, we will adjust your pickup accordingly, and your driver will wait at no extra charge. Just let us know as soon as possible so our team can make the arrangements.",
    "pickup_flight_delay",
  ],
  [
    "There are 5 of us with 6 large suitcases. Will there be enough space in the car?",
    "Don’t worry. If you need more space, we’ll arrange a private car for your luggage so everyone can sit comfortably throughout the journey. Just let us know in advance how many people are travelling, along with the number and size of your suitcases, so we can have everything ready for you.",
    "luggage_capacity",
  ],
  [
    "Can we make flexible stops along the way?",
    "Yes, of course. During your private transfer, you can stop along the way for a restroom break, coffee, sightseeing, or photos. We are happy to make flexible stops whenever possible, as long as the location is safe and legally permitted for stopping or parking.",
    "flexible_stops",
  ],
  [
    "Do I need to pay a deposit? What payment methods do you accept?",
    "You don’t need to pay anything before your trip. After you arrive at your destination, you can pay 100% of the total amount directly to your driver. We offer flexible payment options, including cash and card payments. If you choose to pay by card, a 3% processing fee applies for international card payments.",
    "payment_deposit",
  ],
  [
    "Can you plan a personalized itinerary? How many hours are included in your full-day local car service?",
    "Yes. We can help plan a personalized itinerary around your schedule and travel preferences, with useful local tips. If needed, we can also assist with restaurant and attraction reservations. If you already have your own itinerary, we are happy to review it free of charge and advise you on routes, travel times, traffic conditions, and whether your travel plan is practical in Vietnam. For our local service, there is no fixed hourly limit. Your private driver will be with you from early morning until late evening, taking you wherever you’d like to go, as long as the places you wish to visit are accessible by car.",
    "custom_itinerary",
  ],
  [
    "Do your drivers speak English?",
    "Our professional drivers can communicate in basic English. If you need any additional help during your private transfer, you can contact us anytime via WhatsApp. Our English-speaking support team is available 24/7 to assist you throughout your journey.",
    "driver_english",
  ],
];

/* Bảng giá tuyến Hanoi to… (VND, cập nhật 11/2026). USD quy đổi theo
   26.000 VND/USD, làm tròn tới đô - cùng tỉ giá mẫu khách duyệt
   (3,900,000 VND ≈ $150). */
export const VND_PER_USD = 26000;
export const formatVnd = (amount) => `${amount.toLocaleString("en-US")} VND`;
export const approxUsd = (amount) => `≈ $${Math.round(amount / VND_PER_USD)} USD`;
const priceTag = (amount) => ({ vnd: formatVnd(amount), usd: approxUsd(amount) });

/* pricing: [giá 1 chiều, giá 2 chiều, tên gói bán chính, giá gói]. Hiện dưới
   tên 4 thẻ "Choose Your … Journey"; gói tuỳ chỉnh ghi "Custom Quote" vì báo
   giá theo từng hành trình. */
const privateTransferPage = (destination, travelTime, [oneWay, roundTrip, packageTitle, packagePrice]) => ({
  origin: "Hanoi",
  destination,
  packageTitle,
  optionPrices: [priceTag(oneWay), priceTag(roundTrip), priceTag(packagePrice), { vnd: "Custom Quote" }],
  seoTitle: `Hanoi To ${destination} Private Transfer | HOANG LUXURY TRAVEL`,
  metaDescription:
    `Book a Hanoi to ${destination} private transfer with a professional driver. Enjoy a private car, door-to-door pickup, flexible stops, transparent pricing and 24/7 WhatsApp support`,
  eyebrow: "Private Transfer",
  intro:
    `Hoang Luxury Travel provides private transfers from Hanoi/Noi Bai Airport to ${destination} for international travelers who prefer privacy, comfort, safety and save time.`,
  secondaryActionLabel: "View Catalog",
  secondaryActionHref: "/catalog/",
  transitTitle: "Your Time. Your Space. Your Journey.",
  transitLeadLines: [
    `Private car from Hanoi or Noi Bai Airport to ${destination}.`,
    "Door-to-door with your own driver and a journey designed around you.",
  ],
  features: [
    ["shield", "100% Private", "No shared passengers and no multiple pick-ups."],
    ["driver", "Professional Drivers", "Experienced, courteous and safety-focused."],
    ["flexibleDeparture", "Flexible Departure", "Depart at a time that suits your journey."],
    ["onTimePickup", "Pick-up On Time", "Your driver will arrive 15 minutes early."],
  ],
  heroFacts: {
    route: [`Hanoi / Noi Bai Airport ↔ ${destination}`, "Available in both directions"],
    time: [`Approx. ${travelTime}`, "Depending on traffic"],
    vehicle: ["Limo G-Lux", "Clean & Spacious"],
    rates: ["Transparent All-Inclusive Pricing", "Cash & Card"],
  },
});

/* Dải "Choose Your Route" trên các trang tuyến nối tỉnh, thay cho
   4 gói của trang Hanoi to…. Giá 1 chiều (VND, cập nhật 11/2026). Mỗi trang
   khai `intercityId` để tô xanh đậm thẻ của chính tuyến đó; Ha Long ↔ Sa Pa và
   Ninh Binh ↔ Sa Pa và Mu Cang Chai ↔ Sa Pa dùng chung một thẻ cho cả hai chiều, trang chiều ngược khai
   thêm `intercityTitle` để thẻ tô đậm ghi đúng chiều của trang. */
export const intercityTransfers = [
  {
    id: "ha-long",
    title: "Sapa – Ha Long",
    price: 6_700_000,
    unit: "Per one-way transfer",
    routeKey: "sapa-to-ha-long",
  },
  {
    id: "ninh-binh",
    title: "Sapa – Ninh Binh",
    price: 6_000_000,
    unit: "Per one-way transfer",
    routeKey: "sapa-to-ninh-binh",
  },
  {
    id: "ha-giang",
    title: "Sapa – Ha Giang",
    price: 3_900_000,
    unit: "Per one-way transfer",
    routeKey: "sapa-to-ha-giang",
  },
  {
    id: "mu-cang-chai",
    title: "Sapa – Mu Cang Chai",
    price: 3_900_000,
    unit: "Per one-way transfer",
    routeKey: "sapa-to-mu-cang-chai",
  },
];

/* Tuyến nối tỉnh (không xuất phát từ Hà Nội). Cùng bố cục trang với tuyến
   Hanoi to…, chỉ đổi điểm đón. */
const cityTransferPage = (origin, destination, travelTime) => ({
  origin,
  destination,
  seoTitle: `${origin} To ${destination} Private Transfer | HOANG LUXURY TRAVEL`,
  metaDescription:
    `Book a ${origin} to ${destination} private transfer with a professional driver. Private car, door-to-door pickup, flexible stops, transparent pricing and 24/7 WhatsApp support`,
  eyebrow: "Private Transfer",
  intro:
    `Hoang Luxury Travel provides private transfers from ${origin} to ${destination} for international travelers who prefer privacy, comfort and safety.`,
  secondaryActionLabel: "View Catalog",
  secondaryActionHref: "/catalog/",
  transitTitle: "Your Time. Your Space. Your Journey.",
  transitLeadLines: [
    `Private car from ${origin} to ${destination}.`,
    "Door-to-door with your own driver and a journey designed around you.",
  ],
  features: [
    ["shield", "100% Private", "No shared passengers and no multiple pick-ups."],
    ["driver", "Professional Drivers", "Experienced, courteous and safety-focused."],
    ["flexibleDeparture", "Flexible Departure", "Depart at a time that suits your journey."],
    ["onTimePickup", "Pick-up On Time", "Your driver will arrive 15 minutes early."],
  ],
  heroFacts: {
    route: [`${origin} ↔ ${destination}`, "Available in both directions"],
    time: [`Approx. ${travelTime}`, "Depending on traffic"],
    vehicle: ["Limo G-Lux", "Clean & Spacious"],
    rates: ["Transparent All-Inclusive Pricing", "Cash & Card"],
  },
  leadIn:
    `Enjoy a seamless, private journey from ${origin} to ${destination}, with comfort, safety, and peace of mind every step of the way.`,
  routeLabel: `${origin} ↔ ${destination}`,
  durationNote: "approx.",
  price: null,
  /* Không xuất phát từ sân bay: JourneyPage đổi thẻ "Personal Meet & Greet"
     thành "Door-to-Door", kèm ảnh đón tại khách sạn. */
  cityPickup: true,
});

const sapaJourney = {
  name: "Sapa",
  titleAccent: "TO SAPA",
  ...privateTransferPage("Sapa", "5 – 5.5 hours", [4_300_000, 8_200_000, "3 Days 2 Nights", 10_000_000]),
  seoTitle: "Hanoi To Sapa Private Transfer | Hoang Luxury Travel",
  metaDescription: "Private car service from Hanoi/ Noi Bai Airport to Sapa. Enjoy door-to-door service, flexible stops and 24/7 support. Hotline (+84) 839779888",
  leadIn:
    "Enjoy a seamless, private journey from Hanoi or Noi Bai International Airport to Sapa, with comfort, safety, and peace of mind every step of the way.",
  routeLabel: "Hanoi ↔ Sapa",
  distance: "315 - 330 km",
  duration: "5 - 5.5 hours",
  durationNote: "approx.",
  price: "From 3,300,000 VND",
  dropoffNote: "Hotels, Resorts or Town Center",
  badgeIcon: "mountain",
};

export const journeys = {
  // Giữ URL cũ hoạt động cho các liên kết đã được chia sẻ trước đây.
  sapa: sapaJourney,
  "ha-giang": {
    name: "Ha Giang",
    titleAccent: "TO HA GIANG",
    ...privateTransferPage("Ha Giang", "5 – 5.5 hours", [4_100_000, 7_800_000, "4 Days 3 Nights", 11_400_000]),
    seoTitle: "Hanoi To Ha Giang Private Transfer | Hoang Luxury Travel",
    metaDescription: "Travel from Hanoi to Ha Giang by private car with luxury service at Hoang Luxury Travel. 100% private, professional driver, late-model vehicles and get 24/7 WhatsApp support.",
    leadIn:
      "Enjoy a seamless, private journey from Hanoi or Noi Bai International Airport to Ha Giang, with comfort, safety, and peace of mind every step of the way.",
    routeLabel: "Hanoi ↔ Ha Giang",
    distance: "280 - 310 km",
    duration: "5 - 5.5 hours",
    durationNote: "approx.",
    price: null,
    dropoffNote: "Hotels, Homestays or City Center",
    badgeIcon: "mountain",
  },
  "ninh-binh": {
    name: "Ninh Binh",
    titleAccent: "TO NINH BINH",
    ...privateTransferPage("Ninh Binh", "1.5 – 2 hours", [2_500_000, 4_800_000, "2 Days 1 Night", 5_800_000]),
    seoTitle: "Hanoi To Ninh Binh Private Transfer | Hoang Luxury Travel",
    metaDescription: "Book a Hanoi to Ninh Binh private transfer with Hoang Luxury Travel. Enjoy a comfortable private car, no shared passengers and flexible payments.",
    leadIn:
      "Enjoy a seamless, private journey from Hanoi or Noi Bai International Airport to Ninh Binh, with comfort, safety, and peace of mind every step of the way.",
    routeLabel: "Hanoi ↔ Ninh Binh",
    distance: "95 - 110 km",
    duration: "1.5 - 2 hours",
    durationNote: "approx.",
    price: null,
    dropoffNote: "Hotels, Resorts or Tam Coc area",
    badgeIcon: "mountain",
  },
  "ha-long": {
    popularOption: "round-trip", // Most Popular ở thẻ Round Trip (cùng màu xanh như các trang khác, 19/12/2026)
    name: "Ha Long",
    titleAccent: "TO HA LONG",
    ...privateTransferPage("Ha Long", "2.5 – 3 hours", [2_800_000, 5_300_000, "2 Days 1 Night", 6_300_000]),
    seoTitle: "Hanoi To Halong Bay Private Transfer | Hoang Luxury Travel",
    metaDescription: "Hanoi to Halong Bay private car with pickup and drop-off at your location. Professional drivers, save time and all-inclusive pricing.",
    leadIn:
      "Enjoy a seamless, private journey from Hanoi to Ha Long International Airport or Ha Long with comfort, safety, and peace of mind at every step of the way.",
    routeLabel: "Hanoi ↔ Ha Long",
    distance: "150 - 165 km",
    duration: "2.5 - 3 hours",
    durationNote: "approx.",
    price: "From 2,000,000 VND",
    dropoffNote: "Hotels, Resorts or Town Center",
    badgeIcon: "bay",
  },
  "cat-ba": {
    popularOption: "round-trip", // Most Popular ở thẻ Round Trip (cùng màu xanh như các trang khác, 19/12/2026)
    name: "Cat Ba",
    titleAccent: "TO CAT BA",
    ...privateTransferPage("Cat Ba", "3.5 – 4.5 hours", [3_000_000, 5_700_000, "3 Days 2 Nights", 7_500_000]),
    seoTitle: "Hanoi To Cat Ba Private Transfer | Hoang Luxury Travel",
    metaDescription: "Hanoi to Cat Ba Island private transfer on your schedule. Transparent All-Inclusive Pricing. Cash and cards accepted. Hotline (+84) 839779888",
    leadIn:
      "Enjoy a seamless, private journey from Hanoi or Noi Bai International Airport to Cat Ba Island, with comfort, safety, and peace of mind every step of the way.",
    routeLabel: "Hanoi ↔ Cat Ba",
    distance: "150 - 170 km",
    duration: "3.5 - 4.5 hours",
    durationNote: "approx.",
    price: null,
    dropoffNote: "Hotels, Resorts or Town Center",
    badgeIcon: "bay",
  },
  "cao-bang": {
    name: "Cao Bang",
    titleAccent: "TO CAO BANG",
    ...privateTransferPage("Cao Bang", "6 – 6.5 hours", [4_100_000, 7_800_000, "3 Days 2 Nights", 9_600_000]),
    seoTitle: "Hanoi To Cao Bang Private Transfer | Hoang Luxury Travel",
    metaDescription: "Hanoi to Cao Bang private transfer with Hoang Luxury Travel. Know your vehicle and driver before departure, with reliable pickup at the agreed time.",
    leadIn:
      "Enjoy a seamless, private journey from Hanoi or Noi Bai International Airport to Cao Bang, with comfort, safety, and peace of mind every step of the way.",
    routeLabel: "Hanoi ↔ Cao Bang",
    distance: "280 - 300 km",
    duration: "6 - 6.5 hours",
    durationNote: "approx.",
    price: null,
    dropoffNote: "Hotels, Homestays or Ban Gioc Area",
    badgeIcon: "mountain",
  },
  "mu-cang-chai": {
    name: "Mu Cang Chai",
    titleAccent: "TO MU CANG CHAI",
    ...privateTransferPage("Mu Cang Chai", "6 – 6.5 hours", [4_200_000, 8_000_000, "3 Days 2 Nights", 9_800_000]),
    seoTitle: "Hanoi To Mu Cang Chai Private Transfer | Hoang Luxury Travel",
    metaDescription: "Enjoy the scenery on your Hanoi to Mu Cang Chai private car journey. Add photo stops along the way and make the mountain drive part of your experience.",
    leadIn:
      "Enjoy a seamless, private journey from Hanoi or Noi Bai International Airport to Mu Cang Chai, with comfort, safety, and peace of mind every step of the way.",
    routeLabel: "Hanoi ↔ Mu Cang Chai",
    distance: "280 - 310 km",
    duration: "6 - 6.5 hours",
    durationNote: "approx.",
    price: null,
    dropoffNote: "Hotels, Resorts or Terraced Valleys",
    badgeIcon: "mountain",
  },
  "moc-chau": {
    name: "Moc Chau",
    titleAccent: "TO MOC CHAU",
    ...privateTransferPage("Moc Chau", "4 – 5 hours", [2_900_000, 5_500_000, "3 Days 2 Nights", 7_300_000]),
    seoTitle: "Hanoi To Moc Chau Private Transfer | Hoang Luxury Travel",
    metaDescription: "Make your Hanoi to Moc Chau private transfer fit your plans. Hoang Luxury Travel helps you arrange a custom itinerary around the places you want to visit.",
    leadIn:
      "Enjoy a seamless, private journey from Hanoi or Noi Bai International Airport to Moc Chau, with comfort, safety, and peace of mind every step of the way.",
    routeLabel: "Hanoi ↔ Moc Chau",
    distance: "190 - 210 km",
    duration: "4 - 5 hours",
    durationNote: "approx.",
    price: null,
    dropoffNote: "Hotels, Resorts or Farmstay Areas",
    badgeIcon: "mountain",
  },
  "ta-xua": {
    name: "Ta Xua",
    titleAccent: "TO TA XUA",
    ...privateTransferPage("Ta Xua", "5 – 5.5 hours", [3_300_000, 6_300_000, "3 Days 2 Nights", 8_100_000]),
    seoTitle: "Hanoi To Ta Xua Private Transfer | Hoang Luxury Travel",
    metaDescription: "Hanoi to Ta Xua private car with reliable and luxury service. You can stop whenever you need, direct door-to-door and professional drivers.",
    leadIn:
      "Enjoy a seamless, private journey from Hanoi or Noi Bai International Airport to Ta Xua, with comfort, safety, and peace of mind every step of the way.",
    routeLabel: "Hanoi ↔ Ta Xua",
    distance: "200 - 240 km",
    duration: "5 - 5.5 hours",
    durationNote: "approx.",
    price: null,
    dropoffNote: "Hotels, Homestays or Town Center",
    badgeIcon: "mountain",
  },
  /* ----- Tuyến mới: Pu Luong và các tuyến nối tỉnh -----
     Quãng đường và thời gian đã được chủ xe xác nhận ngày 10/10/2026. */
  "pu-luong": {
    popularOption: "round-trip", // Most Popular ở thẻ Round Trip (cùng màu xanh như các trang khác, 19/12/2026)
    name: "Pu Luong",
    titleAccent: "TO PU LUONG",
    ...privateTransferPage("Pu Luong", "4 – 5 hours", [2_900_000, 5_500_000, "3 Days 2 Nights", 7_300_000]),
    seoTitle: "Hanoi To Pu Luong Private Transfer | Hoang Luxury Travel",
    metaDescription: "A comfortable Hanoi to Pu Luong private car, ideal for families and senior travelers. Settle into spacious seats and arrive ready to enjoy your peaceful retreat.",
    leadIn:
      "Enjoy a seamless, private journey from Hanoi or Noi Bai International Airport to Pu Luong, with comfort, safety, and peace of mind every step of the way.",
    routeLabel: "Hanoi ↔ Pu Luong",
    distance: "160 - 190 km",
    duration: "4 - 5 hours",
    durationNote: "approx.",
    price: null,
    dropoffNote: "Hotels, Resorts or Homestay Valleys",
    badgeIcon: "mountain",
  },
  "sapa-to-ha-long": {
    name: "Ha Long",
    titleAccent: "TO HA LONG",
    titlePrefix: "Sapa",
    ...cityTransferPage("Sapa", "Ha Long", "7 – 8 hours"),
    seoTitle: "Sapa To Halong Bay Private Transfer | Hoang Luxury Travel",
    metaDescription: "The Sapa to Halong Bay private car service from Hoang Luxury Travel can save your time, flexible itinerary, easy booking via 24/7 support Whatsapp.",
    intercityId: "ha-long",
    originLabel: "Sapa",
    originShort: "Sapa",
    originNote: "Hotels, Resorts or Town Center",
    originIconSlug: "sapa",
    distance: "470 - 490 km",
    duration: "7 - 8 hours",
    dropoffNote: "Hotels, Resorts or Cruise Harbour",
    badgeIcon: "bay",
  },
  "sapa-to-ninh-binh": {
    name: "Ninh Binh",
    titleAccent: "TO NINH BINH",
    titlePrefix: "Sapa",
    ...cityTransferPage("Sapa", "Ninh Binh", "7 – 7.5 hours"),
    seoTitle: "Sapa To Ninh Binh Private Transfer | Hoang Luxury Travel",
    metaDescription: "Sapa to Ninh Binh with a driver is a long trip. Hoang Luxury travel always supports 24/7 via Whatsapp through your journey and saves time.",
    intercityId: "ninh-binh",
    originLabel: "Sapa",
    originShort: "Sapa",
    originNote: "Hotels, Resorts or Town Center",
    originIconSlug: "sapa",
    distance: "400 - 415 km",
    duration: "7 - 7.5 hours",
    dropoffNote: "Hotels, Resorts or Tam Coc area",
    badgeIcon: "mountain",
  },
  "sapa-to-ha-giang": {
    name: "Ha Giang",
    titleAccent: "TO HA GIANG",
    titlePrefix: "Sapa",
    ...cityTransferPage("Sapa", "Ha Giang", "5.5 hours"),
    seoTitle: "Sapa To Ha Giang Private Transfer | Hoang Luxury Travel",
    metaDescription: "Book a Sapa to Ha Giang private car to experience door-to-door transport service with the private, 100% private, no passengers, no multiple pick-ups",
    intercityId: "ha-giang",
    originLabel: "Sapa",
    originShort: "Sapa",
    originNote: "Hotels, Resorts or Town Center",
    originIconSlug: "sapa",
    distance: "230 - 250 km",
    duration: "5.5 hours",
    dropoffNote: "Hotels, Homestays or City Center",
    badgeIcon: "mountain",
  },
  "sapa-to-mu-cang-chai": {
    name: "Mu Cang Chai",
    titleAccent: "TO MU CANG CHAI",
    titlePrefix: "Sapa",
    ...cityTransferPage("Sapa", "Mu Cang Chai", "3.5 – 4.5 hours"),
    seoTitle: "Sapa To Mu Cang Chai Private Transfer | Hoang Luxury Travel",
    metaDescription: "Experiencing private cars from Sapa to Mu Cang Chai with on-time pick up, flexible departure and always ready to support 24/7 via Whatsapp.",
    intercityId: "mu-cang-chai",
    originLabel: "Sapa",
    originShort: "Sapa",
    originNote: "Hotels, Resorts or Town Center",
    originIconSlug: "sapa",
    distance: "140 - 170 km",
    duration: "3.5 - 4.5 hours",
    dropoffNote: "Hotels, Resorts or Terraced Valleys",
    badgeIcon: "mountain",
  },
  "ha-long-to-sapa": {
    name: "Sapa",
    titleAccent: "TO SAPA",
    titlePrefix: "Ha Long",
    ...cityTransferPage("Ha Long", "Sapa", "7 – 8 hours"),
    seoTitle: "Halong Bay To Sapa Private Transfer | Hoang Luxury Travel",
    metaDescription: "Halong Bay to SaPa private car service from Hoang Luxury Travel. Professional Driver. No Passengers. 100% private. Credit card accepted. Support 24/7",
    intercityId: "ha-long",
    intercityTitle: "Ha Long – Sapa",
    originLabel: "Ha Long",
    originShort: "Ha Long",
    originNote: "Hotels, Resorts or Cruise Harbour",
    originIconSlug: "ha-long",
    distance: "470 - 490 km",
    duration: "7 - 8 hours",
    dropoffNote: "Hotels, Resorts or Town Center",
    badgeIcon: "mountain",
  },
  "ninh-binh-to-sapa": {
    name: "Sapa",
    titleAccent: "TO SAPA",
    titlePrefix: "Ninh Binh",
    ...cityTransferPage("Ninh Binh", "Sapa", "7 – 7.5 hours"),
    seoTitle: "Ninh Binh To Sapa Private Transfer | Hoang Luxury Travel",
    metaDescription: "Book a Ninh Binh to Sapa private car with a spacious interior, 100% private. No multiple pick-ups. Flexible payments. Professional driver. Support 24/7",
    intercityId: "ninh-binh",
    intercityTitle: "Ninh Binh – Sapa",
    originLabel: "Ninh Binh",
    originShort: "Ninh Binh",
    originNote: "Hotels, Resorts or Tam Coc area",
    originIconSlug: "ninh-binh",
    distance: "400 - 415 km",
    duration: "7 - 7.5 hours",
    dropoffNote: "Hotels, Resorts or Town Center",
    badgeIcon: "mountain",
  },
  "mu-cang-chai-to-sapa": {
    name: "Sapa",
    titleAccent: "TO SAPA",
    titlePrefix: "Mu Cang Chai",
    ...cityTransferPage("Mu Cang Chai", "Sapa", "3.5 – 4.5 hours"),
    seoTitle: "Mu Cang Chai To Sapa Private Transfer | Hoang Luxury travel",
    metaDescription: "Private transfer from Mu Cang Chai to Sapa with Hoang Luxury Travel. Enjoy door-to-door service, flexible departure, save time and stop whenever you need.",
    intercityId: "mu-cang-chai",
    intercityTitle: "Mu Cang Chai – Sapa",
    originLabel: "Mu Cang Chai",
    originShort: "Mu Cang Chai",
    originNote: "Hotels, Resorts or Terraced Valleys",
    originIconSlug: "mu-cang-chai",
    distance: "140 - 170 km",
    duration: "3.5 - 4.5 hours",
    dropoffNote: "Hotels, Resorts or Town Center",
    badgeIcon: "mountain",
  },
};
