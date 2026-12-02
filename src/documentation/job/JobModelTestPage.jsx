import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../../firebase";
import JobFullModelTestSection from "./JobFullModelTestSection";
import { useParams, useNavigate } from "react-router-dom";

export default function JobModelTestPage() {
  const navigate = useNavigate();
  const [jobQuestions, setJobQuestions] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // কম্পোনেন্টের ভেতরে:
  const { category } = useParams();

  // কম্পোনেন্টের ভেতরে:
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate("/", { replace: true }); // আপনার লগইন পেজের রাউট "/login" হলে "/" বদলে "/login" দিন
      }
    });
    return () => unsubAuth();
  }, [navigate]);
  // অ্যাডমিনের যোগ করা জব বিষয় ও কুইজ প্রশ্ন লোড করা
  useEffect(() => {
    let allSubjects = [];
    let allQuizzes = [];

    const updateJobPool = () => {
      const jobSubIds = new Set(
        allSubjects
          .filter((s) => {
            const t = String(s.targetClass || "").toLowerCase();
            return (
              t.includes("job") || t.includes("চাকরি") || t.includes("bcs")
            );
          })
          .map((s) => s.id),
      );

      setJobQuestions(
        allQuizzes.filter((q) => jobSubIds.has(q.subjectId) || q.isJobExam),
      );
    };

    const unsubSub = onSnapshot(collection(db, "subjects"), (snap) => {
      allSubjects = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      updateJobPool();
    });

    const unsubQ = onSnapshot(collection(db, "quizzes"), (snap) => {
      allQuizzes = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      updateJobPool();
    });

    return () => {
      unsubSub();
      unsubQ();
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-left pb-12">
      {/* ১. জব মডেল টেস্ট স্মার্ট টপ হেডার */}
      {/* ১. জব মডেল টেস্ট স্মার্ট রেসপন্সিভ টপ হেডার */}
      {/* ১. জব মডেল টেস্ট স্মার্ট রেসপন্সিভ টপ হেডার (মোবাইলে থ্রি-লাইন মেনুসহ) */}
      <header className="sticky top-0 z-50 w-full bg-linear-to-r from-[#000066] via-[#000080] to-[#0a1960] border-b-2 border-yellow-400 shadow-lg text-white">
        <div className="w-full h-1 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-red-600" />
        </div>

        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          {/* বামপাশে লোগো ও ব্যাজ */}
          <div
            onClick={() => navigate("/job")}
            className="flex items-center gap-2 cursor-pointer min-w-0 shrink"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-yellow-300 to-amber-500 text-[#000080] border-2 border-white rounded-full flex items-center justify-center shrink-0 shadow-md">
              <span className="text-sm sm:text-lg">🏆</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-xl font-black tracking-tight text-white leading-none truncate">
                  মেধাপালস
                </span>
                <span className="hidden sm:inline-block bg-red-600 text-yellow-300 border border-yellow-300/70 rounded-full text-[9px] font-black px-2 py-0.5 tracking-widest uppercase leading-none shrink-0">
                  MODEL TEST
                </span>
              </div>
              <span className="block text-[9px] sm:text-xs font-semibold text-amber-200/90 mt-0.5 truncate">
                BCS • NTRCA • Primary • Bank
              </span>
            </div>
          </div>

          {/* ডানপাশে নেভিগেশন: ডেস্কটপে সব বাটন, মোবাইলে হোম + থ্রি-লাইন মেনু */}
          <div className="flex items-center gap-2 shrink-0">
            {/* জব হোম বাটন (মোবাইল ও ডেস্কটপ উভয় স্ক্রিনে থাকবে) */}
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="px-3 py-1.5 sm:px-3.5 sm:py-2 bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-yellow-300 border-b-2 border-red-600 hover:border-yellow-300 text-xs sm:text-sm font-black shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              💼 <span className="hidden sm:inline">জব হোম</span>
              <span className="sm:hidden">হোম</span>
            </button>

            {/* ডেস্কটপ ভিউ: বই, প্রোফাইল ও লগআউট */}
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate("/books")}
                className="px-3 py-2 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border border-white/25 text-xs sm:text-sm font-extrabold transition cursor-pointer"
              >
                📖 বই ও গাইড
              </button>

              <button
                type="button"
                onClick={() => navigate("/profile")}
                title="প্রোফাইল"
                className="w-9 h-9 bg-white/10 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border border-white/25 rounded-full flex items-center justify-center transition cursor-pointer"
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
                className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 hover:from-red-600 hover:to-rose-700 text-gray-950 hover:text-white border-2 border-white/40 rounded-full flex items-center justify-center font-black transition cursor-pointer"
              >
                ⏻
              </button>
            </div>

            {/* মোবাইল ভিউ: থ্রি-লাইন (☰) বাটন */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="মেনু"
              className="md:hidden w-9 h-9 bg-white/15 hover:bg-yellow-400 text-white hover:text-[#000080] border border-white/25 flex items-center justify-center text-base font-black transition cursor-pointer"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* মোবাইল থ্রি-লাইন ড্রপডাউন মেনু (বই ও গাইড, প্রোফাইল, লগআউট) */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#000066] border-t border-white/15 px-3.5 py-3 space-y-2 text-left shadow-xl">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/books");
              }}
              className="w-full px-3.5 py-2.5 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border border-white/15 flex items-center gap-2.5 text-xs font-black transition cursor-pointer"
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
              className="w-full px-3.5 py-2.5 bg-white/10 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border border-white/15 flex items-center gap-2.5 text-xs font-black transition cursor-pointer"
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
              className="w-full px-3.5 py-2.5 bg-red-600 hover:bg-red-700 text-white border-b-2 border-yellow-400 flex items-center gap-2.5 text-xs font-black transition cursor-pointer"
            >
              <span>⏻</span>
              <span>লগআউট করুন</span>
            </button>
          </div>
        )}
      </header>

      {/* ২. হিরো ব্যানার */}
      <div className="bg-linear-to-r from-[#000080] via-blue-950 to-indigo-950 border-b-4 border-red-600 text-white py-6 sm:py-8 px-4 sm:px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block bg-yellow-400 text-[#000080] text-[10px] font-black px-2.5 py-0.5 uppercase tracking-wider mb-1.5">
              LIVE FULL SYLLABUS EXAM HALL
            </span>
            <h1 className="text-xl sm:text-3xl font-black text-white">
              চাকরির পূর্ণাঙ্গ মডেল টেস্ট পোর্টাল
            </h1>
            <p className="text-xs sm:text-sm text-blue-200 mt-1">
              ১০০ নম্বর (৫০ মিনিট) অথবা ২০০ নম্বর (১০০ মিনিট) সিলেক্ট করে আসল
              পরীক্ষার মানবণ্টনে র‍্যান্ডম পরীক্ষা দিন।
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/job")}
            className="self-start sm:self-center bg-white/10 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border border-yellow-400/50 px-4 py-2 text-xs sm:text-sm font-black transition cursor-pointer"
          >
            বিষয়ভিত্তিক জব প্রস্তুতিতে যান
          </button>
        </div>
      </div>

      {/* ৩. ১০০ ও ২০০ নম্বর পূর্ণাঙ্গ মডেল টেস্ট সেকশন */}
      {/* ৩. ১০০ ও ২০০ নম্বর পূর্ণাঙ্গ মডেল টেস্ট সেকশন */}
      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-6">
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
    </div>
  );
}
