import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const ADMIN_SLIDES = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1100&q=85",
    backup: "https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1100",
    badge: "ADMIN CONTROL CENTER",
    caption: "স্মার্ট অ্যাডমিন ড্যাশবোর্ড",
    gradient: "linear-gradient(125deg, #000080 0%, #311042 55%, #be185d 100%)",
    tag: "MEDHAPULSE ADMIN SUITE",
    title: "শিক্ষার্থী, প্রশ্ন ব্যাংক ও কোর্স পরিচালনা এখন আরও সহজ",
    subtitle: "একই প্যানেল থেকে সকল অনুমোদন, পেমেন্ট ও লাইভ পরীক্ষা নিয়ন্ত্রণ করুন",
    btnLabel: "🛡️ অনুমোদন পেজ",
    btnPath: "/admin/approval",
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1100&q=85",
    backup: "https://images.pexels.com/photos/669615/pexels-photo-669615.jpeg?auto=compress&cs=tinysrgb&w=1100",
    badge: "QUESTION BANK & PDF",
    caption: "ডিজিটাল প্রশ্ন ব্যাংক",
    gradient: "linear-gradient(125deg, #0f172a 0%, #3b0764 55%, #0284c7 100%)",
    tag: "ACADEMIC & JOB CONTENT",
    title: "নতুন প্রশ্নপত্র, লেকচার শিট ও সার্কুলার যুক্ত করুন",
    subtitle: "একাডেমিক, অ্যাডমিশন ও জব সেক্টরের সকল কনটেন্ট তাৎক্ষণিক আপডেট করুন",
    btnLabel: "📚 প্রশ্ন ব্যাংক",
    btnPath: "/admin/quizzes",
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1100&q=85",
    backup: "https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=1100",
    badge: "STUDENT & ACCESS",
    caption: "শিক্ষার্থী অ্যাক্সেস কন্ট্রোল",
    gradient: "linear-gradient(125deg, #000080 0%, #1d4ed8 55%, #9d174d 100%)",
    tag: "PERMISSION & SUPPORT",
    title: "নিবন্ধিত শিক্ষার্থীদের পারমিশন ও সাপোর্ট মেসেজ",
    subtitle: "বিষয়ভিত্তিক অ্যাক্সেস প্রদান এবং শিক্ষার্থীদের প্রশ্নের সরাসরি উত্তর দিন",
    btnLabel: "👥 শিক্ষার্থী তালিকা",
    btnPath: "/admin/students",
  },
];

export default function AdminBannerSlider() {
  const [index, setIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  const current = ADMIN_SLIDES[index];

  useEffect(() => {
    setProgress(0);
    const step = 100;
    const total = 10000;
    let elapsed = 0;
    const timer = setInterval(() => {
      elapsed += step;
      if (elapsed >= total) {
        setIndex((prev) => (prev + 1) % ADMIN_SLIDES.length);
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
    }, 36);
    return () => clearInterval(typeTimer);
  }, [index, current.title]);

  return (
    <div
      className="scenery-banner-slider relative mb-2 mt-4 w-full overflow-hidden"
      style={{ background: current.gradient, borderTop: "none", boxShadow: "none" }}
    >
      <div
        className="pointer-events-none absolute top-0 right-0 bottom-0 w-[35%] overflow-hidden sm:w-[46%]"
        style={{ clipPath: "polygon(16% 0%, 100% 0%, 100% 100%, 0% 100%)" }}
      >
        {ADMIN_SLIDES.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={slide.id}
              className="absolute inset-0 transition-all duration-700"
              style={{ opacity: active ? 1 : 0, transform: active ? "scale(1.03)" : "scale(1)" }}
            >
              <img
                src={slide.image}
                alt={slide.caption}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (e.currentTarget.src !== slide.backup) e.currentTarget.src = slide.backup;
                }}
                className="h-full w-full object-cover object-center"
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(90deg, rgba(0, 0, 80, 0.42) 0%, rgba(0, 0, 0, 0.12) 45%, rgba(0, 0, 0, 0.3) 100%)" }}
              />
              <div
                className="hidden sm:block absolute right-0 bottom-0 left-0 px-4 py-1.5 text-right text-xs font-black"
                style={{ background: "linear-gradient(0deg, rgba(0, 0, 80, 0.85) 0%, transparent 100%)", color: "#fef08a", WebkitTextFillColor: "#fef08a" }}
              >
                {slide.caption}
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative z-10 flex w-[65%] flex-col justify-between gap-2 py-2.5 pr-2 pl-2 text-left sm:min-h-[195px] sm:w-[56%] sm:gap-3 sm:px-6 sm:py-4">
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
            className="mt-1.5 text-[11px] font-black leading-snug break-words sm:mt-2 sm:min-h-[3.2rem] sm:text-lg md:text-xl"
            style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}
          >
            <span style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}>{typedText}</span>
            <span className="ml-0.5 inline-block animate-pulse" style={{ color: "#facc15", WebkitTextFillColor: "#facc15" }}>|</span>
          </div>

          <p
            className="mt-1 text-[9.5px] leading-snug font-semibold break-words sm:mt-1 sm:text-xs"
            style={{ color: "#f1f5f9", WebkitTextFillColor: "#f1f5f9" }}
          >
            {current.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            {ADMIN_SLIDES.map((s, idx) => (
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

          <button
            type="button"
            onClick={() => navigate(current.btnPath)}
            className="!rounded-full h-6 px-3 text-[9px] font-black uppercase sm:h-8 sm:px-4 sm:text-xs"
          >
            {current.btnLabel}
          </button>
        </div>
      </div>

      <div className="relative z-20 h-1 w-full" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
        <div
          className="h-full transition-all duration-100"
          style={{ width: `${progress}%`, background: "linear-gradient(90deg, #facc15 0%, #d611d0 50%, #38bdf8 100%)" }}
        />
      </div>
    </div>
  );
}