import React, { useEffect, useRef, useState } from "react";
import Header from "./components/layout/Header.jsx";
import Footer from "./components/layout/Footer.jsx";
import ExperienceSlider from "./components/home/ExperienceSlider.jsx";
import {
  curatedMountainDecorationUrl,
  feedbackReviewImages,
  feedbackStatIcons,
  servicesBackgroundUrl,
} from "./config/assets.js";
import usePageEntered from "./hooks/usePageEntered.js";
import { formTextError } from "./lib/public-config.js";
import { BOOKING_ID_MAX_LENGTH, isValidBookingId, normalizeBookingId } from "./lib/booking-id.js";
import { validFormsProxy, requestIdFor, submitForm } from "./lib/forms.js";
import { reportFormError } from "./lib/form-error-log.js";
import { trackFeedbackSubmitSuccess } from "./lib/booking-submit-tracking.js";
import Turnstile from "./components/Turnstile.jsx";

// Dùng chung Web App với form đặt xe; phân biệt bằng tham số form=feedback.
const configuredFeedbackEndpoint = import.meta.env.VITE_FORMS_PROXY_URL?.trim();
const feedbackEndpoint = validFormsProxy(configuredFeedbackEndpoint) ? configuredFeedbackEndpoint : "";

const feedbackStats = [
  { icon: feedbackStatIcons[0], value: "Licensed", label: "Transport Operator" },
  { icon: feedbackStatIcons[1], value: "20+", label: "Guest Nationalities" },
  { icon: feedbackStatIcons[2], value: "4.9/5", label: "Guest Rating" },
  { icon: feedbackStatIcons[3], value: "100% Private", label: "Private Car" },
];

/* Điểm ngắt từ (gạch nối mềm) cho từ dài trong review tiếng Anh, lấy theo từ điển
   ngắt từ en-US. Lời review căn đều hai bên; cột chữ mobile hẹp nên không ngắt từ
   thì dòng có từ dài bị giãn khoảng trắng lớn (khách báo 29/10/2026). Trình duyệt
   Windows không có từ điển cho hyphens: auto nên đặt sẵn điểm ngắt ở đây; CSS chỉ
   bật ngắt trên mobile (PC giữ nguyên). Bỏ tên riêng / thương hiệu (Luxury, Garrya)
   và chỗ ngắt khó đọc (re-ally, dri-ver). */
const reviewHyphenation = {
  absolutely: "ab-solutely", accepted: "ac-cepted", additional: "ad-di-tional",
  airport: "air-port", already: "al-ready", always: "al-ways",
  appreciated: "ap-pre-ci-ated", arrangement: "arrange-ment", arrive: "ar-rive",
  arrived: "ar-rived", assured: "as-sured", attentive: "at-ten-tive",
  beautiful: "beau-ti-ful", because: "be-cause", before: "be-fore",
  comfortable: "com-fort-able", contact: "con-tact", definitely: "def-i-nitely",
  delayed: "de-layed", details: "de-tails", discussed: "dis-cussed", earlier: "ear-lier",
  easily: "eas-ily", enjoyable: "en-joy-able", everything: "every-thing",
  expected: "ex-pected", experience: "ex-pe-ri-ence", extremely: "ex-tremely",
  family: "fam-ily", finally: "fi-nally", flexible: "flex-i-ble", genuinely: "gen-uinely",
  handled: "han-dled", impressed: "im-pressed", journey: "jour-ney", leaving: "leav-ing",
  little: "lit-tle", luckily: "luck-ily", luggage: "lug-gage", memorable: "mem-o-rable",
  memories: "mem-o-ries", memory: "mem-ory", messaged: "mes-saged", nothing: "noth-ing",
  office: "of-fice", patient: "pa-tient", patiently: "pa-tiently", payment: "pay-ment",
  permitted: "per-mit-ted", photos: "pho-tos", polite: "po-lite", private: "pri-vate",
  professional: "pro-fes-sional", punctual: "punc-tual", relaxed: "re-laxed",
  reliable: "re-li-able", responded: "re-sponded", second: "sec-ond", service: "ser-vice",
  spacious: "spa-cious", suitcases: "suit-cases", support: "sup-port",
  surprised: "sur-prised", thoughtful: "thought-ful", vehicle: "ve-hi-cle",
  vehicles: "ve-hi-cles", vietnam: "viet-nam", visiting: "vis-it-ing",
  wherever: "wher-ever", worried: "wor-ried",
};

