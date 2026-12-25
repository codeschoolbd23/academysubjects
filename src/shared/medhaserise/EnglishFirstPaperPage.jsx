import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import Footer from "../../components/shared/Footer";

const ITEMS = [
  {
    mode: "1",
    qNum: "Q. 1",
    tag: "PART A ? SEEN 1",
    title: "MCQ & Comprehension Q&A",
    marks: "20 Marks",
    desc: "1(A) MCQ [0.5x10 = 5] + 1(B) Short Q&A [3x5 = 15]",
  },
  {
    mode: "2",
    qNum: "Q. 2",
    tag: "PART A ? SEEN 2",
    title: "Information Transfer / Flow Chart",
    marks: "5 Marks",
    desc: "Complete sequential Flow Chart / Table from passage [1x5 = 5]",
  },
  {
    mode: "3",
    qNum: "Q. 3",
    tag: "PART A ? SEEN 3",
    title: "Summarizing",
    marks: "10 Marks",
    desc: "Write a concise summary of the given passage [10]",
  },
  {
    mode: "4",
    qNum: "Q. 4",
    tag: "PART A ? UNSEEN",
    title: "Cloze Test with Clues",
    marks: "5 Marks",
    desc: "Fill in 10 blanks with words from the box [0.5x10 = 5]",
  },
  {
    mode: "5",
    qNum: "Q. 5",
    tag: "PART A ? UNSEEN",
    title: "Cloze Test without Clues",
    marks: "10 Marks",
    desc: "Fill in 10 blanks with appropriate words [1x10 = 10]",
  },
  {
    mode: "6",
    qNum: "Q. 6",
    tag: "PART A ? UNSEEN",
    title: "Rearranging Sentences",
    marks: "10 Marks",
    desc: "Arrange 10 jumbled sentences in coherent order [1x10 = 10]",
  },
  {
    mode: "7",
    qNum: "Q. 7",
    tag: "PART B ? WRITING",
    title: "Graph / Chart Description",
    marks: "15 Marks",
    desc: "Describe & analyze the given statistical graph or chart [15]",
  },
  {
    mode: "8",
    qNum: "Q. 8",
    tag: "PART B ? WRITING",
    title: "Completing a Story",
    marks: "15 Marks",
    desc: "Read the beginning of a story and complete it with a title [15]",
  },
  {
    mode: "9",
    qNum: "Q. 9",
    tag: "PART B ? WRITING",
    title: "Informal Letter / Email",
    marks: "10 Marks",
    desc: "Write an informal letter or email to your friend/relative [10]",
  },
];

