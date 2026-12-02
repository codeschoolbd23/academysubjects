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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 text-left">
      <div className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border-2 border-[#000080]/20 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
          <h3 className="text-base sm:text-lg font-black text-[#000080]">
            ✏️ বিষয় এডিট করুন (একাধিক শ্রেণি/জব সাপোর্টসহ)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-500 hover:text-red-600 font-black text-sm px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              বিষয়ের নাম (বাংলায়) *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-slate-100 rounded-xl p-2.5 text-sm font-semibold text-[#000080] focus:outline-none focus:ring-2 focus:ring-[#000080]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                ইংরেজি নাম (Subtitle)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full bg-slate-100 rounded-xl p-2.5 text-sm font-semibold text-[#000080] focus:outline-none focus:ring-2 focus:ring-[#000080]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                শর্ট ব্যাজ (১-২ অক্ষর)
              </label>
              <input
                type="text"
                maxLength={2}
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full bg-slate-100 rounded-xl p-2.5 text-sm font-semibold text-[#000080] focus:outline-none focus:ring-2 focus:ring-[#000080]"
              />
            </div>
          </div>

          {/* একাধিক শ্রেণি বা জব সেক্টর সিলেক্ট বক্স */}
          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#000080]">
              🎯 এই বিষয়টি কোন কোন শ্রেণি বা জব সেক্টরে দেখাবে? (একাধিক সিলেক্ট
              করুন)
            </label>

            <div className="max-h-40 overflow-y-auto bg-slate-50 border-2 border-slate-200 rounded-xl p-2.5 flex flex-wrap gap-1.5">
              {["all", ...ALL_CLASS_AND_JOB_OPTIONS].map((cls) => {
                const label = cls === "all" ? "সকল শ্রেণি (All)" : cls;
                const isPicked = selectedClasses.includes(cls);
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => toggleClassOption(cls)}
                    className={`px-2.5 py-1 text-xs font-extrabold rounded-lg border transition cursor-pointer ${
                      isPicked
                        ? "bg-[#000080] text-yellow-300 border-red-600 shadow-2xs"
                        : "bg-white text-[#000080] border-slate-300 hover:bg-blue-50"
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

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-bold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#000080] hover:bg-emerald-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black px-5 py-2 rounded-xl shadow-xs cursor-pointer transition"
            >
              {saving ? "আপডেট হচ্ছে..." : "💾 আপডেট সেভ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
