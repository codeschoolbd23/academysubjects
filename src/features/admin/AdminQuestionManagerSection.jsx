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
  mode = "all" }) {
  const [importMode, setImportMode] = useState("paste");

  const [selectedQIds, setSelectedQIds] = useState([]);
  const [rangeFrom, setRangeFrom] = useState("1");
  const [rangeTo, setRangeTo] = useState("10");
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const toggleSelectQ = (id) => setSelectedQIds((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
  const handleSelectRange = () => {
    const s = Math.max(1, parseInt(rangeFrom, 10) || 1);
    const e = Math.max(s, Math.min(filteredQuestions.length, parseInt(rangeTo, 10) || s));
    setSelectedQIds((p) => Array.from(new Set([...p, ...filteredQuestions.slice(s - 1, e).map((q) => q.id)])));
  };
  const handleBulkPermanentDelete = async () => {
    if (!selectedQIds.length || !window.confirm(selectedQIds.length + "টি প্রশ্ন স্থায়ীভাবে ডিলিট করবেন?")) return;
    setBulkDeleting(true);
    try {
      for (let i = 0; i < selectedQIds.length; i += 400) {
        const b = writeBatch(db);
        selectedQIds.slice(i, i + 400).forEach((id) => b.delete(doc(db, "quizzes", id)));
        await b.commit();
      }
      setSelectedQIds([]);
    } finally { setBulkDeleting(false); }
  };  const [jsonText, setJsonText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [uploading, setUploading] = useState(false);

  if (!activeSubject || !selectedQuizBank) return null;

  const bankQuestions = questions.filter(
    (q) => q.quizId === selectedQuizBank.id,
  );

  const filteredQuestions = bankQuestions.filter(
    (q) =>
      (q.question || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.questionEn || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleJsonFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setJsonText(event.target?.result || "");
    };
    reader.readAsText(file);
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
            createdAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }

      alert(`সফলভাবে ${parsed.length}টি প্রশ্ন "${chapterTitle}"-এ যুক্ত হয়েছে!`);
      setJsonText("");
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
<div className="mb-1 flex flex-col gap-3 items-start gap-2 text-left lg:grid-cols-12 bg-transparent">
      <div className="overflow-visible border-2 -4  -[#000080] shadow-md w-full bg-transparent">
        <div className="flex h-1.5 w-full bg-transparent">
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
        </div>
        <div className="p-2 bg-transparent">
          <div className="mb-1 flex items-center justify-between gap-2 bg-transparent">
              <h3 className="text-lg font-black  sm:text-xl">
              প্রশ্ন যোগ
            </h3>
              <button
                type="button"
                onClick={() => {
                  setImportMode("paste");
                  setJsonText(SAMPLE_BILINGUAL_JSON);
                }}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border   px-2.5 text-[11px] font-black  shadow-xs transition  cursor-pointer"
              >
                📋 বাংলা + English উদাহরণ
              </button>
            </div>
          </div>

          <div className="space-y-1.5 border-2  p-2 bg-transparent">
            

            <div className="flex items-center gap-2 bg-transparent">
              <button
                type="button"
                onClick={() => setImportMode("paste")}
                className={`flex-1 cursor-pointer -2 py-2 text-xs font-black transition ${
                  importMode === "paste"
                    ? "   border   "
                    : "   "
                }`}
              >
                📝 টেক্সট পেস্ট করুন
              </button>

              <button
                type="button"
                onClick={() => setImportMode("file")}
                className={`flex-1 cursor-pointer -2 py-2 text-xs font-black transition ${
                  importMode === "file"
                    ? "   border   "
                    : "   "
                }`}
              >
                📁 ফাইল আপলোড (.json)
              </button>
            </div>

            {importMode === "file" && (
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleJsonFileUpload}
                className="w-full border-2   p-2 text-xs font-bold "
              />
            )}

            <textarea
              rows={4}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="এখানে বাংলা ও English ভার্সনসহ JSON অ্যারে পেস্ট করুন..."
              className="w-full border-2   p-1.5 font-mono text-xs  focus:outline-none"
            />

            <button
              type="button"
              disabled={uploading}
              onClick={handleSaveJsonQuestions}
              className="mx-auto flex h-9 w-full max-w-xs cursor-pointer items-center justify-center gap-2 -400/30    px-6 sm: font-black tracking-wide transition-all duration-200 hover:-translate-y-0.5 hover: active:translate-y-0 active:scale-95 disabled:opacity-50      shadow-xs border  rounded-xl text-xs"
            >
              {uploading ? "প্রশ্ন সেভ হচ্ছে..." : "সাবমিট"}
            </button>
          </div>
        </div>
      </div>
      )}
      {mode !== "form" && (
<div className="overflow-visible border-2 -4  -red-600 shadow-md w-full bg-transparent">
        <div className="flex h-1.5 w-full bg-transparent">
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
        </div>

        <div className="space-y-1.5 p-2 bg-transparent">
          <div className="flex flex-col justify-between gap-2.5 pb-3.5 sm:flex-row sm:items-center bg-transparent">
            <div className="flex items-center gap-2 bg-transparent">
              <h3 className="text-base font-black  sm:text-lg">
                প্রশ্ন তালিকা ({bankQuestions.length}টি)
              </h3>
              <span className=" px-2 py-0.5 text-[10px] font-black ">
                <span className="whitespace-nowrap">BN + EN</span> • LaTeX
              </span>
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="প্রশ্ন খুঁজুন (বাংলা / English)..."
              className="w-full border-2   px-3 py-1.5 text-xs font-bold   focus:outline-none sm:w-56"
            />
          </div>

          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 rounded border  p-1.5 bg-transparent">
            <div className="flex items-center gap-1 bg-transparent">
              <span className="text-[11px] font-black ">রেঞ্জ:</span>
              <input type="number" min="1" value={rangeFrom} onChange={(e) => setRangeFrom(e.target.value)} className="h-6 w-12 rounded border  text-center text-[11px] font-black" />
              <span className="text-[11px] font-bold">-</span>
              <input type="number" min="1" value={rangeTo} onChange={(e) => setRangeTo(e.target.value)} className="h-6 w-12 rounded border  text-center text-[11px] font-black" />
              <button type="button" onClick={handleSelectRange} className="h-6 cursor-pointer  px-2 text-[11px] font-black transition-all duration-200 -300 hover: active:scale-[0.99]      shadow-xs border  rounded-xl text-xs">সিলেক্ট</button>
              {selectedQIds.length > 0 && <button type="button" onClick={() => setSelectedQIds([])} className="h-6 cursor-pointer rounded border  px-2 text-[10px] font-bold">ক্লিয়ার ({selectedQIds.length})</button>}
            </div>
            {selectedQIds.length > 0 && (
              <button type="button" disabled={bulkDeleting} onClick={handleBulkPermanentDelete} className="h-6 cursor-pointer px-2.5 text-[11px] font-black transition-all duration-200 -300 hover: active:scale-[0.99]      shadow-xs border  rounded-xl text-xs delete-btn-red">
                {bulkDeleting ? "ডিলিট হচ্ছে..." : "🗑️ স্থায়ী ডিলিট (" + selectedQIds.length + ")"}
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 items-start bg-transparent">
            {filteredQuestions.length === 0 ? (
              <div style={{ maxHeight: "72vh", overflowY: "auto" }} className="border-2 border-dashed  p-2.5 text-center text-xs font-bold  sm:text-sm bg-transparent max-h-[72vh] overflow-y-auto pr-1.5">
                এই সেটে এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।
              </div>
            ) : (
              filteredQuestions.map((q, idx) => {
                const correctIdx =
                  q.answer !== undefined ? q.answer : q.correctAnswer;
                const hasEnglish = Boolean(q.questionEn?.trim());

                return (
                  <div
                    key={q.id}
                    className="space-y-1.5 border-2 border-l-4  border-l-[#000080] p-2 shadow-2xs transition-all  bg-transparent"
                  >
                    <div className="flex items-start justify-between gap-1.5 bg-transparent">
                      <div className="space-y-1 bg-transparent">
                        <h4 className="text-sm leading-snug font-black  sm:text-base">
                          <span className="mr-1.5 ">
                            <input type="checkbox" checked={selectedQIds.includes(q.id)} onChange={() => toggleSelectQ(q.id)} className="mr-1.5 h-3.5 w-3.5 cursor-pointer  align-middle" />{idx + 1}.
                          </span>
                          <MathText text={q.question} />
                        </h4>

                        {hasEnglish && (
                          <p className="text-xs font-bold ">
                            <span className="mr-1.5  px-1.5 py-0.5 text-[10px] font-black ">
                              EN
                            </span>
                            <MathText text={q.questionEn} />
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 bg-transparent">
                        {onEditQuestion && (
                          <button
                            type="button"
                            onClick={() => onEditQuestion(q)}
                            className="cursor-pointer  px-2.5 py-1 text-xs font-extrabold  transition "
                          >
                            এডিট
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="cursor-pointer  px-2.5 py-1 text-xs font-extrabold  transition   delete-btn-red"
                        >
                          ডিলিট (✕)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 bg-transparent">
                      {(q.options || []).map((opt, optIdx) => {
                        const isCorrect = optIdx === correctIdx;
                        const optEn = q.optionsEn?.[optIdx];

                        return (
                          <div
                            key={optIdx}
                            style={isCorrect ? { backgroundColor: "#dcfce7", color: "#166534", WebkitTextFillColor: "#166534" } : undefined} className={`flex items-center justify-start gap-2 px-3 py-2 text-xs font-bold ${isCorrect ? "answer-opt-correct font-black" : "answer-opt-neutral"}`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center text-[10px] font-black ${
                                isCorrect
                                  ? " "
                                  : "border   "
                              }`}
                            >
                              {["ক", "খ", "গ", "ঘ"][optIdx]}
                            </span>
                            <span className="truncate">
                              <MathText text={opt} />
                              {optEn ? ` / ${optEn}` : ""}
                            </span>
                            {isCorrect && <span className="admin-correct-mark ml-auto shrink-0 text-[11px] font-black">✓ সঠিক</span>}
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
      </div>
      )}
    </>
  );
}
