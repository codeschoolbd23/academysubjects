import JobNavbar from "../../features/job/JobNavbar";
import { useState, useEffect } from "react";
import { collection, doc, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import JobFullModelTestSection from "../../features/job/JobFullModelTestSection";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";
import Footer from "../../components/shared/Footer";

const hasModelCatPermission = (sub, userData, allowedSet) => {
  if (allowedSet.has(sub.id)) return true;
  const jobSectors = Array.isArray(
    userData?.sectionPermissions?.allowedJobSectors,
  )
    ? userData.sectionPermissions.allowedJobSectors.map((x) =>
        String(x).toLowerCase(),
      )
    : [];
  if (jobSectors.length === 0) return false;

  const subCls = (
    Array.isArray(sub.targetClasses)
      ? sub.targetClasses.join(" ")
      : String(sub.targetClass || "")
  ).toLowerCase();

  return jobSectors.some((sec) => {
    if (sec === "bcs")
      return subCls.includes("bcs") || subCls.includes("বিসিএস");
    if (sec === "bank")
      return subCls.includes("bank") || subCls.includes("ব্যাংক");
    if (sec === "ntrca")
      return subCls.includes("ntrca") || subCls.includes("নিবন্ধন");
    if (sec === "primary")
      return subCls.includes("primary") || subCls.includes("প্রাইমারি");
    return subCls.includes(sec);
  });
};

export default function JobModelTestPage() {
  const navigate = useNavigate();
  const [jobQuestions, setJobQuestions] = useState([]);
  const [permittedCats, setPermittedCats] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // কম্পোনেন্টের ভেতরে:
  const { category } = useParams();
  const location = useLocation();
  const defaultMarks = location.state?.defaultMarks || 100;
  const activeCatKey = String(
    category || location.state?.category || "all",
  ).toLowerCase();
  const catBannerMap = {
    bcs: "বিসিএস (BCS)",
    bank: "ব্যাংক (Bank)",
    primary: "প্রাইমারি শিক্ষক",
    ntrca: "শিক্ষক নিবন্ধন (NTRCA)",
    govt: "অন্যান্য সরকারি চাকরি",
  };
  const dynamicBannerTitle = `${catBannerMap[activeCatKey] || "চাকরির"} পূর্ণাঙ্গ মডেল টেস্ট পোর্টাল`;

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
      if (isAdm) {
        setPermittedCats(null);
      } else {
        const cats = new Set(
          Array.isArray(currentUserData?.sectionPermissions?.allowedJobSectors)
            ? currentUserData.sectionPermissions.allowedJobSectors.map((x) =>
                String(x).toLowerCase(),
              )
            : [],
        );
        allSubjects.forEach((s) => {
          if (!allowedSet.has(s.id)) return;
          const cls = (
            Array.isArray(s.targetClasses)
              ? s.targetClasses.join(" ")
              : String(s.targetClass || "")
          ).toLowerCase();
          if (cls.includes("bcs") || cls.includes("বিসিএস")) cats.add("bcs");
          if (cls.includes("bank") || cls.includes("ব্যাংক")) cats.add("bank");
          if (cls.includes("ntrca") || cls.includes("নিবন্ধন"))
            cats.add("ntrca");
          if (cls.includes("primary") || cls.includes("প্রাইমারি"))
            cats.add("primary");
          if (
            cls.includes("govt") ||
            cls.includes("other") ||
            cls.includes("সরকারি")
          )
            cats.add("govt");
        });
        setPermittedCats(Array.from(cats));
      }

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
            hasModelCatPermission(s, currentUserData, allowedSet, allSubjects))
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
    <div className="min-h-screen rounded-none border-0 bg-transparent pb-20 text-left font-sans shadow-none">
      {/* ১. জব মডেল টেস্ট স্মার্ট টপ হেডার */}
      {/* ১. জব মডেল টেস্ট স্মার্ট রেসপন্সিভ টপ হেডার */}
      {/* ১. জব মডেল টেস্ট স্মার্ট রেসপন্সিভ টপ হেডার (মোবাইলে থ্রি-লাইন মেনুসহ) */}
      {/* ২. হিরো ব্যানার */}
      <div
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="w-full border-b-2 border-amber-400 text-white shadow-md"
      >
        <div className="gap-0.5.5 hover: mx-auto flex w-full max-w-full flex-col justify-between rounded-none border-0 bg-transparent px-3.5 py-2 shadow-none transition-all duration-200 sm:flex-row sm:items-center sm:px-2.5 sm:py-2">
          <div className="min-w-0 rounded-none border-0 bg-transparent text-left shadow-none">
            <div className="mb-1 flex items-center gap-0.5 rounded-none border-0 bg-transparent shadow-none">
              <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold uppercase">
                লাইভ মডেল হল
              </span>
              <span className="badge badge-outline badge-xs sm:badge-sm border-white/40 font-semibold text-white">
                {defaultMarks} নম্বরের পরীক্ষা
              </span>
            </div>
            <h1
              style={{ fontSize: "20px", lineHeight: "1.3", margin: 0 }}
              className="font-semibold tracking-tight"
            >
              {dynamicBannerTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 rounded-none border-0 bg-transparent shadow-none">
            <div className="rounded-2xl border border-amber-400/60 bg-white/10 px-3.5 py-1.5 text-center backdrop-blur-xs">
              <span className="block text-[10px] font-bold">MCQ</span>
              <span className="block text-sm font-semibold">
                {defaultMarks}
              </span>
            </div>
            <div className="rounded-2xl border border-amber-400/60 bg-white/10 px-3.5 py-1.5 text-center backdrop-blur-xs">
              <span className="block text-[10px] font-bold">মিনিট</span>
              <span className="block text-sm font-semibold">
                {defaultMarks === 200 ? 100 : 50}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ৩. ১০০ ও ২০০ নম্বর পূর্ণাঙ্গ মডেল টেস্ট সেকশন */}
      {/* ৩. ১০০ ও ২০০ নম্বর পূর্ণাঙ্গ মডেল টেস্ট সেকশন */}
      <main className="sm: m-0 w-full max-w-full bg-transparent p-0.5">
        <JobFullModelTestSection
          allQuestions={jobQuestions}
          selectedCategory={activeCatKey}
          allowedCategories={permittedCats}
          defaultMarks={defaultMarks}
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
