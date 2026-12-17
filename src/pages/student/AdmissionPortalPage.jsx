import { ADMIN_EMAIL } from "../../config";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import Footer from "../../components/shared/Footer";

const ADMISSION_TRACKS = [
  {
    id: "medical",
    icon: "🏥",
    label: "মেডিকেল (Medical)",
    matchKey: "মেডিকেল",
    badge: "MEDICAL ADMISSION • ১০০ নম্বর",
    totalMarks: 100,
    durationMin: 60,
    timePerQ: 36,
    desc: "মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষার অনুরূপ ১০০ নম্বরের পূর্ণাঙ্গ কম্বাইন্ড MCQ পরীক্ষা",
    marksBreakdown: [
      {
        subject: "জীববিজ্ঞান",
        marks: 30,
        keys: ["জীববিজ্ঞান", "biology", "botany", "zoology"],
      },
      { subject: "রসায়ন", marks: 25, keys: ["রসায়ন", "chemistry"] },
      { subject: "পদার্থবিজ্ঞান", marks: 20, keys: ["পদার্থ", "physics"] },
      { subject: "ইংরেজি", marks: 15, keys: ["ইংরেজি", "english"] },
      {
        subject: "সাধারণ জ্ঞান",
        marks: 10,
        keys: ["সাধারণ জ্ঞান", "gk", "general knowledge"],
      },
    ],
  },
  {
    id: "engineering",
    icon: "⚙️",
    label: "ইঞ্জিনিয়ারিং (BUET/CKRUET)",
    matchKey: "ইঞ্জিনিয়ারিং",
    badge: "BUET / CKRUET • ১০০ প্রশ্ন (৫০০ নম্বর)",
    totalMarks: 100,
    durationMin: 150,
    timePerQ: 90,
    desc: "BUET প্রিলি ও CKRUET গুচ্ছ ইঞ্জিনিয়ারিং ভর্তি পরীক্ষার অনুরূপ ১০০ প্রশ্নের কম্বাইন্ড পরীক্ষা",
    marksBreakdown: [
      { subject: "উচ্চতর গণিত", marks: 30, keys: ["গণিত", "math"] },
      { subject: "পদার্থবিজ্ঞান", marks: 30, keys: ["পদার্থ", "physics"] },
      { subject: "রসায়ন", marks: 30, keys: ["রসায়ন", "chemistry"] },
      { subject: "ইংরেজি", marks: 10, keys: ["ইংরেজি", "english"] },
    ],
  },
  {
    id: "unit_a",
    icon: "🏛️",
    label: "ঢাকা বিশ্ববিদ্যালয় (ক ইউনিট / বিজ্ঞান)",
    matchKey: "ক ইউনিট",
    badge: "DHAKA UNIVERSITY (A UNIT) • ৬০ MCQ",
    totalMarks: 60,
    durationMin: 45,
    timePerQ: 45,
    desc: "ঢাকা বিশ্ববিদ্যালয়ের বিজ্ঞান ইউনিটের ৬০ নম্বরের কম্বাইন্ড MCQ ভর্তি পরীক্ষা",
    marksBreakdown: [
      { subject: "পদার্থবিজ্ঞান", marks: 15, keys: ["পদার্থ", "physics"] },
      { subject: "রসায়ন", marks: 15, keys: ["রসায়ন", "chemistry"] },
      { subject: "উচ্চতর গণিত", marks: 15, keys: ["গণিত", "math"] },
      { subject: "জীববিজ্ঞান", marks: 15, keys: ["জীববিজ্ঞান", "biology"] },
    ],
  },
  {
    id: "gst_a",
    icon: "🎓",
    label: "GST গুচ্ছ (ক ইউনিট / বিজ্ঞান)",
    matchKey: "ক ইউনিট",
    badge: "GST CLUSTER (A UNIT) • ১০০ MCQ",
    totalMarks: 100,
    durationMin: 60,
    timePerQ: 36,
    desc: "GST গুচ্ছভুক্ত ২৪টি বিশ্ববিদ্যালয়ের বিজ্ঞান ইউনিটের ১০০ নম্বরের কম্বাইন্ড MCQ পরীক্ষা",
    marksBreakdown: [
      { subject: "পদার্থবিজ্ঞান", marks: 25, keys: ["পদার্থ", "physics"] },
      { subject: "রসায়ন", marks: 25, keys: ["রসায়ন", "chemistry"] },
      { subject: "উচ্চতর গণিত", marks: 25, keys: ["গণিত", "math"] },
      { subject: "জীববিজ্ঞান", marks: 25, keys: ["জীববিজ্ঞান", "biology"] },
    ],
  },
  {
    id: "unit_b",
    icon: "📖",
    label: "বিশ্ববিদ্যালয় (খ ইউনিট / মানবিক)",
    matchKey: "খ ইউনিট",
    badge: "DU • RU • JU • CU (B UNIT) • ৬০ MCQ",
    totalMarks: 60,
    durationMin: 45,
    timePerQ: 45,
    desc: "মানবিক ও কলা অনুষদ ভর্তি পরীক্ষার ৬০ নম্বরের কম্বাইন্ড MCQ পরীক্ষা",
    marksBreakdown: [
      { subject: "বাংলা", marks: 15, keys: ["বাংলা", "bangla"] },
      { subject: "ইংরেজি", marks: 15, keys: ["ইংরেজি", "english"] },
      {
        subject: "সাধারণ জ্ঞান",
        marks: 30,
        keys: ["সাধারণ জ্ঞান", "gk", "general knowledge"],
      },
    ],
  },
  {
    id: "unit_c",
    icon: "📊",
    label: "বিশ্ববিদ্যালয় (গ ইউনিট / ব্যবসায়)",
    matchKey: "গ ইউনিট",
    badge: "DU • RU • JU • CU (C UNIT) • ৬০ MCQ",
    totalMarks: 60,
    durationMin: 45,
    timePerQ: 45,
    desc: "ব্যবসায় শিক্ষা অনুষদ (BBA) ভর্তি পরীক্ষার ৬০ নম্বরের কম্বাইন্ড MCQ পরীক্ষা",
    marksBreakdown: [
      { subject: "বাংলা", marks: 12, keys: ["বাংলা", "bangla"] },
      { subject: "ইংরেজি", marks: 12, keys: ["ইংরেজি", "english"] },
      { subject: "হিসাববিজ্ঞান", marks: 12, keys: ["হিসাব", "accounting"] },
      {
        subject: "ব্যবসায় সংগঠন",
        marks: 12,
        keys: ["ব্যবসায়", "management", "business"],
      },
      {
        subject: "ফিন্যান্স / মার্কেটিং",
        marks: 12,
        keys: ["ফিন্যান্স", "মার্কেটিং", "finance", "marketing"],
      },
    ],
  },
];
export default function AdmissionPortalPage() {
  const [permittedAdmissionIds, setPermittedAdmissionIds] = useState(null);
  const [rawUserDoc, setRawUserDoc] = useState(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let unsubUser = null;
    const unsubA = onAuthStateChanged(auth, (u) => {
      if (unsubUser) unsubUser();
      if (!u) {
        setAuthChecked(true);
        return;
      }
      if (u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setIsAdminUser(true);
        setPermittedAdmissionIds(null);
        setAuthChecked(true);
        return;
      }
      unsubUser = onSnapshot(doc(db, "users", u.uid), (snap) => {
        setRawUserDoc(snap.exists() ? snap.data() : {});
        setAuthChecked(true);
      });
    });
    return () => {
      unsubA();
      if (unsubUser) unsubUser();
    };
  }, []);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTrack = searchParams.get("track") || "medical";

  const [selectedTrackId, setSelectedTrackId] = useState(initialTrack);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    if (!rawUserDoc) return;
    const trackSet = new Set(
      Array.isArray(rawUserDoc?.sectionPermissions?.allowedAdmissionTracks)
        ? rawUserDoc.sectionPermissions.allowedAdmissionTracks.map((x) =>
            String(x).toLowerCase(),
          )
        : [],
    );

    const ownedTitles = [
      ...(Array.isArray(rawUserDoc?.enrolledCourses)
        ? rawUserDoc.enrolledCourses
        : []),
      rawUserDoc?.approvedCourseTitle || "",
      rawUserDoc?.activeCourseTitle || "",
    ]
      .join(" ")
      .toLowerCase();

    if (/medical|মেডিকেল/.test(ownedTitles)) {
      trackSet.add("medical");
    }
    if (/engineering|ইঞ্জিনিয়ারিং|buet|ckruet/.test(ownedTitles)) {
      trackSet.add("engineering");
    }
    if (/university|বিশ্ববিদ্যালয়|gst/.test(ownedTitles)) {
      trackSet.add("unit_a");
      trackSet.add("gst_a");
      trackSet.add("unit_b");
      trackSet.add("unit_c");
      trackSet.add("university");
    }

    setPermittedAdmissionIds(Array.from(trackSet));
  }, [rawUserDoc]);

  const [questions, setQuestions] = useState([]);

  const currentTrack =
    ADMISSION_TRACKS.find((t) => t.id === selectedTrackId) ||
    ADMISSION_TRACKS[0];

  const [questionCount, setQuestionCount] = useState(currentTrack.totalMarks);

  useEffect(() => {
    const t = searchParams.get("track");
    if (t && ADMISSION_TRACKS.some((x) => x.id === t)) {
      const found = ADMISSION_TRACKS.find((x) => x.id === t);
      setSelectedTrackId(t);
      if (found) setQuestionCount(found.totalMarks);
      return;
    }
    if (
      Array.isArray(permittedAdmissionIds) &&
      permittedAdmissionIds.length > 0
    ) {
      const matchedTrack =
        ADMISSION_TRACKS.find((trk) =>
          permittedAdmissionIds.includes(trk.id),
        ) ||
        (permittedAdmissionIds.includes("university")
          ? ADMISSION_TRACKS.find(
              (trk) =>
                trk.id.includes("unit") ||
                trk.id.includes("-a") ||
                trk.id === "university",
            )
          : null);
      if (matchedTrack && matchedTrack.id !== selectedTrackId) {
        setSelectedTrackId(matchedTrack.id);
        setQuestionCount(matchedTrack.totalMarks);
      }
    }
  }, [searchParams, permittedAdmissionIds]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      if (!u) navigate("/", { replace: true });
    });
    const unsubSub = onSnapshot(
      query(collection(db, "subjects"), orderBy("createdAt", "asc")),
      (snap) => setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubQs = onSnapshot(collection(db, "quizzes"), (snap) =>
      setQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    return () => {
      unsubAuth();
      unsubSub();
      unsubQs();
    };
  }, [navigate]);

  const trackSubjects = subjects.filter((sub) => {
    const rawTargets = Array.isArray(sub.targetClasses)
      ? sub.targetClasses
      : [sub.targetClass || sub.studentClass || ""];
    const joined = rawTargets.join(" ").toLowerCase();
    return (
      joined.includes(currentTrack.matchKey.toLowerCase()) ||
      joined.includes("ভর্তি") ||
      joined.includes("admission")
    );
  });

  // ??? ??????? ???? ??????? ???????? ?????? ?????? ?????? (?????? ?????/??????? ????, ?? ???? HSC/??? ????????? ?? ????? ???? ????)
  const getQuestionsForBreakdownItem = (item) => {
    const matchByKey = (sub) => {
      const titleLow = String(sub.title || sub.name || "").toLowerCase();
      return item.keys.some((k) => titleLow.includes(String(k).toLowerCase()));
    };

    const specificMatchedSubs = trackSubjects.filter(matchByKey);
    const specificSubIds = new Set(specificMatchedSubs.map((s) => s.id));
    const specificQs = questions.filter((q) => specificSubIds.has(q.subjectId));

    if (specificQs.length > 0) return specificQs;

    // ???????: ??? ????????? ?? ?????? ????? ?? ????? (??????????, ?????, ?????????????, ??????, ?????? ?????) ?????? ?????
    const allMatchedSubs = subjects.filter(matchByKey);
    const allSubIds = new Set(allMatchedSubs.map((s) => s.id));
    const directQs = questions.filter((q) => allSubIds.has(q.subjectId));

    if (directQs.length > 0) return directQs;

    // ??? ???????: ???????? subjectName ?? category ?????? ??? ????? ?? ?????
    return questions.filter((q) => {
      const qSub = String(
        q.subjectName || q.subject || q.category || "",
      ).toLowerCase();
      return item.keys.some((k) => qSub.includes(String(k).toLowerCase()));
    });
  };

  const startCombinedAdmissionExam = (
    targetMarks,
    setLabel = "পূর্ণাঙ্গ ভর্তি পরীক্ষা",
  ) => {
    const ratio = targetMarks / currentTrack.totalMarks;
    let combinedPool = [];

    for (const item of currentTrack.marksBreakdown) {
      const needed = Math.max(1, Math.round(item.marks * ratio));
      const itemPool = getQuestionsForBreakdownItem(item);
      if (itemPool.length > 0) {
        const picked = [...itemPool]
          .sort(() => Math.random() - 0.5)
          .slice(0, needed);
        combinedPool = [...combinedPool, ...picked];
      }
    }

    if (combinedPool.length < targetMarks) {
      const usedIds = new Set(combinedPool.map((q) => q.id));
      const allTrackPool = currentTrack.marksBreakdown.flatMap((it) =>
        getQuestionsForBreakdownItem(it),
      );
      const extraQs = allTrackPool
        .filter((q) => !usedIds.has(q.id))
        .sort(() => Math.random() - 0.5)
        .slice(0, targetMarks - combinedPool.length);
      combinedPool = [...combinedPool, ...extraQs];
    }

    combinedPool = combinedPool.slice(0, targetMarks);

    if (combinedPool.length === 0) {
      alert(
        `${currentTrack.label} ট্র্যাকে এখনো পর্যাপ্ত প্রশ্ন যুক্ত করা হয়নি। অ্যাডমিন প্যানেল থেকে প্রশ্ন যোগ করুন।`,
      );
      return;
    }

    navigate("/job/exam", {
      state: {
        jobTrack: {
          id: `adm_${currentTrack.id}_${targetMarks}`,
          category: "admission",
          badge: currentTrack.badge,
          title: `${currentTrack.label} — ${setLabel} (${combinedPool.length} নম্বর)`,
          timePerQ: currentTrack.timePerQ,
          negativeMark: 0.25,
        },
        questionCount: combinedPool.length,
        preGeneratedQuestions: combinedPool,
      },
    });
  };

  const totalAvailableQs = Array.from(
    new Set(
      currentTrack.marksBreakdown
        .flatMap((it) => getQuestionsForBreakdownItem(it))
        .map((q) => q.id),
    ),
  ).length;

  const examSets = [
    {
      title: `পূর্ণাঙ্গ ভর্তি পরীক্ষা (${currentTrack.totalMarks} নম্বর)`,
      subtitle: "আসল ভর্তি পরীক্ষার অনুরূপ সব বিষয় মিলিয়ে চূড়ান্ত মডেল টেস্ট",
      marks: currentTrack.totalMarks,
      badge: "MAIN ADMISSION EXAM",
      highlight: true,
    },
    {
      title: `অর্ধ-পূর্ণমান মডেল টেস্ট (${Math.round(currentTrack.totalMarks / 2)} নম্বর)`,
      subtitle: "সব বিষয়ের আনুপাতিক মানবণ্টনে মধ্যম পরিসরের ভর্তি পরীক্ষা",
      marks: Math.round(currentTrack.totalMarks / 2),
      badge: "HALF MODEL TEST",
      highlight: false,
    },
    {
      title: "দ্রুত কম্বাইন্ড প্র্যাকটিস (২০ নম্বর)",
      subtitle: "সব বিষয় থেকে বাছাইকৃত ২০টি প্রশ্নের তাৎক্ষণিক ভর্তি প্রস্তুতি",
      marks: 20,
      badge: "QUICK PRACTICE",
      highlight: false,
    },
  ];
  if (!isAdminUser && (!authChecked || permittedAdmissionIds === null)) {
    return (
      <div className="bg-base-200 flex min-h-screen flex-col items-center justify-center gap-3 p-6">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-primary text-xs font-black">
          আপনার ভর্তি কোর্স লোড হচ্ছে...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-base-200/60 flex min-h-screen flex-col font-sans">
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-3 pt-3 pb-10 sm:px-5">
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
              <span className="badge badge-warning badge-xs sm:badge-sm text-neutral mb-1.5 font-black uppercase shadow-xs">
                🎯 MY DREAM • {currentTrack.badge}
              </span>
              <h1 className="text-lg leading-tight font-black tracking-tight text-white sm:text-2xl">
                {currentTrack.icon} {currentTrack.label} ভর্তি পরীক্ষা
              </h1>
              <p className="mt-1 text-xs font-semibold text-amber-100/90 sm:text-sm">
                {currentTrack.desc}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5 self-start rounded-2xl border border-amber-400/40 bg-white/10 p-2.5 backdrop-blur-xs md:self-center">
              <div className="flex items-center gap-2">
                <label className="text-xs font-black whitespace-nowrap text-amber-200">
                  পূর্ণমান:
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="select select-bordered select-xs sm:select-sm bg-base-100 text-primary rounded-full border-amber-400 font-black focus:outline-none"
                >
                  {Array.from(
                    new Set([currentTrack.totalMarks, 20, 30, 50, 60, 100]),
                  )
                    .sort((a, b) => a - b)
                    .map((n) => (
                      <option key={n} value={n}>
                        {n}টি প্রশ্ন{" "}
                        {n === currentTrack.totalMarks ? "(পূর্ণমান)" : ""}
                      </option>
                    ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() =>
                  startCombinedAdmissionExam(
                    questionCount,
                    "কম্বাইন্ড ভর্তি পরীক্ষা",
                  )
                }
                className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full px-4 font-black shadow-md transition-transform hover:scale-105"
              >
                ⚡ পরীক্ষা শুরু করুন ({questionCount} নম্বর)
              </button>
            </div>
          </div>
        </div>

        {/* ?. ???????? ??????? ????? ??? (?????? ??????? ????? ??????) */}
        {(() => {
          const availableTracks = Array.isArray(permittedAdmissionIds)
            ? ADMISSION_TRACKS.filter(
                (t) =>
                  permittedAdmissionIds.includes(t.id) ||
                  (permittedAdmissionIds.includes("university") &&
                    (t.id.includes("unit") || t.id.includes("-a"))),
              )
            : ADMISSION_TRACKS;

          if (availableTracks.length <= 1) return null;

          return (
            <div className="card border-primary/15 bg-base-100 flex-row flex-wrap items-center gap-2 rounded-3xl border p-3 shadow-sm">
              {availableTracks.map((trk) => {
                const active = trk.id === selectedTrackId;
                return (
                  <button
                    key={trk.id}
                    type="button"
                    onClick={() => {
                      setSelectedTrackId(trk.id);
                      setQuestionCount(trk.totalMarks);
                      setSearchParams({ track: trk.id });
                    }}
                    style={
                      active
                        ? {
                            background:
                              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                          }
                        : undefined
                    }
                    className={`btn btn-xs sm:btn-sm rounded-full px-3.5 font-black transition-all ${
                      active
                        ? "border-amber-400 text-white shadow-sm"
                        : "btn-outline border-primary/25 text-primary hover:border-amber-400"
                    }`}
                  >
                    {trk.icon} {trk.label}
                  </button>
                );
              })}
            </div>
          );
        })()}

        {/* ?. ???????????? ???????? ? ???????? ????????? ????? */}
        <div className="card border-primary/15 bg-base-100 space-y-3.5 rounded-3xl border p-4 text-left shadow-md sm:p-5">
          <div className="border-primary/10 flex flex-wrap items-center justify-between gap-2.5 border-b pb-3">
            <h2 className="text-primary text-sm font-black sm:text-base">
              📋 {currentTrack.label} — প্রশ্নপত্রের মানবণ্টন ও নিয়মাবলি
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="badge badge-primary badge-outline badge-sm font-black">
                ⏱ সময়: {currentTrack.durationMin} মিনিট
              </span>
              <span className="badge badge-error badge-outline badge-sm font-black">
                ⚠️ নেগেটিভ: -০.২৫
              </span>
              <span className="badge badge-success badge-sm font-black text-white shadow-2xs">
                📚 প্রশ্ন ভাণ্ডার: {totalAvailableQs} MCQ
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {currentTrack.marksBreakdown.map((item) => {
              const qCount = getQuestionsForBreakdownItem(item).length;
              return (
                <div
                  key={item.subject}
                  className="border-primary/15 bg-base-200/65 flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 shadow-2xs transition-colors hover:border-amber-400"
                >
                  <div>
                    <div className="text-primary text-xs font-black">
                      {item.subject}
                    </div>
                    <div className="text-secondary text-[10.5px] font-bold">
                      ভাণ্ডার: {qCount} প্রশ্ন
                    </div>
                  </div>
                  <span className="badge badge-warning badge-sm text-neutral font-black">
                    {item.marks} নম্বর
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ?. ????? ????? ???????? ????????? ????? ????? */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {examSets.map((set) => (
            <div
              key={set.title}
              style={
                set.highlight
                  ? {
                      background:
                        "linear-gradient(145deg, #090d3a 0%, #3b0764 60%, #86198f 100%)",
                    }
                  : undefined
              }
              className={`card justify-between gap-4 rounded-3xl border-2 p-5 text-left shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${
                set.highlight
                  ? "border-amber-400 text-white"
                  : "border-primary/15 bg-base-100 text-primary hover:border-amber-400"
              }`}
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span
                    className={`badge badge-xs font-black ${
                      set.highlight
                        ? "badge-warning text-neutral"
                        : "badge-primary badge-outline"
                    }`}
                  >
                    {set.badge}
                  </span>
                  <span
                    className={`badge badge-xs font-black ${
                      set.highlight
                        ? "border-amber-300/60 bg-white/15 text-amber-200"
                        : "badge-ghost text-secondary"
                    }`}
                  >
                    {set.marks} MCQ
                  </span>
                </div>

                <h3
                  className={`text-base leading-snug font-black sm:text-lg ${
                    set.highlight ? "text-white" : "text-primary"
                  }`}
                >
                  {set.title}
                </h3>
                <p
                  className={`mt-1.5 text-xs leading-relaxed font-semibold ${
                    set.highlight ? "text-amber-100/90" : "text-base-content/75"
                  }`}
                >
                  {set.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => startCombinedAdmissionExam(set.marks, set.title)}
                className={`btn btn-sm w-full rounded-full font-black shadow-md transition-transform hover:scale-[1.02] ${
                  set.highlight
                    ? "btn-warning text-neutral"
                    : "btn-primary text-white"
                }`}
              >
                ⚡ ভর্তি পরীক্ষা শুরু করুন →
              </button>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
