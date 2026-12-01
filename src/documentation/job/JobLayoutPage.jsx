import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { auth, db } from "../../firebase";
import JobCategorySubjects from "./JobCategorySubjects";
import {
  BCS_200_QUOTA,
  calculateRatioCounts,
  pickBalancedFromTopics,
} from "./JobFullModelTestSection";
  
const JOB_CATEGORIES = [
  {
    id: "all",
    label: "সব ক্যাটাগরি",
    icon: "🌐",
    keywords: ["job", "চাকরি", "bcs"],
  },
  { id: "bcs", label: "বিসিএস (BCS)", icon: "🏛️", keywords: ["bcs", "বিসিএস"] },
  { id: "bank", label: "ব্যাংক জব", icon: "🏦", keywords: ["bank", "ব্যাংক"] },
  {
    id: "primary",
    label: "প্রাইমারি শিক্ষক",
    icon: "🏫",
    keywords: ["primary", "প্রাইমারি"],
  },
  {
    id: "ntrca",
    label: "NTRCA নিবন্ধন",
    icon: "🎓",
    keywords: ["ntrca", "নিবন্ধন"],
  },
  {
    id: "gk",
    label: "সাম্প্রতিক ও সাধারণ জ্ঞান",
    icon: "📰",
    keywords: ["gk", "সাধারণ জ্ঞান", "সাম্প্রতিক"],
  },
];

const DEFAULT_JOB_TRACKS = [
  {
    id: "bcs_combined",
    category: "bcs",
    badge: "BCS COMBINED",
    title: "বিসিএস (BCS) কম্বাইন্ড প্রস্তুতি",
    fallbackSubtitle:
      "বাংলা, English, বিজ্ঞান, ICT, Civics সহ ১০টি বিষয়ের আসল অনুপাতে পরীক্ষা",
    timePerQ: 30,
  },
  {
    id: "bank_combined",
    category: "bank",
    badge: "BANK COMBINED",
    title: "ব্যাংক জব কম্বাইন্ড প্রস্তুতি",
    fallbackSubtitle: "অ্যাডমিন প্যানেল থেকে যুক্ত ব্যাংক জব বিষয় ও টপিকসমূহ",
    timePerQ: 35,
  },
  {
    id: "primary_combined",
    category: "primary",
    badge: "PRIMARY COMBINED",
    title: "প্রাইমারি শিক্ষক কম্বাইন্ড প্রস্তুতি",
    fallbackSubtitle:
      "অ্যাডমিন প্যানেল থেকে যুক্ত প্রাইমারি নিয়োগ বিষয় ও টপিকসমূহ",
    timePerQ: 30,
  },
  {
    id: "ntrca_combined",
    category: "ntrca",
    badge: "NTRCA COMBINED",
    title: "NTRCA নিবন্ধন কম্বাইন্ড প্রস্তুতি",
    fallbackSubtitle: "অ্যাডমিন প্যানেল থেকে যুক্ত নিবন্ধন বিষয় ও টপিকসমূহ",
    timePerQ: 30,
  },
  {
    id: "gk_combined",
    category: "gk",
    badge: "GK COMBINED",
    title: "সাম্প্রতিক ও সাধারণ জ্ঞান কম্বাইন্ড",
    fallbackSubtitle:
      "অ্যাডমিন প্যানেল থেকে যুক্ত সাধারণ জ্ঞান বিষয় ও টপিকসমূহ",
    timePerQ: 25,
  },
];

