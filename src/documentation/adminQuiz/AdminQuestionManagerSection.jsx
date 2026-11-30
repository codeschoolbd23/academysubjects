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

const SAMPLE_LATEX_JSON = `[
  {
    "question": "কোন ক্যাটায়নটির পোলারায়ন ক্ষমতা সবচেয়ে বেশি?",
    "options": ["$\\\\text{Be}^{2+}$", "$\\\\text{Mg}^{2+}$", "$\\\\text{Ca}^{2+}$", "$\\\\text{Ba}^{2+}$"],
    "answer": 0
  },
  {
    "question": "$\\\\int_{0}^{1} 3x^2 \\\\, dx$ এর মান কত?",
    "options": ["$0$", "$1$", "$3$", "$\\\\frac{1}{3}$"],
    "answer": 1
  },
  {
    "question": "দ্বিঘাত সমীকরণ $ax^2 + bx + c = 0$ এর মূল নির্ণয়ের সূত্র কোনটি?",
    "options": [
      "$x = \\\\frac{-b \\\\pm \\\\sqrt{b^2 - 4ac}}{2a}$",
      "$x = \\\\frac{b \\\\pm \\\\sqrt{b^2 - 4ac}}{2a}$",
      "$x = \\\\frac{-b \\\\pm \\\\sqrt{b^2 + 4ac}}{2a}$",
      "$x = \\\\frac{-b}{2a}$"
    ],
    "answer": 0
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

    const filteredQuestions = bankQuestions.filter((q) =>
      (q.question || "").toLowerCase().includes(searchQuery.toLowerCase()),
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
            // আপনার ডাটাবেসের আসল কালেকশন নাম "quizzes" ব্যবহার করা হয়েছে
            const ref = doc(collection(db, "quizzes"));
            const ansIdx = Number(item.answer ?? item.correctAnswer ?? 0);

            batch.set(ref, {
              subjectId: activeSubject.id || "",
              quizId: selectedQuizBank.id || "",
              chapter: String(item.chapter || chapterTitle || ""),
              question: String(item.question || ""),
              options: Array.isArray(item.options)
                ? item.options.map(String)
                : [],
              answer: isNaN(ansIdx) ? 0 : ansIdx,
              correctAnswer: isNaN(ansIdx) ? 0 : ansIdx,
              createdAt: serverTimestamp(),
            });
          });
          await batch.commit();
        }

        alert(
          `সফলভাবে ${parsed.length}টি প্রশ্ন "${chapterTitle}"-এ যুক্ত হয়েছে!`,
        );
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
        // আপনার ডাটাবেসের আসল কালেকশন নাম "quizzes" ব্যবহার করা হয়েছে
        await deleteDoc(doc(db, "quizzes", qId));
      } catch (err) {
        console.error(err);
        alert("ডিলিট করতে সমস্যা হয়েছে।");
      }
    };
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start mb-8 text-left">
        <div className="lg:col-span-5 bg-white border-2 border-[#000080]/20 border-b-4 border-b-[#000080] shadow-md overflow-hidden">
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-yellow-400" />
            <div className="flex-1 bg-red-600" />
          </div>

          <div className="p-5 space-y-4">
            <div className="border-b-2 border-blue-100 pb-3">
              <span className="inline-block bg-orange-100 text-orange-800 text-[11px] font-black px-2.5 py-0.5 mb-1">
                {activeSubject.title} —{" "}
                {getDisplayChapterTitle(selectedQuizBank, activeSubject)}
              </span>
              <h3 className="text-lg sm:text-xl font-black text-[#000080]">
                নতুন প্রশ্ন যোগ করুন
              </h3>
            </div>

            <div className="bg-slate-50 border-2 border-slate-200 p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-black text-[#000080]">
                  ⚡ JSON প্রশ্ন ইমপোর্ট (পেস্ট বা ফাইল)
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setImportMode("paste");
                    setJsonText(SAMPLE_LATEX_JSON);
                  }}
                  className="bg-amber-400 hover:bg-amber-300 text-[#000080] text-[10px] font-black px-2.5 py-1 border-b-2 border-red-600 cursor-pointer transition"
                >
                  📋 LaTeX উদাহরণ বসান
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setImportMode("paste")}
                  className={`flex-1 py-2 text-xs font-black border-b-2 cursor-pointer transition ${
                    importMode === "paste"
                      ? "bg-[#000080] text-yellow-300 border-red-600"
                      : "bg-white text-[#000080] border-slate-300 hover:bg-blue-50"
                  }`}
                >
                  📝 টেক্সট পেস্ট করুন
                </button>

                <button
                  type="button"
                  onClick={() => setImportMode("file")}
                  className={`flex-1 py-2 text-xs font-black border-b-2 cursor-pointer transition ${
                    importMode === "file"
                      ? "bg-[#000080] text-yellow-300 border-red-600"
                      : "bg-white text-[#000080] border-slate-300 hover:bg-blue-50"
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
                  className="w-full bg-white border-2 border-blue-200 p-2 text-xs font-bold text-[#000080] cursor-pointer"
                />
              )}

              <textarea
                rows={8}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                placeholder="এখানে JSON অ্যারে পেস্ট করুন..."
                className="w-full bg-slate-900 text-emerald-300 font-mono text-xs p-3 border-2 border-[#000080] focus:outline-none"
              />

              <button
                type="button"
                disabled={uploading}
                onClick={handleSaveJsonQuestions}
                className="w-full bg-gradient-to-r from-[#000080] to-indigo-800 hover:from-red-600 hover:to-orange-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black py-3 border-b-2 border-yellow-400 shadow-md cursor-pointer transition-all disabled:opacity-50"
              >
                {uploading
                  ? "প্রশ্ন সেভ হচ্ছে..."
                  : "🚀 সব প্রশ্ন ডাটাবেসে যুক্ত করুন"}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border-2 border-[#000080]/20 border-b-4 border-b-red-600 shadow-md overflow-hidden">
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-red-600" />
            <div className="flex-1 bg-yellow-400" />
            <div className="flex-1 bg-[#000080]" />
          </div>

          <div className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b-2 border-blue-100 pb-3.5">
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-[#000080]">
                  প্রশ্ন তালিকা ({bankQuestions.length}টি)
                </h3>
                <span className="bg-yellow-400 text-[#000080] text-[10px] font-black px-2 py-0.5">
                  LaTeX Active
                </span>
              </div>

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="প্রশ্ন খুঁজুন..."
                className="bg-slate-50 border-2 border-slate-200 focus:border-[#000080] px-3 py-1.5 text-xs font-bold text-[#000080] focus:outline-none w-full sm:w-56"
              />
            </div>

            <div className="max-h-[620px] overflow-y-auto pr-1 space-y-3.5">
              {filteredQuestions.length === 0 ? (
                <div className="bg-slate-50 border-2 border-dashed border-slate-300 p-10 text-center text-xs sm:text-sm font-bold text-slate-500">
                  এই সেটে এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।
                </div>
              ) : (
                filteredQuestions.map((q, idx) => {
                  const correctIdx =
                    q.answer !== undefined ? q.answer : q.correctAnswer;
                  return (
                    <div
                      key={q.id}
                      className="bg-white border-2 border-slate-200 hover:border-[#000080] border-l-4 border-l-[#000080] p-4 space-y-3 transition-all shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-sm sm:text-base font-black text-[#000080] leading-snug">
                          <span className="text-red-600 mr-1.5">
                            {idx + 1}.
                          </span>
                          <MathText text={q.question} />
                        </h4>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {onEditQuestion && (
                            <button
                              type="button"
                              onClick={() => onEditQuestion(q)}
                              className="bg-amber-400 hover:bg-amber-300 text-gray-950 text-xs font-extrabold px-2.5 py-1 cursor-pointer transition"
                            >
                              এডিট
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="bg-red-100 hover:bg-red-600 text-red-700 hover:text-white text-xs font-extrabold px-2.5 py-1 cursor-pointer transition"
                          >
                            ডিলিট (✕)
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(q.options || []).map((opt, optIdx) => {
                          const isCorrect = optIdx === correctIdx;
                          return (
                            <div
                              key={optIdx}
                              className={`px-3 py-2 text-xs font-bold border flex items-center gap-2 ${
                                isCorrect
                                  ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-black"
                                  : "bg-slate-50 border-slate-200 text-slate-700"
                              }`}
                            >
                              <span
                                className={`w-5 h-5 flex items-center justify-center text-[10px] font-black shrink-0 ${
                                  isCorrect
                                    ? "bg-emerald-600 text-white"
                                    : "bg-white border border-slate-300 text-slate-600"
                                }`}
                              >
                                {["ক", "খ", "গ", "ঘ"][optIdx]}
                              </span>
                              <span className="truncate">
                                <MathText text={opt} />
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
      