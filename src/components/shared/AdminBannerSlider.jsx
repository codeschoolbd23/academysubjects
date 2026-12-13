import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SLIDES = [
  {
    id: 1,
    image:
      "https://unsplash.com1551288049-bebda4e38f71?auto=format&fit=crop&w=1100&q=85",
    backup:
      "https://pexels.com590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1100",
    caption: "স্মার্ট অ্যাডমিন ড্যাশবোর্ড",
    gradient: "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #be185d 100%)",
    tag: "MEDHAPULSE ADMIN SUITE",
    title: "শিক্ষার্থী, প্রশ্ন ব্যাংক ও কোর্স পরিচালনা এখন আরও সহজ",
    subtitle: "একই প্যানেল থেকে সকল অনুমোদন, পেমেন্ট ও লাইভ পরীক্ষা নিয়ন্ত্রণ করুন",
    btnLabel: "🛡️ অনুমোদন পেজ",
    btnPath: "/admin/approval",
  },
  {
    id: 2,
    image:
      "https://unsplash.com1460925895917-afdab827c52f?auto=format&fit=crop&w=1100&q=85",
    backup:
      "https://pexels.com590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1100",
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
    image:
      "https://unsplash.com1553877522-43269d4ea984?auto=format&fit=crop&w=1100&q=85",
    backup:
      "https://pexels.com590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1100",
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
  const [idx, setIdx] = useState(0);
  const navigate = useNavigate();
  const cur = SLIDES[idx];

  useEffect(() => {
    const t = setInterval(() => setIdx((p) => (p + 1) % SLIDES.length), 8500);
    return () => clearInterval(t);
  }, []);

  return (
    <section
      className="relative mb-3 w-full overflow-hidden rounded-none border-b-2 border-amber-400 shadow-lg"
      style={{ background: cur.gradient }}
    >
      {/* ????? ?????? ????? (Slanted Line) ??????? ??? ? ??????? */}
      <div
        className="pointer-events-none absolute top-0 right-0 bottom-0 w-[44%] overflow-hidden sm:w-[50%]"
        style={{ clipPath: "polygon(18% 0%, 100% 0%, 100% 100%, 0% 100%)" }}
      >
        <img
          src={cur.image}
          alt={cur.caption}
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (e.currentTarget.src !== cur.backup)
              e.currentTarget.src = cur.backup;
          }}
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(9, 13, 58, 0.45) 0%, rgba(0,0,0,0.12) 60%)",
          }}
        />
        <div
          className="absolute right-0 bottom-0 left-0 hidden px-4 py-1 text-right text-[11px] font-black sm:block"
          style={{
            background:
              "linear-gradient(0deg, rgba(9, 13, 58, 0.85) 0%, transparent 100%)",
            color: "#fde047",
          }}
        >
          {cur.caption}
        </div>
      </div>

      {/* ?????? ?????? ?????? ???? */}
      <div
        className="pointer-events-none absolute top-0 right-0 bottom-0 w-[44%] sm:w-[50%]"
        style={{
          clipPath: "polygon(18% 0%, 19.2% 0%, 1.2% 100%, 0% 100%)",
          background: "linear-gradient(180deg, #facc15 0%, #d611d0 100%)",
        }}
      />

      {/* ????? ????? ??????? ?????????? ?????? ?????? */}
      <div className="relative z-10 flex w-[60%] flex-col justify-between gap-2 p-3.5 text-left sm:min-h-[180px] sm:w-[54%] sm:px-6 sm:py-5">
        <div>
          <span
            style={{
              backgroundColor: "#facc15",
              color: "#090d3a",
              WebkitTextFillColor: "#090d3a",
            }}
            className="inline-block rounded-none px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase"
          >
            {cur.tag}
          </span>
          <h2
            style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}
            className="mt-2 text-xs leading-snug font-black sm:text-lg"
          >
            {cur.title}
          </h2>
          <p
            style={{ color: "#e2e8f0", WebkitTextFillColor: "#e2e8f0" }}
            className="mt-1 text-[10px] font-semibold sm:text-xs"
          >
            {cur.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            {SLIDES.map((s, i) => (
              <span
                key={s.id}
                onClick={() => setIdx(i)}
                style={{
                  backgroundColor:
                    i === idx ? "#facc15" : "rgba(255,255,255,0.55)",
                  width: i === idx ? "22px" : "8px",
                  height: "5px",
                }}
                className="inline-block cursor-pointer transition-all"
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => navigate(cur.btnPath)}
            className="btn btn-xs sm:btn-sm btn-warning rounded-none font-black uppercase"
          >
            {cur.btnLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
