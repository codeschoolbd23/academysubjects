import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SMART_SLIDES = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1100&q=85",
    backup: "https://images.pexels.com/photos/1438072/pexels-photo-1438072.jpeg?auto=compress&cs=tinysrgb&w=1100",
    badge: "LIVE GROUP STUDY",
    caption: "স্মার্ট গ্রুপ স্টাডি",
    gradient: "linear-gradient(125deg, #000080 0%, #2e1065 55%, #be185d 100%)",
    tag: "MEDHAPULSE SMART LEARNING",
    title: "স্মার্ট প্রস্তুতিতে গড়ুন আপনার সফলতার ভিত",
    subtitle: "একাডেমিক, অ্যাডমিশন ও চাকরির সেরা প্রস্তুতি এখন একই প্ল্যাটফর্মে",
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1100&q=85",
    backup: "https://images.pexels.com/photos/4145190/pexels-photo-4145190.jpeg?auto=compress&cs=tinysrgb&w=1100",
    badge: "REAL-TIME EXAM",
    caption: "নিয়মিত মডেল টেস্ট",
    gradient: "linear-gradient(125deg, #0f172a 0%, #3b0764 55%, #0369a1 100%)",
    tag: "DAILY LIVE & MODEL TEST",
    title: "প্রতিদিনের অনুশীলনই সেরা ফলাফলের চাবিকাঠি",
    subtitle: "অধ্যায়ভিত্তিক পরীক্ষা, তাৎক্ষণিক উত্তরপত্র ও মেধাতালিকা",
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1100&q=85",
    backup: "https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg?auto=compress&cs=tinysrgb&w=1100",
    badge: "CAREER & ADMISSION",
    caption: "স্বপ্নের ক্যারিয়ার গড়ুন",
    gradient: "linear-gradient(125deg, #000080 0%, #1d4ed8 55%, #9d174d 100%)",
    tag: "GOAL & ACHIEVEMENT",
    title: "স্বপ্নের শিখরে পৌঁছানোর সঠিক দিকনির্দেশনা",
    subtitle: "বিসিএস, ব্যাংক, মেডিকেল ও ইঞ্জিনিয়ারিং প্রস্তুতির পূর্ণাঙ্গ সাপোর্ট",
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1100&q=85",
    backup: "https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=1100",
    badge: "DIGITAL CLASSROOM",
    caption: "ডিজিটাল লেকচার ও বই",
    gradient: "linear-gradient(125deg, #064e3b 0%, #0284c7 55%, #1e1b4b 100%)",
    tag: "SMART STUDY LOCKER & BOOKS",
    title: "পাঠ্যবই, লেকচার শিট ও ভিডিও ক্লাস",
    subtitle: "যেকোনো সময় যেকোনো স্থান থেকে পড়াশোনা চালিয়ে যান নির্বিঘ্নে",
  },
];

