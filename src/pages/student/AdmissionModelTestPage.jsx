import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import Footer from "../../components/shared/Footer";

const TRACK_CONFIGS = {
  medical: {
    id: "medical",
    icon: "🏥",
    badge: "MEDICAL MODEL TEST",
    title: "মেডিকেল ভর্তি মডেল টেস্ট",
    subtitle:
      "সরকারি মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষার আসল মানবণ্টন অনুযায়ী স্পেশাল মডেল টেস্ট",
    totalMarks: 100,
    durationMin: 60,
    timePerQ: 36,
    subjects: [
      {
        name: "জীববিজ্ঞান (Biology)",
        marks: 30,
        keys: ["জীববিজ্ঞান", "উদ্ভিদ", "প্রাণি", "biology", "botany", "zoology"],
      },
      { name: "রসায়ন (Chemistry)", marks: 25, keys: ["রসায়ন", "chemistry"] },
      { name: "পদার্থবিজ্ঞান (Physics)", marks: 20, keys: ["পদার্থ", "physics"] },
      { name: "ইংরেজি (English)", marks: 15, keys: ["ইংরেজি", "english"] },
      {
        name: "সাধারণ জ্ঞান (GK)",
        marks: 10,
        keys: ["সাধারণ জ্ঞান", "বাংলাদেশ", "আন্তর্জাতিক", "gk"],
      },
    ],
  },
  engineering: {
    id: "engineering",
    icon: "⚙️",
    badge: "ENGINEERING MODEL TEST",
    title: "ইঞ্জিনিয়ারিং ভর্তি মডেল টেস্ট",
    subtitle: "BUET, CKRUET ও IUT প্রিলিমিনারি স্ট্যান্ডার্ড স্পেশাল মডেল টেস্ট",
    totalMarks: 100,
    durationMin: 60,
    timePerQ: 36,
    subjects: [
      { name: "উচ্চতর গণিত (Higher Math)", marks: 40, keys: ["গণিত", "math"] },
      { name: "পদার্থবিজ্ঞান (Physics)", marks: 30, keys: ["পদার্থ", "physics"] },
      { name: "রসায়ন (Chemistry)", marks: 30, keys: ["রসায়ন", "chemistry"] },
    ],
  },
  university: {
    id: "university",
    icon: "🏛️",
    badge: "UNIVERSITY MODEL TEST",
    title: "বিশ্ববিদ্যালয় ভর্তি মডেল টেস্ট",
    subtitle: "ঢাবি, রাবি, চবি, জাবি ও GST গুচ্ছ স্পেশাল মডেল টেস্ট",
    totalMarks: 100,
    durationMin: 60,
    timePerQ: 36,
    subjects: [
      { name: "বাংলা (Bangla)", marks: 25, keys: ["বাংলা", "bangla"] },
      { name: "ইংরেজি (English)", marks: 25, keys: ["ইংরেজি", "english"] },
      {
        name: "সাধারণ জ্ঞান / বিজ্ঞান",
        marks: 50,
        keys: ["সাধারণ জ্ঞান", "পদার্থ", "রসায়ন", "জীববিজ্ঞান", "gk"],
      },
    ],
  },
};

