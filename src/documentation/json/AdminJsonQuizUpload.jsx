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
  selectedSubjectTitle = "",
  targetClass = "",
}) {
  // 'paste' | 'file' | 'chapters'
  const [mode, setMode] = useState("paste");
  const [jsonText, setJsonText] = useState("");
  const [parsedQuestions, setParsedQuestions] = useState([]);
  const [sourceLabel, setSourceLabel] = useState("");
  const [uploading, setUploading] = useState(false);

  // শুধুমাত্র অধ্যায় যোগ করার স্টেট
  const [chapterJsonText, setChapterJsonText] = useState("");
  const [parsedChapters, setParsedChapters] = useState([]);
  const [savingChapters, setSavingChapters] = useState(false);

  const fileInputRef = useRef(null);
  const chapterFileInputRef = useRef(null);

  // স্যাম্পল প্রশ্ন JSON টেক্সট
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

  // স্যাম্পল অধ্যায়সমূহ JSON টেক্সট
  const SAMPLE_CHAPTERS_JSON = `[
  "অধ্যায় ১: প্রথম অধ্যায়ের নাম",
  "অধ্যায় ২: দ্বিতীয় অধ্যায়ের নাম",
  "অধ্যায় ৩: তৃতীয় অধ্যায়ের নাম"
]`;

  // ১. প্রশ্ন JSON যাচাই করা
  const parseAndValidateJson = (rawString, label) => {
    if (!selectedQuizId) {
      alert(
        "প্রশ্ন ইমপোর্ট করার আগে ওপরে একটি অধ্যায় / কুইজ সেট সিলেক্ট করুন।",
      );
      return;
    }

    try {
      let cleaned = rawString.trim();

      if (cleaned.startsWith("{") && !cleaned.startsWith("[")) {
        cleaned = `[${cleaned}]`;
      } else if (cleaned.startsWith('"question"')) {
        cleaned = `[{${cleaned}}]`;
      }

      let json;
      try {
        json = JSON.parse(cleaned);
      } catch {
        const fixedSlash = cleaned.replace(
          /(?<!\\)\\(?!["\\/bfnrtu])/g,
          "\\\\",
        );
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
    } catch {
      alert(
        "ভুল JSON ফরম্যাট! কপি করার সময় একদম শুরু থেকে শেষের ] ব্র্যাকেট পর্যন্ত পুরোটা কপি হয়েছে কি না চেক করুন।",
      );
    }
  };

  // ২. শুধুমাত্র অধ্যায়সমূহ JSON যাচাই করা
  const parseAndValidateChapters = (rawString) => {
    if (!selectedSubjectId) {
      alert("অধ্যায় যুক্ত করার আগে ওপরে একটি বিষয় সিলেক্ট করুন।");
      return;
    }

    try {
      let cleaned = rawString.trim();
      if (!cleaned.startsWith("[")) {
        cleaned = `[${cleaned}]`;
      }

      const data = JSON.parse(cleaned);
      const rawList = Array.isArray(data) ? data : data.chapters;

      if (!Array.isArray(rawList) || rawList.length === 0) {
        alert("JSON ডেটাতে সঠিক অধ্যায় তালিকা পাওয়া যায়নি।");
        return;
      }

      const titles = rawList
        .map((item) =>
          typeof item === "string"
            ? item.trim()
            : String(
                item.chapter || item.chapterName || item.title || "",
              ).trim(),
        )
        .filter(Boolean);

      if (titles.length === 0) {
        alert("JSON-এর ভেতরে কোনো বৈধ অধ্যায়ের নাম পাওয়া যায়নি।");
        return;
      }

      setParsedChapters(titles);
    } catch {
      alert('ভুল JSON ফরম্যাট! উদাহরণ: ["অধ্যায় ১: ...", "অধ্যায় ২: ..."]');
    }
  };

  const handleParseText = () => {
    if (!jsonText.trim()) {
      alert("অনুগ্রহ করে JSON টেক্সট পেস্ট করুন।");
      return;
    }
    parseAndValidateJson(jsonText, "পেস্ট করা JSON টেক্সট");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      parseAndValidateJson(event.target.result, `ফাইল: ${file.name}`);
    };
    reader.readAsText(file);
  };

  const handleChapterFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      parseAndValidateChapters(event.target.result);
    };
    reader.readAsText(file);
  };

  const handleInsertSample = () => {
    setMode("paste");
    setJsonText(SAMPLE_JSON);
    setParsedQuestions([]);
  };

  // ৩. প্রশ্নসমূহ Firestore-এ সেভ করা (৪০০+ হলেও ব্যাচে সেভ হবে)
  const handleBulkImport = async () => {
    if (!selectedQuizId || !selectedSubjectId || parsedQuestions.length === 0)
      return;

    const lowerCls = String(targetClass || "").toLowerCase();
    const isJob =
      lowerCls.includes("job") ||
      lowerCls.includes("চাকরি") ||
      lowerCls.includes("bcs");

    setUploading(true);
    try {
      const chunkSize = 400;
      for (let i = 0; i < parsedQuestions.length; i += chunkSize) {
        const batch = writeBatch(db);
        parsedQuestions.slice(i, i + chunkSize).forEach((q) => {
          const newRef = doc(collection(db, "quizzes"));
          batch.set(newRef, {
            subjectId: selectedSubjectId,
            subjectTitle: selectedSubjectTitle,
            quizId: selectedQuizId,
            isJobExam: isJob,
            jobCategory: isJob ? lowerCls : "",
            question: String(q.question).trim(),
            options: q.options.map((opt) => String(opt).trim()),
            answer: Number(q.answer),
            createdAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }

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

  // ৪. শুধুমাত্র অধ্যায়সমূহ Firestore ডাটাবেসে (`chapters` কালেকশনে) সংরক্ষণ করা
  const handleSaveChaptersToDb = async () => {
    if (!selectedSubjectId || parsedChapters.length === 0) return;

    setSavingChapters(true);
    try {
      const chunkSize = 400;
      for (let i = 0; i < parsedChapters.length; i += chunkSize) {
        const batch = writeBatch(db);
        parsedChapters.slice(i, i + chunkSize).forEach((chTitle, idx) => {
          const chRef = doc(collection(db, "chapters"));
          batch.set(chRef, {
            subjectId: selectedSubjectId,
            subjectTitle: selectedSubjectTitle,
            targetClass,
            title: chTitle,
            chapterName: chTitle,
            order: i + idx + 1,
            createdAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }

      alert(
        `সফলভাবে ${parsedChapters.length}টি অধ্যায় ডাটাবেসে সংরক্ষিত হয়েছে!`,
      );
      setParsedChapters([]);
      setChapterJsonText("");
      if (chapterFileInputRef.current) chapterFileInputRef.current.value = "";
    } catch (err) {
      alert("অধ্যায় সংরক্ষণ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSavingChapters(false);
    }
  };
  return (
    <div className="bg-linear-to-br from-slate-50 via-blue-50/40 to-amber-50/40 border border-blue-200/70 rounded-2xl p-4 sm:p-5 mb-6 shadow-2xs text-left">
      {/* হেডার ও ট্যাব সুইচার */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="text-left">
          <h4 className="text-sm sm:text-base font-extrabold text-[#000080] flex items-center gap-2">
            <span>⚡</span>
            <span>
              {mode === "chapters"
                ? "একসাথে অনেক অধ্যায় যোগ করুন (JSON)"
                : "JSON প্রশ্ন ইমপোর্ট (পেস্ট বা ফাইল)"}
            </span>
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {mode === "chapters"
              ? "নির্বাচিত বিষয়ের অধীনে সবগুলো অধ্যায়ের নাম একসাথে JSON দিয়ে ডাটাবেসে সংরক্ষণ করুন।"
              : "সরাসরি JSON কোড পেস্ট করে অথবা .json ফাইল আপলোড করে একসাথে অনেকগুলো প্রশ্ন যোগ করুন।"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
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
            📋 প্রশ্ন পেস্ট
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
            📁 প্রশ্ন ফাইল
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("chapters");
              setParsedChapters([]);
            }}
            className={`text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
              mode === "chapters"
                ? "bg-emerald-600 text-white"
                : "text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            📑 অধ্যায়সমূহ (JSON)
          </button>
        </div>
      </div>

      {/* মোড ১: প্রশ্ন JSON টেক্সট পেস্ট বক্স */}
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

      {/* মোড ২: প্রশ্ন JSON ফাইল আপলোড */}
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

      {/* মোড ৩: শুধুমাত্র অধ্যায়সমূহ (Chapters JSON) */}
      {mode === "chapters" && (
        <div className="space-y-3">
          <textarea
            rows={5}
            value={chapterJsonText}
            onChange={(e) => {
              setChapterJsonText(e.target.value);
              if (parsedChapters.length > 0) setParsedChapters([]);
            }}
            placeholder={`এখানে অধ্যায়ের নামগুলো JSON অ্যারে আকারে পেস্ট করুন...\nউদাহরণ: ["অধ্যায় ১: ...", "অধ্যায় ২: ...", "অধ্যায় ৩: ..."]`}
            className="w-full bg-white border border-emerald-200 rounded-xl p-3.5 text-xs sm:text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setChapterJsonText(SAMPLE_CHAPTERS_JSON);
                  setParsedChapters([]);
                }}
                className="text-xs bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold px-3 py-2 rounded-xl transition cursor-pointer"
              >
                ✨ উদাহরণ অধ্যায় JSON
              </button>

              <label className="inline-flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-[#000080] font-bold px-3 py-2 rounded-xl cursor-pointer transition">
                <span>📁 .json ফাইল</span>
                <input
                  ref={chapterFileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleChapterFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!chapterJsonText.trim()) {
                  alert("অনুগ্রহ করে অধ্যায়ের JSON পেস্ট করুন।");
                  return;
                }
                parseAndValidateChapters(chapterJsonText);
              }}
              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl shadow-xs transition cursor-pointer"
            >
              🔍 অধ্যায় তালিকা যাচাই করুন
            </button>
          </div>

          {/* যাচাইকৃত অধ্যায়ের প্রিভিউ ও ডাটাবেসে সেভ বাটন */}
          {parsedChapters.length > 0 && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-emerald-900">
                  ✅ মোট {parsedChapters.length}টি অধ্যায় পাওয়া গেছে:
                </span>
                <button
                  type="button"
                  disabled={savingChapters}
                  onClick={handleSaveChaptersToDb}
                  className="bg-[#000080] hover:bg-emerald-700 text-yellow-300 hover:text-white text-xs font-black px-4 py-2 rounded-xl shadow-xs cursor-pointer transition"
                >
                  {savingChapters
                    ? "সংরক্ষণ হচ্ছে..."
                    : `💾 সব অধ্যায় ডাটাবেসে সেভ করুন`}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {parsedChapters.map((ch, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-bold bg-white text-[#000080] border border-emerald-200 px-2.5 py-1 rounded-lg"
                  >
                    {i + 1}. {ch}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* প্রশ্ন যাচাই সফল হলে প্রিভিউ ও সেভ বার */}
      {parsedQuestions.length > 0 && mode !== "chapters" && (
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-extrabold text-[#000080]">
            ✅ {sourceLabel} থেকে মোট {parsedQuestions.length}টি বৈধ প্রশ্ন
            পাওয়া গেছে।
          </div>
          <button
            type="button"
            disabled={uploading}
            onClick={handleBulkImport}
            className="bg-[#000080] hover:bg-emerald-600 text-yellow-300 hover:text-white text-xs font-black px-5 py-2.5 rounded-xl shadow-xs cursor-pointer transition"
          >
            {uploading
              ? "আপলোড হচ্ছে..."
              : `🚀 ${parsedQuestions.length}টি প্রশ্ন ডাটাবেসে সেভ করুন`}
          </button>
        </div>
      )}
    </div>
  );
}
