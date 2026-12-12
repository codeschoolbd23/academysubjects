import { useState, useEffect } from "react";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";
import {
  ACADEMIC_CLASS_OPTIONS,
  ADMISSION_OPTIONS,
  JOB_OPTIONS,
} from "../../utils/classes";
const ALL_CLASS_AND_JOB_OPTIONS = [
  ...ACADEMIC_CLASS_OPTIONS,
  ...ADMISSION_OPTIONS,
  ...JOB_OPTIONS,
];

export default function EditSubjectModal({ subject, onClose }) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("");
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!subject) return;
    setTitle(subject.title || "");
    setSubtitle(subject.subtitle || "");
    setBadge(subject.badge || "");

    const initialList =
      Array.isArray(subject.targetClasses) && subject.targetClasses.length > 0
        ? subject.targetClasses
        : subject.targetClass
          ? subject.targetClass
              .split(",")
              .map((s, idx) => s.trim())
              .filter(Boolean)
          : [];
    setSelectedClasses(initialList);
  }, [subject]);

  if (!subject) return null;

  const toggleClassOption = (cls) => {
    setSelectedClasses((prev) =>
      prev.includes(cls) ? prev.filter((item) => item !== cls) : [...prev, cls],
    );
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalClasses = selectedClasses.length > 0 ? selectedClasses : ["all"];

    setSaving(true);
    try {
      await updateDoc(doc(db, "subjects", subject.id), {
        title: title.trim(),
        subtitle: subtitle.trim(),
        badge: badge.trim() || title.trim().charAt(0).toUpperCase(),
        targetClass: finalClasses.join(", "),
        targetClasses: finalClasses,
        updatedAt: serverTimestamp(),
      });
      alert("বিষয়ের তথ্য ও নির্বাচিত শ্রেণিসমূহ সফলভাবে আপডেট হয়েছে!");
      onClose();
    } catch (err) {
      alert("আপডেট করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="w-full max-w-4xl mx-auto px-2 py-3 bg-transparent">
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-2xl border-2  p-2 shadow-2xl sm:p-2.5 bg-transparent">
        <div className="mb-1.5 flex items-center justify-between pb-3 bg-transparent">
          <h3 className="text-base font-black  sm:text-lg">
            ✏️ বিষয় এডিট করুন (একাধিক শ্রেণি/জব সাপোর্টসহ)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="px-2 font-black transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleUpdate} className="space-y-1.5">
          <div>
            <label className="mb-1 block text-xs font-bold ">
              বিষয়ের নাম (বাংলায়) *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-xl  p-2.5 text-sm font-semibold  focus:ring-2  focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 bg-transparent">
            <div>
              <label className="mb-1 block text-xs font-bold ">
                ইংরেজি নাম (Subtitle)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-xl  p-2.5 text-sm font-semibold  focus:ring-2  focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold ">
                শর্ট ব্যাজ (১-২ অক্ষর)
              </label>
              <input
                type="text"
                maxLength={2}
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full rounded-xl  p-2.5 text-sm font-semibold  focus:ring-2  focus:outline-none"
              />
            </div>
          </div>

          {/* একাধিক শ্রেণি বা জব সেক্টর সিলেক্ট বক্স */}
          <div className="space-y-1.5 bg-transparent">
            <label className="block text-xs font-extrabold ">
              🎯 এই বিষয়টি কোন কোন শ্রেণি বা জব সেক্টরে দেখাবে? (একাধিক সিলেক্ট
              করুন)
            </label>

            <div className="flex max-h-50 flex-wrap gap-1.5 overflow-y-auto rounded-xl border-2  p-2.5 bg-transparent">
              {["all", ...ALL_CLASS_AND_JOB_OPTIONS].map((cls) => {
                const label = cls === "all" ? "সকল শ্রেণি (All)" : cls;
                const isPicked = selectedClasses.includes(cls);
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => toggleClassOption(cls)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold transition ${
                      isPicked
                        ? "   border    shadow-2xs"
                        : "   "
                    }`}
                  >
                    {isPicked ? "✓ " : "+ "}
                    {label}
                  </button>
                );
              })}
            </div>

            {selectedClasses.length > 0 && (
              <p className="text-[11px] font-bold ">
                নির্বাচিত ({selectedClasses.length}টি):{" "}
                {selectedClasses.join(" • ")}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 bg-transparent">
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-2 font-bold sm: transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving}
              className=" px-2.5 py-2 font-black transition sm: transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              {saving ? "আপডেট হচ্ছে..." : "💾 আপডেট সেভ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
