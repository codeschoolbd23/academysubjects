import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import img1 from "../../assets/1.avif";
import img2 from "../../assets/2.avif";
import img3 from "../../assets/3.avif";
import img4 from "../../assets/4.avif";
import img5 from "../../assets/5.avif";
import img6 from "../../assets/6.avif";
import img7 from "../../assets/7.avif";
import img8 from "../../assets/8.avif";
import img9 from "../../assets/9.avif";

const SLIDES = [
  {
    img: img1,
    tag: "ACADEMIC PREPARATION",
    title: "ষষ্ঠ থেকে দ্বাদশ শ্রেণির পূর্ণাঙ্গ প্রস্তুতি ও লাইভ কুইজ",
    sub: "বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগের অধ্যায়ভিত্তিক মডেল টেস্ট",
  },
  {
    img: img2,
    tag: "ADMISSION TEST",
    title: "মেডিকেল, ইঞ্জিনিয়ারিং ও বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি",
    sub: "ক, খ, গ, ঘ ইউনিটের প্রশ্নব্যাংক ও রিয়েল-টাইম এক্সাম",
  },
  {
    img: img3,
    tag: "JOB PREPARATION",
    title: "বিসিএস (BCS), NTRCA, ব্যাংক ও সরকারি চাকরি প্রস্তুতি",
    sub: "প্রিলিমিনারি ও লিখিত পরীক্ষার স্পেশাল সাজেশন ও কুইজ",
  },
  {
    img: img4,
    tag: "DIPLOMA & ICT",
    title: "ডিপ্লোমা ও আইসিটি কোর্স — প্র্যাকটিক্যাল ও মডেল টেস্ট",
    sub: "আধুনিক তথ্যপ্রযুক্তি ও ডিপ্লোমা শিক্ষার্থীদের জন্য বিশেষ আয়োজন",
  },
  {
    img: img5,
    tag: "NCTB & BOARD BOOKS",
    title: "NCTB বোর্ড বই, PDF লেকচার শিট ও শর্ট সাজেশন",
    sub: "যেকোনো সময় পড়ুন এবং ডাউনলোড করুন গুরুত্বপূর্ণ নোটস",
  },
  {
    img: img6,
    tag: "ANIMATED LECTURES",
    title: "অ্যানিমেটেড ভিডিও লেকচার ও সহজ ব্যাখ্যা",
    sub: "কঠিন বিষয়গুলো ভিজ্যুয়াল অ্যানিমেশনের মাধ্যমে সহজে আয়ত্ত করুন",
  },
  {
    img: img7,
    tag: "SMART ANALYTICS",
    title: "স্মার্ট রেজাল্ট অ্যানালাইসিস ও রোল ভিত্তিক প্রোফাইল",
    sub: "নিজের দুর্বলতা চিহ্নিত করে প্রতিটি পরীক্ষায় এগিয়ে থাকুন",
  },
  {
    img: img8,
    tag: "INSTANT QUIZ & RANK",
    title: "তাৎক্ষণিক কুইজ প্র্যাকটিস ও লিডারবোর্ড র‍্যাংকিং",
    sub: "হাজারো শিক্ষার্থীর সাথে প্রতিযোগিতা করে নিজের অবস্থান যাচাই করুন",
  },
  {
    img: img9,
    tag: "MEDHAPULSE SMART PORTAL",
    title: "অভিজ্ঞ মেন্টরদের দিকনির্দেশনায় সেরা ফলাফল অর্জন করুন",
    sub: "একই প্ল্যাটফর্মে পড়াশোনা, অনুশীলন ও পূর্ণাঙ্গ প্রস্তুতি",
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
    const typer = setInterval(() => {
      step += 1;
      setTypedCount(step);
      if (step >= cur.title.length) clearInterval(typer);
    }, 38);
    return () => clearInterval(typer);
  }, [idx, cur.title]);

  useEffect(() => {
    const t = setInterval(() => setIdx((p) => (p + 1) % SLIDES.length), 4800);
    return () => clearInterval(t);
  }, []);

  const prev = () => setIdx((p) => (p - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setIdx((p) => (p + 1) % SLIDES.length);

  return (
    <div className="group relative h-56 w-full overflow-hidden rounded-none border-0 bg-slate-950 shadow-lg sm:h-72 md:h-96 lg:h-[440px] xl:h-[480px]">
      {SLIDES.map((s, i) => (
        <img
          key={i}
          src={s.img}
          alt={s.title}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === idx ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />
      ))}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-slate-950/20" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
      <div className="absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 px-4 sm:px-8 md:px-12">
        <div className="max-w-2xl space-y-1.5 sm:space-y-2.5">
          <span className="inline-block rounded-full border border-amber-400/80 bg-indigo-950/85 px-3 py-0.5 text-[10px] font-extrabold tracking-wider text-amber-300 shadow-xs sm:text-xs">
            ✨ {cur.tag}
          </span>
          <h2 className="min-h-[2.6rem] text-base leading-snug font-extrabold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:min-h-[3.8rem] sm:text-2xl md:min-h-[4.8rem] md:text-3xl lg:text-4xl">
            {cur.title.slice(0, typedCount)}
            <span className="ml-0.5 inline-block animate-pulse text-amber-400">
              |
            </span>
          </h2>
          <p className="line-clamp-2 text-[11px] font-semibold text-slate-200/95 drop-shadow sm:text-sm md:text-base">
            {cur.sub}
          </p>
        </div>
      </div>
      <div className="absolute bottom-3 left-4 z-10 flex items-center gap-2 sm:bottom-5 sm:left-8 md:left-12">
        <button
          type="button"
          onClick={() => navigate(actionPath)}
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="btn btn-xs sm:btn-sm cursor-pointer rounded-full border border-amber-400/90 px-4 font-semibold text-white shadow-md transition-all hover:scale-105 hover:brightness-110"
        >
          {actionLabel}
        </button>
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-amber-400/70 bg-slate-950/75 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-indigo-900 sm:h-8 sm:w-8"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-amber-400/70 bg-slate-950/75 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-indigo-900 sm:h-8 sm:w-8"
        >
          ›
        </button>
      </div>
      <div className="absolute right-4 bottom-3.5 z-10 flex items-center gap-1.5 sm:right-8 sm:bottom-5 md:right-12">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-2 cursor-pointer rounded-full transition-all ${i === idx ? "w-6 bg-amber-400" : "w-2 bg-white/70 hover:bg-white"}`}
          />
        ))}
      </div>
    </div>
  );
}