export default function SceneryBannerSlider({ actionLabel, actionPath }) {
  const [index, setIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  const current = SMART_SLIDES[index];
  
  useEffect(() => {
    setProgress(0);
    const step = 100;
    const total = 10000;
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += step;
      if (elapsed >= total) {
        setIndex((prev) => (prev + 1) % SMART_SLIDES.length);
        elapsed = 0;
        setProgress(0);
      } else {
        setProgress((elapsed / total) * 100);
      }
    }, step);

    return () => clearInterval(timer);
  }, [index]);

  useEffect(() => {
    const fullTitle = current.title;
    let charPos = 0;
    setTypedText("");
    const typeTimer = setInterval(() => {
      charPos += 1;
      setTypedText(fullTitle.slice(0, charPos));
      if (charPos >= fullTitle.length) clearInterval(typeTimer);
    }, 38);
    return () => clearInterval(typeTimer);
  }, [index, current.title]);

  const prevSlide = () => setIndex((prev) => (prev - 1 + SMART_SLIDES.length) % SMART_SLIDES.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % SMART_SLIDES.length);

  return (
    <div
      className="scenery-banner-slider relative mx-0 mb-3 h-[164px] w-[calc(100%+1.5rem)] overflow-hidden sm:mx-0 sm:mb-4 sm:h-[224px] sm:w-full"
      style={{ background: current.gradient }}
    >
      {/* ???????? ????? (Slanted) ???: ??????? w-[36%] ???? ???????? ???? ????? ???? ?? ??? */}
      <div
        className="pointer-events-none absolute top-0 right-0 bottom-0 w-[34%] overflow-hidden sm:w-[49%]"
        style={{
          clipPath: "polygon(16% 0%, 100% 0%, 100% 100%, 0% 100%)",
        }}
      >
        {SMART_SLIDES.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={slide.id}
              className="absolute inset-0 transition-all duration-700"
              style={{
                opacity: active ? 1 : 0,
                transform: active ? "scale(1.03)" : "scale(1)",
              }}
            >
              <img
                src={slide.image}
                alt={slide.caption}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (e.currentTarget.src !== slide.backup) {
                    e.currentTarget.src = slide.backup;
                  }
                }}
                className="h-full w-full object-cover object-center"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(90deg, rgba(0, 0, 80, 0.35) 0%, rgba(0, 0, 0, 0.08) 40%, rgba(0, 0, 0, 0.25) 100%)",
                }}
              />
              <div
                className="hidden sm:block absolute right-0 bottom-0 left-0 px-4 py-1.5 text-right text-xs font-black"
                style={{
                  background: "linear-gradient(0deg, rgba(0, 0, 80, 0.85) 0%, transparent 100%)",
                  color: "#fef08a",
                  WebkitTextFillColor: "#fef08a",
                }}
              >
                {slide.caption}
              </div>
            </div>
          );
        })}
      </div>

      {/* ???????? ???? ? ????????: ??????? w-[64%] ? ???????? ????? ?????? */}
      <div className="relative z-10 flex h-full w-[66%] flex-col justify-between py-2.5 pr-2 pl-2 text-left sm:w-[54%] sm:px-6 sm:py-4">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="inline-block px-2 py-0.5 text-[7.5px] font-black tracking-wider uppercase sm:px-2.5 sm:text-[10px]"
              style={{ backgroundColor: "#facc15", color: "#000080", WebkitTextFillColor: "#000080" }}
            >
              {current.tag}
            </span>
            <span
              className="hidden sm:inline-block px-2 py-0.5 text-[9px] font-black tracking-wider uppercase"
              style={{ backgroundColor: "rgba(255,255,255,0.16)", color: "#fef08a", WebkitTextFillColor: "#fef08a" }}
            >
              {current.badge}
            </span>
          </div>

          <div
          className="mt-1.5 h-[32px] overflow-hidden text-[11px] font-black leading-snug break-words sm:mt-2 sm:h-[60px] sm:text-xl md:text-2xl"
          style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}
        >
          <span>{typedText}</span>
          <span className="ml-0.5 inline-block animate-pulse" style={{ color: "#facc15", WebkitTextFillColor: "#facc15" }}>|</span>
        </div>

          <p
            className="mt-1 line-clamp-2 h-[26px] text-[9.5px] leading-snug font-semibold break-words sm:mt-1.5 sm:h-[38px] sm:text-xs md:text-sm"
            style={{ color: "#f1f5f9", WebkitTextFillColor: "#f1f5f9" }}
          >
            {current.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            {SMART_SLIDES.map((s, idx) => (
              <span
                key={s.id}
                onClick={() => setIndex(idx)}
                style={{
                  width: idx === index ? "20px" : "7px",
                  height: "6px",
                  borderRadius: "9999px",
                  cursor: "pointer",
                  display: "inline-block",
                  backgroundColor: idx === index ? "#facc15" : "rgba(255,255,255,0.7)",
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {actionLabel && actionPath && (
              <button
                type="button"
                onClick={() => navigate(actionPath)}
                className="!rounded-full h-6 px-2.5 text-[9px] font-black uppercase sm:h-8 sm:px-4 sm:text-xs"
              >
                {actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous"
              style={{ width: "26px", height: "26px", padding: 0 }}
              className="!rounded-full hidden sm:flex items-center justify-center text-xs font-black"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next"
              style={{ width: "26px", height: "26px", padding: 0 }}
              className="!rounded-full hidden sm:flex items-center justify-center text-xs font-black"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <div
      style={{ backgroundColor: "rgba(255, 255, 255, 0.22)", zIndex: 30 }}
      className="pointer-events-none absolute right-0 bottom-0 left-0 h-1 w-full overflow-hidden"
    >
      <div
        style={{
          width: `${progress}%`,
          background: "linear-gradient(90deg, #facc15 0%, #d611d0 50%, #ff4500 100%)",
          transition: "width 0.1s linear",
        }}
        className="h-full"
      />
    </div>
  </div>
);
}
