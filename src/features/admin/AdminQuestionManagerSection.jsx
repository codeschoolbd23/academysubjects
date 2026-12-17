import SmartScrollDock from "../../components/shared/SmartScrollDock";
import { useState } from "react";
import {
  collection,
  writeBatch,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";
import MathText from "../misc/MathText";

const SAMPLE_BILINGUAL_JSON = `[
  {
    "question": "কোন ক্যাটায়নটির পোলারায়ন ক্ষমতা সবচেয়ে বেশি?",
    "questionEn": "Which cation has the highest polarizing power?",
    "options": ["$\\\\text{Be}^{2+}$", "$\\\\text{Mg}^{2+}$", "$\\\\text{Ca}^{2+}$", "$\\\\text{Ba}^{2+}$"],
    "optionsEn": ["$\\\\text{Be}^{2+}$", "$\\\\text{Mg}^{2+}$", "$\\\\text{Ca}^{2+}$", "$\\\\text{Ba}^{2+}$"],
    "answer": 0
  },
  {
    "question": "নিচের কোনটি একটি ভেক্টর রাশি?",
    "questionEn": "Which of the following is a vector quantity?",
    "options": ["দ্রুতি", "ভর", "বেগ", "কাজ"],
    "optionsEn": ["Speed", "Mass", "Velocity", "Work"],
    "answer": 2
  }
]`;

const SAMPLE_ENGLISH_JSON = `[
  {
    "question": "Which cation has the highest polarizing power?",
    "options": ["$\\\\text{Be}^{2+}$", "$\\\\text{Mg}^{2+}$", "$\\\\text{Ca}^{2+}$", "$\\\\text{Ba}^{2+}$"],
    "answer": 0
  },
  {
    "question": "Which of the following is a vector quantity?",
    "options": ["Speed", "Mass", "Velocity", "Work"],
    "answer": 2
  }
]`;

function getDisplayChapterTitle(quizBank, activeSubject) {
  if (quizBank?.chapter && quizBank.chapter.trim()) {
    return quizBank.chapter.trim();
  }

  const title = (quizBank?.title || "").toLowerCase();
  const sub = (activeSubject?.title || "").toLowerCase();

  if (
    (sub.includes("রসায়ন") || sub.includes("chemistry")) &&
    (title.includes("block") || title.includes("মৌল"))
  ) {
    return "৩য় অধ্যায় (মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন)";
  }

  return (quizBank?.title || "সাধারণ অধ্যায়")
    .replace(/[-–—:]?\s*(কুইজ|quiz|সেট|set)?\s*[-–—:]?\s*[০-৯0-9]+\s*$/i, "")
    .trim();
}

export default function AdminQuestionManagerSection({
  activeSubject,
  selectedQuizBank,
  questions = [],
  onEditQuestion,
  mode = "all",
}) {
  const [importMode, setImportMode] = useState("paste");
  const [uploadVersion, setUploadVersion] = useState("bn");
  const [listVersionFilter, setListVersionFilter] = useState("all");

  const [selectedQIds, setSelectedQIds] = useState([]);
  const [rangeFrom, setRangeFrom] = useState("1");
  const [rangeTo, setRangeTo] = useState("10");
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const toggleSelectQ = (id) =>
    setSelectedQIds((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id],
    );
  const handleSelectRange = () => {
    const s = Math.max(1, parseInt(rangeFrom, 10) || 1);
    const e = Math.max(
      s,
      Math.min(filteredQuestions.length, parseInt(rangeTo, 10) || s),
    );
    setSelectedQIds((p) =>
      Array.from(
        new Set([...p, ...filteredQuestions.slice(s - 1, e).map((q) => q.id)]),
      ),
    );
  };
  const handleBulkPermanentDelete = async () => {
    if (
      !selectedQIds.length ||
      !window.confirm(selectedQIds.length + "টি প্রশ্ন স্থায়ীভাবে ডিলিট করবেন?")
    )
      return;
    setBulkDeleting(true);
    try {
      for (let i = 0; i < selectedQIds.length; i += 400) {
        const b = writeBatch(db);
        selectedQIds
          .slice(i, i + 400)
          .forEach((id) => b.delete(doc(db, "quizzes", id)));
        await b.commit();
      }
      setSelectedQIds([]);
    } finally {
      setBulkDeleting(false);
    }
  };
  const [jsonText, setJsonText] = useState("");
  const [uploadedFilesInfo, setUploadedFilesInfo] = useState(null);
  const [manualQuestion, setManualQuestion] = useState("");
  const [manualOptions, setManualOptions] = useState(["", "", "", ""]);
  const [manualAnswer, setManualAnswer] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploading, setUploading] = useState(false);

  if (!activeSubject || !selectedQuizBank) return null;

  const bankQuestions = questions.filter(
    (q) => q.quizId === selectedQuizBank.id,
  );

  const bnCount = bankQuestions.filter((q) => q.version !== "en").length;
  const enCount = bankQuestions.filter(
    (q) => q.version === "en" || Boolean(q.questionEn && q.questionEn.trim()),
  ).length;

  const filteredQuestions = bankQuestions.filter((q) => {
    const isEnQ =
      q.version === "en" || Boolean(q.questionEn && q.questionEn.trim());
    if (listVersionFilter === "en" && !isEnQ) return false;
    if (listVersionFilter === "bn" && q.version === "en") return false;
    const qStr = searchQuery.trim().toLowerCase();
    if (!qStr) return true;
    return (
      (q.question || "").toLowerCase().includes(qStr) ||
      (q.questionEn || "").toLowerCase().includes(qStr)
    );
  });

  const handleManualQuestionSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!manualQuestion.trim()) {
      alert("প্রশ্নটি লিখুন।");
      return;
    }
    const cleanOpts = manualOptions.map((o) => o.trim());
    if (cleanOpts.some((o) => !o)) {
      alert("১টি প্রশ্নের পাশাপাশি ৪টি অপশনই পূরণ করুন।");
      return;
    }
    setUploading(true);
    try {
      const batch = writeBatch(db);
      const ref = doc(collection(db, "quizzes"));
      batch.set(ref, {
        subjectId: activeSubject.id,
        quizId: selectedQuizBank.id,
        question: manualQuestion.trim(),
        options: cleanOpts,
        answer: Number(manualAnswer) || 0,
        version: uploadVersion,
        questionEn: uploadVersion === "en" ? manualQuestion.trim() : "",
        optionsEn: uploadVersion === "en" ? cleanOpts : [],
        createdAt: serverTimestamp(),
      });
      await batch.commit();
      setManualQuestion("");
      setManualOptions(["", "", "", ""]);
      setManualAnswer(0);
    } catch (err) {
      alert(err?.message || "Failed to add question");
    } finally {
      setUploading(false);
    }
  };

  const handleJsonFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      const texts = await Promise.all(
        files.map(
          (f) =>
            new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = (ev) => resolve(ev.target?.result || "");
              reader.onerror = reject;
              reader.readAsText(f);
            }),
        ),
      );

      const combinedQuestions = [];
      texts.forEach((txt) => {
        const parsed = JSON.parse(String(txt || "[]"));
        if (Array.isArray(parsed)) {
          combinedQuestions.push(...parsed);
        } else if (parsed && Array.isArray(parsed.questions)) {
          combinedQuestions.push(...parsed.questions);
        }
      });

      setJsonText(JSON.stringify(combinedQuestions, null, 2));
      setUploadedFilesInfo({
        fileCount: files.length,
        questionCount: combinedQuestions.length,
      });
    } catch {
      alert("একাধিক JSON ফাইলের মধ্যে ফরম্যাট ভুল আছে।");
    }
  };

  const handleSaveJsonQuestions = async () => {
    if (!jsonText.trim()) {
      alert("অনুগ্রহ করে JSON কোড পেস্ট করুন অথবা ফাইল নির্বাচন করুন।");
      return;
    }

    let parsed = [];
    try {
      parsed = JSON.parse(jsonText.trim());
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error("Invalid format");
      }
    } catch {
      alert("JSON ফরম্যাট সঠিক নয়! অনুগ্রহ করে কমা ও ব্র্যাকেট চেক করুন।");
      return;
    }

    setUploading(true);
    try {
      const chapterTitle = getDisplayChapterTitle(
        selectedQuizBank,
        activeSubject,
      );
      const chunkSize = 400;

      for (let i = 0; i < parsed.length; i += chunkSize) {
        const batch = writeBatch(db);
        parsed.slice(i, i + chunkSize).forEach((item) => {
          const ref = doc(collection(db, "quizzes"));
          const ansIdx = Number(item.answer ?? item.correctAnswer ?? 0);

          batch.set(ref, {
            subjectId: activeSubject.id || "",
            quizId: selectedQuizBank.id || "",
            chapter: String(item.chapter || chapterTitle || ""),
            question: String(item.question || ""),
            questionEn: String(item.questionEn || ""),
            options: Array.isArray(item.options)
              ? item.options.map(String)
              : [],
            optionsEn: Array.isArray(item.optionsEn)
              ? item.optionsEn.map(String)
              : [],
            explanation: String(item.explanation || ""),
            explanationEn: String(item.explanationEn || ""),
            answer: isNaN(ansIdx) ? 0 : ansIdx,
            correctAnswer: isNaN(ansIdx) ? 0 : ansIdx,
            version: uploadVersion,
            questionEn:
              uploadVersion === "en"
                ? item.questionEn || item.question || ""
                : item.questionEn || "",
            optionsEn:
              uploadVersion === "en"
                ? Array.isArray(item.optionsEn) && item.optionsEn.length
                  ? item.optionsEn
                  : item.options || []
                : item.optionsEn || [],
            createdAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }

      alert(`সফলভাবে ${parsed.length}টি প্রশ্ন "${chapterTitle}"-এ যুক্ত হয়েছে!`);
      setJsonText("");
      setUploadedFilesInfo(null);
    } catch (err) {
      console.error("Question upload error:", err);
      alert(`প্রশ্ন আপলোড করতে সমস্যা হয়েছে:\n${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm("আপনি কি এই প্রশ্নটি ডিলিট করতে চান?")) return;
    try {
      await deleteDoc(doc(db, "quizzes", qId));
    } catch (err) {
      console.error(err);
      alert("ডিলিট করতে সমস্যা হয়েছে।");
    }
  };

  return (
    <>
      {mode !== "list" && (
        <div className="mb-1 flex flex-col items-start gap-2 gap-3 bg-transparent text-left lg:grid-cols-12">
          <div className="bg-base-100 border-base-200 border-b px-1 pt-1 pb-3 text-left">
            <div className="flex h-1.5 w-full bg-transparent">
              <div className="flex-1 bg-transparent" />
              <div className="flex-1 bg-transparent" />
              <div className="flex-1 bg-transparent" />
            </div>
            <div className="bg-transparent p-2">
              {/* ????? ?????? ? English Version ??-?????? ????????? ??? */}
              <div className="border-primary/20 bg-base-200/80 mb-2.5 flex items-center gap-1.5 rounded-2xl border p-1.5 shadow-2xs">
                <span className="text-primary shrink-0 pl-1.5 text-[11px] font-black">
                  🌐 ভার্সন:
                </span>
                <div className="grid flex-1 grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => setUploadVersion("bn")}
                    className={`btn btn-xs h-8 min-h-8 w-full rounded-xl px-2 text-[11px] font-black whitespace-nowrap transition-all ${
                      uploadVersion === "bn"
                        ? "btn-success text-white shadow-xs"
                        : "btn-ghost bg-base-100/70 text-primary hover:bg-base-100"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${uploadVersion === "bn" ? "bg-white" : "bg-emerald-500"}`}
                    />
                    <span>বাংলা ভার্সন</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadVersion("en")}
                    className={`btn btn-xs h-8 min-h-8 w-full rounded-xl px-2 text-[11px] font-black whitespace-nowrap transition-all ${
                      uploadVersion === "en"
                        ? "btn-warning text-neutral shadow-xs"
                        : "btn-ghost bg-base-100/70 text-primary hover:bg-base-100"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${uploadVersion === "en" ? "bg-neutral" : "bg-amber-500"}`}
                    />
                    <span>English Version</span>
                  </button>
                </div>
              </div>

              <div className="border-primary/15 bg-base-200/60 mb-2.5 grid grid-cols-3 gap-1 rounded-2xl border p-1.5">
                <button
                  type="button"
                  onClick={() => setImportMode("paste")}
                  style={
                    importMode === "paste"
                      ? {
                          background:
                            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }
                      : undefined
                  }
                  className={`btn btn-xs h-8 min-h-8 w-full rounded-xl px-1.5 text-[10.5px] font-black whitespace-nowrap transition-all ${
                    importMode === "paste"
                      ? "border-amber-400 text-white shadow-xs"
                      : "btn-ghost bg-base-100 text-primary hover:border-amber-400"
                  }`}
                >
                  <span>📝 পেস্ট</span>
                </button>

                <button
                  type="button"
                  onClick={() => setImportMode("file")}
                  style={
                    importMode === "file"
                      ? {
                          background:
                            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }
                      : undefined
                  }
                  className={`btn btn-xs h-8 min-h-8 w-full rounded-xl px-1.5 text-[10.5px] font-black whitespace-nowrap transition-all ${
                    importMode === "file"
                      ? "border-amber-400 text-white shadow-xs"
                      : "btn-ghost bg-base-100 text-primary hover:border-amber-400"
                  }`}
                >
                  <span>📁 JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => setImportMode("manual")}
                  style={
                    importMode === "manual"
                      ? {
                          background:
                            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }
                      : undefined
                  }
                  className={`btn btn-xs h-8 min-h-8 w-full rounded-xl px-1.5 text-[10.5px] font-black whitespace-nowrap transition-all ${
                    importMode === "manual"
                      ? "border-amber-400 text-white shadow-xs"
                      : "btn-ghost bg-base-100 text-primary hover:border-amber-400"
                  }`}
                >
                  <span>✍️ টাইপ করুন</span>
                </button>
              </div>

              {importMode === "file" && (
                <div>
                  <label className="group border-primary/35 bg-base-200/55 hover:bg-base-200/90 mb-2.5 flex w-full cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed p-2.5 transition-all duration-200 hover:border-amber-400">
                    <span
                      style={{
                        background:
                          "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/75 text-amber-300 shadow-sm transition-transform duration-200 group-hover:scale-105"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2.1"
                        stroke="currentColor"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                        />
                      </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-primary text-[11px] font-black">
                          📂 একাধিক JSON ফাইল সিলেক্ট করুন
                        </span>
                        <span className="badge badge-warning badge-xs text-neutral font-black">
                          .JSON (MULTI)
                        </span>
                      </div>
                      <input
                        type="file"
                        multiple
                        accept=".json,application/json"
                        onChange={handleJsonFileUpload}
                        className="file-input file-input-bordered file-input-primary file-input-xs bg-base-100 text-primary w-full rounded-xl text-[11px] font-extrabold"
                      />
                    </div>
                  </label>

                  {uploadedFilesInfo && (
                    <div className="mb-2 flex items-center justify-between rounded-xl border border-emerald-400/60 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-black text-emerald-700">
                      <span>
                        ✅ {uploadedFilesInfo.fileCount}টি JSON ফাইল থেকে মোট{" "}
                        {uploadedFilesInfo.questionCount}টি প্রশ্ন একত্রিত হয়েছে
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setJsonText("");
                          setUploadedFilesInfo(null);
                        }}
                        className="btn btn-xs btn-ghost text-error font-black"
                      >
                        ক্লিয়ার
                      </button>
                    </div>
                  )}
                </div>
              )}

              {importMode === "manual" ? (
                <div className="space-y-2.5">
                  <div>
                    <label className="text-primary mb-1 block text-[11px] font-black">
                      {uploadVersion === "en"
                        ? "Question Text (English) *"
                        : "প্রশ্নটি লিখুন (বাংলা) *"}
                    </label>
                    <input
                      type="text"
                      value={manualQuestion}
                      onChange={(e) => setManualQuestion(e.target.value)}
                      placeholder={
                        uploadVersion === "en"
                          ? "Type your MCQ question here..."
                          : "কীবোর্ড থেকে প্রশ্নটি লিখুন..."
                      }
                      className="input input-bordered input-sm border-primary/25 bg-base-100 text-primary w-full rounded-xl border-2 text-xs font-bold focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-primary flex items-center justify-between text-[10.5px] font-black">
                      <span>
                        {uploadVersion === "en"
                          ? "4 Options (Select correct radio)"
                          : "৪টি অপশন (সঠিক উত্তরে টিক দিন)"}
                      </span>
                      <span className="badge badge-success badge-xs font-black text-white">
                        {uploadVersion === "en"
                          ? ["A", "B", "C", "D"][manualAnswer]
                          : ["ক", "খ", "গ", "ঘ"][manualAnswer]}{" "}
                        সঠিক
                      </span>
                    </div>

                    {[0, 1, 2, 3].map((optIdx) => {
                      const isAns = manualAnswer === optIdx;
                      const optLabel =
                        uploadVersion === "en"
                          ? ["A", "B", "C", "D"][optIdx]
                          : ["ক", "খ", "গ", "ঘ"][optIdx];

                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-1.5 rounded-xl border p-1 transition-all ${
                            isAns
                              ? "border-emerald-500 bg-emerald-500/10"
                              : "border-primary/15 bg-base-200/40"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setManualAnswer(optIdx)}
                            title="সঠিক উত্তর হিসেবে সিলেক্ট করুন"
                            className={`btn btn-xs btn-circle aspect-square shrink-0 font-black ${
                              isAns
                                ? "btn-success text-white"
                                : "btn-outline border-primary/30 text-primary"
                            }`}
                          >
                            {optLabel}
                          </button>
                          <input
                            type="text"
                            value={manualOptions[optIdx]}
                            onChange={(e) => {
                              const next = [...manualOptions];
                              next[optIdx] = e.target.value;
                              setManualOptions(next);
                            }}
                            placeholder={
                              uploadVersion === "en"
                                ? `Option ${optLabel}`
                                : `অপশন ${optLabel}`
                            }
                            className="input input-bordered input-xs border-primary/20 bg-base-100 text-primary h-8 min-w-0 flex-1 rounded-lg text-xs font-bold focus:border-amber-400"
                          />
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={handleManualQuestionSubmit}
                    style={{
                      background:
                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="btn btn-sm mt-1 w-full rounded-full border-2 border-amber-400/80 text-xs font-black text-white shadow-md transition-transform hover:scale-[1.01]"
                  >
                    {uploading ? "সংরক্ষণ হচ্ছে..." : "✓ কুইজ প্রশ্ন যোগ করুন"}
                  </button>
                </div>
              ) : (
                <>
                  <div className="mp-json-example-box bg-base-100 mb-3 overflow-hidden rounded-2xl border-2 border-amber-400/80 text-left shadow-md">
                    {/* ?????? ????? ??? */}
                    <div
                      style={{
                        background:
                          "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }}
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/50 px-3.5 py-2 text-white"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="badge badge-warning badge-xs text-neutral font-black">
                          ✨ JSON
                        </span>
                        <span className="text-xs font-black tracking-wide text-amber-100">
                          {uploadVersion === "en"
                            ? "English JSON Example"
                            : "বাংলা JSON উদাহরণ"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            const sample =
                              uploadVersion === "en"
                                ? JSON.stringify(
                                    [
                                      {
                                        question:
                                          "What is the SI unit of electric current?",
                                        options: [
                                          "Ampere",
                                          "Volt",
                                          "Ohm",
                                          "Watt",
                                        ],
                                        answer: 0,
                                        explanation:
                                          "Ampere (A) is the SI base unit.",
                                      },
                                    ],
                                    null,
                                    2,
                                  )
                                : JSON.stringify(
                                    [
                                      {
                                        question:
                                          "মানবদেহের সবচেয়ে বড় গ্রন্থি কোনটি?",
                                        options: [
                                          "যকৃত (Liver)",
                                          "অগ্ন্যাশয়",
                                          "থাইরয়েড",
                                          "পিটুইটারি",
                                        ],
                                        answer: 0,
                                        explanation: "যকৃত হলো সবচেয়ে বড় গ্রন্থি।",
                                      },
                                    ],
                                    null,
                                    2,
                                  );
                            navigator.clipboard?.writeText(sample);
                            const btn = e.currentTarget;
                            const orig = btn.textContent;
                            btn.textContent = "✓ Copied!";
                            setTimeout(() => {
                              if (btn) btn.textContent = orig;
                            }, 1400);
                          }}
                          className="btn btn-xs rounded-full border border-amber-300/60 bg-white/15 px-3 font-black text-white hover:bg-white/25"
                        >
                          📋 Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const sample =
                              uploadVersion === "en"
                                ? JSON.stringify(
                                    [
                                      {
                                        question:
                                          "What is the SI unit of electric current?",
                                        options: [
                                          "Ampere",
                                          "Volt",
                                          "Ohm",
                                          "Watt",
                                        ],
                                        answer: 0,
                                        explanation:
                                          "Ampere (A) is the SI base unit.",
                                      },
                                    ],
                                    null,
                                    2,
                                  )
                                : JSON.stringify(
                                    [
                                      {
                                        question:
                                          "মানবদেহের সবচেয়ে বড় গ্রন্থি কোনটি?",
                                        options: [
                                          "যকৃত (Liver)",
                                          "অগ্ন্যাশয়",
                                          "থাইরয়েড",
                                          "পিটুইটারি",
                                        ],
                                        answer: 0,
                                        explanation: "যকৃত হলো সবচেয়ে বড় গ্রন্থি।",
                                      },
                                    ],
                                    null,
                                    2,
                                  );
                            setJsonText(sample);
                          }}
                          className="btn btn-xs btn-warning text-neutral rounded-full px-3 font-black shadow-xs transition-transform hover:scale-105"
                        >
                          ⚡ বক্সে বসান
                        </button>
                      </div>
                    </div>

                    {/* ????? ????????? ??? ??????? */}
                    <pre className="mp-sleek-scroll max-h-28 overflow-x-auto bg-[#090d2e] px-3.5 py-2.5 font-mono text-[10.5px] leading-relaxed text-emerald-300">
                      {uploadVersion === "en"
                        ? `[
  {
    "question": "What is the SI unit of electric current?",
    "options": ["Ampere", "Volt", "Ohm", "Watt"],
    "answer": 0,
    "explanation": "Ampere (A) is the SI base unit."
  }
]`
                        : `[
  {
    "question": "মানবদেহের সবচেয়ে বড় গ্রন্থি কোনটি?",
    "options": ["যকৃত (Liver)", "অগ্ন্যাশয়", "থাইরয়েড", "পিটুইটারি"],
    "answer": 0,
    "explanation": "যকৃত হলো সবচেয়ে বড় গ্রন্থি।"
  }
]`}
                    </pre>
                  </div>

                  {/* ??????? JSON ????? ????? */}
                  <div className="border-primary/20 bg-base-100 overflow-hidden rounded-2xl border-2 shadow-sm transition-colors focus-within:border-amber-400">
                    <div className="bg-base-200/75 border-primary/10 flex items-center justify-between gap-2 border-b px-3 py-1.5">
                      {(() => {
                        const raw = String(jsonText || "").trim();
                        if (!raw) {
                          return (
                            <span className="text-primary/70 text-[11px] font-black">
                              📝 JSON অ্যারে পেস্ট করুন
                            </span>
                          );
                        }
                        try {
                          const parsed = JSON.parse(raw);
                          const cnt = Array.isArray(parsed) ? parsed.length : 1;
                          return (
                            <span className="badge badge-success badge-xs font-black text-white">
                              ✓ {cnt}টি প্রশ্ন প্রস্তুত
                            </span>
                          );
                        } catch {
                          return (
                            <span className="badge badge-error badge-xs font-black text-white">
                              ⚠️ JSON ফরম্যাট চেক করুন
                            </span>
                          );
                        }
                      })()}

                      {String(jsonText || "").trim() && (
                        <button
                          type="button"
                          onClick={() => setJsonText("")}
                          className="btn btn-xs btn-ghost text-error h-5 min-h-5 rounded-full px-2 text-[10.5px] font-black"
                        >
                          ✕ মুছুন
                        </button>
                      )}
                    </div>

                    <textarea
                      rows={5}
                      value={jsonText}
                      onChange={(e) => setJsonText(e.target.value)}
                      placeholder={
                        uploadVersion === "en"
                          ? 'Paste English Version JSON array here [ { "question": "...", "options": [...], "answer": 0 } ]...'
                          : "এখানে বাংলা ভার্সনের JSON অ্যারে পেস্ট করুন..."
                      }
                      className="mp-sleek-scroll textarea bg-base-100 text-primary h-32 w-full rounded-none border-0 p-3 font-mono text-[11px] leading-relaxed focus:outline-none"
                    />
                  </div>

                  <button
                    style={{
                      background:
                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    type="button"
                    disabled={uploading}
                    onClick={handleSaveJsonQuestions}
                    className="btn btn-sm mt-2 w-full rounded-full border-2 border-amber-400/80 text-xs font-black text-white shadow-md transition-transform hover:scale-[1.01]"
                  >
                    {uploading ? "প্রশ্ন সেভ হচ্ছে..." : "সাবমিট"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {mode !== "form" && (
        <div className="card border-primary/20 bg-base-100 mx-auto mt-3 w-full max-w-[1440px] overflow-hidden rounded-3xl border text-left shadow-lg">
          <div className="flex h-1.5 w-full">
            <div className="bg-primary flex-1" />
            <div className="bg-secondary flex-1" />
            <div className="flex-1 bg-amber-400" />
          </div>

          <div className="space-y-3 p-3.5 sm:p-5">
            {/* ????????? ????? + ????? / English Version ??????? ??? + ????? */}
            <div className="border-primary/15 flex flex-col justify-between gap-3 border-b pb-3.5 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-primary text-base font-black sm:text-lg">
                  📋 প্রশ্ন তালিকা ({filteredQuestions.length}/
                  {bankQuestions.length}টি)
                </h3>
                <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-black">
                  BN + EN • LaTeX
                </span>
              </div>

              {/* ????? ? English Version ????? ???? ??? ???? */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="join border-primary/20 bg-base-200/80 rounded-2xl border p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setListVersionFilter("all");
                      setSelectedQIds([]);
                    }}
                    className={`btn btn-xs join-item rounded-xl px-2.5 text-[11px] font-black ${
                      listVersionFilter === "all"
                        ? "btn-primary text-white shadow-2xs"
                        : "btn-ghost text-primary"
                    }`}
                  >
                    সকল ({bankQuestions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setListVersionFilter("bn");
                      setSelectedQIds([]);
                    }}
                    className={`btn btn-xs join-item rounded-xl px-2.5 text-[11px] font-black ${
                      listVersionFilter === "bn"
                        ? "btn-success text-white shadow-2xs"
                        : "btn-ghost text-primary"
                    }`}
                  >
                    বাংলা ({bnCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setListVersionFilter("en");
                      setSelectedQIds([]);
                    }}
                    className={`btn btn-xs join-item rounded-xl px-2.5 text-[11px] font-black ${
                      listVersionFilter === "en"
                        ? "btn-warning text-neutral shadow-2xs"
                        : "btn-ghost text-primary"
                    }`}
                  >
                    English ({enCount})
                  </button>
                </div>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="🔍 প্রশ্ন খুঁজুন..."
                  className="input input-bordered input-xs sm:input-sm border-primary/25 bg-base-100 text-primary w-full rounded-full font-bold focus:border-amber-400 sm:w-56"
                />
              </div>
            </div>

            {/* ????? ??????? ? ????? ????? ??? */}
            <div className="border-primary/15 bg-base-200/60 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-primary text-xs font-black">রেঞ্জ:</span>
                <input
                  type="number"
                  min="1"
                  value={rangeFrom}
                  onChange={(e) => setRangeFrom(e.target.value)}
                  className="input input-bordered input-xs text-primary w-14 rounded-lg text-center font-black"
                />
                <span className="text-primary text-xs font-black">-</span>
                <input
                  type="number"
                  min="1"
                  value={rangeTo}
                  onChange={(e) => setRangeTo(e.target.value)}
                  className="input input-bordered input-xs text-primary w-14 rounded-lg text-center font-black"
                />
                <button
                  type="button"
                  onClick={handleSelectRange}
                  className="btn btn-xs btn-primary rounded-full px-3.5 font-black text-white shadow-2xs"
                >
                  সিলেক্ট
                </button>
                {selectedQIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedQIds([])}
                    className="btn btn-xs btn-outline btn-primary rounded-full font-black"
                  >
                    ক্লিয়ার ({selectedQIds.length})
                  </button>
                )}
              </div>

              {selectedQIds.length > 0 && (
                <button
                  type="button"
                  disabled={bulkDeleting}
                  onClick={handleBulkPermanentDelete}
                  className="btn btn-xs btn-error rounded-full px-3.5 font-black text-white shadow-sm"
                >
                  {bulkDeleting
                    ? "ডিলিট হচ্ছে..."
                    : "🗑️ স্থায়ী ডিলিট (" + selectedQIds.length + ")"}
                </button>
              )}
            </div>

            {/* ?????? ????? ????? */}
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredQuestions.length === 0 ? (
                <div className="border-primary/25 text-base-content/60 col-span-full rounded-2xl border border-dashed p-8 text-center text-sm font-black">
                  এই ভার্সনে এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।
                </div>
              ) : (
                filteredQuestions.map((q, idx) => {
                  const correctIdx =
                    q.answer !== undefined ? q.answer : q.correctAnswer;
                  const isEnItem = q.version === "en";
                  const hasEnglish = Boolean(q.questionEn?.trim());

                  return (
                    <div
                      key={q.id}
                      className="card border-primary/15 bg-base-200/35 flex flex-col justify-between gap-2.5 rounded-2xl border p-3.5 text-left shadow-xs transition-all hover:border-amber-400 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={selectedQIds.includes(q.id)}
                              onChange={() => toggleSelectQ(q.id)}
                              className="checkbox checkbox-xs checkbox-primary"
                            />
                            <span className="text-primary text-xs font-black">
                              {idx + 1}.
                            </span>
                            <span
                              className={`badge badge-xs font-black ${
                                isEnItem
                                  ? "badge-warning text-neutral"
                                  : "badge-success text-white"
                              }`}
                            >
                              {isEnItem ? "EN" : "BN"}
                            </span>
                          </div>

                          <h4 className="text-primary text-xs leading-snug font-black sm:text-sm">
                            <MathText text={q.question} />
                          </h4>

                          {hasEnglish && !isEnItem && (
                            <p className="text-secondary text-xs font-bold">
                              <span className="badge badge-warning badge-xs text-neutral mr-1.5 font-black">
                                EN
                              </span>
                              <MathText text={q.questionEn} />
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          {onEditQuestion && (
                            <button
                              type="button"
                              onClick={() => onEditQuestion(q)}
                              className="btn btn-xs btn-outline btn-primary rounded-lg font-black"
                            >
                              এডিট
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="btn btn-xs btn-error rounded-lg font-black text-white"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {(q.options || []).map((opt, optIdx) => {
                          const isCorrect = optIdx === correctIdx;
                          const optEn = q.optionsEn?.[optIdx];

                          return (
                            <div
                              key={optIdx}
                              style={
                                isCorrect
                                  ? {
                                      backgroundColor: "#dcfce7",
                                      color: "#166534",
                                      WebkitTextFillColor: "#166534",
                                    }
                                  : undefined
                              }
                              className={`flex items-center justify-start gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-bold ${
                                isCorrect
                                  ? "border-emerald-400 bg-emerald-100 font-black text-emerald-900"
                                  : "border-primary/10 bg-base-100 text-primary"
                              }`}
                            >
                              <span
                                className={`badge badge-xs aspect-square shrink-0 rounded-full p-0 font-black ${
                                  isCorrect
                                    ? "badge-success text-white"
                                    : "badge-outline badge-primary"
                                }`}
                              >
                                {isEnItem
                                  ? ["A", "B", "C", "D"][optIdx]
                                  : ["ক", "খ", "গ", "ঘ"][optIdx]}
                              </span>
                              <span className="truncate">
                                <MathText text={opt} />
                                {optEn && !isEnItem && optEn !== opt
                                  ? ` / ${optEn}`
                                  : ""}
                              </span>
                              {isCorrect && (
                                <span className="ml-auto shrink-0 text-[10px] font-black text-emerald-700">
                                  ✓
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <SmartScrollDock />
        </div>
      )}
    </>
  );
}
