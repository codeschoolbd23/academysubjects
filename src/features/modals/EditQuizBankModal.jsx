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
    <div className="w-full max-w-4xl mx-auto px-2 py-3 bg-transparent">
      <div className="w-full rounded-2xl border  p-2.5 text-left shadow-xl bg-transparent">
        <h3 className="mb-1.5 text-lg font-bold ">
          কুইজ সেটের নাম ও সময় এডিট করুন
        </h3>

        <form onSubmit={handleUpdate} className="space-y-1.5.5">
          <div>
            <label className="mb-1 block text-xs font-semibold ">
              কুইজ সেটের নাম *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-xl  px-3.5 py-2.5 text-sm focus:ring-2  focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold ">
              প্রতি প্রশ্নের সময়সীমা (সেকেন্ড) *
            </label>
            <input
              type="number"
              min="5"
              max="300"
              value={timeLimit}
              onChange={(e) => setTimeLimit(e.target.value)}
              required
              className="w-full rounded-xl  px-3.5 py-2.5 text-sm focus:ring-2  focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 bg-transparent">
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-2 transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-2.5 py-2 font-bold transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              {isSaving ? "আপডেট হচ্ছে..." : "আপডেট সেভ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
