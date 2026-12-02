import { useState, useEffect } from "react";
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
import MedhaPulseLogo from "../brand/MedhaPulseLogo";
import PremiumPaymentModal from "../payment/PremiumPaymentModal";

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

  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [threeDotOpen, setThreeDotOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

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

    const unsubCirc = onSnapshot(
      query(collection(db, "jobCirculars"), orderBy("createdAt", "desc")),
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

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/", { replace: true });
  };
  const openExternalInsideApp = (
    url,
    title = "নিয়োগ বিজ্ঞপ্তি ও আবেদন পোর্টাল",
  ) => {
    if (!url) return;
    navigate(
      `/external?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
    );
  };

  // বিজ্ঞপ্তির বিবরণে কোনো http/https লিংক থাকলে সেটিকে ক্লিকযোগ্য লিংকে রূপান্তর করবে
  const renderTextWithInternalLinks = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = String(text).split(urlRegex);

    return parts.map((part, index) => {
      if (/^https?:\/\//i.test(part)) {
        return (
          <a
            key={index}
            href={part}
            className="text-red-600 underline font-black hover:text-[#000080] break-all"
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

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
            আপনার অ্যাকাউন্টটি সফলভাবে নিবন্ধিত হয়েছে। প্রিমিয়াম কোর্স আনলক করতে
            নিচের বাটনে ক্লিক করে পেমেন্ট সম্পন্ন করুন অথবা অ্যাডমিন অনুমোদনের
            জন্য অপেক্ষা করুন।
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowPaymentModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-[#000080] hover:to-indigo-900 text-[#000080] hover:text-yellow-300 font-black text-xs border-b-2 border-red-600  transition"
            >
              💎 প্রিমিয়াম কোর্স কিনুন (৳২৯৯)
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2.5 border-b-2 border-yellow-400  transition"
            >
              লগআউট করুন
            </button>
          </div>
        </div>

        <PremiumPaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          courseTitle="প্রিমিয়াম জব প্রস্তুতি অল-অ্যাক্সেস"
          courseAmount={299}
        />
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 font-sans">
      <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b-4 border-yellow-400 shadow-lg text-white">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <MedhaPulseLogo
            subtitle="BCS • BANK • PRIMARY • NTRCA"
            badgeText="JOB"
            onClick={() => setActiveSection("exams")}
          />

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection("exams")}
              className={`px-3.5 py-2 text-xs font-black border-b-2 transition  whitespace-nowrap ${
                activeSection === "exams"
                  ? "bg-yellow-400 text-[#000080] border-red-600 shadow-sm"
                  : "bg-white/10 hover:bg-white/20 text-white border-transparent"
              }`}
            >
              📝 মডেল টেস্ট ও কুইজ
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setModelMenuOpen((prev) => !prev);
                  setThreeDotOpen(false);
                }}
                className="px-3.5 py-2 text-xs font-black bg-white/10 hover:bg-white/20 text-yellow-300 transition  whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <span>🏆 পূর্ণাঙ্গ মডেল (১০০/২০০)</span>
                <span className="text-[10px]">▼</span>
              </button>

              {modelMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl z-50 text-left divide-y divide-slate-100">
                  {MODEL_TEST_MENU.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setModelMenuOpen(false);
                        navigate(`/job/model-test/${cat.id}`, {
                          state: { category: cat.id },
                        });
                      }}
                      className="w-full px-4 py-2.5 hover:bg-amber-50 text-[#000080] text-left transition cursor-pointer"
                    >
                      <span className="block text-xs font-black">
                        {cat.icon} {cat.title}
                      </span>
                      <span className="block text-[10px] font-bold text-slate-500 mt-0.5">
                        {cat.sub}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveSection("circulars")}
              className={`px-3.5 py-2 text-xs font-black border-b-2 transition  whitespace-nowrap ${
                activeSection === "circulars"
                  ? "bg-yellow-400 text-[#000080] border-red-600"
                  : "bg-white/10 hover:bg-white/20 text-white border-transparent"
              }`}
            >
              📢 নিয়োগ বিজ্ঞপ্তি ({jobCirculars.length})
            </button>

            <button
              type="button"
              onClick={() => navigate("/results")}
              className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-black transition  whitespace-nowrap"
            >
              📊 আমার ফলাফল
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setThreeDotOpen((prev) => !prev);
                  setModelMenuOpen(false);
                }}
                title="আরও অপশন"
                aria-label="আরও অপশন"
                className="w-9 h-9 bg-white/15 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border border-white/25 rounded-none flex items-center justify-center font-black text-lg transition  shrink-0"
              >
                ⋮
              </button>

              {threeDotOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl z-50 overflow-hidden text-left divide-y divide-slate-100">
                  <div className="w-full h-1 flex">
                    <div className="flex-1 bg-[#000080]" />
                    <div className="flex-1 bg-red-600" />
                    <div className="flex-1 bg-orange-500" />
                  </div>

                  {isAdminUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setThreeDotOpen(false);
                        navigate("/admin");
                      }}
                      className="w-full px-4 py-2.5 hover:bg-emerald-50 text-emerald-800 text-xs font-black flex items-center gap-2.5 transition-all hover:translate-x-1 "
                    >
                      <span>⚙️</span>
                      <span>অ্যাডমিন প্যানেল</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setThreeDotOpen(false);
                      setShowPaymentModal(true);
                    }}
                    className="w-full px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-[#000080] text-xs font-black flex items-center gap-2.5 transition-all hover:translate-x-1 "
                  >
                    <span>💎</span>
                    <span>প্রিমিয়াম কোর্স কিনুন</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setThreeDotOpen(false);
                      navigate("/leaderboard");
                    }}
                    className="w-full px-4 py-3 hover:bg-blue-50 text-[#000080] text-xs font-black flex items-center gap-2.5 transition-all hover:translate-x-1 "
                  >
                    <span>🏆</span>
                    <span>লিডারবোর্ড র‍্যাঙ্কিং</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setThreeDotOpen(false);
                      navigate(isAdminUser ? "/admin/profile" : "/profile");
                    }}
                    className="w-full px-4 py-3 hover:bg-blue-50 text-[#000080] text-xs font-black flex items-center gap-2.5 transition-all hover:translate-x-1 "
                  >
                    <span>👤</span>
                    <span>আমার প্রোফাইল</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setThreeDotOpen(false);
                      handleLogout();
                    }}
                    className="w-full px-4 py-3 bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-black flex items-center gap-2.5 transition "
                  >
                    <span>⏻</span>
                    <span>লগআউট করুন</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-9 h-9 bg-white/15 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border border-white/25 rounded-none flex items-center justify-center font-black  shrink-0"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#000060] border-t border-white/15 px-4 py-3 space-y-2 text-left shadow-xl">
            <button
              type="button"
              onClick={() => {
                setActiveSection("exams");
                setMobileMenuOpen(false);
              }}
              className="w-full px-3.5 py-2.5 bg-yellow-400 text-[#000080] text-xs font-black text-left "
            >
              📝 মডেল টেস্ট ও কুইজ
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveSection("circulars");
                setMobileMenuOpen(false);
              }}
              className="w-full px-3.5 py-2.5 bg-white/10 text-white text-xs font-black text-left "
            >
              📢 নিয়োগ বিজ্ঞপ্তি ({jobCirculars.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/results");
              }}
              className="w-full px-3.5 py-2.5 bg-white/10 text-white text-xs font-black text-left "
            >
              📊 আমার ফলাফল
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/leaderboard");
              }}
              className="w-full px-3.5 py-2.5 bg-white/10 text-yellow-300 text-xs font-black text-left "
            >
              🏆 লিডারবোর্ড র‍্যাঙ্কিং
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(isAdminUser ? "/admin/profile" : "/profile");
              }}
              className="w-full px-3.5 py-2.5 bg-white/10 text-white text-xs font-black text-left "
            >
              👤 আমার প্রোফাইল
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full py-2.5 bg-red-600 text-white text-xs font-black text-center "
            >
              ⏻ লগআউট করুন
            </button>
          </div>
        )}
      </header>
      {/* মূল কন্টেন্ট */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
        {activeSection === "exams" ? (
          <>
            {/* 👈 নীল হিরো ব্যানারটি এখন শুধুমাত্র মডেল টেস্ট ট্যাবেই দেখাবে */}
            <div className="bg-linear-to-r from-[#000080] via-blue-900 to-indigo-900 text-white p-4 sm:p-5 border-b-4 border-red-600 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
              <div>
                <span className="inline-block bg-yellow-400 text-[#000080] text-[10px] font-black px-2.5 py-0.5 mb-1.5 uppercase tracking-wider">
                  JOB PREPARATION & LIVE MODEL TEST
                </span>
                <h2
                  style={{ fontSize: "20px", lineHeight: "1.3", margin: 0 }}
                  className="font-black text-white"
                >
                  চাকরির প্রস্তুতি ও বিষয়ভিত্তিক মডেল টেস্ট
                </h2>
                <p className="text-xs text-blue-200 mt-1">
                  ক্যাটাগরি নির্বাচন করে কম্বাইন্ড অথবা অধ্যায়ভিত্তিক পরীক্ষায়
                  অংশ নিন
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="bg-white/10 border border-white/20 px-4 py-2 text-center">
                  <span className="block text-lg sm:text-xl font-black text-yellow-300 leading-tight">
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
            <div className="bg-white p-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center gap-2">
              {JOB_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-2 text-xs font-black border-b-2 transition  flex items-center gap-1.5 ${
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
                            {matchedQs.length}টি প্রশ্ন ব্যাংক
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
                      className="w-full px-5 py-3 bg-slate-50 hover:bg-[#000080] text-[#000080] hover:text-yellow-300 border-t border-slate-200 flex items-center justify-between text-xs font-black  transition"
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
            <JobCategorySubjects
              selectedCategory={selectedCategory}
              questionCount={questionCount}
              onSelectSubjectExam={handleStartJobExam}
              allowedSubjects={allowedSubjects}
              isAdmin={isAdminUser}
            />
          </>
        ) : (
          <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-red-600 p-4 sm:p-6 space-y-4 text-left shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-100 pb-3">
              <h2 className="text-base sm:text-lg font-black text-[#000080]">
                📢 সাম্প্রতিক চাকরির নিয়োগ বিজ্ঞপ্তি ({jobCirculars.length}টি)
              </h2>
              <span className="bg-yellow-400 text-[#000080] text-[10px] font-black px-2.5 py-0.5 border border-red-600">
                অ্যাপের ভেতরেই আবেদন লিংক খুলবে
              </span>
            </div>

            {jobCirculars.length === 0 ? (
              <p className="text-xs font-bold text-slate-500 py-8 text-center">
                বর্তমানে কোনো নিয়োগ বিজ্ঞপ্তি প্রকাশিত হয়নি।
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobCirculars.map((circ) => {
                  const circularUrl =
                    circ.applyUrl ||
                    circ.link ||
                    circ.url ||
                    circ.website ||
                    "";

                  return (
                    <div
                      key={circ.id}
                      onClick={() => navigate(`/job/circular/${circ.id}`)}
                      className="group bg-slate-50 hover:bg-blue-50/70 border-2 border-[#000080]/15 hover:border-[#000080] border-l-4 border-l-red-600 p-3 flex flex-col justify-between gap-2.5 transition shadow-2xs cursor-pointer"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs sm:text-sm font-black text-[#000080] group-hover:text-red-600 transition-colors leading-snug line-clamp-1">
                            {circ.title}
                          </h4>
                          {circ.deadline && (
                            <span className="bg-red-100 text-red-700 border border-red-200 text-[9px] font-black px-1.5 py-0.5 shrink-0 whitespace-nowrap">
                              শেষ: {circ.deadline}
                            </span>
                          )}
                        </div>

                        {circ.description && (
                          <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                            {circ.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold text-emerald-700">
                          👁️ বিস্তারিত পড়ুন
                        </span>

                        {circularUrl && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openExternalInsideApp(circularUrl, circ.title);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-[#000080] to-red-600 hover:from-red-600 hover:to-[#000080] text-yellow-300 hover:text-white border-b-2 border-yellow-400 text-[10px] font-black cursor-pointer transition shrink-0"
                          >
                            <span>🌐 আবেদন / লিংক</span>
                            <span>→</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <PremiumPaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        courseTitle="প্রিমিয়াম জব প্রস্তুতি অল-অ্যাক্সেস"
        courseAmount={299}
      />
    </div>
  );
}
