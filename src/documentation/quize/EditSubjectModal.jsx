import { useState, useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { CLASS_OPTIONS } from "../constants/classes";

export default function EditSubjectModal({ subject, onClose }) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("");
  const [targetClass, setTargetClass] = useState("all");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (subject) {
      setTitle(subject.title || "");
      setSubtitle(subject.subtitle || "");
      setBadge(subject.badge || "");
      setTargetClass(subject.targetClass || "all");
    }
  }, [subject]);

  if (!subject) return null;

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSaving(true);
    try {
      await updateDoc(doc(db, "subjects", subject.id), {
        title: title.trim(),
        subtitle: subtitle.trim(),
        badge: badge.trim() || title.trim().charAt(0).toUpperCase(),
        targetClass: targetClass || "all",
      });
      onClose();
      alert("বিষয়ের তথ্য সফলভাবে আপডেট হয়েছে!");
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
          বিষয়ের তথ্য এডিট করুন
        </h3>

        <form onSubmit={handleUpdate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              বিষয়ের নাম (বাংলায়) *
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
              ইংরেজি নাম (Subtitle)
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                শর্ট ব্যাজ (১ অক্ষর)
              </label>
              <input
                type="text"
                maxLength={2}
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                কোন শ্রেণির জন্য? *
              </label>
              <select
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
              >
                <option value="all">সকল শ্রেণি (All)</option>
                {CLASS_OPTIONS.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>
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
              className="bg-[#16697a] hover:bg-[#115361] text-white text-sm font-semibold px-5 py-2 rounded-xl "
            >
              {isSaving ? "আপডেট হচ্ছে..." : "পরিবর্তন সেভ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