const MODEL_TEST_MENU = [
  {
    id: "bcs",
    icon: "🏛️",
    title: "বিসিএস (BCS) মডেল টেস্ট",
    sub: "১০০ নম্বর (৫০ মি.) ও ২০০ নম্বর (১০০ মি.)",
  },
  {
    id: "ntrca",
    icon: "🎓",
    title: "NTRCA নিবন্ধন মডেল টেস্ট",
    sub: "১০০ নম্বর (৫০ মি.) ও ২০০ নম্বর (১০০ মি.)",
  },
  {
    id: "primary",
    icon: "🏫",
    title: "প্রাইমারি শিক্ষক মডেল টেস্ট",
    sub: "১০০ নম্বর (৫০ মি.) ও ২০০ নম্বর (১০০ মি.)",
  },
  {
    id: "bank",
    icon: "🏦",
    title: "ব্যাংক জব (Bank) মডেল টেস্ট",
    sub: "১০০ নম্বর (৫০ মি.) ও ২০০ নম্বর (১০০ মি.)",
  },
];
function shuffleList(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  
  function buildBalancedCombinedQuestions(poolQuestions, neededCount) {
    if (poolQuestions.length === 0 || neededCount <= 0) return [];
  
    const topicBucketsMap = {};
    poolQuestions.forEach((q) => {
      const key = `${q.subjectId || "sub"}_${String(q.quizId || q.chapter || q.topic || "default").trim().toLowerCase()}`;
      if (!topicBucketsMap[key]) topicBucketsMap[key] = [];
      topicBucketsMap[key].push(q);
    });
  
    const buckets = shuffleList(Object.values(topicBucketsMap)).map((b) =>
      shuffleList(b)
    );
  
    const selected = [];
    let round = 0;
  
    while (selected.length < neededCount) {
      let added = false;
      for (let i = 0; i < buckets.length; i++) {
        if (selected.length >= neededCount) break;
        if (round < buckets[i].length) {
          selected.push(buckets[i][round]);
          added = true;
        }
      }
      if (!added) break;
      round += 1;
    }
  
    return shuffleList(selected).map((q) => {
      if (!Array.isArray(q.options)) return q;
      const origIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
      const correctText = q.options[origIdx];
      const shuffledOpts = shuffleList(q.options);
      const newIdx = shuffledOpts.indexOf(correctText);
      return {
        ...q,
        options: shuffledOpts,
        answer: newIdx,
        correctAnswer: newIdx,
      };
    });
  }
  
  export default function JobLayoutPage() {
    const location = useLocation();
    const navigate = useNavigate();
  
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [activeSection, setActiveSection] = useState(
      location.state?.defaultSection || "exams"
    );
    const [questionCount, setQuestionCount] = useState(20);
    const [jobCirculars, setJobCirculars] = useState([]);
    const [jobQuestions, setJobQuestions] = useState([]);
    const [jobSubjects, setJobSubjects] = useState([]);
  
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
    const modelDropdownRef = useRef(null);
  
    useEffect(() => {
      const handleOutsideClick = (e) => {
        if (
          modelDropdownRef.current &&
          !modelDropdownRef.current.contains(e.target)
        ) {
          setModelDropdownOpen(false);
        }
      };
      document.addEventListener("mousedown", handleOutsideClick);
      return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);
  
    useEffect(() => {
      const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
        if (!currentUser) {
          navigate("/", { replace: true });
        }
      });
      return () => unsubAuth();
    }, [navigate]);
  
    useEffect(() => {
      let allSubs = [];
      let allQs = [];
  
      const syncJobData = () => {
        const filteredSubs = allSubs.filter((s) => {
          const t = String(s.targetClass || "").toLowerCase();
          return t.includes("job") || t.includes("চাকরি") || t.includes("bcs");
        });
  
        const subIds = new Set(filteredSubs.map((s) => s.id));
        const filteredQs = allQs.filter(
          (q) => subIds.has(q.subjectId) || q.isJobExam || q.jobCategory
        );
  
        setJobSubjects(filteredSubs);
        setJobQuestions(filteredQs);
      };
  
      const qCirc = query(
        collection(db, "jobCirculars"),
        orderBy("createdAt", "desc")
      );
      const unsubCirc = onSnapshot(
        qCirc,
        (snap) => setJobCirculars(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => setJobCirculars([])
      );
  
      const unsubSub = onSnapshot(
        collection(db, "subjects"),
        (snap) => {
          allSubs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          syncJobData();
        },
        () => {}
      );
  
      const unsubQ = onSnapshot(
        collection(db, "quizzes"),
        (snap) => {
          allQs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          syncJobData();
        },
        () => setJobQuestions([])
      );
  
      return () => {
        unsubCirc();
        unsubSub();
        unsubQ();
      };
    }, []);
  
    const getCategorySubjectsAndQuestions = (catId) => {
      const catObj = JOB_CATEGORIES.find((c) => c.id === catId);
      const kws = catObj ? catObj.keywords : [];

      const matchedSubs = jobSubjects.filter((s) => {
        const classList = Array.isArray(s.targetClasses)
          ? s.targetClasses
          : [s.targetClass || ""];
        const target = classList.join(" ").toLowerCase();

        if (classList.some((c) => c.trim() === "Job / চাকরির প্রস্তুতি")) {
          return true;
        }
        return kws.some((kw) => target.includes(kw));
      });

      const matchedSubIds = new Set(matchedSubs.map((s) => s.id));
      const matchedQs = jobQuestions.filter((q) => {
        if (matchedSubIds.has(q.subjectId)) return true;
        const qCat = String(q.jobCategory || "").toLowerCase();
        return kws.some((kw) => qCat.includes(kw));
      });

      return { matchedSubs, matchedQs };
    };
  
    const filteredTracks =
      selectedCategory === "all"
        ? DEFAULT_JOB_TRACKS
        : DEFAULT_JOB_TRACKS.filter((t) => t.category === selectedCategory);
  
    const handleStartJobExam = (track) => {
      if (track.isSubjectOnly) {
        navigate("/job/exam", {
          state: {
            jobTrack: {
              ...track,
              negativeMark: track.category === "bcs" ? 0.5 : 0.25,
            },
            questionCount,
          },
        });
        return;
      }
  
      const { matchedQs } = getCategorySubjectsAndQuestions(track.category);
      let combinedRandomQs = [];
  
      if (track.category === "bcs") {
        const ratioSlots = calculateRatioCounts(BCS_200_QUOTA, questionCount);
        const usedIds = new Set();
  
        ratioSlots.forEach((slot) => {
          const subQs = matchedQs.filter((q) => {
            if (usedIds.has(q.id)) return false;
            const meta = `${q.subjectTitle || ""} ${q.chapter || ""} ${q.topic || ""}`.toLowerCase();
            return slot.keywords.some((kw) => meta.includes(kw.toLowerCase()));
          });
          const picked = pickBalancedFromTopics(subQs, slot.targetCount);
          picked.forEach((p) => {
            usedIds.add(p.id);
            combinedRandomQs.push({ ...p, assignedSubjectLabel: slot.subject });
          });
        });
  
        combinedRandomQs = shuffleList(combinedRandomQs).map((q) => {
          if (!Array.isArray(q.options)) return q;
          const origIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
          const correctText = q.options[origIdx];
          const shuffledOpts = shuffleList(q.options);
          const newIdx = shuffledOpts.indexOf(correctText);
          return {
            ...q,
            options: shuffledOpts,
            answer: newIdx,
            correctAnswer: newIdx,
          };
        });
      } else {
        combinedRandomQs = buildBalancedCombinedQuestions(matchedQs, questionCount);
      }
  
      navigate("/job/exam", {
        state: {
          jobTrack: {
            ...track,
            negativeMark: track.category === "bcs" ? 0.5 : 0.25,
            title: `${track.title} (${questionCount}টি র‍্যান্ডম MCQ)`,
          },
          questionCount,
          preGeneratedQuestions:
            combinedRandomQs.length > 0 ? combinedRandomQs : undefined,
        },
      });
    };
    return (
      <div className="min-h-screen bg-slate-50 font-sans text-left pb-12">
        <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#000066] via-[#000080] to-[#0a1960] border-b-2 border-yellow-400 shadow-lg text-white">
          <div className="w-full h-1 flex">
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-yellow-400" />
            <div className="flex-1 bg-red-600" />
          </div>

          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-3">
            <div
              onClick={() => navigate("/job")}
              className="flex items-center gap-2.5 cursor-pointer min-w-0"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-yellow-300 to-amber-500 text-[#000080] border-2 border-white !rounded-full flex items-center justify-center shrink-0 shadow-md">
                <span className="text-base sm:text-lg">💼</span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-sm sm:text-xl font-black tracking-tight text-white leading-none truncate">
                    একাডেমিক-সমাধান
                  </span>
                  <span className="bg-red-600 text-yellow-300 border border-yellow-300/70 !rounded-full text-[8px] sm:text-[9px] font-black px-2 py-0.5 tracking-widest uppercase leading-none shrink-0">
                    JOB PORTAL
                  </span>
                </div>
                <span className="block text-[10px] sm:text-xs font-semibold text-amber-200/90 mt-1 truncate">
                  চাকরির প্রস্তুতি ও নিয়োগ পরীক্ষা
                </span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              <div className="relative" ref={modelDropdownRef}>
                <button
                  type="button"
                  onClick={() => setModelDropdownOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-yellow-300 border-b-2 border-red-600 hover:border-yellow-300 text-xs sm:text-sm font-black shadow-sm transition-all cursor-pointer"
                >
                  <span>📝 মডেল টেস্ট (১০০/২০০)</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      modelDropdownOpen ? "rotate-180" : ""
                    }`}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {modelDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl z-50 overflow-hidden text-left">
                    <div className="w-full h-1 flex">
                      <div className="flex-1 bg-[#000080]" />
                      <div className="flex-1 bg-yellow-400" />
                      <div className="flex-1 bg-red-600" />
                    </div>

                    <div className="bg-blue-50 px-3 py-2 border-b border-blue-100">
                      <span className="block text-[10px] font-black uppercase tracking-wider text-[#000080]">
                        পূর্ণাঙ্গ মডেল টেস্ট নির্বাচন করুন
                      </span>
                    </div>

                    <div className="p-1.5 space-y-1">
                      {MODEL_TEST_MENU.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setModelDropdownOpen(false);
                            navigate("/job/model-test", {
                              state: { selectedPatternId: item.id },
                            });
                          }}
                          className="w-full flex items-start gap-2.5 px-3 py-2.5 hover:bg-[#000080] text-[#000080] hover:text-yellow-300 transition-colors cursor-pointer group"
                        >
                          <span className="text-base shrink-0 mt-0.5">
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-xs font-black leading-tight">
                              {item.title}
                            </span>
                            <span className="block text-[10px] font-semibold text-slate-500 group-hover:text-blue-200 mt-0.5">
                              {item.sub}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigate("/books")}
                className="px-3.5 py-2 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border border-white/25 text-xs sm:text-sm font-extrabold transition cursor-pointer"
              >
                📖 বই ও গাইড
              </button>

              <button
                type="button"
                onClick={() => navigate("/profile")}
                title="প্রোফাইল"
                className="w-9 h-9 bg-white/10 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border border-white/25 !rounded-full flex items-center justify-center transition cursor-pointer"
              >
                👤
              </button>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await signOut(auth);
                  } catch (err) {
                    console.error("Logout error:", err);
                  }
                  navigate("/", { replace: true });
                }}
                title="লগআউট"
                aria-label="লগআউট"
                className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 hover:from-red-600 hover:to-rose-700 text-gray-950 hover:text-white border-2 border-white/40 !rounded-full flex items-center justify-center font-black transition cursor-pointer"
              >
                ⏻
              </button>
            </div>
            <div className="flex md:hidden items-center shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="মেনু খুলুন"
                className="w-10 h-10 bg-white/10 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border-2 border-yellow-400/60 flex items-center justify-center transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    className="w-5 h-5"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    className="w-5 h-5"
                  >
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden bg-[#000055] border-t-2 border-yellow-400 px-4 py-4 space-y-3 shadow-2xl text-left">
              <div className="bg-[#000038] border border-yellow-400/40 p-2.5 space-y-1.5">
                <span className="block text-[10px] font-black uppercase tracking-wider text-yellow-300 px-1">
                  📝 পূর্ণাঙ্গ মডেল টেস্ট (১০০/২০০ নম্বর)
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {MODEL_TEST_MENU.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate("/job/model-test", {
                          state: { selectedPatternId: item.id },
                        });
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] text-left transition-colors cursor-pointer"
                    >
                      <span className="text-sm shrink-0">{item.icon}</span>
                      <div className="min-w-0">
                        <span className="block text-xs font-black truncate">
                          {item.title}
                        </span>
                        <span className="block text-[10px] opacity-80 truncate">
                          {item.sub}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/books");
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border-l-4 border-l-sky-400 text-xs font-black transition-colors cursor-pointer"
              >
                <span>📖</span>
                <span>বই ও গাইড লাইব্রেরি</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/profile");
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border-l-4 border-l-yellow-400 text-xs font-black transition-colors cursor-pointer"
              >
                <span>👤</span>
                <span>আমার প্রোফাইল</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  setMobileMenuOpen(false);
                  try {
                    await signOut(auth);
                  } catch (err) {
                    console.error("Logout error:", err);
                  }
                  navigate("/", { replace: true });
                }}
                className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 bg-gradient-to-r from-red-600 to-rose-700 text-white border-b-2 border-yellow-300 text-xs font-black shadow-md cursor-pointer"
              >
                <span>⏻</span>
                <span>লগআউট</span>
              </button>
            </div>
          )}
        </header>
        {/* হিরো ব্যানার */}
        <div className="bg-gradient-to-r from-[#000066] via-[#000080] to-[#0a1960] border-b-4 border-yellow-400 text-white shadow-lg">
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-yellow-400" />
            <div className="flex-1 bg-red-600" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3 py-1 text-xs font-extrabold text-yellow-300">
                <span>💼</span>
                <span>CAREER & JOB PREPARATION PORTAL</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                চাকরির প্রস্তুতি ও মডেল টেস্ট পোর্টাল
              </h1>

              <p className="text-xs sm:text-sm text-blue-100 font-medium leading-relaxed">
                বিসিএস, ব্যাংক, প্রাইমারি শিক্ষক নিয়োগ ও NTRCA পরীক্ষার জন্য
                রেশিও-ভিত্তিক কম্বাইন্ড ও বিষয়ভিত্তিক মডেল টেস্ট দিন (নেগেটিভ
                মার্কিং: -০.৫০)।
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 shrink-0">
              <div className="bg-white/10 border border-white/20 border-b-3 border-b-yellow-400 px-3.5 py-3 text-center">
                <span className="block text-xl sm:text-2xl font-black text-yellow-300">
                  {jobSubjects.length > 0
                    ? jobSubjects.length
                    : JOB_CATEGORIES.length - 1}
                </span>
                <span className="block text-[10px] sm:text-xs font-bold text-blue-100 mt-0.5">
                  {jobSubjects.length > 0 ? "জব বিষয়" : "জব সেক্টর"}
                </span>
              </div>

              <div className="bg-white/10 border border-white/20 border-b-3 border-b-red-500 px-3.5 py-3 text-center">
                <span className="block text-xl sm:text-2xl font-black text-white">
                  {jobQuestions.length}
                </span>
                <span className="block text-[10px] sm:text-xs font-bold text-blue-100 mt-0.5">
                  মডেল MCQ
                </span>
              </div>

              <div className="bg-white/10 border border-white/20 border-b-3 border-b-emerald-400 px-3.5 py-3 text-center">
                <span className="block text-xl sm:text-2xl font-black text-emerald-300">
                  {jobCirculars.length > 0 ? jobCirculars.length : "LIVE"}
                </span>
                <span className="block text-[10px] sm:text-xs font-bold text-blue-100 mt-0.5">
                  {jobCirculars.length > 0
                    ? "নিয়োগ বিজ্ঞপ্তি"
                    : "র‍্যান্ডম টেস্ট"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* মূল কন্টেন্ট কন্টেইনার শুরু */}
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-6 space-y-6">
          <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-[#000080] p-2.5 sm:p-3 shadow-sm grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { id: "exams", label: "মডেল টেস্ট ও কুইজ", icon: "📝" },
              { id: "circulars", label: "নিয়োগ বিজ্ঞপ্তি", icon: "📢" },
              { id: "notes", label: "জব সাজেশন ও PDF", icon: "📚" },
            ].map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`py-2.5 px-3 text-xs sm:text-sm font-black border-2 border-b-4 flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#000080] text-yellow-300 border-[#000080] border-b-red-600 shadow-md -translate-y-0.5"
                      : "bg-slate-50 hover:bg-blue-50 text-[#000080] border-blue-200 border-b-orange-500"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeSection === "exams" && (
            <div className="space-y-5">
              <div className="bg-white border-2 border-[#000080]/15 p-4 shadow-2xs space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-blue-100 pb-3">
                  <span className="text-xs sm:text-sm font-black text-[#000080]">
                    🎯 জব ক্যাটাগরি নির্বাচন করুন:
                  </span>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-extrabold text-slate-600 mr-1">
                      প্রশ্ন সংখ্যা:
                    </span>
                    {[10, 20, 25, 50].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setQuestionCount(num)}
                        className={`px-2.5 py-1 text-xs font-black cursor-pointer transition ${
                          questionCount === num
                            ? "bg-[#000080] text-yellow-300 border-b-2 border-red-600"
                            : "bg-slate-100 text-[#000080] hover:bg-blue-50"
                        }`}
                      >
                        {num}টি
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {JOB_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1.5 text-xs font-extrabold border-b-2 cursor-pointer transition ${
                        selectedCategory === cat.id
                          ? "bg-red-600 text-yellow-300 border-yellow-400"
                          : "bg-blue-50/70 text-[#000080] border-blue-200 hover:bg-yellow-50"
                      }`}
                    >
                      {cat.icon} {cat.label}
                    </button>
                  ))}
                </div>
              </div>
              {/* কম্বাইন্ড কার্ডসমূহ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredTracks.map((track) => {
                  const { matchedSubs, matchedQs } =
                    getCategorySubjectsAndQuestions(track.category);

                  return (
                    <div
                      key={track.id}
                      onClick={() => handleStartJobExam(track)}
                      className="group bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:via-yellow-50/70 hover:to-red-50/40 border-2 border-[#000080]/20 hover:border-red-600 border-b-4 border-b-[#000080] shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
                    >
                      <div className="w-full h-1.5 flex">
                        <div className="flex-1 bg-[#000080]" />
                        <div className="flex-1 bg-yellow-400" />
                        <div className="flex-1 bg-red-600" />
                      </div>

                      <div className="p-5 sm:p-6 space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="bg-[#000080] group-hover:bg-red-600 text-yellow-300 text-xs font-black px-3 py-1 border-b-2 border-yellow-400 transition-colors">
                            {track.badge}
                          </span>
                          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-extrabold px-2.5 py-0.5">
                            ❓ {matchedQs.length}টি প্রশ্ন ব্যাংক
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg sm:text-xl font-black text-[#000080] group-hover:text-red-600 transition-colors">
                            {track.title}
                          </h3>

                          {matchedSubs.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                              {matchedSubs.map((sub) => (
                                <span
                                  key={sub.id}
                                  className="text-[10px] sm:text-[11px] font-extrabold bg-slate-100 group-hover:bg-white text-[#000080] border border-blue-200 px-2 py-0.5 leading-tight"
                                >
                                  • {sub.title}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs font-semibold text-slate-500 mt-1">
                              {track.fallbackSubtitle}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="text-xs bg-blue-50 text-[#000080] border-l-4 border-l-[#000080] font-extrabold px-3 py-1">
                            📝 কম্বাইন্ড: {questionCount}টি র‍্যান্ডম MCQ
                          </span>
                          <span className="text-xs bg-yellow-50 text-red-700 border-l-4 border-l-yellow-500 font-extrabold px-3 py-1">
                            ⏱ {track.timePerQ} সেকেন্ড/প্রশ্ন
                          </span>
                        </div>
                      </div>

                      <div className="bg-yellow-50 group-hover:bg-[#000080] border-t-2 border-yellow-400 group-hover:border-red-600 px-5 py-3 flex items-center justify-between transition-colors">
                        <span className="text-xs sm:text-sm font-black text-[#000080] group-hover:text-yellow-300">
                          সব টপিক থেকে কম্বাইন্ড পরীক্ষা শুরু করুন
                        </span>
                        <span className="w-7 h-7 bg-red-600 group-hover:bg-yellow-400 text-white group-hover:text-[#000080] flex items-center justify-center transition-colors">
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="w-3.5 h-3.5"
                          >
                            <polygon points="5 3 19 12 5 21 5 3" />
                          </svg>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* একক বিষয়ভিত্তিক 3D কার্ডসমূহ */}
              <JobCategorySubjects
                selectedCategory={selectedCategory}
                questionCount={questionCount}
                onSelectSubjectExam={handleStartJobExam}
              />
            </div>
          )}

          {activeSection === "circulars" && (
            <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-red-600 p-5 sm:p-6 shadow-md space-y-4">
              <h2 className="text-lg sm:text-xl font-black text-[#000080] border-b-2 border-blue-100 pb-3">
                📢 সাম্প্রতিক সরকারি ও ব্যাংক নিয়োগ বিজ্ঞপ্তি
              </h2>

              {jobCirculars.length === 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      org: "বাংলাদেশ সরকারি কর্ম কমিশন (BPSC)",
                      post: "বিসিএস ক্যাডার ও নন-ক্যাডার নিয়োগ প্রস্তুতি",
                      deadline: "চলমান প্রস্তুতি ব্যাচ",
                    },
                    {
                      org: "ব্যাংকার্স সিলেকশন কমিটি (BB)",
                      post: "সমন্বিত সরকারি ব্যাংক সিনিয়র অফিসার ও অফিসার",
                      deadline: "মডেল টেস্ট উন্মুক্ত",
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="border-2 border-slate-200 border-l-4 border-l-[#000080] p-4 bg-slate-50/70 space-y-1.5"
                    >
                      <span className="inline-block bg-red-600 text-yellow-300 text-[10px] font-black px-2 py-0.5">
                        {item.deadline}
                      </span>
                      <h4 className="text-base font-black text-[#000080]">
                        {item.org}
                      </h4>
                      <p className="text-xs font-bold text-slate-600">
                        {item.post}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {jobCirculars.map((c) => (
                    <div
                      key={c.id}
                      className="border-2 border-slate-200 border-l-4 border-l-[#000080] p-4 bg-white space-y-2"
                    >
                      <h4 className="text-base font-black text-[#000080]">
                        {c.title}
                      </h4>
                      <p className="text-xs font-bold text-slate-600">
                        {c.organization} • শেষ তারিখ: {c.deadline}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === "notes" && (
            <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-yellow-400 p-6 text-center space-y-3 shadow-md">
              <h3 className="text-lg font-black text-[#000080]">
                📚 জব প্রিপারেশন হ্যান্ডনোট ও সাজেশন লাইব্রেরি
              </h3>
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                সকল বিষয়ের পিডিএফ গাইড ও লেকচার শিট পড়তে ডিজিটাল লাইব্রেরিতে
                প্রবেশ করুন।
              </p>
              <button
                type="button"
                onClick={() => navigate("/books")}
                className="inline-flex items-center gap-2 bg-[#000080] hover:bg-red-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black px-5 py-2.5 border-b-2 border-yellow-400 cursor-pointer transition"
              >
                <span>বই ও গাইড লাইব্রেরি খুলুন</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
}