function hyphenateReview(text) {
  return text.replace(/[A-Za-z]{6,}/g, (word) => {
    const parts = reviewHyphenation[word.toLowerCase()]?.split("-");
    if (!parts) return word;
    let index = 0;
    return parts.map((part) => word.slice(index, (index += part.length))).join("­");
  });
}

// Review thật của khách, theo thứ tự ảnh trong feedbackReviewImages.
// Không đăng tên khách và ngày; "guest" hiển thị ở dòng tác giả.
// lang: review tiếng Hàn / tiếng Trung giữ nguyên ngôn ngữ gốc.
const guestReviews = [
  {
    title: "Trip Details Confirmed Before Departure",
    quote: "Our plans changed the night before the trip, so we were a little worried as everything was very last minute. But the Hoang Luxury Travel team responded very quickly and helped us arrange everything again. Before the trip, they sent us all the details about the car, driver and pickup time. Everything was handled very quickly and smoothly, so we felt much more relaxed and comfortable. We were really happy with the support from the team.",
    country: "India",
    guest: "Guest from India",
    alt: "Couple standing beside a white Hoang Luxury Travel private car outside a luxury hotel in Sapa",
  },
  {
    title: "On-Time Pick Up And Flexible Payment",
    quote: "We needed a reliable car to take us to the Ha Long cruise port because we had quite a lot of luggage and needed to arrive on time for our cruise. The driver came early, helped us with our bags and got us there earlier than expected. When it was time to pay, we realised we didn’t have enough cash with us and felt a little worried. Luckily, the Hoang Luxury Travel Team accepted card payment, so everything was sorted out quickly and easily.",
    country: "Saudi Arabia",
    guest: "Guest from Saudi Arabia",
    alt: "Two international travelers step out of a Hoang Luxury Travel private car with plenty of luggage after completing their journey from Sapa to Ha Long.",
  },
  {
    title: "100% Private And No Multiple Pick-Ups",
    quote: "저는 버스를 타고 이동하는 걸 별로 좋아하지 않아요. 버스는 시끄럽고 좁아서 불편하거든요. 여러 가지를 알아본 후에 호앙 씨의 차량으로 사파까지 개인 차량을 이용해 가기로 결정했습니다. 솔직히 말씀드리면 저는 꽤 까다로운 편이에요. 예전에 하롱에서 서비스 이용을 하면서 몇 번 좋지 않은 경험을 한 적이 있어서 베트남의 서비스에 대해 그다지 좋은 인상을 가지고 있지는 않았어요. 그런데 이번에는 정말 만족스러웠습니다. 저와 아내 모두 모든 면에서 만족스러웠어요.",
    country: "South Korea",
    guest: "Guest from South Korea",
    lang: "ko",
    alt: "Two passengers wearing seat belts in the rear of a private car on a mountain road from Hanoi to Ha Giang",
  },
  {
    title: "Flexible Rest Stops",
    quote: "My family and I had a really memorable experience at Garrya Mu Cang Chai. The scenery was absolutely beautiful and we would definitely love to come back again. The car service was also very good. Our driver was punctual, polite and thoughtful. There were lots of lovely views along the way, and he was always happy to stop so we could take photos. He told us we could stop wherever we liked, as long as it was a safe and permitted place to pull over. He also helped take some lovely family photos for us to keep as memories. It was a very comfortable and enjoyable journey.",
    country: "United Kingdom",
    guest: "Guest from the United Kingdom",
    alt: "A family of four takes a break to capture a memorable photo beside their Hoang Luxury Travel private car on the way to Mu Cang Chai.",
  },
  {
    title: "24/7 WhatsApp Support",
    quote: "We had a really great experience! When we arrived back in Hanoi, we realised that we had left our camera at Hotel de la Coupole in Sapa. Hoang Luxury Travel quickly helped us contact the hotel and arranged for a driver to bring the camera back to their office. As our flight was delayed, the Hoang Luxury Travel team also helped us find a new flight and took us to the airport free of charge. Great service and we were very happy with everything.",
    country: "France",
    guest: "Guest from France",
    alt: "A staff member assisting a guest at the Hoang Luxury Travel private reception desk",
  },
  {
    title: "Professional Drivers Safety-Focused",
    quote: "Our group booked a private car to Sapa. We had quite a lot of luggage—six suitcases—and I discussed this with the Hoang Luxury Travel Team before the trip. They said it would be fine and assured us there was nothing to worry about. I was genuinely surprised when two vehicles arrived to pick us up. They had arranged an additional support vehicle for our luggage. All of our bags were placed in the second car, leaving the main vehicle extremely spacious and comfortable. I was very impressed by this thoughtful arrangement. The service was flexible, attentive and professional.",
    country: "United States",
    guest: "Guest from the United States",
    alt: "A group of four friends with several suitcases pose for a memorable photo with the professional Hoang Luxury Travel driver at the end of their journey from Ha Noi to Ninh Binh.",
  },
  {
    title: "Smooth & Comfortable Journey",
    quote: "Hoang Luxury Travel 的服务真的非常出色！我们的司机非常专业，开车时从不使用手机，也不吸烟。这对我来说非常重要，因为我对烟味过敏。他还热情地为我们推荐了一些很棒的当地餐厅。晚上逛完市场后，他准时回来接我们，帮我们提东西，并把我们一行人安全送回酒店。以后我一定还会选择这项服务，也会推荐给朋友。",
    country: "China",
    guest: "Guest from China",
    lang: "zh",
    alt: "A female traveler poses for a photo with two local ethnic people dressed in colorful traditional clothing along a street at the Sapa night market.",
  },
  {
    title: "Flexible Departure",
    quote: "It was my first time visiting Vietnam and our flight landed at Noi Bai Airport more than an hour late. It was already close to 1 a.m. We messaged Hoang Luxury Travel to let them know. And then they replied very quickly, telling us not to worry and that the driver would wait for us. We even had some Pho at the airport because one of the airport staff told us it was the best one there. The driver never rushed us and waited patiently. When we finally met him, he helped with our suitcases and took us to a white SUV. We also asked him to take a photo of us as a memory of the trip. I really appreciated how professional and patient the service was.",
    country: "United States",
    guest: "Guest from the United States",
    alt: "A happy couple smiles for a memorable photo inside a Hoang Luxury Travel private car during their journey from Noi Bai Airport to Ta Xua.",
  },
].map((review, index) => ({ ...review, image: feedbackReviewImages[index] }));

