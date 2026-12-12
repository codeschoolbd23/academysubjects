import { ADMIN_EMAIL } from "../../config";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, query, orderBy, doc } from "firebase/firestore";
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

  useEffect(() => {
    let unsubUser = null;
    const unsubA = onAuthStateChanged(auth, (u) => {
      if (unsubUser) unsubUser();
      if (!u) return;
      if (u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setPermittedAdmissionIds(null);
        return;
      }
      unsubUser = onSnapshot(doc(db, "users", u.uid), (snap) => {
        setRawUserDoc(snap.exists() ? snap.data() : {});
      });
    });
    return () => { unsubA(); if (unsubUser) unsubUser(); };
  }, []);
const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTrack = searchParams.get("track") || "medical";

  const [selectedTrackId, setSelectedTrackId] = useState(initialTrack);
  const [subjects, setSubjects] = useState([]);


  useEffect(() => {
    if (!rawUserDoc) return;
    const allowedSubIds = new Set(Array.isArray(rawUserDoc.allowedSubjects) ? rawUserDoc.allowedSubjects : []);
    const trackSet = new Set(
      Array.isArray(rawUserDoc?.sectionPermissions?.allowedAdmissionTracks)
        ? rawUserDoc.sectionPermissions.allowedAdmissionTracks.map((x) => String(x).toLowerCase())
        : []
    );
    (typeof subjects !== "undefined" && Array.isArray(subjects) ? subjects : []).forEach((s) => {
      if (!allowedSubIds.has(s.id)) return;
      const cls = (Array.isArray(s.targetClasses) ? s.targetClasses.join(" ") : String(s.targetClass || "")).toLowerCase();
      if (cls.includes("medical") || cls.includes("মেডিকেল")) trackSet.add("medical");
      if (cls.includes("engineering") || cls.includes("buet") || cls.includes("ইঞ্জিনিয়ারিং")) trackSet.add("engineering");
      if (cls.includes("university") || cls.includes("du") || cls.includes("gst") || cls.includes("বিশ্ববিদ্যালয়") || cls.includes("ইউনিট")) {
        trackSet.add("du-a"); trackSet.add("gst-a"); trackSet.add("b-unit"); trackSet.add("c-unit"); trackSet.add("university");
      }
    });
    setPermittedAdmissionIds(Array.from(trackSet));
  }, [rawUserDoc, subjects]);

  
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
    }
  }, [searchParams]);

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
      (joined.includes("ভর্তি পরীক্ষা") && !joined.includes("—"))
    );
  });

  const startCombinedAdmissionExam = (
    targetMarks,
    setLabel = "পূর্ণাঙ্গ ভর্তি পরীক্ষা",
  ) => {
    const ratio = targetMarks / currentTrack.totalMarks;
    let combinedPool = [];

    for (const item of currentTrack.marksBreakdown) {
      const needed = Math.max(1, Math.round(item.marks * ratio));
      const matchedSub = trackSubjects.find((s) =>
        item.keys.some((k) => s.title.toLowerCase().includes(k.toLowerCase())),
      );
      if (matchedSub) {
        const subQs = questions
          .filter((q) => q.subjectId === matchedSub.id)
          .sort(() => Math.random() - 0.5)
          .slice(0, needed);
        combinedPool = [...combinedPool, ...subQs];
      }
    }

    if (combinedPool.length < targetMarks) {
      const usedIds = new Set(combinedPool.map((q) => q.id));
      const subIds = new Set(trackSubjects.map((s, idx) => s.id));
      const extraQs = questions
        .filter((q) => subIds.has(q.subjectId) && !usedIds.has(q.id))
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

  const totalAvailableQs = questions.filter((q) =>
    trackSubjects.some((s) => s.id === q.subjectId),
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
  return (
    <div className="flex min-h-screen flex-col  font-sans  rounded-none shadow-none border-0 bg-transparent">
      <main className="w-full max-w-full flex-1 space-y-4 sm: m-0 p-0.5 bg-transparent">
        <div className="flex flex-col justify-between gap-3 bg-gradient- ] px-2 py-2 text-left  sm:px-2.5 sm:py-2 md:flex-row md:items-center rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
          <div className="min-w-0 flex-1 rounded-none shadow-none border-0 bg-transparent">
            <span className="mb-1 inline-block  px-2 py-0.5 text-[10px] font-semibold tracking-wide  uppercase">
              🎯 MY DREAM • {currentTrack.badge}
            </span>
            <div
              style={{ fontSize: "clamp(15px, 2vw, 22px)", lineHeight: 1.25 }}
              className="truncate font-semibold tracking-tight  rounded-none shadow-none border-0 bg-transparent"
            >
              {currentTrack.icon} {currentTrack.label} ভর্তি পরীক্ষা
            </div>
            <p className="mt-0.5 text-xs ">
              {currentTrack.desc}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5 self-start md:self-center rounded-none shadow-none border-0 bg-transparent">
            <div className="flex items-center gap-2.5 /10 px-3 py-1.5 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
              <label className="text-[11px] font-semibold whitespace-nowrap ">
                পূর্ণমান:
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="cursor-pointer -400  px-2.5 py-1 text-xs font-semibold  focus:outline-none"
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
                startCombinedAdmissionExam(questionCount, "কম্বাইন্ড ভর্তি পরীক্ষা")
              }
              className="cursor-pointer  px-2 py-2 text-xs font-semibold whitespace-nowrap  shadow-none transition  "
            >
              ⚡ পরীক্ষা শুরু করুন ({questionCount} নম্বর)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 -200 p-4 sm:p-5 bg-white/90 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
          {(Array.isArray(permittedAdmissionIds) ? ADMISSION_TRACKS.filter((t) => permittedAdmissionIds.includes(t.id) || (permittedAdmissionIds.includes("university") && (t.id.includes("unit") || t.id.includes("-a")))) : ADMISSION_TRACKS).map((trk) => {
            const active = trk.id === selectedTrackId;
            return (
              <button
                key={trk.id}
                type="button"
                data-active={active ? "true" : "false"}
                onClick={() => {
                  setSelectedTrackId(trk.id);
                  setQuestionCount(trk.totalMarks);
                  setSearchParams({ track: trk.id });
                }}
                className={`cursor-pointer -2 px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "-400    -200  "
                    : "   "
                }`}
              >
                {trk.icon} {trk.label}
              </button>
            );
          })}

          <div className="ml-auto flex items-center gap-2.5 rounded-none shadow-none border-0 bg-transparent">
            <button
              type="button"
              onClick={() =>
                navigate(`/animated-lectures?track=${selectedTrackId}`)
              }
              className="cursor-pointer -600/40  px-3 py-1.5 text-xs font-semibold  transition  "
            >
              {
                "\uD83C\uDFAC \u0985\u09CD\u09AF\u09BE\u09A8\u09BF\u09AE\u09C7\u099F\u09C7\u09A1 \u0995\u09CD\u09B2\u09BE\u09B8"
              }
            </button>
            <button
              type="button"
              onClick={() => navigate("/results")}
              className="cursor-pointer -[#000080]/30  px-3 py-1.5 text-xs font-semibold  transition  "
            >
              📊 ফলাফল
            </button>
          </div>
        </div>

        <div className="space-y-4 -[1.5px] -200 -[#000080] p-5 text-left bg-white/90 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
          <div className="flex flex-wrap items-center justify-between gap-3 shadow-none border-0 transition-all duration-200 hover: bg-transparent">
            <h3 className="text-xs font-semibold  sm:text-sm">
              📋 {currentTrack.label} — প্রশ্নপত্রের মানবণ্টন ও নিয়মাবলি
            </h3>
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold rounded-none shadow-none border-0 bg-transparent">
              <span className=" px-2.5 py-0.5 ">
                ⏱ সময়: {currentTrack.durationMin} মিনিট
              </span>
              <span className=" px-2.5 py-0.5 ">
                ⚠️ নেগেটিভ মার্কিং: -০.২৫
              </span>
              <span className=" px-2.5 py-0.5 ">
                📚 প্রশ্ন ভাণ্ডার: {totalAvailableQs} MCQ
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1 rounded-none shadow-none border-0 bg-transparent">
            {currentTrack.marksBreakdown.map((item) => {
              const matchedSub = trackSubjects.find((s) =>
                item.keys.some((k) =>
                  s.title.toLowerCase().includes(k.toLowerCase()),
                ),
              );
              const qCount = matchedSub
                ? questions.filter((q) => q.subjectId === matchedSub.id).length
                : 0;
              return (
                <div
                  key={item.subject}
                  className="flex items-center gap-3 -200 px-3 py-1.5 text-xs rounded-none shadow-none border-0 bg-transparent"
                >
                  <span className="font-semibold ">
                    {item.subject}:
                  </span>
                  <span className="font-semibold ">
                    {item.marks} নম্বর
                  </span>
                  <span className="text-[10px] font-bold ">
                    ({qCount} প্রশ্ন)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 rounded-none shadow-none border-0 bg-transparent">
          {examSets.map((set) => (
            <div
              key={set.title}
              className={`flex flex-col justify-between gap-3  -[1.5px]  p-2 text-left shadow-none ${
                set.highlight
                  ? "-[#000080] -red-600"
                  : "-200 -[#000080]"
              }`}
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-semibold ${
                      set.highlight
                        ? " "
                        : " "
                    }`}
                  >
                    {set.badge}
                  </span>
                  <span className="text-xs font-semibold ">
                    {set.marks} MCQ
                  </span>
                </div>
                <h3 className="text-base font-semibold ">
                  {set.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed ">
                  {set.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => startCombinedAdmissionExam(set.marks, set.title)}
                className={`w-full cursor-pointer -2 py-2.5 text-xs font-semibold transition ${
                  set.highlight
                    ? "-400   "
                    : "-400    -200   "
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
