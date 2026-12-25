import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  collection,
  onSnapshot,
  doc,
  getDoc,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth } from "../../firebase";
import baseExam from "./hsc_english_1st_partA.json";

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

export default function FullPartAExamPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") || "ALL";
  const initUnit = searchParams.get("unit") || "ALL";
  const [unitFilter, setUnitFilter] = useState(initUnit);
  const [dbExams, setDbExams] = useState([]);
  const [randSeed, setRandSeed] = useState(() => Math.random());
  const [studentInfo, setStudentInfo] = useState({
    name: "Student",
    roll: "-",
    className: "",
  });
  const [mcqAns, setMcqAns] = useState({});
  const [qaAns, setQaAns] = useState({});
  const [flowAns, setFlowAns] = useState({});
  const [summaryAns, setSummaryAns] = useState("");
  const [cloze4Ans, setCloze4Ans] = useState({});
  const [cloze5Ans, setCloze5Ans] = useState({});
  const [rearrangeAns, setRearrangeAns] = useState({});
  const [q7Ans, setQ7Ans] = useState("");
  const [q8Ans, setQ8Ans] = useState("");
  const [q9Ans, setQ9Ans] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [totalScore, setTotalScore] = useState(0);

  useEffect(
    () =>
      onSnapshot(
        collection(db, "englishPartAExams"),
        (s) => setDbExams(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {},
      ),
    [],
  );

  useEffect(() => {
    const u = auth.currentUser;
    if (!u) return;
    setStudentInfo((p) => ({
      ...p,
      name: u.displayName || u.email?.split("@")[0] || "Student",
    }));
    getDoc(doc(db, "users", u.uid))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setStudentInfo({
            name: d.name || d.fullName || u.displayName || "Student",
            roll: d.rollNumber || d.roll || "-",
            className: d.className || d.class || d.hscBatch || d.category || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  const exam = useMemo(() => {
    const pick = (pool, fallback, salt) =>
      pool.length
        ? pool[Math.floor((randSeed * salt * 997) % pool.length)]
        : fallback;
    const matchU = (x) =>
      matchesStudentClass(x.targetClass, studentInfo.className) &&
      (unitFilter === "ALL" ||
        String(x.unit || "")
          .toLowerCase()
          .includes(unitFilter.toLowerCase()));
    const p1 = pick(
      dbExams.filter(
        (x) =>
          ["1", "SEEN_ALL", "FULL"].includes(x.itemType || "FULL") &&
          matchU(x) &&
          (x.seenPassage1 || x.passageOne || x.text),
      ),
      baseExam,
      11,
    );
    const p2 = pick(
      dbExams.filter(
        (x) =>
          ["2", "SEEN_ALL", "FULL"].includes(x.itemType || "FULL") &&
          matchU(x) &&
          (x.seenPassage2 || x.passageTwo || x.text),
      ),
      baseExam,
      23,
    );
    const p3 = pick(
      dbExams.filter(
        (x) =>
          ["3", "SEEN_ALL", "FULL"].includes(x.itemType || "FULL") &&
          matchU(x) &&
          (x.seenPassage3 || x.passageThree || x.text),
      ),
      baseExam,
      37,
    );
    const i4 = pick(
      dbExams.filter(
        (x) =>
          ["4", "FULL"].includes(x.itemType || "FULL") &&
          matchesStudentClass(x.targetClass, studentInfo.className) &&
          (x.item4_clozeWithClues || x.wordBox),
      ),
      baseExam,
      43,
    );
    const i5 = pick(
      dbExams.filter(
        (x) =>
          ["5", "FULL"].includes(x.itemType || "FULL") &&
          matchesStudentClass(x.targetClass, studentInfo.className) &&
          (x.item5_clozeWithoutClues || (x.passageTemplate && !x.wordBox)),
      ),
      baseExam,
      59,
    );
    const i6 = pick(
      dbExams.filter(
        (x) =>
          ["6", "FULL"].includes(x.itemType || "FULL") &&
          matchesStudentClass(x.targetClass, studentInfo.className) &&
          (x.item6_rearrange || x.sentences),
      ),
      baseExam,
      71,
    );
    return {
      passageOne:
        p1.seenPassage1 ||
        p1.passageOne ||
        (p1.text ? p1 : baseExam.seenPassage1),
      passageTwo:
        p2.seenPassage2 ||
        p2.passageTwo ||
        (p2.text ? p2 : baseExam.seenPassage2),
      passageThree:
        p3.seenPassage3 ||
        p3.passageThree ||
        (p3.text ? p3 : baseExam.seenPassage3),
      item4:
        i4.item4_clozeWithClues ||
        (i4.wordBox ? i4 : baseExam.item4_clozeWithClues),
      item5:
        i5.item5_clozeWithoutClues ||
        (i5.passageTemplate ? i5 : baseExam.item5_clozeWithoutClues),
      item6:
        i6.item6_rearrange || (i6.sentences ? i6 : baseExam.item6_rearrange),
    };
  }, [dbExams, randSeed, unitFilter, studentInfo.className]);

  const fullMarks =
    { ALL: 60, 1: 20, 2: 5, 3: 10, 4: 5, 5: 10, 6: 10 }[mode] || 60;
  const showSec = (n) => mode === "ALL" || mode === String(n);
  const handleSubmit = async () => {
    let s = 0;
    const mcqs = (exam.passageOne?.item1_mcq?.questions || []).slice(0, 10);
    const qas = (exam.passageOne?.item1_comprehension?.questions || []).slice(
      0,
      5,
    );
    if (showSec(1)) {
      mcqs.forEach((q, idx) => {
        if (mcqAns[q.id || idx] === q.correctIndex) s += 0.5;
      });
      qas.forEach((q, idx) => {
        if (
          String(qaAns[q.id || idx] || "")
            .trim()
            .split(/\s+/).length >= 4
        )
          s += 2.5;
      });
    }
    if (showSec(2))
      [0, 1, 2, 3, 4].forEach((i) => {
        if (String(flowAns[i] || "").trim().length >= 3) s += 1;
      });
    if (showSec(3)) {
      const wc = String(summaryAns || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
      if (wc >= 25) s += 8;
      else if (wc >= 10) s += 5;
    }
    if (showSec(4) && exam.item4?.answers) {
      Object.entries(exam.item4.answers).forEach(([k, list]) => {
        const v = String(cloze4Ans[k] || "")
          .trim()
          .toLowerCase();
        if (
          v &&
          (Array.isArray(list) ? list : [list]).some(
            (a) => String(a).toLowerCase().trim() === v,
          )
        )
          s += 0.5;
      });
    }
    if (showSec(5) && exam.item5?.answers) {
      Object.entries(exam.item5.answers).forEach(([k, list]) => {
        const v = String(cloze5Ans[k] || "")
          .trim()
          .toLowerCase();
        if (
          v &&
          (Array.isArray(list) ? list : [list]).some(
            (a) => String(a).toLowerCase().trim() === v,
          )
        )
          s += 1;
      });
    }
    if (showSec(6) && Array.isArray(exam.item6?.correctOrder)) {
      exam.item6.correctOrder.forEach((ans, idx) => {
        if (
          String(rearrangeAns[idx] || "")
            .trim()
            .toLowerCase() === String(ans).trim().toLowerCase()
        )
          s += 1;
      });
    }
    const wcOf = (t) =>
      String(t || "")
        .trim()
        .split(/\s+/)
        .filter((w) => /[a-zA-Z]{2,}/.test(w)).length;
    if (showSec(7)) {
      const w = wcOf(q7Ans);
      if (w >= 60) s += 13;
      else if (w >= 25) s += 9;
      else if (w >= 10) s += 5;
    }
    if (showSec(8)) {
      const w = wcOf(q8Ans);
      if (w >= 70) s += 13;
      else if (w >= 30) s += 9;
      else if (w >= 10) s += 5;
    }
    if (showSec(9)) {
      const w = wcOf(q9Ans);
      if (w >= 50) s += 8.5;
      else if (w >= 20) s += 6;
      else if (w >= 8) s += 3;
    }
    const finalScore = Number(Math.min(fullMarks, s).toFixed(1));
    setTotalScore(finalScore);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const u = auth.currentUser;
      await addDoc(collection(db, "results"), {
        userId: u?.uid || "guest",
        studentName: studentInfo.name,
        studentRoll: studentInfo.roll,
        rollNumber: studentInfo.roll,
        subjectId: "english_1st_partA",
        subjectTitle: "English 1st Paper (Part A)",
        quizTitle:
          mode === "ALL"
            ? "HSC English 1st Paper - Full 60 Marks"
            : "HSC English 1st Paper - Q." + mode,
        score: finalScore,
        total: fullMarks,
        examType: "englishPartA",
        submittedAt: serverTimestamp(),
      });
    } catch {}
  };

  const renderBlanks = (tpl) =>
    String(tpl || "")
      .split(/(\{\{[a-z]\}\})/g)
      .map((pt, i) => {
        const m = pt.match(/^\{\{([a-z])\}\}$/);
        return m ? (
          <span key={i} className="mx-1 font-mono text-sm font-bold">
            ({m[1]}) ________
          </span>
        ) : (
          <span key={i}>{pt}</span>
        );
      });

  const mcqs = (exam.passageOne?.item1_mcq?.questions || []).slice(0, 10);
  const qas = (exam.passageOne?.item1_comprehension?.questions || []).slice(
    0,
    5,
  );

  return (
    <div className="min-h-screen bg-slate-50 px-3 pt-[64px] pb-12 text-slate-900">
      <div className="mx-auto mb-3 flex max-w-4xl flex-wrap items-center justify-between gap-2 border border-slate-300 bg-white px-4 py-2 text-xs font-bold">
        <button
          type="button"
          onClick={() => navigate("/english-first-paper")}
          className="btn btn-xs btn-ghost font-semibold"
        >
          &larr; English First Paper
        </button>
        <div className="flex items-center gap-2">
          {["1", "2", "3"].includes(mode) && (
            <select
              value={unitFilter}
              onChange={(e) => {
                setUnitFilter(e.target.value);
                setRandSeed(Math.random());
                setIsSubmitted(false);
              }}
              className="select select-bordered select-xs font-semibold"
            >
              <option value="ALL">All Units (Random)</option>
              {Array.from({ length: 12 }, (_, i) => "Unit " + (i + 1)).map(
                (u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ),
              )}
            </select>
          )}
          <button
            type="button"
            onClick={() => {
              setRandSeed(Math.random());
              setIsSubmitted(false);
            }}
            className="btn btn-xs btn-outline font-semibold"
          >
            New Random Set
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-4xl space-y-6 border border-slate-300 bg-white px-6 py-8 sm:px-12 sm:py-10">
        {isSubmitted && (
          <div className="border-2 border-emerald-600 bg-emerald-50 p-4">
            <div className="text-xs font-semibold text-emerald-800 uppercase">
              Evaluated Reading Answer Sheet
            </div>
            <div className="mt-1 text-lg font-semibold text-emerald-950">
              Total Obtained Marks: {totalScore} / {fullMarks}
            </div>
          </div>
        )}

        <header className="border-b-2 border-slate-900 pb-4 text-center font-serif">
          <div className="text-lg font-bold tracking-wider uppercase sm:text-xl">
            MEDHAPULSE INSTITUTE
          </div>
          <div className="text-sm font-semibold">
            HSC Model Test Examination
          </div>
          <div className="mt-1 text-base font-bold">
            English First Paper (Subject Code: 107)
          </div>
          <div className="mt-0.5 text-sm font-bold italic">
            {mode === "ALL"
              ? "Full Syllabus: Part A (60) & Part B (40) ? 100 Marks"
              : Number(mode) <= 6
                ? `Part A: Reading Test (${fullMarks} Marks)`
                : `Part B: Guided Writing (${fullMarks} Marks)`}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-bold sm:text-sm">
            <span>
              Time: {mode === "ALL" ? "1 Hour 30 Minutes" : "30 Minutes"}
            </span>
            <span>Full Marks: {fullMarks}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-left font-sans text-xs font-bold sm:text-sm">
            <span>
              Student Name:{" "}
              <span className="font-semibold">{studentInfo.name}</span>
            </span>
            <span>
              Roll No:{" "}
              <span className="font-mono font-semibold">
                {studentInfo.roll}
              </span>
            </span>
          </div>
        </header>

        {showSec(1) && (
          <section className="space-y-4">
            <div className="flex justify-between font-serif font-bold">
              <span>1. Read the passage and answer the questions A and B:</span>
              <span className="italic">20</span>
            </div>
            <p className="text-justify font-serif text-[15px] leading-8">
              {exam.passageOne?.text}
            </p>
            <div className="space-y-2 pt-2">
              <div className="flex justify-between font-serif font-bold">
                <span>A. Choose the correct answer from the alternatives:</span>
                <span className="italic">0.5 x 10 = 5</span>
              </div>
              {mcqs.map((q, idx) => (
                <div key={q.id || idx} className="space-y-1 font-serif text-sm">
                  <div className="font-bold">
                    ({String.fromCharCode(97 + idx)}) {q.question}
                  </div>
                  <div className="grid grid-cols-1 gap-1 pl-4 sm:grid-cols-2">
                    {(q.options || []).map((opt, oi) => (
                      <label
                        key={oi}
                        className={`flex cursor-pointer items-center gap-2 px-2 py-0.5 ${isSubmitted && (typeof q.correctIndex === "number" ? q.correctIndex === oi : q.correctAnswer === opt) ? "bg-emerald-50 font-bold text-emerald-900" : isSubmitted && mcqAns[q.id || idx] === oi ? "bg-rose-50 text-rose-900" : ""}`}
                      >
                        <input
                          type="radio"
                          disabled={isSubmitted}
                          name={"mcq_" + idx}
                          checked={mcqAns[q.id || idx] === oi}
                          onChange={() =>
                            setMcqAns((p) => ({ ...p, [q.id || idx]: oi }))
                          }
                        />
                        <span>
                          ({["i", "ii", "iii", "iv"][oi]}) {opt}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 pt-2">
              <div className="flex justify-between font-serif font-bold">
                <span>B. Answer the following questions:</span>
                <span className="italic">3 x 5 = 15</span>
              </div>
              {qas.map((q, idx) => (
                <div key={q.id || idx} className="space-y-1 font-serif text-sm">
                  <div className="font-bold">
                    ({String.fromCharCode(97 + idx)}) {q.question}
                  </div>
                  <textarea
                    rows={2}
                    disabled={isSubmitted}
                    value={qaAns[q.id || idx] || ""}
                    onChange={(e) =>
                      setQaAns((p) => ({ ...p, [q.id || idx]: e.target.value }))
                    }
                    className="w-full border border-slate-300 bg-transparent p-2 font-sans text-xs outline-none"
                  />
                  {isSubmitted && q.sampleAnswer && (
                    <div className="bg-emerald-50 p-2 font-sans text-xs text-emerald-900">
                      <strong>Sample:</strong> {q.sampleAnswer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {showSec(2) && (
          <section className="space-y-3">
            <div className="flex justify-between font-serif font-bold">
              <span>2. Read the following text and make a flow chart:</span>
              <span className="italic">1 x 5 = 5</span>
            </div>
            <p className="text-justify font-serif text-[15px] leading-8">
              {exam.passageTwo?.text}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="border border-slate-800 p-2 text-xs font-bold">
                {exam.passageTwo?.item2_flowChart?.givenBox || "1. Given box"}
              </div>
              {[0, 1, 2, 3, 4].map((i) => (
                <input
                  key={i}
                  type="text"
                  disabled={isSubmitted}
                  value={flowAns[i] || ""}
                  onChange={(e) =>
                    setFlowAns((p) => ({ ...p, [i]: e.target.value }))
                  }
                  placeholder={i + 2 + "."}
                  className="border border-slate-400 bg-transparent p-2 text-xs outline-none"
                />
              ))}
            </div>
          </section>
        )}

        {showSec(3) && (
          <section className="space-y-3">
            <div className="flex justify-between font-serif font-bold">
              <span>3. Summarize the following text:</span>
              <span className="italic">10</span>
            </div>
            <p className="text-justify font-serif text-[15px] leading-8">
              {exam.passageThree?.text}
            </p>
            <textarea
              rows={4}
              disabled={isSubmitted}
              value={summaryAns}
              onChange={(e) => setSummaryAns(e.target.value)}
              className="w-full border border-slate-300 bg-transparent p-2 text-sm outline-none"
            />
          </section>
        )}
        {showSec(4) && (
          <section className="space-y-3">
            <div className="flex justify-between font-serif font-bold">
              <span>
                4. Fill in the blanks with suitable words from the box:
              </span>
              <span className="italic">0.5 x 10 = 5</span>
            </div>
            {(
              exam.item4?.wordBox ||
              exam.item4?.clues ||
              exam.item4?.boxWords ||
              []
            ).length > 0 && (
              <div className="grid grid-cols-2 border border-slate-800 text-center font-serif text-sm sm:grid-cols-6">
                {(
                  exam.item4?.wordBox ||
                  exam.item4?.clues ||
                  exam.item4?.boxWords ||
                  []
                ).map((w, i) => (
                  <div key={i} className="border border-slate-400 px-2 py-1">
                    {w}
                  </div>
                ))}
              </div>
            )}
            <div className="text-justify font-serif text-[15px] leading-8">
              {renderBlanks(exam.item4?.passageTemplate)}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"].map((k) => (
                <div key={k} className="flex items-center gap-1 text-xs">
                  <span className="font-mono font-bold">({k})</span>
                  <input
                    type="text"
                    disabled={isSubmitted}
                    value={cloze4Ans[k] || ""}
                    onChange={(e) =>
                      setCloze4Ans((p) => ({ ...p, [k]: e.target.value }))
                    }
                    className="w-full border-b border-slate-400 bg-transparent px-1 py-0.5 outline-none"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {showSec(5) && (
          <section className="space-y-3">
            <div className="flex justify-between font-serif font-bold">
              <span>
                5. Fill in the blanks with appropriate word in each gap:
              </span>
              <span className="italic">1 x 10 = 10</span>
            </div>
            <div className="text-justify font-serif text-[15px] leading-8">
              {renderBlanks(exam.item5?.passageTemplate)}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"].map((k) => (
                <div key={k} className="flex items-center gap-1 text-xs">
                  <span className="font-mono font-bold">({k})</span>
                  <input
                    type="text"
                    disabled={isSubmitted}
                    value={cloze5Ans[k] || ""}
                    onChange={(e) =>
                      setCloze5Ans((p) => ({ ...p, [k]: e.target.value }))
                    }
                    className="w-full border-b border-slate-400 bg-transparent px-1 py-0.5 outline-none"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {showSec(6) && (
          <section className="space-y-3">
            <div className="flex justify-between font-serif font-bold">
              <span>
                6. Rearrange the following sentences to make a coherent order:
              </span>
              <span className="italic">10</span>
            </div>
            <div className="space-y-1 font-serif text-[15px]">
              {(exam.item6?.sentences || []).map((sObj, idx) => (
                <div key={idx}>
                  ({sObj.id || String.fromCharCode(97 + idx)}) {sObj.text}
                </div>
              ))}
            </div>
            <div className="overflow-x-auto pt-2">
              <table className="w-full border-collapse border border-slate-800 text-center font-mono text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    {Array.from({ length: 10 }, (_, i) => (
                      <th
                        key={i}
                        className="border border-slate-800 py-1.5 font-bold text-slate-900"
                      >
                        {i + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {Array.from({ length: 10 }, (_, i) => {
                      const expected = String(
                        exam.item6?.correctOrder?.[i] || "",
                      )
                        .trim()
                        .toLowerCase();
                      const typed = String(rearrangeAns[i] || "")
                        .trim()
                        .toLowerCase();
                      const ok = isSubmitted && expected && typed === expected;
                      const bad = isSubmitted && expected && typed !== expected;
                      return (
                        <td
                          key={i}
                          className={`border border-slate-800 p-0 ${ok ? "bg-emerald-50" : bad ? "bg-rose-50" : ""}`}
                        >
                          <input
                            type="text"
                            maxLength={2}
                            disabled={isSubmitted}
                            value={rearrangeAns[i] || ""}
                            onChange={(e) =>
                              setRearrangeAns((p) => ({
                                ...p,
                                [i]: e.target.value,
                              }))
                            }
                            className="w-full bg-transparent py-2 text-center font-mono text-sm font-semibold uppercase outline-none focus:bg-amber-50/50"
                          />
                          {bad && (
                            <div className="border-t border-rose-200 bg-emerald-100 py-0.5 text-[10px] font-semibold text-emerald-900 uppercase">
                              {expected}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {showSec(7) && (
          <section className="space-y-3 pt-4">
            <div className="flex justify-between font-serif font-bold">
              <span>
                7. The graph below shows the Internet Users in Bangladesh from
                2018 to 2025. Describe the graph in at least 80 words
                highlighting the information given in the graph:
              </span>
              <span className="italic">15</span>
            </div>
            <div className="border border-slate-800 bg-slate-50/60 p-4 font-mono text-xs">
              <div className="mb-2 text-center font-sans font-bold text-slate-900">
                Internet Users in Bangladesh (in Crore)
              </div>
              <div className="grid grid-cols-5 gap-2 text-center">
                {[
                  ["2018", "8.0 Cr"],
                  ["2020", "10.3 Cr"],
                  ["2022", "12.6 Cr"],
                  ["2024", "13.5 Cr"],
                  ["2025", "14.2 Cr"],
                ].map(([yr, val]) => (
                  <div
                    key={yr}
                    className="border border-slate-400 bg-white p-2"
                  >
                    <div className="font-semibold text-blue-900">{val}</div>
                    <div className="mt-1 border-t border-slate-300 pt-1 text-slate-700">
                      {yr}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <textarea
              rows={6}
              disabled={isSubmitted}
              value={q7Ans}
              onChange={(e) => setQ7Ans(e.target.value)}
              className="w-full border border-slate-400 bg-transparent p-3 font-serif text-sm outline-none focus:border-slate-950"
            />
          </section>
        )}

        {showSec(8) && (
          <section className="space-y-3 pt-4">
            <div className="flex justify-between font-serif font-bold">
              <span>
                8. The following is the beginning of a story. Complete it in
                your own words. Give a suitable title to it:
              </span>
              <span className="italic">15</span>
            </div>
            <p className="text-justify font-serif text-[15px] leading-8 text-slate-800 italic">
              Once there lived a poor woodcutter in a village near a deep
              forest. He was very honest and hard-working. Every day he went to
              the forest to cut wood and sold it in the market. One day, while
              he was cutting wood beside a river, suddenly his axe slipped out
              of his hand and fell into the deep water...
            </p>
            <textarea
              rows={6}
              disabled={isSubmitted}
              value={q8Ans}
              onChange={(e) => setQ8Ans(e.target.value)}
              className="w-full border border-slate-400 bg-transparent p-3 font-serif text-sm outline-none focus:border-slate-950"
            />
          </section>
        )}

        {showSec(9) && (
          <section className="space-y-3 pt-4">
            <div className="flex justify-between font-serif font-bold">
              <span>
                9. Suppose, you are Rafi/Rifa. Your younger brother/friend Mahin
                is very careless about his studies and wastes much time on
                mobile phone. Now, write an informal letter/email advising him
                to be serious in his studies and make proper use of time:
              </span>
              <span className="italic">10</span>
            </div>
            <textarea
              rows={6}
              disabled={isSubmitted}
              value={q9Ans}
              onChange={(e) => setQ9Ans(e.target.value)}
              className="w-full border border-slate-400 bg-transparent p-3 font-serif text-sm outline-none focus:border-slate-950"
            />
          </section>
        )}

        {!isSubmitted && (
          <div className="flex justify-end pt-4">
            <button
              type="button"
              onClick={handleSubmit}
              className="btn btn-primary rounded-full px-8 font-semibold text-white shadow-md"
            >
              Submit Answer Sheet &amp; View Result
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