function FeedbackFormOrnament() {
  return (
    <svg className="hlt-feedback-form-ornament" viewBox="0 0 220 32" aria-hidden="true">
      <path d="M1 16h72M147 16h72" />
      <path d="m8 12-8 4 8 4M212 12l8 4-8 4" />
      <path d="M74 16c12 0 15-10 24-10 7 0 12 4 12 10s-5 10-11 10c-5 0-8-3-8-7 0-3 2-5 5-5 2 0 4 2 4 4" />
      <path d="M146 16c-12 0-15-10-24-10-7 0-12 4-12 10s5 10 11 10c5 0 8-3 8-7 0-3-2-5-5-5-2 0-4 2-4 4" />
      <path d="M110 1v30M104 6l6-5 6 5M104 26l6 5 6-5" />
    </svg>
  );
}

function FeedbackFrameCorner({ position }) {
  // Hoạ tiết góc khung (vẽ cho góc trên-trái, các góc khác xoay trong CSS).
  // Hai đường viền do chính form vẽ (viền 1px + ::before inset 10px), SVG
  // chỉ vẽ hoạ tiết, gốc toạ độ = mép ngoài viền, tỷ lệ 1:1 (viền trong ở 11.5,
  // nên cả cụm dịch 1px theo đường chéo).
  // Một cụm liền khối: 2 vòng xoắn nhỏ nằm trong khe giữa 2 viền, đuôi chạy
  // nhập vào viền trong; vòng tròn nhỏ ở góc ngoài; lá nhỏ chĩa vào trong.
  return (
    <svg
      className={`hlt-feedback-frame-corner is-${position}`}
      viewBox="0 0 32 32"
      aria-hidden="true"
    >
      <g transform="translate(1 1)">
      <path d="M30 10.5H18.5c-4.3 0-7.3-2.6-7.3-5.6 0-2.3 1.7-3.9 3.8-3.9 1.8 0 3.1 1.3 3.1 2.8" />
      <path d="M10.5 30V18.5c0-4.3-2.6-7.3-5.6-7.3-2.3 0-3.9 1.7-3.9 3.8 0 1.8 1.3 3.1 2.8 3.1" />
      <circle cx="5.2" cy="5.2" r="2" />
      <path d="M10.5 10.5c4.2.2 7.4 2.8 8.6 8.6-5.8-1.2-8.4-4.4-8.6-8.6Z" />
      </g>
    </svg>
  );
}

