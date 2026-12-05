import { useState, useEffect } from "react";
import { collection, doc, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import JobFullModelTestSection from "./JobFullModelTestSection";
import { useParams, useNavigate } from "react-router-dom";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";
import Footer from "../footer/Footer";

const hasModelCatPermission = (sub, userData, allowedSet, allSubsList = []) => {
  if (allowedSet.has(sub.id)) return true;
  const subCls = (
    Array.isArray(sub.targetClasses)
      ? sub.targetClasses.join(" ")
      : String(sub.targetClass || "")
  ).toLowerCase();
  const userTrack =
    `${userData?.studentClass || ""} ${(userData?.allowedCategories || []).join(" ")}`.toLowerCase();
  const hasBcsPerm =
    userTrack.includes("bcs") ||
    userTrack.includes("বিসিএস") ||
    allSubsList.some((s) => {
      const sc = (
        Array.isArray(s.targetClasses)
          ? s.targetClasses.join(" ")
          : String(s.targetClass || "")
      ).toLowerCase();
      return (
        allowedSet.has(s.id) && (sc.includes("bcs") || sc.includes("বিসিএস"))
      );
    });
  if (hasBcsPerm && (subCls.includes("bcs") || subCls.includes("বিসিএস")))
    return true;
  if (
    (userTrack.includes("bank") || userTrack.includes("ব্যাংক")) &&
    (subCls.includes("bank") || subCls.includes("ব্যাংক"))
  )
    return true;
  if (
    (userTrack.includes("primary") || userTrack.includes("প্রাইমারি")) &&
    (subCls.includes("primary") || subCls.includes("প্রাইমারি"))
  )
    return true;
  if (
    (userTrack.includes("ntrca") || userTrack.includes("নিবন্ধন")) &&
    (subCls.includes("ntrca") || subCls.includes("নিবন্ধন"))
  )
    return true;
  return false;
};

export default function JobModelTestPage() {
  const navigate = useNavigate();
  const [jobQuestions, setJobQuestions] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // কম্পোনেন্টের ভেতরে:
  const { category } = useParams();

  // কম্পোনেন্টের ভেতরে:
  useEffect(() => {
    let allSubjects = [];
    let allQuizzes = [];
    let currentAllowed = [];
    let currentUserData = {};
    let isAdm = false;
    let unsubUserDoc = null;

    const updateJobPool = () => {
      const allowedSet = new Set(currentAllowed);
      const subMap = new Map();
      allSubjects.forEach((s) => {
        const cls = Array.isArray(s.targetClasses)
          ? s.targetClasses.join(" ")
          : String(s.targetClass || "");
        const t = `${cls} ${s.title || ""}`.toLowerCase();
        const isJob =
          t.includes("job") || t.includes("চাকরি") || t.includes("bcs");
        const isBonusGk =
          t.includes("gk") ||
          t.includes("সাধারণ জ্ঞান") ||
          t.includes("সাম্প্রতিক");
        if (
          isJob &&
          (isAdm ||
            hasModelCatPermission(
              s,
              currentUserData,
              allowedSet,
              allSubjects,
            ) ||
            isBonusGk)
        ) {
          subMap.set(s.id, s.title || "");
        }
      });

      const enriched = allQuizzes
        .filter((q) => subMap.has(q.subjectId))
        .map((q) => ({
          ...q,
          subjectTitle: q.subjectTitle || subMap.get(q.subjectId) || "",
        }));

      setJobQuestions(enriched);
    };

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate("/", { replace: true });
        return;
      }
      isAdm = currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      updateJobPool();

      if (!isAdm) {
        unsubUserDoc = onSnapshot(doc(db, "users", currentUser.uid), (snap) => {
          if (snap.exists()) {
            const d = snap.data();
            currentUserData = d;
            currentAllowed = Array.isArray(d.allowedSubjects)
              ? d.allowedSubjects
              : [];
            updateJobPool();
          }
        });
      }
    });

    const unsubSub = onSnapshot(collection(db, "subjects"), (snap) => {
      allSubjects = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      updateJobPool();
    });

    const unsubQ = onSnapshot(collection(db, "quizzes"), (snap) => {
      allQuizzes = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      updateJobPool();
    });

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
      unsubSub();
      unsubQ();
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-slate-50 pb-12 text-left font-sans">
      {/* ১. জব মডেল টেস্ট স্মার্ট টপ হেডার */}
      {/* ১. জব মডেল টেস্ট স্মার্ট রেসপন্সিভ টপ হেডার */}
      {/* ১. জব মডেল টেস্ট স্মার্ট রেসপন্সিভ টপ হেডার (মোবাইলে থ্রি-লাইন মেনুসহ) */}
      <header className="fixed top-0 right-0 left-0 z-50 w-full border-b-2 border-yellow-400 bg-linear-to-r from-[#000066] via-[#000080] to-[#0a1960] text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <MedhaPulseLogo
            subtitle="BCS • BANK • PRIMARY • NTRCA"
            badgeText="MODEL TEST"
            onClick={() => navigate("/job")}
          />
          {/* ডানপাশে নেভিগেশন: ডেস্কটপে সব বাটন, মোবাইলে হোম + থ্রি-লাইন মেনু */}
          <div className="flex shrink-0 items-center gap-2">
            {/* জব হোম বাটন (মোবাইল ও ডেস্কটপ উভয় স্ক্রিনে থাকবে) */}
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="rounded-2xl border-b-2 border-red-600 px-3 py-1.5 text-xs font-black whitespace-nowrap text-[#000080] shadow-sm transition-all hover:border-yellow-300 hover:bg-red-600 hover:text-yellow-300 sm:px-3.5 sm:py-2 sm:text-sm"
            >
              💼 <span className="hidden sm:inline">জব হোম</span>
              <span className="sm:hidden">হোম</span>
            </button>

            {/* ডেস্কটপ ভিউ: বই, প্রোফাইল ও লগআউট */}
            <div className="hidden items-center gap-2 md:flex">
              <button
                type="button"
                onClick={() => navigate("/books")}
                className="rounded-2xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-extrabold text-white transition hover:bg-yellow-400 hover:text-[#000080] sm:text-sm"
              >
                📖 বই ও গাইড
              </button>

              <button
                type="button"
                onClick={() => navigate("/profile")}
                title="প্রোফাইল"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-yellow-300 transition hover:bg-yellow-400 hover:text-[#000080]"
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
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/40 bg-linear-to-br from-amber-400 to-orange-500 font-black text-gray-950 transition hover:from-red-600 hover:to-rose-700 hover:text-white"
              >
                ⏻
              </button>
            </div>

            {/* মোবাইল ভিউ: থ্রি-লাইন (☰) বাটন */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="মেনু"
              className="flex h-9 w-9 items-center justify-center border border-white/25 bg-white/15 text-base font-black text-white transition hover:bg-yellow-400 hover:text-[#000080] md:hidden"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* মোবাইল থ্রি-লাইন ড্রপডাউন মেনু (বই ও গাইড, প্রোফাইল, লগআউট) */}
        {mobileMenuOpen && (
          <div className="space-y-2 border-t border-white/15 bg-[#000066] px-3.5 py-3 text-left shadow-xl md:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/books");
              }}
              className="flex w-full items-center gap-2.5 border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-black text-white transition hover:bg-yellow-400 hover:text-[#000080]"
            >
              <span>📖</span>
              <span>বই ও গাইড</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/profile");
              }}
              className="flex w-full items-center gap-2.5 border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-black text-yellow-300 transition hover:bg-yellow-400 hover:text-[#000080]"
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
              className="flex w-full items-center gap-2.5 border-b-2 border-yellow-400 bg-red-600 px-3.5 py-2.5 text-xs font-black text-white transition hover:bg-red-700"
            >
              <span>⏻</span>
              <span>লগআউট করুন</span>
            </button>
          </div>
        )}
      </header>

      {/* ২. হিরো ব্যানার */}
      <div className="border-b-4 border-red-600 bg-linear-to-r from-[#000080] via-blue-950 to-indigo-950 px-4 py-6 text-white shadow-md sm:px-6 sm:py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="mb-1.5 inline-block bg-yellow-400 px-2.5 py-0.5 text-[10px] font-black tracking-wider text-[#000080] uppercase">
              LIVE FULL SYLLABUS EXAM HALL
            </span>
            <h1 className="text-xl font-black text-white sm:text-3xl">
              চাকরির পূর্ণাঙ্গ মডেল টেস্ট পোর্টাল
            </h1>
            <p className="mt-1 text-xs text-blue-200 sm:text-sm">
              ১০০ নম্বর (৫০ মিনিট) অথবা ২০০ নম্বর (১০০ মিনিট) সিলেক্ট করে আসল
              পরীক্ষার মানবণ্টনে র‍্যান্ডম পরীক্ষা দিন।
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/job")}
            className="self-start border border-yellow-400/50 bg-white/10 px-4 py-2 text-xs font-black text-yellow-300 transition hover:bg-yellow-400 hover:text-[#000080] sm:self-center sm:text-sm"
          >
            বিষয়ভিত্তিক জব প্রস্তুতিতে যান
          </button>
        </div>
      </div>

      {/* ৩. ১০০ ও ২০০ নম্বর পূর্ণাঙ্গ মডেল টেস্ট সেকশন */}
      {/* ৩. ১০০ ও ২০০ নম্বর পূর্ণাঙ্গ মডেল টেস্ট সেকশন */}
      <main className="mx-auto max-w-7xl px-3 pt-16 pb-6 sm:px-6 sm:pt-20">
        <JobFullModelTestSection
          allQuestions={jobQuestions}
          selectedCategory={category || "all"}
          onStartFullModelTest={(modelExamData) => {
            navigate("/job/exam", {
              state: {
                jobTrack: modelExamData,
                questionCount: modelExamData.questionCount,
                durationMinutes: modelExamData.durationMinutes,
                preGeneratedQuestions: modelExamData.questions,
              },
            });
          }}
        />
      </main>
      <Footer />
    </div>
  );
}
