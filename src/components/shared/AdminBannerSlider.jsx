import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SLIDES = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1100&q=85",
    backup:
      "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%20400%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23090d3a%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%233b0764%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2386198f%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22580%22%20cy%3D%22120%22%20r%3D%22110%22%20fill%3D%22%23facc15%22%20fill-opacity%3D%220.22%22%2F%3E%3Crect%20x%3D%22180%22%20y%3D%2290%22%20width%3D%22440%22%20height%3D%22220%22%20rx%3D%2222%22%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.12%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%222.5%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22195%22%20font-family%3D%22sans-serif%22%20font-size%3D%2226%22%20font-weight%3D%22900%22%20fill%3D%22%23ffffff%22%20text-anchor%3D%22middle%22%3EMEDHAPULSE%20ADMIN%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22232%22%20font-family%3D%22sans-serif%22%20font-size%3D%2214%22%20font-weight%3D%22700%22%20fill%3D%22%23fde047%22%20text-anchor%3D%22middle%22%3ESMART%20CONTROL%20PANEL%3C%2Ftext%3E%3C%2Fsvg%3E",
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
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1100&q=85",
    backup:
      "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%20400%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23090d3a%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%233b0764%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2386198f%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22580%22%20cy%3D%22120%22%20r%3D%22110%22%20fill%3D%22%23facc15%22%20fill-opacity%3D%220.22%22%2F%3E%3Crect%20x%3D%22180%22%20y%3D%2290%22%20width%3D%22440%22%20height%3D%22220%22%20rx%3D%2222%22%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.12%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%222.5%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22195%22%20font-family%3D%22sans-serif%22%20font-size%3D%2226%22%20font-weight%3D%22900%22%20fill%3D%22%23ffffff%22%20text-anchor%3D%22middle%22%3EMEDHAPULSE%20ADMIN%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22232%22%20font-family%3D%22sans-serif%22%20font-size%3D%2214%22%20font-weight%3D%22700%22%20fill%3D%22%23fde047%22%20text-anchor%3D%22middle%22%3ESMART%20CONTROL%20PANEL%3C%2Ftext%3E%3C%2Fsvg%3E",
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
      "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1100&q=85",
    backup:
      "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%20400%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23090d3a%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%233b0764%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2386198f%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22580%22%20cy%3D%22120%22%20r%3D%22110%22%20fill%3D%22%23facc15%22%20fill-opacity%3D%220.22%22%2F%3E%3Crect%20x%3D%22180%22%20y%3D%2290%22%20width%3D%22440%22%20height%3D%22220%22%20rx%3D%2222%22%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.12%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%222.5%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22195%22%20font-family%3D%22sans-serif%22%20font-size%3D%2226%22%20font-weight%3D%22900%22%20fill%3D%22%23ffffff%22%20text-anchor%3D%22middle%22%3EMEDHAPULSE%20ADMIN%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22232%22%20font-family%3D%22sans-serif%22%20font-size%3D%2214%22%20font-weight%3D%22700%22%20fill%3D%22%23fde047%22%20text-anchor%3D%22middle%22%3ESMART%20CONTROL%20PANEL%3C%2Ftext%3E%3C%2Fsvg%3E",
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
      {/* ?????? ???: ????????? ???? ??????? ?? ?????? ??????? ADMIN ????? */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #fde047 0%, #facc15 55%, #f59e0b 100%)",
        }}
        className="pointer-events-none absolute top-1/2 left-0 z-30 flex -translate-y-1/2 items-center justify-center rounded-r-xl border-y-2 border-r-2 border-white/80 px-1 py-3 shadow-lg lg:hidden"
      >
        <span className="rotate-180 text-[10px] leading-none font-black tracking-[0.22em] text-[#090d3a] uppercase [writing-mode:vertical-rl]">
          ADMIN
        </span>
      </div>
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
          className="absolute right-0 bottom-0 left-0 hidden py-1 pr-4 pl-7 text-right text-[11px] font-black sm:block lg:px-5"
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
      <div className="relative z-10 flex w-[60%] flex-col justify-between gap-2 py-3.5 pr-3.5 pl-7 text-left sm:min-h-[180px] sm:w-[54%] sm:px-6 sm:py-5 lg:p-5">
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
            className="mt-0 text-xs leading-snug font-black sm:text-lg"
          >
            {cur.title}
          </h2>
          <p
            style={{ color: "#e2e8f0", WebkitTextFillColor: "#e2e8f0" }}
            className="mt-0 text-[10px] font-semibold sm:text-xs"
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