function CountryFlag({ country }) {
  if (country === "United States") {
    return (
      <svg className="hlt-feedback-review-flag" viewBox="0 0 30 20" aria-hidden="true">
        <rect width="30" height="20" fill="#fff" />
        <path d="M0 1h30M0 5h30M0 9h30M0 13h30M0 17h30" stroke="#b22234" strokeWidth="2" />
        <rect width="13" height="10" fill="#3c3b6e" />
        <path d="M2 2h1m2 0h1m2 0h1m2 0h1M3 5h1m2 0h1m2 0h1M2 8h1m2 0h1m2 0h1m2 0h1" stroke="#fff" strokeWidth="1" />
      </svg>
    );
  }

  if (country === "South Korea") {
    return (
      <svg className="hlt-feedback-review-flag" viewBox="0 0 30 20" aria-hidden="true">
        <rect width="30" height="20" fill="#fff" />
        <path d="M15 5a5 5 0 0 1 0 10 2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5Z" fill="#cd2e3a" />
        <path d="M15 15a5 5 0 0 1 0-10 2.5 2.5 0 0 0 0 5 2.5 2.5 0 0 1 0 5Z" fill="#0047a0" />
        <path d="m4 5 4-3m-3 5 4-3m12 12 4-3m-3 5 4-3M4 15l4 3m-3-5 4 3m12-12 4 3m-3-5 4 3" stroke="#111" strokeWidth="1" />
      </svg>
    );
  }

  if (country === "India") {
    return (
      <svg className="hlt-feedback-review-flag" viewBox="0 0 30 20" aria-hidden="true">
        <rect width="30" height="20" fill="#fff" />
        <rect width="30" height="6.67" fill="#ff9933" />
        <rect y="13.33" width="30" height="6.67" fill="#138808" />
        <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth=".7" />
        <path d="M15 7.4v5.2M12.4 10h5.2M13.2 8.2l3.6 3.6M16.8 8.2l-3.6 3.6" stroke="#000080" strokeWidth=".35" />
      </svg>
    );
  }

  // Cờ Ả Rập Xê Út rút gọn: nền xanh, dòng chữ và thanh kiếm cách điệu màu trắng.
  if (country === "Saudi Arabia") {
    return (
      <svg className="hlt-feedback-review-flag" viewBox="0 0 30 20" aria-hidden="true">
        <rect width="30" height="20" fill="#006c35" />
        <path d="M8 8.5c1-1.2 2-1.2 3 0s2 1.2 3 0 2-1.2 3 0 2 1.2 3 0 2-1.2 2.5-.4" fill="none" stroke="#fff" strokeWidth=".9" strokeLinecap="round" />
        <path d="M8.5 13.2h12.5M20.5 12.4l1.4.8-1.4.8" fill="none" stroke="#fff" strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (country === "China") {
    return (
      <svg className="hlt-feedback-review-flag" viewBox="0 0 30 20" aria-hidden="true">
        <rect width="30" height="20" fill="#de2910" />
        <path d="m6 3 1.1 2.2 2.4.3-1.7 1.7.4 2.4L6 8.5 3.8 9.6l.4-2.4-1.7-1.7 2.4-.3L6 3Zm6 0 .35.7.8.1-.6.55.15.8-.7-.4-.7.4.15-.8-.6-.55.8-.1L12 3Z" fill="#ffde00" />
      </svg>
    );
  }

  if (country === "United Kingdom") {
    return (
      <svg className="hlt-feedback-review-flag" viewBox="0 0 30 20" aria-hidden="true">
        <rect width="30" height="20" fill="#012169" />
        <path d="M0 0 30 20M30 0 0 20" stroke="#fff" strokeWidth="4" />
        <path d="M0 0 30 20M30 0 0 20" stroke="#c8102e" strokeWidth="1.6" />
        <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6" />
        <path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="3" />
      </svg>
    );
  }

  if (country === "France") {
    return (
      <svg className="hlt-feedback-review-flag" viewBox="0 0 30 20" aria-hidden="true">
        <rect width="10" height="20" fill="#0055a4" />
        <rect x="10" width="10" height="20" fill="#fff" />
        <rect x="20" width="10" height="20" fill="#ef4135" />
      </svg>
    );
  }

  return null;
}

export default function FeedbackPage() {
  const [rating, setRating] = useState(0);
  const [expandedReviews, setExpandedReviews] = useState([]);
  const pageEntered = usePageEntered();
  const [bookingId, setBookingId] = useState("");
  const [experience, setExperience] = useState("");
  const [submission, setSubmission] = useState({ state: "idle", message: "" });
  const [turnstileToken,setTurnstileToken] = useState("");
  const [verificationReset,setVerificationReset] = useState(0);
  const requestRef = useRef(null);
  const successPopupRef = useRef(null);
  const bookingIdRef = useRef(null);

  const closeSuccessPopup = () => {
    setSubmission({ state: "idle", message: "" });
  };

  // Errors belong to the last submit only: nothing is shown while the guest edits.
  const clearSubmitError = () => {
    setSubmission((current) => (current.state === "error" ? { state: "idle", message: "" } : current));
  };

  useEffect(() => {
    if (submission.state !== "success") return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    successPopupRef.current?.querySelector(".hlt-book-success-done")?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSubmission({ state: "idle", message: "" });
      } else if (event.key === "Tab") {
        const buttons = Array.from(successPopupRef.current?.querySelectorAll("button") || []);
        if (!buttons.length) return;
        event.preventDefault();
        const index = buttons.indexOf(document.activeElement);
        const nextIndex = (index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
        buttons[nextIndex].focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      if (previousFocus?.isConnected && !previousFocus.disabled) previousFocus.focus();
      else bookingIdRef.current?.focus();
    };
  }, [submission.state]);

  useEffect(() => {
    // Old invitation links are no longer used; don't retain their token in the URL.
    const query = new URLSearchParams(window.location.search);
    if (query.has("token")) window.history.replaceState(null,"",window.location.pathname);
  },[]);


  const submitFeedback = async (event) => {
    event.preventDefault();
    if (submission.state === "loading") return;
    const logValidation = () => { reportFormError(feedbackEndpoint, { form: "feedback", category: "validation" }); };
    const inputError = formTextError({ bookingId, experience });
    if (inputError) { logValidation(); setSubmission({ state: "error", message: inputError }); return; }
    if (!bookingId.trim() || !experience.trim() || rating < 1 || rating > 5) {
      logValidation();
      setSubmission({ state: "error", message: "Please enter your Booking ID, choose a rating and write your feedback." });
      return;
    }
    const normalizedBookingId = normalizeBookingId(bookingId);
    if (!isValidBookingId(normalizedBookingId)) {
      logValidation();
      setSubmission({ state: "error", message: "Please enter the full Booking ID from your confirmation, e.g. HLT-100826-HLT001-001." });
      bookingIdRef.current?.focus();
      return;
    }

    if (!feedbackEndpoint || !turnstileToken) {
      setSubmission({ state: "error", message: "Feedback is being configured. Please contact us via WhatsApp." });
      return;
    }

    setSubmission({ state: "loading", message: "Sending your feedback..." });

    const fields = {
      form: "feedback",
      bookingId: normalizedBookingId,
      rating: String(rating),
      feedback: experience.trim(),
      submittedFrom: window.location.origin + window.location.pathname,
    };
    const payload = {...fields,requestId:requestIdFor(requestRef,fields),turnstileToken,clientTimestamp:new Date().toISOString()};

    try {
      await submitForm(feedbackEndpoint,payload);
      // H1-08: máy chủ đã xác nhận lưu Feedback, ngay trước khi hiện THANK YOU.
      trackFeedbackSubmitSuccess(payload.requestId);
      setBookingId("");
      setExperience("");
      setRating(0);
      setSubmission({ state: "success", message: "Thank you. Your feedback has been sent to our management team." });
    } catch (error) {
      // Ghi lỗi vào tab Errors của Sheet (không kèm dữ liệu khách).
      reportFormError(feedbackEndpoint, { form: "feedback", category: error?.category || "unknown", status: error?.status });
      setSubmission({ state: "error", message: "We could not send your feedback. Please try again or contact us via WhatsApp." });
    } finally {
      setTurnstileToken(""); setVerificationReset((value) => value + 1);
    }
  };

  const toggleReview = (title) => {
    setExpandedReviews((current) => (
      current.includes(title)
        ? current.filter((item) => item !== title)
        : [...current, title]
    ));
  };

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Guest Feedback | Hoang Luxury Travel";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div
      className={`hlt-site hlt-feedback-site hlt-page-slide-down${pageEntered ? " is-entered" : ""}`}
    >
      <Header />
      <main
        className="hlt-feedback-main"
        style={{
          "--feedback-background": `url(${servicesBackgroundUrl})`,
          "--feedback-mountain-art": `url(${curatedMountainDecorationUrl})`,
        }}
      >
        <section className="hlt-feedback-trust" aria-labelledby="feedback-title">
          <div className="hlt-container hlt-feedback-trust-inner">
            <h1 id="feedback-title">
              <span>Trusted By Travelers</span>
              <span>From Around The World</span>
            </h1>
            <p>Private transfer, thoughtfully delivered across Northern&nbsp;Vietnam.</p>

            <div className="hlt-feedback-stats" aria-label="Hoang Luxury Travel service statistics">
              {feedbackStats.map((stat) => (
                <article key={stat.label}>
                  <img src={stat.icon} alt="" />
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="guest-reviews" className="hlt-feedback-reviews" aria-labelledby="guest-reviews-title">
          <div className="hlt-container hlt-feedback-reviews-inner">
            <header>
              <h2 id="guest-reviews-title">What Our Guests Say</h2>
              <p>Real experiences, real emotions. Thank you to our guests for allowing us to share these wonderful&nbsp;moments.</p>
            </header>

            {/* Chia chẵn / lẻ thành hai cột nên vị trí trái–phải của từng thẻ
                giữ nguyên như lưới cũ, nhưng mỗi cột cao độc lập. `order` giữ
                thứ tự gốc khi mobile gộp hai cột lại thành một. */}
            <div className="hlt-feedback-review-grid">
              {[0, 1].map((column) => (
                <div className="hlt-feedback-review-col" key={column}>
                  {guestReviews.map((review, index) => ({ review, index }))
                    .filter(({ index }) => index % 2 === column)
                    .map(({ review, index }) => {
                      const isExpanded = expandedReviews.includes(review.title);

                      return (
                        <article className="hlt-feedback-review-card" key={review.title} style={{ order: index }}>
                          <img src={review.image} alt={review.alt} loading="lazy" decoding="async" />
                          <div className="hlt-feedback-review-body">
                            <h3>{review.title}</h3>
                            <div className="hlt-feedback-stars" aria-label="5 out of 5 stars">★★★★★</div>
                            <blockquote className={isExpanded ? "is-expanded" : ""} lang={review.lang}>
                              {review.lang ? review.quote : hyphenateReview(review.quote)}
                            </blockquote>
                            <button
                              type="button"
                              className="hlt-feedback-review-more"
                              aria-expanded={isExpanded}
                              onClick={() => toggleReview(review.title)}
                            >
                              {isExpanded ? "Read less" : "Read more"}
                              <span aria-hidden="true">→</span>
                            </button>
                            <div className="hlt-feedback-review-author">
                              <CountryFlag country={review.country} />
                              <strong>{review.guest}</strong>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="hlt-feedback-form-section" aria-labelledby="feedback-form-title">
          <form className="hlt-feedback-form" onSubmit={submitFeedback}>
            <FeedbackFrameCorner position="top-left" />
            <FeedbackFrameCorner position="top-right" />
            <FeedbackFrameCorner position="bottom-right" />
            <FeedbackFrameCorner position="bottom-left" />

            <div className="hlt-feedback-form-layout">
              <header className="hlt-feedback-form-intro">
                <FeedbackFormOrnament />
                <h2 id="feedback-form-title">
                  <span>Every Experience</span>
                  <span>Matters To Us</span>
                </h2>
                <p className="hlt-feedback-form-copy">
                  We want every journey with Hoang Luxury Travel to be a comfortable and memorable experience.
                  Your feedback helps us understand what we do well and where we can improve. Every comment is
                  carefully reviewed by our team so we can continue improving our service.
                </p>
              </header>

              <div className="hlt-feedback-form-panel">
                <div className="hlt-feedback-form-fields">
                  <label className="hlt-feedback-booking-id">
                    <span>Booking ID</span>
                    <span className="hlt-feedback-form-control">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="4" y="7" width="16" height="14" rx="2" />
                        <path d="M9 7V4h6v3M8 11h8M8 11v6M16 11v6" />
                      </svg>
                      <input
                        ref={bookingIdRef}
                        required
                        name="bookingId"
                        placeholder="e.g. HLT-100826-HLT001-001"
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck="false"
                        maxLength={BOOKING_ID_MAX_LENGTH}
                        value={bookingId}
                        onChange={(event) => { setBookingId(event.target.value); clearSubmitError(); }}
                      />
                    </span>
                  </label>

                  <div className="hlt-feedback-rating" role="group" aria-labelledby="feedback-rating-label">
                    <span id="feedback-rating-label">How Was Your Experience?</span>
                    <div aria-label="Choose a rating from 1 to 5 stars">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <label
                          className={value <= rating ? "is-selected" : ""}
                          key={value}
                          title={`${value} ${value === 1 ? "star" : "stars"}`}
                        >
                          <input
                            required
                            type="radio"
                            name="rating"
                            value={value}
                            checked={rating === value}
                            onChange={() => { setRating(value); clearSubmitError(); }}
                            // Bấm lại đúng sao đang chọn thì bỏ chọn (về 0 sao). Radio
                            // đã chọn không phát onChange nên phải bắt ở onClick; khách
                            // báo 20/12/2026 không tắt được 1 sao.
                            onClick={() => { if (rating === value) { setRating(0); clearSubmitError(); } }}
                          />
                          <svg viewBox="0 0 48 48" aria-hidden="true">
                            <path d="m24 4.5 5.9 12 13.2 1.9-9.5 9.3 2.2 13.1L24 34.6l-11.8 6.2 2.2-13.1-9.5-9.3 13.2-1.9L24 4.5Z" />
                          </svg>
                          <span className="hlt-sr-only">{value} out of 5 stars</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <label className="hlt-feedback-experience">
                    <span>Tell Us About Your Experience</span>
                    <span className="hlt-feedback-form-control is-textarea">
                      <textarea
                        required
                        name="experience"
                        placeholder="Please share your experience, including anything you particularly enjoyed or anything we could improve..."
                        maxLength="4000"
                        value={experience}
                        onChange={(event) => { setExperience(event.target.value); clearSubmitError(); }}
                      />
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 20h4L20 8l-4-4L4 16v4ZM14 6l4 4" />
                      </svg>
                    </span>
                  </label>
                </div>

                {!feedbackEndpoint && <p>Online feedback is being configured. Please contact our team directly.</p>}
                <Turnstile action="feedback" onToken={setTurnstileToken} resetKey={verificationReset} />
                <button type="submit" disabled={submission.state === "loading" || submission.state === "success" || !turnstileToken || !feedbackEndpoint}>
                  {submission.state === "loading" ? "Sending…" : "Send Feedback"}
                </button>
                {/* Nút khoá tới khi ô kiểm tra Cloudflare qua; khách mobile báo bấm "không
                    tương tác được" (20/12/2026) nên nhắc rõ lý do ngay dưới nút. */}
                {feedbackEndpoint && !turnstileToken && submission.state !== "loading" && submission.state !== "success" && (
                  <p className="hlt-form-verify-hint">Please complete the security check above to enable this button.</p>
                )}

                {submission.message && submission.state !== "success" && (
                  <p
                    className={`hlt-feedback-submit-note is-${submission.state}`}
                    role={submission.state === "error" ? "alert" : "status"}
                  >
                    {submission.message}
                  </p>
                )}

                <p className="hlt-feedback-private">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="5" y="10" width="14" height="11" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>
                  Your feedback will be reviewed privately by the Hoang Luxury Travel management team.
                </p>
              </div>
            </div>
          </form>
        </section>
      </main>
      <ExperienceSlider />
      <Footer />
      {submission.state === "success" && (
        <div
          className="hlt-book-success-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeSuccessPopup();
          }}
        >
          <section
            ref={successPopupRef}
            className="hlt-book-success-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-success-title"
            aria-describedby="feedback-success-message"
          >
            <button type="button" className="hlt-book-success-close" onClick={closeSuccessPopup} aria-label="Close thank you message">×</button>
            <div className="hlt-book-success-icon" aria-hidden="true">✓</div>
            <p className="hlt-book-success-kicker">Feedback Received</p>
            <h2 id="feedback-success-title">Thank You</h2>
            <p id="feedback-success-message">Your feedback has been sent to our management team. Thank you for helping us improve our service.</p>
            <button type="button" className="hlt-book-success-done" onClick={closeSuccessPopup}>Done</button>
          </section>
        </div>
      )}
    </div>
  );
}
