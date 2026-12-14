import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#090d3a"/>
          <stop offset="55%" stop-color="#3b0764"/>
          <stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#bg)"/>
      <circle cx="540" cy="140" r="130" fill="#facc15" fill-opacity="0.2"/>
      <rect x="250" y="95" width="400" height="240" rx="22" fill="#ffffff" fill-opacity="0.14" stroke="#facc15" stroke-width="3"/>
      <text x="450" y="210" font-family="sans-serif" font-size="28" font-weight="900" fill="#ffffff" text-anchor="middle">DIGITAL CLASSROOM</text>
      <text x="450" y="248" font-family="sans-serif" font-size="16" font-weight="700" fill="#fde047" text-anchor="middle">MEDHAPULSE SMART LEARNING</text>
    </svg>`,
  );

const SLIDES = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=92",
    backup:
      "https://images.pexels.com/photos/4145153/pexels-photo-4145153.jpeg?auto=compress&cs=tinysrgb&w=1400",
    caption: "✨ ডিজিটাল লেকচার ও বই",
    gradient: "linear-gradient(115deg, #04474d 0%, #066a73 42%, #0284c7 100%)",
    tag: "SMART STUDY LOCKER & BOOKS",
    subTag: "DIGITAL CLASSROOM",
    title: "পাঠ্যবই, লেকচার শিট ও ভিডিও ক্লাস",
    subtitle: "যেকোনো সময় যেকোনো স্থান থেকে পড়াশোনা চালিয়ে যান নির্বিঘ্নে",
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1400&q=92",
    backup:
      "https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1400",
    caption: "🎯 স্মার্ট কুইজ ও মডেল টেস্ট",
    gradient: "linear-gradient(115deg, #090d3a 0%, #3b0764 48%, #9333ea 100%)",
    tag: "MEDHAPULSE SMART QUIZ",
    subTag: "INSTANT EVALUATION",
    title: "অধ্যায়ভিত্তিক কুইজ ও লাইভ মডেল টেস্ট",
    subtitle: "প্রতিদিনের অনুশীলন ও তাৎক্ষণিক ফলাফলে নিজেকে এগিয়ে রাখুন",
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1400&q=92",
    backup:
      "https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=1400",
    caption: "📚 বোর্ড বই ও সাজেশন",
    gradient: "linear-gradient(115deg, #064e3b 0%, #0f766e 48%, #0284c7 100%)",
    tag: "NCTB & MEDHA SERIES",
    subTag: "COMPLETE PREPARATION",
    title: "সকল শ্রেণি, ভর্তি ও চাকরি প্রস্তুতি একই সাথে",
    subtitle: "অভিজ্ঞ মেন্টরদের দিকনির্দেশনায় সেরা ফলাফল অর্জন করুন",
  },
];

export default function SceneryBannerSlider({
  actionLabel = "⚡ কুইজ শুরু করুন",
  actionPath = "/quiz",
}) {
  const [idx, setIdx] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const navigate = useNavigate();
  const cur = SLIDES[idx];

  useEffect(() => {
    setTypedCount(0);
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      setTypedCount(step);
      if (step >= cur.title.length) clearInterval(timer);
    }, 42);
    return () => clearInterval(timer);
  }, [idx, cur.title]);

  useEffect(() => {
    const t = setInterval(() => setIdx((p) => (p + 1) % SLIDES.length), 7000);
    return () => clearInterval(t);
  }, []);

  const prevSlide = () =>
    setIdx((p) => (p - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setIdx((p) => (p + 1) % SLIDES.length);

  return (
    <section
      className="scenery-banner-slider group relative mb-4 w-full overflow-hidden rounded-none border-b-2 border-amber-400/80 shadow-xl"
      style={{ background: cur.gradient }}
    >
      {/* ???????? ???????-????????? ???-????????? ?????-???? ??? */}
      <div
        className="pointer-events-none absolute top-0 right-0 bottom-0 w-[49%] overflow-hidden sm:w-[51%]"
        style={{ clipPath: "polygon(12% 0%, 100% 0%, 100% 100%, 0% 100%)" }}
      >
        <img
          key={cur.id}
          src={cur.image}
          alt={cur.caption}
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (
              e.currentTarget.src !== cur.backup &&
              e.currentTarget.src !== FALLBACK_IMG
            ) {
              e.currentTarget.src = cur.backup;
            } else if (e.currentTarget.src !== FALLBACK_IMG) {
              e.currentTarget.src = FALLBACK_IMG;
            }
          }}
          className="h-full w-full object-cover object-center contrast-[1.05] saturate-[1.12] transition-transform duration-1000 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(4, 71, 77, 0.38) 0%, rgba(0, 0, 0, 0.05) 45%, rgba(9, 13, 58, 0.22) 100%)",
          }}
        />
        <div
          className="absolute right-0 bottom-0 left-0 flex items-center justify-end px-3 py-1.5 sm:px-5"
          style={{
            background:
              "linear-gradient(0deg, rgba(9, 13, 58, 0.88) 0%, transparent 100%)",
          }}
        >
          <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-black shadow-xs">
            {cur.caption}
          </span>
        </div>
      </div>

      {/* ?????? ??????-????? ????????? ??-???? */}
      <div
        className="pointer-events-none absolute top-0 right-0 bottom-0 w-[49%] sm:w-[51%]"
        style={{
          clipPath: "polygon(12% 0%, 13.2% 0%, 1.2% 100%, 0% 100%)",
          background:
            "linear-gradient(180deg, #facc15 0%, #38bdf8 55%, #facc15 100%)",
        }}
      />

      {/* ???????? ????, ?????? ??????? ??????? ? ???????? ???????? */}
      <div className="relative z-10 flex min-h-[175px] w-[57%] flex-col justify-between gap-2 p-3.5 text-left sm:min-h-[215px] sm:w-[53%] sm:px-6 sm:py-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-warning badge-xs sm:badge-sm text-neutral rounded-none px-2 font-black tracking-wider uppercase">
              {cur.tag}
            </span>
            <span className="text-[10px] font-black tracking-wider text-white/95 uppercase sm:text-xs">
              {cur.subTag}
            </span>
          </div>

          <h2 className="mt-2.5 text-sm leading-snug font-black sm:text-xl md:text-2xl">
            <span className="bg-amber-400 box-decoration-clone px-2 py-0.5 text-[#090d3a]">
              {cur.title.slice(0, typedCount)}
            </span>
            <span className="ml-0.5 inline-block animate-pulse font-light text-white">
              |
            </span>
          </h2>

          <p className="mt-2 text-[11px] font-bold text-white/95 sm:text-sm">
            {cur.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <div className="flex items-center gap-1.5">
            {SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={s.caption}
                onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === idx
                    ? "w-5 bg-amber-400"
                    : "w-1.5 bg-white/55 hover:bg-white"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(actionPath)}
              style={{ backgroundColor: "#0a0f44" }}
              className="btn btn-xs sm:btn-sm rounded-full border border-indigo-400/40 px-4 font-black text-white shadow-md transition-transform duration-200 hover:scale-105"
            >
              <span className="text-amber-400">⚡</span>
              <span>{actionLabel.replace(/^⚡\s*/, "")}</span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                style={{ backgroundColor: "#0a0f44" }}
                className="btn btn-xs sm:btn-sm btn-circle border border-indigo-400/40 text-white hover:border-amber-400"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                style={{ backgroundColor: "#0a0f44" }}
                className="btn btn-xs sm:btn-sm btn-circle border border-indigo-400/40 text-white hover:border-amber-400"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
