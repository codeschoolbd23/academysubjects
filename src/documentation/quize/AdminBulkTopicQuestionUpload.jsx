import { useState } from "react";
import {
  collection,
  writeBatch,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminBulkTopicQuestionUpload({ subjects = [] }) {
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [defaultTopic, setDefaultTopic] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [uploading, setUploading] = useState(false);

  // ৩০০+ প্রশ্ন একসাথে Firestore WriteBatch দিয়ে আপলোড করা
  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId) {
      alert("প্রথমে একটি বিষয় নির্বাচন করুন।");
      return;
    }

    let parsedQuestions = [];
    try {
      parsedQuestions = JSON.parse(jsonInput.trim());
      if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
        throw new Error("Invalid array");
      }
    } catch {
      alert("সঠিক JSON ফরম্যাটে প্রশ্নের তালিকা দিন।");
      return;
    }

    setUploading(true);
    try {
      // Firestore এক ব্যাচে সর্বোচ্চ ৫০০ ডকুমেন্ট নেয়, তাই ৪০০ করে ভাগ করে আপলোড করা হচ্ছে
      const chunkSize = 400;
      for (let i = 0; i < parsedQuestions.length; i += chunkSize) {
        const chunk = parsedQuestions.slice(i, i + chunkSize);
        const batch = writeBatch(db);

        chunk.forEach((item) => {
          const newDocRef = doc(collection(db, "questionBank"));
          batch.set(newDocRef, {
            subjectId: selectedSubjectId,
            topic: (item.topic || defaultTopic || "সাধারণ অধ্যায়").trim(),
            question: item.question,
            options: item.options, // ৪টি অপশনের অ্যারে
            correctAnswer: Number(item.correctAnswer ?? 0),
            explanation: item.explanation || "",
            createdAt: serverTimestamp(),
          });
        });

        await batch.commit();
      }

      alert(
        `সফলভাবে ${parsedQuestions.length}টি টপিকভিত্তিক প্রশ্ন আপলোড হয়েছে!`,
      );
      setJsonInput("");
    } catch (err) {
      console.error(err);
      alert("আপলোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white border-2 border-[#000080]/20 p-5 shadow-sm space-y-4 text-left">
      <div className="border-b-2 border-indigo-100 pb-2.5 flex items-center justify-between">
        <h3 className="text-base sm:text-lg font-black text-[#000080]">
          📥 বাল্ক প্রশ্ন ব্যাংক আপলোডার (৩০০+ টপিকভিত্তিক প্রশ্ন)
        </h3>
        <span className="bg-orange-500 text-white text-[10px] font-black px-2.5 py-0.5">
          BATCH UPLOAD
        </span>
      </div>

      <form onSubmit={handleBulkUpload} className="space-y-3.5">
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
              অধ্যায় / টপিকের নাম (যদি JSON-এ না থাকে)
            </label>
            <input
              type="text"
              value={defaultTopic}
              onChange={(e) => setDefaultTopic(e.target.value)}
              placeholder="যেমন: অধ্যায়-০১: কোষ ও এর গঠন"
              className="w-full bg-slate-50 border-2 border-slate-200 px-3 py-2 text-xs sm:text-sm font-bold text-[#000080]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#000080] mb-1">
            প্রশ্নের JSON তালিকা পেস্ট করুন (৩০০+ প্রশ্ন একসাথে দিতে পারবেন)
          </label>
          <textarea
            rows={7}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder={`[\n  {\n    "topic": "কোষ ও এর গঠন",\n    "question": "মাইটোকন্ড্রিয়ার প্রধান কাজ কী?",\n    "options": ["শক্তি উৎপাদন", "প্রোটিন সংশ্লেষণ", "খাদ্য সঞ্চয়", "কোষ বিভাজন"],\n    "correctAnswer": 0\n  }\n]`}
            className="w-full bg-slate-900 text-emerald-300 font-mono text-xs p-3.5 border-2 border-[#000080] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="bg-gradient-to-r from-[#000080] to-indigo-700 hover:from-orange-500 hover:to-red-600 text-white text-xs sm:text-sm font-black px-6 py-2.5 border-b-2 border-amber-400 cursor-pointer transition disabled:opacity-50"
        >
          {uploading
            ? "আপলোড হচ্ছে, অপেক্ষা করুন..."
            : "🚀 সব প্রশ্ন ডাটাবেসে সেভ করুন"}
        </button>
      </form>
    </div>
  );
}
