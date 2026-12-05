import { useState } from "react";
import {
  collection,
  writeBatch,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";
import MathText from "../json/MathText";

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
}) {
  const [importMode, setImportMode] = useState("paste");
  const [jsonText, setJsonText] = useState("");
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
            questionEn: item.questionEn || item.question_en || "",
            optionsEn: Array.isArray(item.optionsEn) ? item.optionsEn : [],
            explanationEn: item.explanationEn || "",
            correctAnswer: isNaN(ansIdx) ? 0 : ansIdx,
            questionEn: item.questionEn || item.question_en || "",
            optionsEn: Array.isArray(item.optionsEn) ? item.optionsEn : [],
            explanationEn: item.explanationEn || "",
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
    <div className="mb-8 grid grid-cols-1 items-start gap-5 text-left lg:grid-cols-12">
      <div className="overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-[#000080] bg-white shadow-md lg:col-span-5">
        <div className="flex h-1.5 w-full">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-red-600" />
        </div>

        <div className="space-y-4 p-5">
          <div className="border-b-2 border-blue-100 pb-3">
            <span className="mb-1 inline-block bg-orange-100 px-2.5 py-0.5 text-[11px] font-black text-orange-800">
              {activeSubject.title} —{" "}
              {getDisplayChapterTitle(selectedQuizBank, activeSubject)}
            </span>
            <h3 className="text-lg font-black text-[#000080] sm:text-xl">
              নতুন প্রশ্ন যোগ করুন (বাংলা ও English)
            </h3>
          </div>

          <div className="space-y-3.5 border-2 border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-[#000080] sm:text-sm">
                ⚡ Bilingual JSON ইমপোর্ট
              </span>

              <button
                type="button"
                onClick={() => {
                  setImportMode("paste");
                  setJsonText(SAMPLE_BILINGUAL_JSON);
                }}
                className="cursor-pointer border-b-2 border-red-600 bg-amber-400 px-2.5 py-1 text-[10px] font-black text-[#000080] transition hover:bg-amber-300"
              >
                📋 বাংলা + English উদাহরণ
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setImportMode("paste")}
                className={`flex-1 cursor-pointer border-b-2 py-2 text-xs font-black transition ${
                  importMode === "paste"
                    ? "border-red-600 bg-[#000080] text-yellow-300"
                    : "border-slate-300 bg-white text-[#000080] hover:bg-blue-50"
                }`}
              >
                📝 টেক্সট পেস্ট করুন
              </button>

              <button
                type="button"
                onClick={() => setImportMode("file")}
                className={`flex-1 cursor-pointer border-b-2 py-2 text-xs font-black transition ${
                  importMode === "file"
                    ? "border-red-600 bg-[#000080] text-yellow-300"
                    : "border-slate-300 bg-white text-[#000080] hover:bg-blue-50"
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
                className="w-full border-2 border-blue-200 bg-white p-2 text-xs font-bold text-[#000080]"
              />
            )}

            <textarea
              rows={8}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="এখানে বাংলা ও English ভার্সনসহ JSON অ্যারে পেস্ট করুন..."
              className="w-full border-2 border-[#000080] bg-slate-900 p-3 font-mono text-xs text-emerald-300 focus:outline-none"
            />

            <button
              type="button"
              disabled={uploading}
              onClick={handleSaveJsonQuestions}
              className="w-full cursor-pointer border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] to-indigo-800 py-3 text-xs font-black text-yellow-300 shadow-md transition-all hover:from-red-600 hover:to-orange-600 hover:text-white disabled:opacity-50 sm:text-sm"
            >
              {uploading ? "প্রশ্ন সেভ হচ্ছে..." : "🚀 সব প্রশ্ন ডাটাবেসে যুক্ত করুন"}
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-red-600 bg-white shadow-md lg:col-span-7">
        <div className="flex h-1.5 w-full">
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-[#000080]" />
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-col justify-between gap-2.5 border-b-2 border-blue-100 pb-3.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-[#000080] sm:text-lg">
                প্রশ্ন তালিকা ({bankQuestions.length}টি)
              </h3>
              <span className="bg-yellow-400 px-2 py-0.5 text-[10px] font-black text-[#000080]">
                BN + EN • LaTeX
              </span>
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="প্রশ্ন খুঁজুন (বাংলা / English)..."
              className="w-full border-2 border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:w-56"
            />
          </div>

          <div className="max-h-[620px] space-y-3.5 overflow-y-auto pr-1">
            {filteredQuestions.length === 0 ? (
              <div className="border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center text-xs font-bold text-slate-500 sm:text-sm">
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
                    className="space-y-3 border-2 border-l-4 border-slate-200 border-l-[#000080] bg-white p-4 shadow-2xs transition-all hover:border-[#000080]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <h4 className="text-sm leading-snug font-black text-[#000080] sm:text-base">
                          <span className="mr-1.5 text-red-600">
                            {idx + 1}.
                          </span>
                          <MathText text={q.question} />
                        </h4>

                        {hasEnglish && (
                          <p className="text-xs font-bold text-slate-600">
                            <span className="mr-1.5 bg-blue-100 px-1.5 py-0.5 text-[10px] font-black text-[#000080]">
                              EN
                            </span>
                            <MathText text={q.questionEn} />
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {onEditQuestion && (
                          <button
                            type="button"
                            onClick={() => onEditQuestion(q)}
                            className="cursor-pointer bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-gray-950 transition hover:bg-amber-300"
                          >
                            এডিট
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="cursor-pointer bg-red-100 px-2.5 py-1 text-xs font-extrabold text-red-700 transition hover:bg-red-600 hover:text-white"
                        >
                          ডিলিট (✕)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {(q.options || []).map((opt, optIdx) => {
                        const isCorrect = optIdx === correctIdx;
                        const optEn = q.optionsEn?.[optIdx];

                        return (
                          <div
                            key={optIdx}
                            className={`flex items-center gap-2 border px-3 py-2 text-xs font-bold ${
                              isCorrect
                                ? "border-emerald-500 bg-emerald-50 font-black text-emerald-900"
                                : "border-slate-200 bg-slate-50 text-slate-700"
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center text-[10px] font-black ${
                                isCorrect
                                  ? "bg-emerald-600 text-white"
                                  : "border border-slate-300 bg-white text-slate-600"
                              }`}
                            >
                              {["ক", "খ", "গ", "ঘ"][optIdx]}
                            </span>
                            <span className="truncate">
                              <MathText text={opt} />
                              {optEn ? ` / ${optEn}` : ""}
                            </span>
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
    </div>
  );
}