export default function AdmissionModelTestPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [subjects, setSubjects] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const activeTrack = useMemo(() => {
    const qTrack = String(searchParams.get("track") || "").toLowerCase();
    let cached = "";
    try {
      cached = localStorage.getItem("mp_active_course_layout") || "";
    } catch {}
    const raw = `${qTrack} ${cached}`.toLowerCase();
    if (raw.includes("engineering")) return TRACK_CONFIGS.engineering;
    if (raw.includes("university") || raw.includes("unit"))
      return TRACK_CONFIGS.university;
    return TRACK_CONFIGS.medical;
  }, [searchParams]);

  useEffect(() => {
    const unsubSub = onSnapshot(collection(db, "subjects"), (snap) => {
      setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    const unsubQ = onSnapshot(collection(db, "quizzes"), (snap) => {
      setQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => {
      unsubSub();
      unsubQ();
    };
  }, []);

  const getPoolForSubjectItem = (item) => {
    const matchedSubs = subjects.filter((s) => {
      const t = String(s.title || s.name || "").toLowerCase();
      return item.keys.some((k) => t.includes(k.toLowerCase()));
    });
    const subIds = new Set(matchedSubs.map((s) => s.id));
    const direct = questions.filter((q) => subIds.has(q.subjectId));
    if (direct.length > 0) return direct;
    return questions.filter((q) => {
      const qs = String(q.subjectName || q.subject || "").toLowerCase();
      return item.keys.some((k) => qs.includes(k.toLowerCase()));
    });
  };

  const totalPoolCount = useMemo(() => {
    const ids = new Set();
    activeTrack.subjects.forEach((it) => {
      getPoolForSubjectItem(it).forEach((q) => ids.add(q.id));
    });
    return ids.size;
  }, [activeTrack, subjects, questions]);

  const launchModelTest = (title, marks, customSubjectItem = null) => {
    let pool = [];
    if (customSubjectItem) {
      const itemQs = getPoolForSubjectItem(customSubjectItem);
      pool = [...itemQs].sort(() => Math.random() - 0.5).slice(0, marks);
    } else {
      const ratio = marks / activeTrack.totalMarks;
      for (const item of activeTrack.subjects) {
        const need = Math.max(1, Math.round(item.marks * ratio));
        const subQs = getPoolForSubjectItem(item);
        const picked = [...subQs]
          .sort(() => Math.random() - 0.5)
          .slice(0, need);
        pool = [...pool, ...picked];
      }
      pool = pool.slice(0, marks);
    }

    if (pool.length === 0) {
      alert("এই মডেল টেস্টের জন্য এখনো পর্যাপ্ত প্রশ্ন যুক্ত হয়নি।");
      return;
    }

    navigate("/job/exam", {
      state: {
        jobTrack: {
          id: `adm_mt_${activeTrack.id}_${marks}`,
          category: "admission",
          badge: activeTrack.badge,
          title: `${title} (${pool.length} নম্বর)`,
          timePerQ: activeTrack.timePerQ,
          negativeMark: 0.25,
        },
        questionCount: pool.length,
        preGeneratedQuestions: pool,
      },
    });
  };

  const fullMockSets = [
    {
      badge: "FULL MODEL TEST 01",
      title: `${activeTrack.title} — সেট ১ (পূর্ণাঙ্গ ১০০ নম্বর)`,
      desc: "মূল ভর্তি পরীক্ষার অনুরূপ ১০০ নম্বরের পূর্ণাঙ্গ স্পেশাল মডেল টেস্ট ১",
      marks: 100,
      featured: true,
    },
    {
      badge: "FULL MODEL TEST 02",
      title: `${activeTrack.title} — সেট ২ (পূর্ণাঙ্গ ১০০ নম্বর)`,
      desc: "বিগত সালের প্রশ্ন অনালাইসিস করে তৈরি কমন উপযোগী মডেল টেস্ট ২",
      marks: 100,
      featured: false,
    },
    {
      badge: "SUPER RAPID TEST",
      title: "সুপার র‍্যাপিড মডেল টেস্ট (৫০ নম্বর)",
      desc: "সব বিষয়ের গুরুত্বপূর্ণ ৫০টি MCQ নিয়ে দ্রুত স্পিড পরীক্ষা",
      marks: 50,
      featured: false,
    },
  ];

  return (
    <div className="bg-base-200/60 flex min-h-screen flex-col font-sans">
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-3 pt-3 pb-12 sm:px-5">
        {/* ?. ?????? ????????? ???? ??????? */}
        <div className="card bg-base-100 overflow-hidden rounded-3xl border-2 border-amber-400/80 shadow-xl">
          <div className="flex h-1.5 w-full">
            <div className="bg-primary flex-1" />
            <div className="bg-secondary flex-1" />
            <div className="flex-1 bg-amber-400" />
          </div>

          <div
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="flex flex-col justify-between gap-4 p-4 text-left text-white sm:p-6 md:flex-row md:items-center"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-warning badge-sm text-neutral font-black uppercase">
                  🎯 {activeTrack.badge}
                </span>
                <span className="badge badge-success badge-sm font-black text-white">
                  📚 {loading ? "..." : totalPoolCount} MCQ READY
                </span>
              </div>
              <h1 className="mt-2 text-lg leading-tight font-black sm:text-2xl">
                {activeTrack.icon} {activeTrack.title}
              </h1>
              <p className="mt-1 text-xs font-semibold text-amber-100/90 sm:text-sm">
                {activeTrack.subtitle}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(`/admission?track=${activeTrack.id}`)}
                className="btn btn-xs sm:btn-sm btn-outline rounded-full border-amber-300/70 font-black text-amber-200 hover:bg-white/15"
              >
                ← ভর্তি ড্যাশবোর্ড
              </button>
              <button
                type="button"
                onClick={() =>
                  launchModelTest(activeTrack.title, activeTrack.totalMarks)
                }
                className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full px-4 font-black shadow-md"
              >
                ⚡ ১০০ নম্বরের পরীক্ষা শুরু করুন
              </button>
            </div>
          </div>
        </div>

        {/* ?. ????????? ???? ????? ??????? */}
        <div className="space-y-2.5 text-left">
          <h2 className="text-primary px-1 text-sm font-black sm:text-base">
            🏆 পূর্ণাঙ্গ মডেল টেস্ট সেটসমূহ (Full-Length Model Tests)
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {fullMockSets.map((set, idx) => (
              <div
                key={idx}
                style={
                  set.featured
                    ? {
                        background:
                          "linear-gradient(145deg, #090d3a 0%, #3b0764 60%, #86198f 100%)",
                      }
                    : undefined
                }
                className={`card justify-between gap-4 rounded-3xl border-2 p-5 shadow-lg transition-all duration-200 hover:-translate-y-1 ${
                  set.featured
                    ? "border-amber-400 text-white"
                    : "border-primary/15 bg-base-100 text-primary hover:border-amber-400"
                }`}
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span
                      className={`badge badge-xs font-black ${
                        set.featured
                          ? "badge-warning text-neutral"
                          : "badge-primary badge-outline"
                      }`}
                    >
                      {set.badge}
                    </span>
                    <span
                      className={`badge badge-xs font-black ${
                        set.featured
                          ? "border-amber-300/60 bg-white/15 text-amber-200"
                          : "badge-ghost text-secondary"
                      }`}
                    >
                      {set.marks} MCQ • -0.25
                    </span>
                  </div>

                  <h3 className="text-base leading-snug font-black">
                    {set.title}
                  </h3>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed font-semibold ${
                      set.featured
                        ? "text-amber-100/90"
                        : "text-base-content/75"
                    }`}
                  >
                    {set.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => launchModelTest(set.title, set.marks)}
                  className={`btn btn-sm w-full rounded-full font-black shadow-md ${
                    set.featured
                      ? "btn-warning text-neutral"
                      : "btn-primary text-white"
                  }`}
                >
                  ⚡ মডেল টেস্ট শুরু করুন →
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ?. ??????????? ??????? ???? ????? (??????????, ?????, ?????????????, ??????, ?????? ?????) */}
        <div className="space-y-2.5 text-left">
          <h2 className="text-primary px-1 text-sm font-black sm:text-base">
            📚 বিষয়ভিত্তিক স্পেশাল মডেল টেস্ট (Subject-Wise Model Tests)
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeTrack.subjects.map((subItem, idx) => {
              const count = getPoolForSubjectItem(subItem).length;
              return (
                <div
                  key={idx}
                  className="card border-primary/15 bg-base-100 justify-between gap-3 rounded-3xl border p-4 shadow-md transition-all hover:border-amber-400"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="badge badge-warning badge-xs text-neutral font-black">
                        মানবণ্টন: {subItem.marks} নম্বর
                      </span>
                      <span className="badge badge-success badge-xs font-black text-white">
                        {count} MCQ
                      </span>
                    </div>
                    <h3 className="text-primary mt-2 text-sm font-black sm:text-base">
                      {subItem.name}
                    </h3>
                    <p className="text-base-content/70 mt-0.5 text-[11px] font-semibold">
                      শুধুমাত্র {subItem.name} থেকে {subItem.marks} নম্বরের স্পেশাল
                      মডেল টেস্ট
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      launchModelTest(
                        `${subItem.name} স্পেশাল মডেল টেস্ট`,
                        subItem.marks,
                        subItem,
                      )
                    }
                    style={{
                      background:
                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="btn btn-xs sm:btn-sm w-full rounded-full border border-amber-400/80 font-black text-white shadow-2xs"
                  >
                    🎯 {subItem.marks} নম্বরের টেস্ট দিন →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
