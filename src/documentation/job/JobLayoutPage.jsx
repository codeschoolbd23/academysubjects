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
import Footer from "../footer/Footer";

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
    fallbackSubtitle: "অ্যাডমিন প্যানেল থেকে যুক্ত প্রাইমারি নিয়োগ বিষয় ও টপিকসমূহ",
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
    fallbackSubtitle: "অ্যাডমিন প্যানেল থেকে যুক্ত সাধারণ জ্ঞান বিষয় ও টপিকসমূহ",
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
            className="font-black break-all text-red-600 underline hover:text-[#000080]"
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
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-center">
        <div className="w-full max-w-md space-y-4 border-2 border-b-4 border-[#000080] border-b-red-600 bg-white p-6 shadow-xl sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-amber-400 bg-amber-100 text-2xl font-black text-amber-600">
            ⏳
          </div>
          <h2 className="text-lg font-black text-[#000080] sm:text-xl">
            অ্যাডমিন অনুমোদনের অপেক্ষায় রয়েছে
          </h2>
          <p className="text-xs leading-relaxed font-medium text-slate-600 sm:text-sm">
            আপনার অ্যাকাউন্টটি সফলভাবে নিবন্ধিত হয়েছে। প্রিমিয়াম কোর্স আনলক করতে
            নিচের বাটনে ক্লিক করে পেমেন্ট সম্পন্ন করুন অথবা অ্যাডমিন অনুমোদনের জন্য
            অপেক্ষা করুন।
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowPaymentModal(true)}
              className="border-b-2 border-red-600 bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-2.5 text-xs font-black text-[#000080] transition hover:from-[#000080] hover:to-indigo-900 hover:text-yellow-300"
            >
              💎 প্রিমিয়াম কোর্স কিনুন (৳২৯৯)
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="border-b-2 border-yellow-400 bg-red-600 px-4 py-2.5 text-xs font-black text-white transition hover:bg-red-700"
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
    <div className="min-h-screen bg-[#f4f7fb] font-sans text-slate-900">
      <header className="fixed top-0 right-0 left-0 z-50 w-full border-b-4 border-yellow-400 bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6">
          <MedhaPulseLogo
            subtitle="BCS • BANK • PRIMARY • NTRCA"
            badgeText="JOB"
            onClick={() => setActiveSection("exams")}
          />

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => setActiveSection("exams")}
              className={`border-b-2 px-3.5 py-2 text-xs font-black whitespace-nowrap transition ${
                activeSection === "exams"
                  ? "border-red-600 bg-yellow-400 text-[#000080] shadow-sm"
                  : "border-transparent bg-white/10 text-white hover:bg-white/20"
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
                className="inline-flex items-center gap-1.5 bg-white/10 px-3.5 py-2 text-xs font-black whitespace-nowrap text-yellow-300 transition hover:bg-white/20"
              >
                <span>🏆 পূর্ণাঙ্গ মডেল (১০০/২০০)</span>
                <span className="text-[10px]">▼</span>
              </button>

              {modelMenuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-72 divide-y divide-slate-100 border-2 border-b-4 border-[#000080] border-b-red-600 bg-white text-left shadow-2xl">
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
                      className="w-full cursor-pointer px-4 py-2.5 text-left text-[#000080] transition hover:bg-amber-50"
                    >
                      <span className="block text-xs font-black">
                        {cat.icon} {cat.title}
                      </span>
                      <span className="mt-0.5 block text-[10px] font-bold text-slate-500">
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
              className={`border-b-2 px-3.5 py-2 text-xs font-black whitespace-nowrap transition ${
                activeSection === "circulars"
                  ? "border-red-600 bg-yellow-400 text-[#000080]"
                  : "border-transparent bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              📢 নিয়োগ বিজ্ঞপ্তি ({jobCirculars.length})
            </button>

            <button
              type="button"
              onClick={() => navigate("/results")}
              className="bg-white/10 px-3.5 py-2 text-xs font-black whitespace-nowrap text-white transition hover:bg-white/20"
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
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-white/25 bg-white/15 text-lg font-black text-yellow-300 transition hover:bg-yellow-400 hover:text-[#000080]"
              >
                ⋮
              </button>

              {threeDotOpen && (
                <div className="absolute right-0 z-50 mt-2 w-56 divide-y divide-slate-100 overflow-hidden border-2 border-b-4 border-[#000080] border-b-red-600 bg-white text-left shadow-2xl">
                  <div className="flex h-1 w-full">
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
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-black text-emerald-800 transition-all hover:translate-x-1 hover:bg-emerald-50"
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
                    className="flex w-full items-center gap-2.5 bg-amber-50 px-4 py-2.5 text-xs font-black text-[#000080] transition-all hover:translate-x-1 hover:bg-amber-100"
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
                    className="flex w-full items-center gap-2.5 px-4 py-3 text-xs font-black text-[#000080] transition-all hover:translate-x-1 hover:bg-blue-50"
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
                    className="flex w-full items-center gap-2.5 px-4 py-3 text-xs font-black text-[#000080] transition-all hover:translate-x-1 hover:bg-blue-50"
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
                    className="flex w-full items-center gap-2.5 bg-red-50 px-4 py-3 text-xs font-black text-red-700 transition hover:bg-red-600 hover:text-white"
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
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-white/25 bg-white/15 font-black text-yellow-300 hover:bg-yellow-400 hover:text-[#000080] lg:hidden"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="space-y-2 border-t border-white/15 bg-[#000060] px-4 py-3 text-left shadow-xl lg:hidden">
            <button
              type="button"
              onClick={() => {
                setActiveSection("exams");
                setMobileMenuOpen(false);
              }}
              className="w-full bg-yellow-400 px-3.5 py-2.5 text-left text-xs font-black text-[#000080]"
            >
              📝 মডেল টেস্ট ও কুইজ
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveSection("circulars");
                setMobileMenuOpen(false);
              }}
              className="w-full bg-white/10 px-3.5 py-2.5 text-left text-xs font-black text-white"
            >
              📢 নিয়োগ বিজ্ঞপ্তি ({jobCirculars.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/results");
              }}
              className="w-full bg-white/10 px-3.5 py-2.5 text-left text-xs font-black text-white"
            >
              📊 আমার ফলাফল
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/leaderboard");
              }}
              className="w-full bg-white/10 px-3.5 py-2.5 text-left text-xs font-black text-yellow-300"
            >
              🏆 লিডারবোর্ড র‍্যাঙ্কিং
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(isAdminUser ? "/admin/profile" : "/profile");
              }}
              className="w-full bg-white/10 px-3.5 py-2.5 text-left text-xs font-black text-white"
            >
              👤 আমার প্রোফাইল
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full bg-red-600 py-2.5 text-center text-xs font-black text-white"
            >
              ⏻ লগআউট করুন
            </button>
          </div>
        )}
      </header>
      {/* মূল কন্টেন্ট */}
      <main className="mx-auto max-w-7xl px-3 pt-16 pb-6 sm:px-6 sm:pt-20">
        {activeSection === "exams" ? (
          <>
            {/* 👈 নীল হিরো ব্যানারটি এখন শুধুমাত্র মডেল টেস্ট ট্যাবেই দেখাবে */}
            <div className="flex flex-col justify-between gap-4 border-b-4 border-red-600 bg-linear-to-r from-[#000080] via-blue-900 to-indigo-900 p-4 text-left text-white shadow-lg sm:p-5 md:flex-row md:items-center">
              <div>
                <span className="mb-1.5 inline-block bg-yellow-400 px-2.5 py-0.5 text-[10px] font-black tracking-wider text-[#000080] uppercase">
                  JOB PREPARATION & LIVE MODEL TEST
                </span>
                <h2
                  style={{ fontSize: "20px", lineHeight: "1.3", margin: 0 }}
                  className="font-black text-white"
                >
                  চাকরির প্রস্তুতি ও বিষয়ভিত্তিক মডেল টেস্ট
                </h2>
                <p className="mt-1 text-xs text-blue-200">
                  ক্যাটাগরি নির্বাচন করে কম্বাইন্ড অথবা অধ্যায়ভিত্তিক পরীক্ষায় অংশ নিন
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <div className="border border-white/20 bg-white/10 px-4 py-2 text-center">
                  <span className="block text-lg leading-tight font-black text-yellow-300 sm:text-xl">
                    {jobQuestions.length}
                  </span>
                  <span className="block text-[11px] font-bold text-blue-100">
                    মডেল MCQ
                  </span>
                </div>

                <div className="border border-white/20 bg-white/10 px-3.5 py-2 text-left">
                  <label className="mb-1 block text-[10px] font-bold text-yellow-300">
                    প্রশ্ন সংখ্যা:
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="cursor-pointer border border-yellow-400 bg-[#000080] px-2.5 py-1 text-xs font-black text-white focus:outline-none"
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
            <div className="flex flex-wrap items-center gap-2 border border-slate-200 bg-white p-2.5 shadow-xs">
              {JOB_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex items-center gap-1.5 border-b-2 px-3.5 py-2 text-xs font-black transition ${
                      isSelected
                        ? "border-yellow-400 bg-red-600 text-white shadow-xs"
                        : "border-transparent bg-slate-50 text-[#000080] hover:bg-blue-50"
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-5 text-left md:grid-cols-2 lg:grid-cols-3">
              {filteredTracks.map((track) => {
                const { matchedSubs, matchedQs } =
                  getCategorySubjectsAndQuestions(track.category);

                return (
                  <div
                    key={track.id}
                    className="flex flex-col justify-between border-2 border-b-4 border-[#000080]/20 border-b-[#000080] bg-white shadow-sm transition hover:border-[#000080] hover:shadow-lg"
                  >
                    <div>
                      <div className="flex h-1.5 w-full">
                        <div className="flex-1 bg-[#000080]" />
                        <div className="flex-1 bg-yellow-400" />
                        <div className="flex-1 bg-red-600" />
                      </div>

                      <div className="space-y-3 p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="bg-[#000080] px-2.5 py-0.5 text-[10px] font-black text-yellow-300">
                            {track.badge}
                          </span>
                          <span className="border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-black text-emerald-800">
                            {matchedQs.length}টি প্রশ্ন ব্যাংক
                          </span>
                        </div>

                        <h3 className="text-base font-black text-[#000080] sm:text-lg">
                          {track.title}
                        </h3>

                        {matchedSubs.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {matchedSubs.map((ms) => (
                              <span
                                key={ms.id}
                                className="border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-extrabold text-[#000080]"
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

                        <div className="flex items-center gap-3 border-t border-slate-100 pt-2 text-xs font-extrabold text-slate-600">
                          <span>📝 কম্বাইন্ড: {questionCount}টি র‍্যান্ডম MCQ</span>
                          <span>⏱ {track.timePerQ} সেকেন্ড/প্রশ্ন</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStartJobExam(track)}
                      className="flex w-full items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs font-black text-[#000080] transition hover:bg-[#000080] hover:text-yellow-300"
                    >
                      <span>সব টপিক থেকে কম্বাইন্ড পরীক্ষা শুরু করুন</span>
                      <span className="flex h-6 w-6 items-center justify-center bg-red-600 text-white">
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
          <div className="space-y-4 border-2 border-b-4 border-[#000080]/20 border-b-red-600 bg-white p-4 text-left shadow-md sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-100 pb-3">
              <h2 className="text-base font-black text-[#000080] sm:text-lg">
                📢 সাম্প্রতিক চাকরির নিয়োগ বিজ্ঞপ্তি ({jobCirculars.length}টি)
              </h2>
              <span className="border border-red-600 bg-yellow-400 px-2.5 py-0.5 text-[10px] font-black text-[#000080]">
                অ্যাপের ভেতরেই আবেদন লিংক খুলবে
              </span>
            </div>

            {jobCirculars.length === 0 ? (
              <p className="py-8 text-center text-xs font-bold text-slate-500">
                বর্তমানে কোনো নিয়োগ বিজ্ঞপ্তি প্রকাশিত হয়নি।
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                      className="group flex cursor-pointer flex-col justify-between gap-2.5 border-2 border-l-4 border-[#000080]/15 border-l-red-600 bg-slate-50 p-3 shadow-2xs transition hover:border-[#000080] hover:bg-blue-50/70"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="line-clamp-1 text-xs leading-snug font-black text-[#000080] transition-colors group-hover:text-red-600 sm:text-sm">
                            {circ.title}
                          </h4>
                          {circ.deadline && (
                            <span className="shrink-0 border border-red-200 bg-red-100 px-1.5 py-0.5 text-[9px] font-black whitespace-nowrap text-red-700">
                              শেষ: {circ.deadline}
                            </span>
                          )}
                        </div>

                        {circ.description && (
                          <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                            {circ.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2">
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
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 border-b-2 border-yellow-400 bg-gradient-to-r from-[#000080] to-red-600 px-2.5 py-1 text-[10px] font-black text-yellow-300 transition hover:from-red-600 hover:to-[#000080] hover:text-white"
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
      <Footer />
    </div>
  );
}