export default function EnglishFirstPaperPage() {
  const navigate = useNavigate();
  const [selectedSeenUnit, setSelectedSeenUnit] = useState("ALL");
  const [bankCounts, setBankCounts] = useState({});

  useEffect(
    () =>
      onSnapshot(
        collection(db, "englishPartAExams"),
        (snap) => {
          const docs = snap.docs.map((d) => d.data());
          setBankCounts({
            1: docs.filter((x) =>
              ["1", "SEEN_ALL", "FULL"].includes(x.itemType || "FULL"),
            ).length,
            2: docs.filter((x) =>
              ["2", "SEEN_ALL", "FULL"].includes(x.itemType || "FULL"),
            ).length,
            3: docs.filter((x) =>
              ["3", "SEEN_ALL", "FULL"].includes(x.itemType || "FULL"),
            ).length,
            4: docs.filter((x) => ["4", "FULL"].includes(x.itemType || "FULL"))
              .length,
            5: docs.filter((x) => ["5", "FULL"].includes(x.itemType || "FULL"))
              .length,
            6: docs.filter((x) => ["6", "FULL"].includes(x.itemType || "FULL"))
              .length,
          });
        },
        () => {},
      ),
    [],
  );

  const totalBank = Object.values(bankCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-transparent pt-[64px]">
      <style>{`
        .mp-bwrap1{perspective:1200px}
        .mp-book1{transform-style:preserve-3d;transform:rotateY(-8deg) rotateX(2deg);transition:transform .38s cubic-bezier(.22,1,.36,1),box-shadow .38s ease;box-shadow:10px 16px 28px rgba(15,23,42,.28),3px 0 0 #ffffff,6px 2px 0 #e2e8f0,9px 4px 0 #cbd5e1}
        .mp-book1:hover{transform:rotateY(-1deg) rotateX(0deg) translateY(-8px) scale(1.03);box-shadow:14px 22px 34px rgba(15,23,42,.36),4px 0 0 #ffffff,8px 3px 0 #e2e8f0,12px 6px 0 #cbd5e1}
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
                  HSC 2026-2027 SYLLABUS &bull; CODE 107
                </span>
                <span className="badge border-white/60 bg-emerald-600 font-mono text-xs font-semibold text-white">
                  {totalBank + 6} LIVE SETS
                </span>
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-white sm:text-3xl">
                English First Paper &mdash; Full Syllabus (100 Marks)
              </h1>
              <p className="text-xs font-semibold text-white/90 sm:text-sm">
                Practice Individual Questions (Q. 1 to Q. 6) or Combined 60-Mark
                Reading Exam
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/english-reading?mode=ALL")}
              style={{ background: "linear-gradient(90deg, #16a34a, #1d4ed8)" }}
              className="btn btn-sm sm:btn-md rounded-full border-2 border-white px-5 font-semibold text-white shadow-lg"
            >
              Combined Exam &mdash; Full 100 Marks
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-white/90 px-4 py-3 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="badge badge-sm border-0 bg-red-600 font-semibold text-white">
              UNIT FILTER
            </span>
            <span className="text-xs font-semibold text-[#0f172a]">
              Select Unit for Seen Passages (Q. 1, Q. 2 &amp; Q. 3):
            </span>
          </div>
          <select
            value={selectedSeenUnit}
            onChange={(e) => setSelectedSeenUnit(e.target.value)}
            className="select select-bordered select-sm rounded-full border-[#0f172a]/30 bg-white font-semibold text-[#0f172a]"
          >
            <option value="ALL">All Units (Random Selection)</option>
            {Array.from({ length: 12 }, (_, i) => "Unit " + (i + 1)).map(
              (uName) => (
                <option key={uName} value={uName}>
                  {uName}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="mp-bwrap1 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-3">
          {ITEMS.map((item) => (
            <div
              key={item.mode}
              onClick={() =>
                navigate(
                  "/english-reading?mode=" +
                    item.mode +
                    (["1", "2", "3"].includes(item.mode) &&
                    selectedSeenUnit !== "ALL"
                      ? "&unit=" + encodeURIComponent(selectedSeenUnit)
                      : ""),
                )
              }
              style={{
                background:
                  "linear-gradient(145deg, #ffffff 0%, #fff7ed 65%, #ffedd5 100%)",
              }}
              className="mp-book1 group relative mx-auto flex aspect-[3/4] w-full max-w-[265px] cursor-pointer flex-col justify-between overflow-hidden rounded-l-md rounded-r-2xl border-2 border-fuchsia-800 py-4 pr-4 pl-6 text-[#0f172a]"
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
                    {item.qNum}
                  </span>
                  <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-2xs">
                    {item.marks}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                  <span className="text-[11px] font-extrabold tracking-wide text-fuchsia-900 uppercase">
                    {(bankCounts[item.mode] || 0) + 1} Live Sets &bull;{" "}
                    {["1", "2", "3"].includes(item.mode)
                      ? selectedSeenUnit === "ALL"
                        ? "Random Unit"
                        : selectedSeenUnit
                      : "Random"}
                  </span>
                </div>

                <h2 className="mt-2.5 font-serif text-base leading-snug font-semibold text-[#0f172a] transition-colors group-hover:text-red-600 sm:text-lg">
                  {item.title}
                </h2>
                <div className="my-2 h-[2px] w-10 rounded-full bg-gradient-to-r from-fuchsia-600 to-red-600" />
                <p className="text-xs leading-relaxed font-medium text-slate-700">
                  {item.desc}
                </p>
              </div>

              <div className="space-y-2 border-t border-slate-300/80 pt-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold tracking-wider text-slate-500 uppercase">
                    Medhapulse Press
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
                  className="w-full rounded-full py-1.5 text-center text-xs font-semibold text-white shadow-sm transition-transform group-hover:scale-[1.02]"
                >
                  Start {item.qNum} &rarr;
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
