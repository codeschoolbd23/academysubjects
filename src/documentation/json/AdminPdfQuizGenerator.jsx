import { useState, useRef } from 'react';
import {
  collection,
  doc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../firebase';

export default function AdminPdfQuizGenerator({
  selectedSubjectId,
  selectedQuizId,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [questionCount, setQuestionCount] = useState(10);
  const [generating, setGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  // ১. ফাইলকে সঠিকভাবে Base64 স্ট্রিংয়ে রূপান্তর করা (ইনডেক্স [1] সহ)
  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const resultStr = String(reader.result || "");
        const commaIndex = resultStr.indexOf(",");
        const base64String =
          commaIndex !== -1 ? resultStr.slice(commaIndex + 1) : resultStr;
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  // ২. Gemini AI ব্যবহার করে PDF বা ছবি থেকে অটো MCQ তৈরি করা
  const handleGenerateFromFile = async (e) => {
    e.preventDefault();
    if (!selectedQuizId) {
      alert("আগে ওপরে একটি কুইজ সেট নির্বাচন করুন।");
      return;
    }
    if (!selectedFile) {
      alert("অনুগ্রহ করে একটি PDF ফাইল অথবা প্রশ্নপত্রের ছবি নির্বাচন করুন।");
      return;
    }

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
    if (!apiKey) {
      alert(".env ফাইলে VITE_GEMINI_API_KEY সেট করা নেই!");
      return;
    }

    setGenerating(true);
    setGeneratedQuestions([]);

    try {
      const base64Data = await fileToBase64(selectedFile);
      const mimeType = selectedFile.type || "application/pdf";

      const prompt = `এই ডকুমেন্ট বা ছবিটি ভালোভাবে পড়ে এর মূল বিষয়বস্তু থেকে ঠিক ${questionCount}টি মানসম্মত বহুনির্বাচনি প্রশ্ন (MCQ) তৈরি করো।
      নিয়মাবলি:
      ১. ডকুমেন্টটি বাংলায় হলে প্রশ্ন ও অপশনগুলো শুদ্ধ বাংলায় লিখবে, ইংরেজিতে হলে ইংরেজিতে লিখবে।
      ২. যেকোনো গাণিতিক সমীকরণ, ভগ্নাংশ, পাওয়ার, ত্রিকোণমিতি বা রাসায়নিক সংকেত অবশ্যই LaTeX ফরম্যাটে $...$ চিহ্নের ভেতরে লিখবে (যেমন: $x^2 + y^2 = r^2$, $\\frac{a}{b}$, $H_2SO_4$) এবং JSON স্ট্রিংয়ে ডাবল ব্যাকস্ল্যাশ (\\\\) ব্যবহার করবে।
      ৩. প্রতিটি প্রশ্নের ঠিক ৪টি অপশন থাকবে।
      ৪. সঠিক উত্তরটি 0, 1, 2 অথবা 3 ইনডেক্স হিসেবে "answer" ফিল্ডে দেবে।
      ৫. শুধুমাত্র নিচের JSON অ্যারে ফরম্যাটে উত্তর দেবে:
      [
        {
          "question": "যদি $x + \\\\frac{1}{x} = 3$ হয়, তবে $x^2 + \\\\frac{1}{x^2}$ এর মান কত?",
          "options": ["$7$", "$9$", "$11$", "$5$"],
          "answer": 0
        }
      ]`;
      
const host = ["generativelanguage", "googleapis", "com"].join(".");
const apiUrl = new URL(
  `/v1beta/models/gemini-3.8-flash:generateContent`,
  `https://${host}`,
);
apiUrl.searchParams.set("key", apiKey);

const response = await fetch(apiUrl.toString(), {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    contents: [
      {
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.3,
      responseMimeType: "application/json",
    },
  }),
});



      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error?.message || `HTTP Error ${response.status}`);
      }
      const rawText = data?.candidates?.at(0)?.content?.parts?.at(0)?.text || "[]";
      const parsed = JSON.parse(rawText);
      const validList = (Array.isArray(parsed) ? parsed : []).filter(
        (item) =>
          item.question &&
          Array.isArray(item.options) &&
          item.options.length === 4 &&
          typeof item.answer === "number" &&
          item.answer >= 0 &&
          item.answer <= 3,
      );

      if (validList.length === 0) {
        alert(
          "ফাইলটি থেকে প্রশ্ন তৈরি করা সম্ভব হয়নি। অন্য একটি স্পষ্ট PDF বা ছবি চেষ্টা করুন।",
        );
      } else {
        setGeneratedQuestions(validList);
      }
    } catch (err) {
      console.error("AI Quiz Error:", err);
      alert("AI কুইজ তৈরিতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setGenerating(false);
    }
  };

  // তৈরি হওয়া প্রশ্নগুলো থেকে কোনোটি বাদ দেওয়া
  const handleRemovePreview = (index) => {
    setGeneratedQuestions((prev) => prev.filter((_, idx) => idx !== index));
  };

  // সব প্রশ্ন একসাথে Firestore-এ সেভ করা
  const handleSaveAllToQuiz = async () => {
    if (
      !selectedQuizId ||
      !selectedSubjectId ||
      generatedQuestions.length === 0
    )
      return;

    setSaving(true);
    try {
      const batch = writeBatch(db);
      generatedQuestions.forEach((q) => {
        const newRef = doc(collection(db, "quizzes"));
        batch.set(newRef, {
          subjectId: selectedSubjectId,
          quizId: selectedQuizId,
          question: String(q.question).trim(),
          options: q.options.map((opt) => String(opt).trim()),
          answer: Number(q.answer),
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();
      alert(
        `${generatedQuestions.length}টি অটো-জেনারেটেড প্রশ্ন কুইজ সেটে যুক্ত হয়েছে!`,
      );
      setGeneratedQuestions([]);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      alert("সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="bg-gradient-to-br from-[#000080]/5 via-teal-50/50 to-amber-50/60 border border-amber-300/70 rounded-2xl p-2 sm:p-3 mb-6 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-1 mb-4">
        <div className="text-left">
          <div className="inline-flex items-center gap-1 bg-amber-400/25 text-amber-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full mb-1">
            <span>🤖 AI AUTO QUIZ GENERATOR</span>
          </div>
          <h4 className="text-sm sm:text-base font-extrabold text-[#000080]">
            PDF বা বইয়ের পাতার ছবি থেকে অটো কুইজ তৈরি
          </h4>
          <p className="text-xs text-slate-600 mt-0.5">
            যেকোনো PDF অথবা প্রশ্নপত্রের ছবি (JPG/PNG) আপলোড করুন, AI
            স্বয়ংক্রিয়ভাবে প্রশ্ন ও উত্তর লিখে দেবে।
          </p>
        </div>
      </div>

      {/* ফাইল ও প্রশ্ন সংখ্যা নির্বাচন ফর্ম */}
      <form
        onSubmit={handleGenerateFromFile}
        className="grid grid-cols-1 sm:grid-cols-12 gap-1 items-center"
      >
        <div className="sm:col-span-6">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            required
            className="w-full bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs sm:text-sm text-slate-700 file:mr-3 file:py-1.5 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#000080] file:text-white hover:file:bg-[#16697a] cursor-pointer"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#16697a]"
          >
            <option value={5}>৫টি প্রশ্ন তৈরি করুন</option>
            <option value={10}>১০টি প্রশ্ন তৈরি করুন</option>
            <option value={15}>১৫টি প্রশ্ন তৈরি করুন</option>
            <option value={25}>২৫টি প্রশ্ন তৈরি করুন</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={generating}
            className="w-full text-nowrap bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 font-bold text-xs sm:text-sm py-1 rounded-xl shadow-md transition cursor-pointer disabled:opacity-60"
          >
            {generating ? "⏳ AI লিখছে..." : "✨প্রশ্ন তৈরি"}
          </button>
        </div>
      </form>

      {/* জেনারেট হওয়া প্রশ্নগুলোর প্রিভিউ ও সেভ অপশন */}
      {generatedQuestions.length > 0 && (
        <div className="mt-5 pt-4 border-t border-amber-300/60 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3.5 rounded-xl border border-emerald-200">
            <span className="text-xs sm:text-sm font-bold text-emerald-800">
              ✓ AI মোট {generatedQuestions.length}টি প্রশ্ন তৈরি করেছে (নিচে
              যাচাই করে সেভ করুন)
            </span>
            <button
              type="button"
              onClick={handleSaveAllToQuiz}
              disabled={saving}
              className="bg-[#16697a] hover:bg-[#115361] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs cursor-pointer"
            >
              {saving
                ? "সেভ হচ্ছে..."
                : `সবগুলো (${generatedQuestions.length}টি) কুইজে যোগ করুন`}
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
            {generatedQuestions.map((item, idx) => (
              <div
                key={idx}
                className="bg-white p-3.5 rounded-xl border border-slate-200 text-left flex items-start justify-between gap-3"
              >
                <div className="space-y-1.5 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    {idx + 1}. {item.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
                    {item.options.map((opt, oIdx) => (
                      <span
                        key={oIdx}
                        className={`px-2 py-1 rounded ${
                          item.answer === oIdx
                            ? "bg-emerald-100 text-emerald-900 font-bold"
                            : "bg-slate-50 text-slate-600"
                        }`}
                      >
                        {["ক", "খ", "গ", "ঘ"][oIdx]}. {opt}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemovePreview(idx)}
                  title="প্রশ্নটি বাদ দিন"
                  className="text-xs bg-red-50 hover:bg-red-100 text-red-600 font-bold px-2.5 py-1 rounded-lg cursor-pointer shrink-0"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
