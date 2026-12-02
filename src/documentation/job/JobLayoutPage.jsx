import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy,
  where,
} from "firebase/firestore";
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
    const key = `${q.subjectId || "sub"}_${String(
      q.quizId || q.chapter || q.topic || "default",
    )
      .trim()
      .toLowerCase()}`;
    if (!topicBucketsMap[key]) topicBucketsMap[key] = [];
    topicBucketsMap[key].push(q);
  });

  const buckets = shuffleList(Object.values(topicBucketsMap)).map((b) =>
    shuffleList(b),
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
    location.state?.defaultSection || "exams",
  );
  const [questionCount, setQuestionCount] = useState(20);
  const [jobCirculars, setJobCirculars] = useState([]);
  const [jobQuestions, setJobQuestions] = useState([]);
  const [jobSubjects, setJobSubjects] = useState([]);
  const [allowedSubjects, setAllowedSubjects] = useState([]);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [isApproved, setIsApproved] = useState(null);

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
    let allSubs = [];
    let allQs = [];
    let currentAllowed = [];
    let isAdm = false;
    let unsubUserDoc = null;
    let unsubUserEmail = null;

    const rebuildJobState = () => {
      const allowedSet = new Set(currentAllowed);
      const filteredSubs = allSubs.filter((s) => {
        if (!isAdm && !allowedSet.has(s.id)) return false;

        const classList = Array.isArray(s.targetClasses)
          ? s.targetClasses
          : [s.targetClass || ""];
        const t = classList.join(" ").toLowerCase();
        return t.includes("job") || t.includes("চাকরি") || t.includes("bcs");
      });

      const subIds = new Set(filteredSubs.map((s) => s.id));
      const filteredQs = allQs.filter((q) => subIds.has(q.subjectId));

      setAllowedSubjects([...currentAllowed]);
      setIsAdminUser(isAdm);
      setJobSubjects(filteredSubs);
      setJobQuestions(filteredQs);
    };

    const checkUserApproval = (userData) => {
      if (isAdm) return true;
      return Boolean(
        userData?.isApproved === true ||
        userData?.approved === true ||
        userData?.status === "approved",
      );
    };

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate("/", { replace: true });
        return;
      }

      isAdm = (currentUser.email || "").toLowerCase().includes("admin");
      if (isAdm) setIsApproved(true);
      rebuildJobState();

      // ১. UID ডকুমেন্ট আইডি দিয়ে অনুমোদন ও বিষয় অ্যাক্সেস লোড
      unsubUserDoc = onSnapshot(doc(db, "users", currentUser.uid), (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setIsApproved(checkUserApproval(d));
          if (Array.isArray(d.allowedSubjects)) {
            currentAllowed = Array.from(
              new Set([...currentAllowed, ...d.allowedSubjects]),
            );
            rebuildJobState();
          }
        } else if (!isAdm) {
          setIsApproved(false);
        }
      });

      // ২. Email দিয়েও অনুমোদন ও বিষয় অ্যাক্সেস লোড
      if (currentUser.email) {
        const qUser = query(
          collection(db, "users"),
          where("email", "==", currentUser.email),
        );
        unsubUserEmail = onSnapshot(qUser, (qSnap) => {
          if (!qSnap.empty) {
            qSnap.docs.forEach((d) => {
              const data = d.data();
              if (checkUserApproval(data)) setIsApproved(true);
              if (Array.isArray(data.allowedSubjects)) {
                currentAllowed = Array.from(
                  new Set([...currentAllowed, ...data.allowedSubjects]),
                );
              }
            });
            rebuildJobState();
          }
        });
      }
    });

    const qCirc = query(
      collection(db, "jobCirculars"),
      orderBy("createdAt", "desc"),
    );
    const unsubCirc = onSnapshot(
      qCirc,
      (snap) =>
        setJobCirculars(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setJobCirculars([]),
    );

    const unsubSub = onSnapshot(
      collection(db, "subjects"),
      (snap) => {
        allSubs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        rebuildJobState();
      },
      () => {},
    );

    const unsubQ = onSnapshot(
      collection(db, "quizzes"),
      (snap) => {
        allQs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        rebuildJobState();
      },
      () => setJobQuestions([]),
    );

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
      if (unsubUserEmail) unsubUserEmail();
      unsubCirc();
      unsubSub();
      unsubQ();
    };
  }, [navigate]);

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
    const matchedQs = jobQuestions.filter((q) =>
      matchedSubIds.has(q.subjectId),
    );

    return { matchedSubs, matchedQs };
  };

  const filteredTracks =
    selectedCategory === "all"
      ? DEFAULT_JOB_TRACKS
      : DEFAULT_JOB_TRACKS.filter((t) => t.category === selectedCategory);

  const handleStartJobExam = (track) => {
    // অধ্যায়ভিত্তিক অথবা বিষয়ভিত্তিক পরীক্ষা হলে সরাসরি ওই অধ্যায়/বিষয়ের পরীক্ষায় যাবে
    if (track.isSubjectOnly || track.isChapterOnly) {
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
          const meta =
            `${q.subjectTitle || ""} ${q.chapter || ""} ${q.topic || ""}`.toLowerCase();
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
      combinedRandomQs = buildBalancedCombinedQuestions(
        matchedQs,
        questionCount,
      );
    }

    navigate("/job/exam", {
      state: {
        jobTrack: {
          ...track,
          negativeMark: track.category === "bcs" ? 0.5 : 0.25,
        },
        questionCount,
        preGeneratedQuestions: combinedRandomQs,
      },
    });
  };
  // অ্যাডমিন অনুমোদন না দিলে অপেক্ষমাণ স্ক্রিন দেখাবে
  if (!isAdminUser && isApproved === false) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 text-center">
        <div className="bg-white max-w-md w-full border-2 border-[#000080] border-b-4 border-b-red-600 p-6 sm:p-8 shadow-xl space-y-4">
          <div className="w-14 h-14 mx-auto bg-amber-100 text-amber-600 border-2 border-amber-400 flex items-center justify-center text-2xl font-black">
            ⏳
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[#000080]">
            অ্যাডমিন অনুমোদনের অপেক্ষায় রয়েছে
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
            আপনার অ্যাকাউন্টটি সফলভাবে নিবন্ধিত হয়েছে। অ্যাডমিন প্যানেল থেকে
            অনুমতি (Approve) দেওয়ার সাথে সাথেই জব মডেল টেস্ট ও পরীক্ষাসমূহ চালু
            হয়ে যাবে।
          </p>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="bg-[#000080] hover:bg-red-600 text-yellow-300 hover:text-white text-xs font-black px-5 py-2.5 border-b-2 border-yellow-400 cursor-pointer transition"
          >
            লগআউট করুন
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 font-sans">
      <div className="w-full h-1.5 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      {/* নেভবার */}
      <nav className="sticky top-0 z-40 bg-linear-to-r from-[#000080] via-blue-950 to-indigo-950 text-white border-b-4 border-yellow-400 shadow-lg">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate("/job")}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-yellow-400 text-[#000080] border-b-2 border-red-600 flex items-center justify-center font-black text-base sm:text-lg shadow-sm">
              💼
            </div>
            <div>
              <span className="block text-sm sm:text-base font-black text-yellow-300 leading-none">
                জব প্রিপারেশন পোর্টাল
              </span>
              <span className="block text-[10px] font-bold text-blue-200 tracking-wider mt-0.5">
                BCS • BANK • PRIMARY • NTRCA
              </span>
            </div>
          </button>

          {/* ডেস্কটপ মেনু */}
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSection("exams")}
              className={`px-3.5 py-2 text-xs font-black border-b-2 transition cursor-pointer ${
                activeSection === "exams"
                  ? "bg-yellow-400 text-[#000080] border-red-600"
                  : "text-white hover:bg-white/10 border-transparent"
              }`}
            >
              📝 মডেল টেস্ট ও কুইজ
            </button>

            <div className="relative" ref={modelDropdownRef}>
              <button
                type="button"
                onClick={() => setModelDropdownOpen((p) => !p)}
                className="px-3.5 py-2 text-xs font-black text-yellow-300 hover:bg-white/10 border-b-2 border-transparent flex items-center gap-1.5 cursor-pointer"
              >
                <span>🏆 পূর্ণাঙ্গ মডেল (১০০/২০০)</span>
                <span className="text-[10px]">▼</span>
              </button>

              {modelDropdownOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white text-[#000080] border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl z-50 divide-y divide-blue-100">
                  {MODEL_TEST_MENU.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setModelDropdownOpen(false);
                        navigate(`/job/model-test/${m.id}`);
                      }}
                      className="w-full p-3 text-left hover:bg-blue-50 flex items-start gap-2.5 cursor-pointer transition"
                    >
                      <span className="text-lg">{m.icon}</span>
                      <div>
                        <span className="block text-xs font-black">
                          {m.title}
                        </span>
                        <span className="block text-[10px] font-bold text-slate-500">
                          {m.sub}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveSection("circulars")}
              className={`px-3.5 py-2 text-xs font-black border-b-2 transition cursor-pointer ${
                activeSection === "circulars"
                  ? "bg-yellow-400 text-[#000080] border-red-600"
                  : "text-white hover:bg-white/10 border-transparent"
              }`}
            >
              📢 নিয়োগ বিজ্ঞপ্তি ({jobCirculars.length})
            </button>

            <button
              type="button"
              onClick={() => navigate("/results")}
              className="px-3.5 py-2 text-xs font-black text-emerald-300 hover:bg-white/10 cursor-pointer"
            >
              📊 আমার ফলাফল
            </button>
            <button
              type="button"
              onClick={() => navigate("/leaderboard")}
              className="px-3.5 py-2 text-xs font-black text-yellow-300 hover:bg-white/10 cursor-pointer"
            >
              🏆 লিডারবোর্ড
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="hidden sm:inline-flex bg-red-600 hover:bg-red-700 text-white text-xs font-black px-3.5 py-2 border-b-2 border-yellow-300 cursor-pointer transition"
            >
              লগআউট
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="lg:hidden bg-white/15 px-3 py-1.5 text-sm font-black cursor-pointer"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* মোবাইল ড্রয়ার মেনু (স্মার্ট হোভার ইফেক্টসহ) */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-gradient-to-b from-blue-950 to-[#00004d] border-t-2 border-yellow-400/80 px-3.5 py-3.5 space-y-1.5 text-left shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setActiveSection("exams");
                setMobileMenuOpen(false);
              }}
              className="group w-full px-3 py-2.5 bg-white/5 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border-l-4 border-yellow-400 hover:border-red-600 flex items-center justify-between text-xs font-black transition-all duration-200 hover:translate-x-1 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span className="group-hover:scale-110 transition-transform">
                  📝
                </span>
                <span>মডেল টেস্ট ও কুইজ</span>
              </span>
              <span className="opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                →
              </span>
            </button>

            <div className="pl-2 space-y-1 border-l border-white/15 ml-2 py-0.5">
              {MODEL_TEST_MENU.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(`/job/model-test/${m.id}`);
                  }}
                  className="group w-full px-3 py-2 hover:bg-white/15 text-blue-100 hover:text-yellow-300 border-l-2 border-transparent hover:border-yellow-400 flex items-center justify-between text-xs font-bold transition-all duration-200 hover:translate-x-1 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className="group-hover:scale-110 transition-transform">
                      {m.icon}
                    </span>
                    <span>{m.title}</span>
                  </span>
                  <span className="text-[10px] opacity-0 group-hover:opacity-100 text-yellow-300 transition-opacity">
                    ▶
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveSection("circulars");
                setMobileMenuOpen(false);
              }}
              className="group w-full px-3 py-2.5 bg-white/5 hover:bg-white/15 text-white hover:text-yellow-300 border-l-4 border-transparent hover:border-yellow-400 flex items-center justify-between text-xs font-black transition-all duration-200 hover:translate-x-1 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span className="group-hover:scale-110 transition-transform">
                  📢
                </span>
                <span>নিয়োগ বিজ্ঞপ্তি ({jobCirculars.length})</span>
              </span>
              <span className="opacity-50 group-hover:opacity-100 transition-opacity">
                →
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/results");
              }}
              className="group w-full px-3 py-2.5 bg-white/5 hover:bg-emerald-500/20 text-emerald-300 hover:text-emerald-200 border-l-4 border-transparent hover:border-emerald-400 flex items-center justify-between text-xs font-black transition-all duration-200 hover:translate-x-1 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span className="group-hover:scale-110 transition-transform">
                  📊
                </span>
                <span>আমার ফলাফল</span>
              </span>
              <span className="opacity-50 group-hover:opacity-100 transition-opacity">
                →
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/leaderboard")}
              className="px-3.5 py-2 text-xs font-black text-yellow-300 hover:bg-white/10 cursor-pointer"
            >
              🏆 লিডারবোর্ড
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/books");
              }}
              className="group w-full px-3 py-2.5 bg-white/5 hover:bg-sky-500/20 text-sky-300 hover:text-sky-200 border-l-4 border-transparent hover:border-sky-400 flex items-center justify-between text-xs font-black transition-all duration-200 hover:translate-x-1 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span className="group-hover:scale-110 transition-transform">
                  📖
                </span>
                <span>বই ও গাইড</span>
              </span>
              <span className="opacity-50 group-hover:opacity-100 transition-opacity">
                →
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/profile");
              }}
              className="group w-full px-3 py-2.5 bg-white/5 hover:bg-amber-500/20 text-amber-300 hover:text-amber-200 border-l-4 border-transparent hover:border-amber-400 flex items-center justify-between text-xs font-black transition-all duration-200 hover:translate-x-1 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span className="group-hover:scale-110 transition-transform">
                  👤
                </span>
                <span>আমার প্রোফাইল</span>
              </span>
              <span className="opacity-50 group-hover:opacity-100 transition-opacity">
                →
              </span>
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
              className="w-full py-2.5 px-3.5 bg-linear-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-black border-b-2 border-yellow-400 mt-2 shadow-md hover:shadow-red-600/30 active:scale-[0.99] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>⏻</span>
              <span>লগআউট করুন</span>
            </button>
          </div>
        )}
      </nav>

      {/* মূল কন্টেন্ট */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
        {/* হিরো ও পরিসংখ্যান ব্যানার */}
        <div className="bg-linear-to-r from-[#000080] via-blue-900 to-indigo-900 text-white p-5 sm:p-6 border-b-4 border-red-600 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
          <div>
            <span className="inline-block bg-yellow-400 text-[#000080] text-[11px] font-black px-2.5 py-0.5 mb-2">
              JOB PREPARATION & LIVE MODEL TEST
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-white">
              চাকরির প্রস্তুতি ও বিষয়ভিত্তিক মডেল টেস্ট
            </h1>
            <p className="text-xs sm:text-sm text-blue-200 mt-1">
              ক্যাটাগরি নির্বাচন করে কম্বাইন্ড অথবা অধ্যায়ভিত্তিক পরীক্ষায় অংশ
              নিন
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="bg-white/10 border border-white/20 px-4 py-2.5 text-center">
              <span className="block text-lg sm:text-xl font-black text-yellow-300">
                {jobQuestions.length}
              </span>
              <span className="block text-[11px] font-bold text-blue-100">
                মডেল MCQ
              </span>
            </div>

            <div className="bg-white/10 border border-white/20 px-3.5 py-2 text-left">
              <label className="block text-[10px] font-bold text-yellow-300 mb-1">
                প্রশ্ন সংখ্যা:
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="bg-[#000080] text-white text-xs font-black border border-yellow-400 px-2.5 py-1 focus:outline-none cursor-pointer"
              >
                {[10, 20, 30, 50, 100].map((num) => (
                  <option key={num} value={num}>
                    {num}টি প্রশ্ন
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {activeSection === "exams" ? (
          <>
            {/* ক্যাটাগরি ফিল্টার বার */}
            <div className="bg-white p-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center gap-2">
              {JOB_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-2 text-xs font-black border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-red-600 text-white border-yellow-400 shadow-xs"
                        : "bg-slate-50 hover:bg-blue-50 text-[#000080] border-transparent"
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* কম্বাইন্ড প্রস্তুতি কার্ডসমূহ */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
              {filteredTracks.map((track) => {
                const { matchedSubs, matchedQs } =
                  getCategorySubjectsAndQuestions(track.category);

                return (
                  <div
                    key={track.id}
                    className="bg-white border-2 border-[#000080]/20 hover:border-[#000080] border-b-4 border-b-[#000080] shadow-sm hover:shadow-lg transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-full h-1.5 flex">
                        <div className="flex-1 bg-[#000080]" />
                        <div className="flex-1 bg-yellow-400" />
                        <div className="flex-1 bg-red-600" />
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="bg-[#000080] text-yellow-300 text-[10px] font-black px-2.5 py-0.5">
                            {track.badge}
                          </span>
                          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black px-2.5 py-0.5">
                            ? {matchedQs.length}টি প্রশ্ন ব্যাংক
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-black text-[#000080]">
                          {track.title}
                        </h3>

                        {matchedSubs.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {matchedSubs.map((ms) => (
                              <span
                                key={ms.id}
                                className="bg-blue-50 text-[#000080] text-[11px] font-extrabold px-2 py-0.5 border border-blue-200"
                              >
                                • {ms.title}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            {track.fallbackSubtitle}
                          </p>
                        )}

                        <div className="flex items-center gap-3 pt-2 text-xs font-extrabold text-slate-600 border-t border-slate-100">
                          <span>
                            📝 কম্বাইন্ড: {questionCount}টি র‍্যান্ডম MCQ
                          </span>
                          <span>⏱ {track.timePerQ} সেকেন্ড/প্রশ্ন</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStartJobExam(track)}
                      className="w-full px-5 py-3 bg-slate-50 hover:bg-[#000080] text-[#000080] hover:text-yellow-300 border-t border-slate-200 flex items-center justify-between text-xs font-black cursor-pointer transition"
                    >
                      <span>সব টপিক থেকে কম্বাইন্ড পরীক্ষা শুরু করুন</span>
                      <span className="w-6 h-6 bg-red-600 text-white flex items-center justify-center">
                        ▶
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* বিষয় ও অধ্যায়ভিত্তিক পরীক্ষা সেকশন */}
            <JobCategorySubjects
              selectedCategory={selectedCategory}
              questionCount={questionCount}
              onSelectSubjectExam={handleStartJobExam}
              allowedSubjects={allowedSubjects}
              isAdmin={isAdminUser}
            />
          </>
        ) : (
          /* নিয়োগ বিজ্ঞপ্তি সেকশন */
          <div className="bg-white border-2 border-[#000080]/20 p-5 space-y-4 text-left">
            <h2 className="text-lg font-black text-[#000080] border-b pb-2.5">
              📢 সাম্প্রতিক চাকরির নিয়োগ বিজ্ঞপ্তি ({jobCirculars.length}টি)
            </h2>
            {jobCirculars.length === 0 ? (
              <p className="text-xs font-bold text-slate-500 py-8 text-center">
                বর্তমানে কোনো নিয়োগ বিজ্ঞপ্তি প্রকাশিত হয়নি।
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobCirculars.map((circ) => (
                  <div
                    key={circ.id}
                    className="border border-blue-200 p-4 bg-slate-50 space-y-2"
                  >
                    <h4 className="text-sm font-black text-[#000080]">
                      {circ.title}
                    </h4>
                    <p className="text-xs text-slate-600">{circ.description}</p>
                    {circ.deadline && (
                      <span className="inline-block bg-red-100 text-red-700 text-[11px] font-black px-2 py-0.5">
                        শেষ তারিখ: {circ.deadline}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
