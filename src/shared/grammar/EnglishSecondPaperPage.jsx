import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  doc,
  getDoc,
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth } from "../../firebase";
import GrammarQuestionCard from "./GrammarQuestionCard";

const matchesStudentClass = (itemClass, userClass) => {
  const ic = String(itemClass || "All Classes")
    .toLowerCase()
    .trim();
  const uc = String(userClass || "")
    .toLowerCase()
    .trim();
  if (!ic || ic === "all classes" || ic === "all" || !uc) return true;
  if (ic === uc || ic.includes(uc) || uc.includes(ic)) return true;
  const numI = ic.match(/\d+/)?.[0];
  const numU = uc.match(/\d+/)?.[0];
  return Boolean(numI && numU && numI === numU);
};

export default function EnglishSecondPaperPage({ examData }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedQFilter = searchParams.get("q") || "ALL";
  const [dbGrammarBank, setDbGrammarBank] = useState([]);
  const [randSeed, setRandSeed] = useState(() => Math.random());
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [allAnswers, setAllAnswers] = useState({});
  const [totalScore, setTotalScore] = useState(0);
  const [attemptedFullMarks, setAttemptedFullMarks] = useState(60);
  const [studentInfo, setStudentInfo] = useState({
    name: "Student",
    roll: "—",
  });

  useEffect(
    () =>
      onSnapshot(
        collection(db, "englishSecondPaperExams"),
        (s) => {
          setDbGrammarBank(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        () => {},
      ),
    [],
  );

  useEffect(() => {
    const uObj = auth.currentUser;
    if (!uObj) return;
    setStudentInfo((p) => ({
      ...p,
      name: uObj.displayName || uObj.email?.split("@")[0] || "Student",
    }));
    getDoc(doc(db, "users", uObj.uid))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setStudentInfo({
            name: d.name || d.fullName || uObj.displayName || "Student",
            roll: d.rollNumber || d.roll || "—",
          });
        }
      })
      .catch(() => {});
  }, []);

  const activeExamData = useMemo(() => {
    const baseQs = examData?.questions || [];
    if (!dbGrammarBank.length) return examData;
    return {
      ...examData,
      questions: baseQs.map((bq) => {
        const pool = dbGrammarBank.filter(
          (x) => String(x.itemType) === String(bq.qNo) && x.questionData,
        );
        if (!pool.length) return bq;
        const picked =
          pool[Math.floor((randSeed * (bq.qNo * 31 + 17) * 997) % pool.length)]
            .questionData;
        return { ...bq, ...picked, qNo: bq.qNo };
      }),
    };
  }, [examData, dbGrammarBank, randSeed, studentInfo.className]);

  const isMeaningful = (txt, min = 2) =>
    String(txt || "")
      .trim()
      .split(/\s+/)
      .filter((w) => /[a-zA-Z]{2,}/.test(w)).length >= min;
  const handleAnswerChange = (qNo, val) =>
    setAllAnswers((prev) => ({ ...prev, [qNo]: val }));

  const handleSubmitPaper = async () => {
    let score = 0;
    let maxAnswered = 0;
    const targetList =
      selectedQFilter === "ALL"
        ? activeExamData?.questions || []
        : (activeExamData?.questions || []).filter(
            (x) => String(x.qNo) === String(selectedQFilter),
          );

    targetList.forEach((q) => {
      const userAns = allAnswers[q.qNo];
      const hasTyped =
        userAns &&
        (typeof userAns === "string"
          ? userAns.trim().length > 0
          : Object.values(userAns).some(
              (v) => String(v || "").trim().length > 0,
            ));
      if (hasTyped) maxAnswered += q.marks || 5;
      if (!userAns) return;

      if (q.answers && typeof userAns === "object") {
        const per = (q.marks || 5) / Object.keys(q.answers).length;
        Object.entries(q.answers).forEach(([k, list]) => {
          const typed = String(userAns[k] || "")
            .trim()
            .toLowerCase();
          const valid = Array.isArray(list) ? list : [list];
          if (
            typed &&
            valid.some((v) => String(v).trim().toLowerCase() === typed)
          )
            score += per;
        });
      } else if (
        q.type === "synonym_antonym" &&
        Array.isArray(q.items) &&
        typeof userAns === "object"
      ) {
        const per = (q.marks || 5) / q.items.length;
        q.items.forEach((it) => {
          const typed = String(userAns[it.id] || "")
            .trim()
            .toLowerCase();
          if (
            typed &&
            (it.answers || []).some((a) => a.toLowerCase().trim() === typed)
          )
            score += per;
        });
      } else if (
        q.type === "sentence_list" &&
        Array.isArray(q.items) &&
        typeof userAns === "object"
      ) {
        const per = (q.marks || 10) / q.items.length;
        q.items.forEach((it) => {
          if (isMeaningful(userAns[it.id], q.qNo === 4 ? 2 : 3)) score += per;
        });
      } else if (typeof userAns === "string" && isMeaningful(userAns, 8)) {
        score += q.marks || 5;
      }
    });

    const denom =
      selectedQFilter !== "ALL"
        ? targetList[0]?.marks || 5
        : maxAnswered > 0
          ? maxAnswered
          : 60;
    const finalScore = Number(Math.min(denom, score).toFixed(1));
    setAttemptedFullMarks(denom);
    setTotalScore(finalScore);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const uObj = auth.currentUser;
      await addDoc(collection(db, "results"), {
        userId: uObj?.uid || "guest",
        studentName: studentInfo.name,
        studentRoll: studentInfo.roll,
        rollNumber: studentInfo.roll,
        userEmail: uObj?.email || "",
        subjectId: "english_2nd_grammar",
        subjectTitle: "English 2nd Paper (Grammar)",
        quizTitle:
          selectedQFilter === "ALL"
            ? "HSC English 2nd Paper (" + denom + " Marks)"
            : "HSC English 2nd Paper - Q." + selectedQFilter,
        score: finalScore,
        total: denom,
        examType: "englishPartA",
        submittedAt: serverTimestamp(),
      });
    } catch {}
  };
  if (!activeExamData) return null;
  const shownQs = (activeExamData.questions || []).filter(
    (q) =>
      selectedQFilter === "ALL" || String(q.qNo) === String(selectedQFilter),
  );
  const currentFullMarks =
    selectedQFilter === "ALL" ? 60 : shownQs[0]?.marks || 5;

  return (
    <div className="min-h-screen bg-slate-50 px-3 pt-[64px] pb-12 text-slate-900">
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-2 border border-slate-300 bg-white px-4 py-2 text-xs font-bold">
        <button
          type="button"
          onClick={() => navigate("/english-second-paper")}
          className="btn btn-xs btn-ghost font-semibold"
        >
          &larr; English 2nd Paper (1-12)
        </button>
        <button
          type="button"
          onClick={() => {
            setRandSeed(Math.random());
            setIsSubmitted(false);
            setAllAnswers({});
          }}
          className="btn btn-xs btn-outline font-semibold"
        >
          New Random Paper
        </button>
      </div>

      <div className="mx-auto max-w-4xl">
        <main className="border border-slate-300 bg-white px-6 py-8 sm:px-12 sm:py-10">
          {isSubmitted && (
            <div className="mb-6 border-2 border-emerald-600 bg-emerald-50 p-4 text-slate-900">
              <div className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
                Evaluated Grammar Answer Sheet (Auto-Checked)
              </div>
              <div className="mt-1 text-lg font-semibold text-emerald-950">
                Total Obtained Marks: {totalScore} / {attemptedFullMarks}
              </div>
            </div>
          )}

          <header className="mb-6 border-b-2 border-slate-900 pb-4 text-center font-serif">
            <div className="text-lg font-bold tracking-wider uppercase sm:text-xl">
              MEDHAPULSE INSTITUTE
            </div>
            <div className="text-sm font-semibold">
              {activeExamData.meta?.examTitle}
            </div>
            <div className="mt-1 text-base font-bold">
              {activeExamData.meta?.subject}
            </div>
            <div className="mt-0.5 text-sm font-bold italic">
              {activeExamData.meta?.part}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs font-bold sm:text-sm">
              <span>Time: {activeExamData.meta?.time}</span>
              <span>Full Marks: {currentFullMarks}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-left font-sans text-xs font-bold text-slate-800 sm:text-sm">
              <span>
                Student Name:{" "}
                <span className="font-semibold text-slate-950">
                  {studentInfo.name}
                </span>
              </span>
              <span>
                Roll No:{" "}
                <span className="font-mono font-semibold text-slate-950">
                  {studentInfo.roll}
                </span>
              </span>
            </div>
            <p className="mt-2 text-left text-xs text-slate-700 italic">
              [N.B. The figures in the right margin indicate full marks. Answer
              in the spaces provided below each question.]
            </p>
          </header>

          <div className="space-y-6">
            {shownQs.map((q) => (
              <GrammarQuestionCard
                key={q.id || q.qNo}
                question={q}
                isSubmitted={isSubmitted}
                onAnswerChange={handleAnswerChange}
              />
            ))}
          </div>

          {!isSubmitted && (
            <div className="mt-8 flex justify-end pt-4">
              <button
                type="button"
                onClick={handleSubmitPaper}
                className="btn btn-primary rounded-full px-8 font-semibold text-white shadow-md"
              >
                Submit Answer Sheet &amp; View Result
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
