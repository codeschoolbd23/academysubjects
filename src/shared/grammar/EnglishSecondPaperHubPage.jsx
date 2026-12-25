import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import Footer from "../../components/shared/Footer";

const GRAMMAR_ITEMS = [
  {
    q: "1",
    title: "Articles",
    marks: "5 Marks",
    desc: "Gap filling with a, an, the or cross (x) [0.5x10 = 5]",
  },
  {
    q: "2",
    title: "Prepositions",
    marks: "5 Marks",
    desc: "Gap filling without clues using prepositions [0.5x10 = 5]",
  },
  {
    q: "3",
    title: "Special Words / Phrases",
    marks: "5 Marks",
    desc: "Complete sentences with given box words [0.5x10 = 5]",
  },
  {
    q: "4",
    title: "Completing Sentences",
    marks: "5 Marks",
    desc: "Complete sentences with clauses or phrases [0.5x10 = 5]",
  },
  {
    q: "5",
    title: "Right Form of Verbs",
    marks: "5 Marks",
    desc: "Subject-verb agreement & tense in passage [0.5x10 = 5]",
  },
  {
    q: "6",
    title: "Changing Sentences",
    marks: "5 Marks",
    desc: "Voice, degree, affirmative/negative, simple/complex [1x5 = 5]",
  },
  {
    q: "7",
    title: "Narrative Style",
    marks: "5 Marks",
    desc: "Passage narration: direct to indirect speech",
  },
  {
    q: "8",
    title: "Pronoun Referencing",
    marks: "5 Marks",
    desc: "Identify & correct unclear pronoun references [1x5 = 5]",
  },
  {
    q: "9",
    title: "Use of Modifiers",
    marks: "5 Marks",
    desc: "Pre-modifiers & post-modifiers in passage [0.5x10 = 5]",
  },
  {
    q: "10",
    title: "Sentence Connectors",
    marks: "5 Marks",
    desc: "Link ideas logically using connectors [0.5x10 = 5]",
  },
  {
    q: "11",
    title: "Synonym and Antonym",
    marks: "5 Marks",
    desc: "Write synonyms/antonyms of target words [0.5x10 = 5]",
  },
  {
    q: "12",
    title: "Punctuation & Capitals",
    marks: "5 Marks",
    desc: "Correct punctuation & capitalization errors [0.5x10 = 5]",
  },
];

export default function EnglishSecondPaperHubPage() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({});

  useEffect(
    () =>
      onSnapshot(
        collection(db, "englishSecondPaperExams"),
        (snap) => {
          const map = {};
          snap.docs.forEach((d) => {
            const k = String(d.data().itemType || "1");
            map[k] = (map[k] || 0) + 1;
          });
          setCounts(map);
        },
        () => {},
      ),
    [],
  );

  const totalSets = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-transparent pt-[64px]">
      <style>{`
        .mp-bwrap2{perspective:1200px}
        .mp-book2{transform-style:preserve-3d;transform:rotateY(-8deg) rotateX(2deg);transition:transform .38s cubic-bezier(.22,1,.36,1),box-shadow .38s ease;box-shadow:10px 16px 28px rgba(15,23,42,.28),3px 0 0 #ffffff,6px 2px 0 #e2e8f0,9px 4px 0 #cbd5e1}
        .mp-book2:hover{transform:rotateY(-1deg) rotateX(0deg) translateY(-8px) scale(1.03);box-shadow:14px 22px 34px rgba(15,23,42,.36),4px 0 0 #ffffff,8px 3px 0 #e2e8f0,12px 6px 0 #cbd5e1}
      `}</style>
      <div className="mx-auto max-w-6xl space-y-6 px-3 sm:px-6">
        <div
          style={{
            background:
              "linear-gradient(125deg, #0f172a 0%, #1e3a8a 42%, #dc2626 78%, #f97316 100%)",
          }}
          className="relative overflow-hidden rounded-3xl border-2 border-white/80 p-5 text-white shadow-xl sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge border-0 bg-white font-semibold text-[#0f172a]">
                  HSC ENGLISH 2ND PAPER &bull; PART A
                </span>
                <span className="badge border-white/60 bg-orange-500 font-mono text-xs font-semibold text-white">
                  {totalSets + 12} LIVE SETS
                </span>
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-white sm:text-3xl">
                English Second Paper &mdash; Grammar Test (60 Marks)
              </h1>
              <p className="text-xs font-semibold text-white/90 sm:text-sm">
                Select any individual question (Q. 1 to Q. 12) or take a
                Combined 60-Mark Grammar Exam
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/english-grammar?q=ALL")}
              style={{ background: "linear-gradient(90deg, #f97316, #dc2626)" }}
              className="btn btn-sm sm:btn-md rounded-full border-2 border-white px-5 font-semibold text-white shadow-lg"
            >
              Combined Exam &mdash; Full 60 Marks
            </button>
          </div>
        </div>

        <div className="mp-bwrap2 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {GRAMMAR_ITEMS.map((item) => (
            <div
              key={item.q}
              onClick={() => navigate("/english-grammar?q=" + item.q)}
              style={{
                background:
                  "linear-gradient(145deg, #ffffff 0%, #fff7ed 65%, #ffedd5 100%)",
              }}
              className="mp-book2 group relative mx-auto flex aspect-[3/4] w-full max-w-[255px] cursor-pointer flex-col justify-between overflow-hidden rounded-l-md rounded-r-2xl border-2 border-fuchsia-800 py-4 pr-3.5 pl-6 text-[#0f172a]"
            >
              <div
                style={{
                  background:
                    "linear-gradient(180deg, #0f172a 0%, #1e3a8a 55%, #dc2626 100%)",
                }}
                className="pointer-events-none absolute inset-y-0 left-0 w-4 border-r-2 border-rose-500"
              />
              <div
                style={{
                  background:
                    "linear-gradient(90deg, #dc2626 0%, #f97316 100%)",
                }}
                className="pointer-events-none absolute top-0 right-0 left-4 h-1.5"
              />

              <div>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <span className="rounded-md bg-fuchsia-800 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                    Q. {item.q}
                  </span>
                  <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white shadow-2xs">
                    {item.marks}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                  <span className="text-[10px] font-extrabold tracking-wide text-fuchsia-900 uppercase">
                    {(counts[item.q] || 0) + 1} Live Sets &bull; Random
                  </span>
                </div>

                <h2 className="mt-2 font-serif text-sm leading-snug font-semibold text-[#0f172a] transition-colors group-hover:text-red-600 sm:text-base">
                  {item.title}
                </h2>
                <div className="my-1.5 h-[2px] w-9 rounded-full bg-gradient-to-r from-fuchsia-600 to-red-600" />
                <p className="text-[11px] leading-relaxed font-medium text-slate-700">
                  {item.desc}
                </p>
              </div>

              <div className="space-y-2 border-t border-slate-300/80 pt-2">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold tracking-wider text-slate-500 uppercase">
                    Medhapulse
                  </span>
                  <span className="font-serif font-semibold text-fuchsia-900 italic">
                    By Medha Sir
                  </span>
                </div>
                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #0f172a 0%, #dc2626 60%, #f97316 100%)",
                  }}
                  className="w-full rounded-full py-1.5 text-center text-[11px] font-semibold text-white shadow-sm transition-transform group-hover:scale-[1.02]"
                >
                  Start Q. {item.q} &rarr;
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-12">
        <Footer />
      </div>
    </div>
  );
}
