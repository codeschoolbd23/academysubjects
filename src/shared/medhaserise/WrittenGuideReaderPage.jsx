import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import eng1Data from "./hsc_english_1st_partA.json";
import eng2Data from "../grammar/hsc_eng2_grammar.json";
import Footer from "../../components/shared/Footer";

const SUB_KEYWORDS = {
  bangla: ["bangla", "বাংলা"],
  gen_math: ["general math", "math", "সাধারণ গণিত", "গণিত"],
  science: ["science", "বিজ্ঞান"],
  physics: ["physics", "পদার্থ"],
  chemistry: ["chemistry", "রসায়ন"],
  math: ["higher math", "math", "উচ্চতর গণিত", "গণিত"],
  biology: ["biology", "জীববিজ্ঞান"],
  botany: ["botany", "biology", "উদ্ভিদ", "জীব"],
  zoology: ["zoology", "biology", "প্রাণি", "জীব"],
  ict: ["ict", "তথ্য"],
};
const CLASS_TITLES = {
  6: "ষষ্ঠ শ্রেণি (CLASS 6)",
  7: "সপ্তম শ্রেণি (CLASS 7)",
  8: "অষ্টম শ্রেণি (CLASS 8)",
  ALL: "ALL CLASSES",
  "9-10": "নবম-দশম শ্রেণি (SSC)",
  "11-12": "একাদশ-দ্বাদশ শ্রেণি (HSC)",
};

