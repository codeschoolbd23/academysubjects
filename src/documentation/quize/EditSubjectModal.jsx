import { useState, useEffect } from "react";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";

const ALL_CLASS_AND_JOB_OPTIONS = [
  "Job — বিসিএস (BCS)",
  "Job — ব্যাংক জব (Bank)",
  "Job — প্রাইমারি শিক্ষক (Primary)",
  "Job — NTRCA নিবন্ধন",
  "Job — সাধারণ জ্ঞান ও সাম্প্রতিক",
  "Job / চাকরির প্রস্তুতি",
  "ভর্তি পরীক্ষা (Admission)",
  "একাদশ-দ্বাদশ (সকল বিভাগ)",
  "একাদশ-দ্বাদশ (বিজ্ঞান)",
  "একাদশ-দ্বাদশ (মানবিক)",
  "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
  "নবম-দশম শ্রেণি",
  "অষ্টম শ্রেণি",
  "সপ্তম শ্রেণি",
  "ষষ্ঠ শ্রেণি",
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
              .map((s) => s.trim())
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 text-left backdrop-blur-xs sm:p-4">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-[#000080]/20 bg-white p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-base font-black text-[#000080] sm:text-lg">
            ✏️ বিষয় এডিট করুন (একাধিক শ্রেণি/জব সাপোর্টসহ)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="px-2 text-sm font-black text-slate-500 hover:text-red-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-gray-700">
              বিষয়ের নাম (বাংলায়) *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-xl bg-slate-100 p-2.5 text-sm font-semibold text-[#000080] focus:ring-2 focus:ring-[#000080] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                ইংরেজি নাম (Subtitle)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-xl bg-slate-100 p-2.5 text-sm font-semibold text-[#000080] focus:ring-2 focus:ring-[#000080] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                শর্ট ব্যাজ (১-২ অক্ষর)
              </label>
              <input
                type="text"
                maxLength={2}
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full rounded-xl bg-slate-100 p-2.5 text-sm font-semibold text-[#000080] focus:ring-2 focus:ring-[#000080] focus:outline-none"
              />
            </div>
          </div>

          {/* একাধিক শ্রেণি বা জব সেক্টর সিলেক্ট বক্স */}
          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#000080]">
              🎯 এই বিষয়টি কোন কোন শ্রেণি বা জব সেক্টরে দেখাবে? (একাধিক সিলেক্ট
              করুন)
            </label>

            <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-xl border-2 border-slate-200 bg-slate-50 p-2.5">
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
                        ? "border-red-600 bg-[#000080] text-yellow-300 shadow-2xs"
                        : "border-slate-300 bg-white text-[#000080] hover:bg-blue-50"
                    }`}
                  >
                    {isPicked ? "✓ " : "+ "}
                    {label}
                  </button>
                );
              })}
            </div>

            {selectedClasses.length > 0 && (
              <p className="text-[11px] font-bold text-emerald-700">
                নির্বাচিত ({selectedClasses.length}টি):{" "}
                {selectedClasses.join(" • ")}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 sm:text-sm"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#000080] px-5 py-2 text-xs font-black text-yellow-300 shadow-xs transition hover:bg-emerald-600 hover:text-white sm:text-sm"
            >
              {saving ? "আপডেট হচ্ছে..." : "💾 আপডেট সেভ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
