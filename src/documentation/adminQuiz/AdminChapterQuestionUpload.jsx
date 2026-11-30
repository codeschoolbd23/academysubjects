import { useState } from "react";
import {
  collection,
  writeBatch,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminChapterQuestionUpload({ subjects = [] }) {
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [chapterName, setChapterName] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleBulkChapterUpload = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId) return alert("প্রথমে একটি বিষয় নির্বাচন করুন।");
    if (!chapterName.trim())
      return alert("অধ্যায়ের নাম লিখুন (যেমন: অধ্যায় ০১)।");

    let parsed = [];
    try {
      parsed = JSON.parse(jsonInput.trim());
      if (!Array.isArray(parsed) || parsed.length === 0) throw new Error();
    } catch {
      return alert("সঠিক JSON ফরম্যাটে প্রশ্নের তালিকা দিন।");
    }

    setUploading(true);
    try {
      const chunkSize = 400;
      for (let i = 0; i < parsed.length; i += chunkSize) {
        const batch = writeBatch(db);
        parsed.slice(i, i + chunkSize).forEach((item) => {
          const ref = doc(collection(db, "questions"));
          const ansIdx = Number(item.answer ?? item.correctAnswer ?? 0);
          batch.set(ref, {
            subjectId: selectedSubjectId,
            chapter: (item.chapter || chapterName).trim(),
            topic: (item.chapter || chapterName).trim(),
            question: item.question,
            options: item.options,
            answer: ansIdx,
            correctAnswer: ansIdx,
            createdAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }
      alert(
        `সফলভাবে "${chapterName}" অধ্যায়ে ${parsed.length}টি প্রশ্ন যুক্ত হয়েছে!`,
      );
      setJsonInput("");
    } catch (err) {
      console.error(err);
      alert("আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white border-2 border-[#000080]/20 p-5 shadow-sm space-y-4 text-left">
      <div className="border-b-2 border-indigo-100 pb-2.5 flex items-center justify-between">
        <h3 className="text-base sm:text-lg font-black text-[#000080]">
          📚 অধ্যায়ভিত্তিক প্রশ্ন আপলোড (৩০০+ প্রশ্ন ব্যাংক)
        </h3>
        <span className="bg-orange-500 text-white text-[10px] font-black px-2.5 py-0.5">
          CHAPTER WISE
        </span>
      </div>

      <form onSubmit={handleBulkChapterUpload} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold text-[#000080] mb-1">
              বিষয় নির্বাচন করুন *
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 px-3 py-2 text-xs sm:text-sm font-bold text-[#000080]"
            >
              <option value="">-- বিষয় বাছাই করুন --</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#000080] mb-1">
              অধ্যায়ের নাম সেট করুন *
            </label>
            <input
              type="text"
              value={chapterName}
              onChange={(e) => setChapterName(e.target.value)}
              placeholder="যেমন: অধ্যায় ০১: তথ্য ও যোগাযোগ প্রযুক্তি"
              className="w-full bg-slate-50 border-2 border-slate-200 px-3 py-2 text-xs sm:text-sm font-bold text-[#000080]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#000080] mb-1">
            ওই অধ্যায়ের প্রশ্নসমূহ (JSON ফরম্যাটে পেস্ট করুন)
          </label>
          <textarea
            rows={6}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder={`[\n  {\n    "question": "বিশ্বগ্রামের ধারণা প্রথম কে দেন?",\n    "options": ["মার্শাল ম্যাকলুহান", "টিম বার্নার্স লি", "বিল গেটস", "মার্ক জাকারবার্গ"],\n    "answer": 0\n  }\n]`}
            className="w-full bg-slate-900 text-emerald-300 font-mono text-xs p-3.5 border-2 border-[#000080] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="bg-gradient-to-r from-[#000080] to-indigo-700 hover:from-orange-500 hover:to-red-600 text-white text-xs sm:text-sm font-black px-6 py-2.5 border-b-2 border-amber-400 cursor-pointer transition disabled:opacity-50"
        >
          {uploading ? "আপলোড হচ্ছে..." : "🚀 অধ্যায়সহ প্রশ্ন সেভ করুন"}
        </button>
      </form>
    </div>
  );
}