export default function WrittenGuideReaderPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const subKey = searchParams.get("subject") || "eng1";
  const subjectIdParam = searchParams.get("subjectId") || "";
  const customTitleParam = searchParams.get("title") || "";
  const classKey = searchParams.get("class") || "ALL";
  const qtype = searchParams.get("qtype") || "ALL";
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedChap, setSelectedChap] = useState("ALL");

  useEffect(() => {
    const u1 = onSnapshot(
      collection(db, "subjects"),
      (s) => setSubjects(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {},
    );
    const u2 = onSnapshot(
      collection(db, "chapters"),
      (s) => setChapters(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {},
    );
    const u3 = onSnapshot(
      collection(db, "quizzes"),
      (s) => setQuizzes(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {},
    );
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const fmtPassage = (txt) =>
    String(txt || "").replace(
      new RegExp("\\{\\{([a-z])(?:\\|([^}]*))?\\}\\}", "g"),
      (_, k, h) => (h ? `(${k}) ________ (${h})` : `(${k}) ________`),
    );

  const kws = SUB_KEYWORDS[subKey] || [subKey.toLowerCase()];
  const matchedSubs = subjects.filter((s) =>
    kws.some((k) =>
      String(s.title || s.name || "")
        .toLowerCase()
        .includes(k.toLowerCase()),
    ),
  );
  const subIds = new Set(matchedSubs.map((s) => s.id));
  const subChaps = chapters.filter((c) => subIds.has(c.subjectId));

  const activeClassHeading =
    CLASS_TITLES[classKey] || decodeURIComponent(classKey || "ALL CLASSES");
  const displayBookTitle = customTitleParam
    ? decodeURIComponent(customTitleParam)
    : subKey.toUpperCase();
  const buildGuideEntries = () => {
    if (subKey === "eng1") {
      const pOne = eng1Data.seenPassage1 || {};
      const mcqs = (pOne.item1_mcq?.questions || []).map((q, i) => ({
        qTitle: `Q. 1(A) [${i + 1}]: ${q.question}`,
        qBody: (q.options || [])
          .map((o, oi) => `(${["i", "ii", "iii", "iv"][oi]}) ${o}`)
          .join("   "),
        ans: q.correctAnswer || q.options?.[q.correctIndex] || "",
        exp: "পাঠ্যবইয়ের মূল ধারণা ও বোর্ড মানদণ্ড অনুযায়ী সমাধান ও ব্যাখ্যা।",
      }));
      const qas = (pOne.item1_comprehension?.questions || []).map((q, i) => ({
        qTitle: `Q. 1(B) [${i + 1}]: ${q.question}`,
        qBody: pOne.text?.slice(0, 240) + "...",
        ans: q.sampleAnswer || "",
        exp: "পাঠ্যবইয়ের মূল ধারণা ও বোর্ড মানদণ্ড অনুযায়ী সমাধান ও ব্যাখ্যা।",
      }));
      return [...mcqs, ...qas];
    }
    if (subKey === "eng2") {
      return (eng2Data.questions || []).map((q) => ({
        qTitle: `Q. ${q.qNo}: ${q.title} (${q.marksLabel})`,
        qBody:
          q.passage ||
          (q.items || [])
            .map((it) => `(${it.id}) ${it.prompt || it.word}`)
            .join(" | "),
        ans:
          q.sampleAnswer ||
          (q.answers
            ? Object.entries(q.answers)
                .map(([k, v]) => `(${k}) ${Array.isArray(v) ? v[0] : v}`)
                .join(", ")
            : (q.items || [])
                .map(
                  (it) =>
                    `(${it.id}) ${it.sampleAnswer || (it.answers || [])[0]}`,
                )
                .join(" | ")),
        exp: "পাঠ্যবইয়ের মূল ধারণা ও বোর্ড মানদণ্ড অনুযায়ী সমাধান ও ব্যাখ্যা।",
      }));
    }

    const filteredChaps =
      selectedChap === "ALL"
        ? subChaps
        : subChaps.filter((c) => c.id === selectedChap);
    const chapIds = new Set(filteredChaps.map((c) => c.id));
    const out = [];

    if (qtype === "ALL" || qtype === "cq")
      filteredChaps.forEach((ch) => {
        (ch.questions || ch.creativeQuestions || ch.cq || []).forEach(
          (q, idx) => {
            out.push({
              qTitle: `${ch.title || "Chapter"} - Q. ${idx + 1}`,
              qBody: q.stem || q.question || q.title || "",
              ans:
                q.answer ||
                q.sampleAnswer ||
                (q.options ? q.options[q.correctIndex] : "Model Answer"),
              exp:
                q.explanation ||
                "পাঠ্যবইয়ের মূল ধারণা ও বোর্ড মানদণ্ড অনুযায়ী সমাধান ও ব্যাখ্যা।",
            });
          },
        );
      });

    quizzes
      .filter(
        (qz) =>
          subIds.has(qz.subjectId) ||
          chapIds.has(qz.chapterId) ||
          kws.some((k) =>
            String(qz.subjectTitle || qz.title || "")
              .toLowerCase()
              .includes(k.toLowerCase()),
          ),
      )
      .forEach((qz) => {
        (qz.questions || []).slice(0, 15).forEach((q, idx) => {
          out.push({
            qTitle: `${qz.title || "Practice"} - Q. ${idx + 1}`,
            qBody:
              (q.question || q.text || "") +
              (Array.isArray(q.options)
                ? " ? " +
                  q.options.map((o, oi) => `(${oi + 1}) ${o}`).join("  ")
                : ""),
            ans:
              Array.isArray(q.options) && typeof q.correctIndex === "number"
                ? q.options[q.correctIndex]
                : q.answer || "",
            exp:
              q.explanation ||
              "পাঠ্যবইয়ের মূল ধারণা ও বোর্ড মানদণ্ড অনুযায়ী সমাধান ও ব্যাখ্যা।",
          });
        });
      });

    const classLabel = CLASS_TITLES[classKey] || "ACADEMIC";
    return out.length
      ? out
      : [
          {
            qTitle: `${classLabel} - ${displayBookTitle} - Guide Book`,
            qBody:
              "এই শ্রেণির প্রশ্ন ও মডেল উত্তর অ্যাডমিন প্যানেল থেকে যুক্ত করার সাথে সাথেই এখানে বাম কলামে প্রশ্ন ও ডান কলামে উত্তর ও ব্যাখ্যা প্রদর্শিত হবে।",
            ans: "Ready for Class-wise Guide Content",
            exp: "By Medha Sir - Medhapulse Press",
          },
        ];
  };

  return (
    <div
      style={{
        background:
          "radial-gradient(circle at 50% 35%, #f5efe6 0%, #dfd0b8 100%)",
      }}
      className="flex min-h-[calc(100vh-56px)] flex-col items-center justify-center px-3 py-6 sm:px-6"
    >
      <div className="mx-auto mb-4 flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#4a2b18] bg-[#fffef9] px-4 py-2.5 text-xs font-bold shadow-md">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/medhaseris")}
            className="btn btn-xs btn-ghost font-black"
          >
            &larr; Written Books
          </button>
          <span className="font-mono text-xs font-black tracking-wider text-slate-700 uppercase">
            {activeClassHeading} &bull; {displayBookTitle}
            {qtype !== "ALL" ? ` (${qtype.toUpperCase()})` : ""}
          </span>
        </div>
        {subChaps.length > 0 && (
          <select
            value={selectedChap}
            onChange={(e) => setSelectedChap(e.target.value)}
            className="select select-bordered select-xs font-black"
          >
            <option value="ALL">All Chapters ({subChaps.length})</option>
            {subChaps.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.title}
              </option>
            ))}
          </select>
        )}
      </div>

      <article
        style={{
          boxShadow:
            "0 24px 55px rgba(28,16,8,0.38), -6px 0 0 #e7e5e4, 6px 0 0 #e7e5e4, -11px 2px 0 #d6d3d1, 11px 2px 0 #d6d3d1",
        }}
        className="relative mx-auto w-full max-w-5xl border-x-[10px] border-y-[6px] border-[#3d2212] bg-[#fffef9] px-6 py-8 font-serif text-slate-900 sm:px-12 sm:py-10"
      >
        <div
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(15,23,42,0.08) 50%, transparent 100%)",
          }}
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-8 -translate-x-1/2 lg:block"
        />
        <header className="mb-6 border-b-2 border-slate-900 pb-3">
          <div className="flex items-center justify-between text-[11px] font-bold tracking-widest text-slate-500 uppercase">
            <span>Medhapulse Guide Series &bull; {activeClassHeading}</span>
            <span>By Medha Sir</span>
          </div>
          <h1 className="mt-1 text-center text-xl font-black tracking-tight text-slate-950 uppercase sm:text-2xl">
            {activeClassHeading} &mdash; {displayBookTitle}{" "}
            {qtype !== "ALL" ? `(${qtype.toUpperCase()})` : ""} Questions,
            Answers &amp; Explanations
          </h1>
          <div className="mt-3 hidden grid-cols-2 border-t border-slate-300 pt-2 text-xs font-black tracking-wider text-slate-700 uppercase lg:grid">
            <div className="pr-6">Questions &amp; Passages</div>
            <div className="border-l border-slate-300 pl-6">
              Model Answers &amp; Explanations
            </div>
          </div>
        </header>

        <div className="divide-y divide-slate-300">
          {entries.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 py-6 first:pt-1 last:pb-1 lg:grid-cols-2"
            >
              <div className="pb-4 lg:border-r lg:border-slate-300 lg:pr-7 lg:pb-0">
                <div className="text-sm font-black text-slate-950">
                  {item.qTitle}
                </div>
                <p className="mt-2 text-justify text-[15px] leading-7 text-slate-800">
                  {fmtPassage(item.qBody)}
                </p>
              </div>
              <div className="border-t border-dashed border-slate-300 pt-4 lg:border-t-0 lg:pt-0 lg:pl-7">
                <div className="text-xs font-black tracking-wider text-emerald-900 uppercase">
                  Ans ({idx + 1}):
                </div>
                <div className="mt-1 text-[15px] leading-7 font-bold text-slate-950">
                  {item.ans}
                </div>
                <p className="mt-2 border-l-2 border-slate-400 pl-3 font-sans text-xs leading-relaxed text-slate-700">
                  <strong className="text-slate-900">Explanation:</strong>{" "}
                  {item.exp}
                </p>
              </div>
            </div>
          ))}
        </div>

        <footer className="mt-8 flex items-center justify-between border-t border-slate-400 pt-3 font-sans text-[11px] font-bold text-slate-500">
          <span>Medhapulse Press &bull; Dhaka</span>
          <span>Page 1 &bull; By Medha Sir</span>
        </footer>
      </article>

      <div className="mt-10 w-full">
        <Footer />
      </div>
    </div>
  );
}
