import { useState, useRef } from "react";
import {
  collection,
  doc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminJsonQuizUpload({
  selectedSubjectId,
  selectedQuizId,
}) {
  const [mode, setMode] = useState("paste"); // 'paste' | 'file'
  const [jsonText, setJsonText] = useState("");
  const [parsedQuestions, setParsedQuestions] = useState([]);
  const [sourceLabel, setSourceLabel] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // স্যাম্পল JSON টেক্সট
  const SAMPLE_JSON = `[
  {
    "question": "নিউটনের গতিসূত্র কয়টি?",
    "options": ["২টি", "৩টি", "৪টি", "৫টি"],
    "answer": 1
  },
  {
    "question": "বলের এসআই (SI) একক কী?",
    "options": ["জুল", "ওয়াট", "নিউটন", "প্যাসকেল"],
    "answer": 2
  }
]`;
const parseAndValidateJson = (rawString, label) => {
  if (!selectedQuizId) {
    alert("প্রশ্ন ইমপোর্ট করার আগে ওপরে একটি কুইজ সেট সিলেক্ট করুন।");
    return;
  }

  try {
    let cleaned = rawString.trim();

    // যদি কপি করার সময় বাইরের [ ] ব্র্যাকেট বাদ পড়ে থাকে, তবে অটো যুক্ত করা
    if (cleaned.startsWith("{") && !cleaned.startsWith("[")) {
      cleaned = `[${cleaned}]`;
    } else if (cleaned.startsWith('"question"')) {
      cleaned = `[{${cleaned}}]`;
    }

    // প্রথমে সরাসরি JSON.parse চেষ্টা করা (যদি আগে থেকেই সঠিক ডাবল ব্যাকস্ল্যাশ থাকে)
    let json;
    try {
      json = JSON.parse(cleaned);
    } catch {
      // যদি সিঙ্গেল ব্যাকস্ল্যাশের কারণে এরর হয়, তবে কেবল সিঙ্গেল ব্যাকস্ল্যাশগুলোকে ডাবল করা
      const fixedSlash = cleaned.replace(/(?<!\\)\\(?!["\\/bfnrtu])/g, "\\\\");
      json = JSON.parse(fixedSlash);
    }

    const list = Array.isArray(json) ? json : json.questions;

    if (!Array.isArray(list) || list.length === 0) {
      alert("JSON ডেটাতে সঠিক প্রশ্ন তালিকা পাওয়া যায়নি।");
      return;
    }

    const validList = list.filter(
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
        "প্রশ্নগুলোর ফরম্যাট সঠিক নয়। প্রতিটি প্রশ্নে ৪টি options এবং answer (0 থেকে 3) থাকতে হবে।",
      );
      return;
    }

    setParsedQuestions(validList);
    setSourceLabel(label);
  } catch (err) {
    alert(
      "ভুল JSON ফরম্যাট! কপি করার সময় একদম শুরু থেকে শেষের ] ব্র্যাকেট পর্যন্ত পুরোটা কপি হয়েছে কি না চেক করুন।",
    );
  }
};


  // পেস্ট করা টেক্সট যাচাই করা
  const handleParseText = () => {
    if (!jsonText.trim()) {
      alert("অনুগ্রহ করে JSON টেক্সট পেস্ট করুন।");
      return;
    }
    parseAndValidateJson(jsonText, "পেস্ট করা JSON টেক্সট");
  };

  // ফাইল নির্বাচন ও যাচাই করা
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      parseAndValidateJson(event.target.result, `ফাইল: ${file.name}`);
    };
    reader.readAsText(file);
  };

  // স্যাম্পল JSON লোড বা ডাউনলোড করা
  const handleInsertSample = () => {
    setMode("paste");
    setJsonText(SAMPLE_JSON);
    setParsedQuestions([]);
  };

  // সব প্রশ্ন একসাথে Firestore-এ সেভ করা
  const handleBulkImport = async () => {
    if (!selectedQuizId || !selectedSubjectId || parsedQuestions.length === 0)
      return;

    setUploading(true);
    try {
      const batch = writeBatch(db);
      parsedQuestions.forEach((q) => {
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
      alert(`${parsedQuestions.length}টি প্রশ্ন সফলভাবে যুক্ত হয়েছে!`);
      setParsedQuestions([]);
      setJsonText("");
      setSourceLabel("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      alert("প্রশ্ন ইমপোর্ট করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50/40 to-amber-50/40 border border-blue-200/70 rounded-2xl p-4 sm:p-5 mb-6 shadow-2xs">
      {/* হেডার ও ট্যাব সুইচার */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="text-left">
          <h4 className="text-sm sm:text-base font-extrabold text-[#000080] flex items-center gap-2">
            <span>⚡</span>
            <span>JSON প্রশ্ন ইমপোর্ট (পেস্ট বা ফাইল)</span>
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            সরাসরি JSON কোড পেস্ট করে অথবা .json ফাইল আপলোড করে একসাথে অনেকগুলো
            প্রশ্ন যোগ করুন।
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => {
              setMode("paste");
              setParsedQuestions([]);
            }}
            className={`text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
              mode === "paste"
                ? "bg-[#000080] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            📋 টেক্সট পেস্ট করুন
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("file");
              setParsedQuestions([]);
            }}
            className={`text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
              mode === "file"
                ? "bg-[#000080] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            📁 ফাইল আপলোড
          </button>
        </div>
      </div>

      {/* মোড ১: JSON টেক্সট পেস্ট বক্স */}
      {mode === "paste" && (
        <div className="space-y-3">
          <textarea
            rows={5}
            value={jsonText}
            onChange={(e) => {
              setJsonText(e.target.value);
              if (parsedQuestions.length > 0) setParsedQuestions([]);
            }}
            placeholder={`এখানে JSON অ্যারে পেস্ট করুন...\nউদাহরণ: [{"question": "প্রশ্ন?", "options": ["ক", "খ", "গ", "ঘ"], "answer": 0}]`}
            className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-xs sm:text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#16697a]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleInsertSample}
              className="text-xs bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold px-3 py-2 rounded-xl transition cursor-pointer"
            >
              ✨ উদাহরণ JSON বসান
            </button>

            <button
              type="button"
              onClick={handleParseText}
              className="text-xs bg-[#16697a] hover:bg-[#115361] text-white font-bold px-4 py-2 rounded-xl shadow-xs transition cursor-pointer"
            >
              🔍 প্রশ্ন যাচাই করুন
            </button>
          </div>
        </div>
      )}

      {/* মোড ২: JSON ফাইল আপলোড */}
      {mode === "file" && (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-5 text-center">
          <label className="inline-flex items-center gap-2 text-xs bg-[#16697a] hover:bg-[#115361] text-white font-bold px-5 py-2.5 rounded-xl shadow-xs transition cursor-pointer">
            <span>📤 কম্পিউটার থেকে .json ফাইল নির্বাচন করুন</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>
      )}

      {/* যাচাই সফল হলে প্রিভিউ ও সেভ বার */}
      {parsedQuestions.length > 0 && (
        <div className="mt-4 pt-3 border-t border-blue-200/60 flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl shadow-2xs">
          <div className="text-xs text-left">
            <p className="font-bold text-slate-800">উৎস: {sourceLabel}</p>
            <p className="text-emerald-700 font-semibold mt-0.5">
              ✓ মোট {parsedQuestions.length}টি বৈধ প্রশ্ন ইমপোর্টের জন্য
              প্রস্তুত
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setParsedQuestions([]);
                setSourceLabel("");
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="text-xs text-slate-600 hover:bg-slate-100 px-3 py-2 rounded-lg cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={handleBulkImport}
              disabled={uploading}
              className="text-xs bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 font-extrabold px-4 py-2 rounded-xl shadow-sm cursor-pointer"
            >
              {uploading
                ? "সেভ হচ্ছে..."
                : `সবগুলো (${parsedQuestions.length}টি) সেভ করুন`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
