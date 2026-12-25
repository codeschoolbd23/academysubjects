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
    <div className="mx-auto w-full max-w-lg px-2 py-3">
      <div className="card border-primary/20 bg-base-100 overflow-hidden rounded-3xl border text-left shadow-2xl">
        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="flex items-center justify-between px-4 py-3 text-white"
        >
          <h3 className="text-sm font-semibold sm:text-base">
            ✏️ কুইজ সেটের নাম ও সময় এডিট করুন
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-xs btn-circle btn-ghost text-white"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleUpdate} className="space-y-3.5 p-5">
          <div>
            <label className="text-primary mb-1 block text-xs font-semibold">
              কুইজ সেটের নাম *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="input input-bordered input-sm sm:input-md border-primary/25 focus:border-primary w-full rounded-xl font-bold"
            />
          </div>

          <div>
            <label className="text-primary mb-1 block text-xs font-semibold">
              প্রতি প্রশ্নের সময়সীমা (সেকেন্ড) *
            </label>
            <input
              type="number"
              min="5"
              max="300"
              value={timeLimit}
              onChange={(e) => setTimeLimit(e.target.value)}
              required
              className="input input-bordered input-sm sm:input-md border-primary/25 focus:border-primary w-full rounded-xl font-bold"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-sm btn-ghost rounded-xl font-bold"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-sm btn-primary rounded-xl px-5 font-semibold text-white"
            >
              {isSaving ? "আপডেট হচ্ছে..." : "আপডেট সেভ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
