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
      alert("বিষয়ের তথ্য ও নির্বাচিত শ্রেণিসমূহ সফলভাবে আপডেট হয়েছে!");
      onClose();
    } catch (err) {
      alert("আপডেট করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-2 py-3">
      <div className="card border-primary/20 bg-base-100 max-h-[92vh] w-full overflow-y-auto rounded-3xl border text-left shadow-2xl">
        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="flex items-center justify-between px-4 py-3 text-white"
        >
          <h3 className="text-sm font-semibold sm:text-base">
            ✏️ বিষয় এডিট করুন (একাধিক শ্রেণি/জব সাপোর্টসহ)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-xs btn-circle btn-ghost text-white"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleUpdate} className="space-y-3.5 p-4 sm:p-5">
          <div>
            <label className="text-primary mb-1 block text-xs font-semibold">
              বিষয়ের নাম (বাংলায়) *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-primary mb-1 block text-xs font-semibold">
                ইংরেজি নাম (Subtitle)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
              />
            </div>
            <div>
              <label className="text-primary mb-1 block text-xs font-semibold">
                শর্ট ব্যাজ (১-২ অক্ষর)
              </label>
              <input
                type="text"
                maxLength={2}
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-primary block text-xs font-semibold">
              🎯 এই বিষয়টি কোন কোন শ্রেণি বা জব সেক্টরে দেখাবে? (একাধিক সিলেক্ট
              করুন)
            </label>

            <div className="border-primary/20 bg-base-200/70 flex max-h-52 flex-wrap gap-1.5 overflow-y-auto rounded-2xl border p-3">
              {["all", ...ALL_CLASS_AND_JOB_OPTIONS].map((cls) => {
                const label = cls === "all" ? "সকল শ্রেণি (All)" : cls;
                const isPicked = selectedClasses.includes(cls);
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => toggleClassOption(cls)}
                    className={`btn btn-xs rounded-full font-extrabold ${isPicked ? "btn-primary text-white shadow-xs" : "btn-outline btn-primary bg-base-100"}`}
                  >
                    {isPicked ? "✓ " : "+ "}
                    {label}
                  </button>
                );
              })}
            </div>

            {selectedClasses.length > 0 && (
              <p className="text-secondary text-[11px] font-bold">
                নির্বাচিত ({selectedClasses.length}টি):{" "}
                {selectedClasses.join(" • ")}
              </p>
            )}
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
              disabled={saving}
              className="btn btn-sm btn-primary rounded-xl px-5 font-semibold text-white"
            >
              {saving ? "আপডেট হচ্ছে..." : "💾 আপডেট সেভ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
