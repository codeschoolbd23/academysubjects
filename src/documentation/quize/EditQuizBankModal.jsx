import { useState, useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";

export default function EditQuizBankModal({ quizBank, onClose }) {
  const [title, setTitle] = useState("");
  const [timeLimit, setTimeLimit] = useState(30);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (quizBank) {
      setTitle(quizBank.title || "");
      setTimeLimit(quizBank.timeLimit || 30);
    }
  }, [quizBank]);

  if (!quizBank) return null;

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSaving(true);
    try {
      await updateDoc(doc(db, "quizBanks", quizBank.id), {
        title: title.trim(),
        timeLimit: Number(timeLimit) || 30,
      });
      onClose();
      alert("কুইজ সেটের তথ্য সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("আপডেট করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-200 text-left">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          কুইজ সেটের নাম ও সময় এডিট করুন
        </h3>

        <form onSubmit={handleUpdate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              কুইজ সেটের নাম *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              প্রতি প্রশ্নের সময়সীমা (সেকেন্ড) *
            </label>
            <input
              type="number"
              min="5"
              max="300"
              value={timeLimit}
              onChange={(e) => setTimeLimit(e.target.value)}
              required
              className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl "
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-amber-500 hover:bg-amber-600 text-gray-950 text-sm font-bold px-5 py-2 rounded-xl "
            >
              {isSaving ? "আপডেট হচ্ছে..." : "আপডেট সেভ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
