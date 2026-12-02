import { useState } from "react";
import {
  collection,
  doc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

const SECTOR_OPTIONS = [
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
];

const SAMPLE_BULK_SUBJECTS = `[
  { "title": "বাংলা ভাষা ও সাহিত্য", "subtitle": "ব্যাকরণ ও সাহিত্য", "badge": "বা" },
  { "title": "English Language & Literature", "subtitle": "Grammar & Literature", "badge": "EN" },
  { "title": "বাংলাদেশ বিষয়াবলি", "subtitle": "জাতীয় ও সংবিধান", "badge": "BD" },
  { "title": "আন্তর্জাতিক বিষয়াবলি", "subtitle": "ভূ-রাজনীতি ও সংস্থা", "badge": "IN" },
  { "title": "সাধারণ বিজ্ঞান", "subtitle": "ভৌত, জীব ও আধুনিক", "badge": "SC" },
  { "title": "কম্পিউটার ও তথ্যপ্রযুক্তি (ICT)", "subtitle": "হার্ডওয়্যার ও নেটওয়ার্কিং", "badge": "IC" },
  { "title": "গাণিতিক যুক্তি", "subtitle": "পাটিগণিত, বীজগণিত ও জ্যামিতি", "badge": "MT" },
  { "title": "মানসিক দক্ষতা", "subtitle": "Verbal & Analytical", "badge": "IQ" },
  { "title": "ভূগোল, পরিবেশ ও দুর্যোগ", "subtitle": "বাংলাদেশ ও বিশ্ব ভূগোল", "badge": "GE" },
  { "title": "নৈতিকতা, মূল্যবোধ ও সুশাসন", "subtitle": "Civics & Ethics", "badge": "ET" }
]`;

export default function AdminBulkSubjectModal({ isOpen, onClose }) {
  const [rawInput, setRawInput] = useState("");
  const [selectedTargets, setSelectedTargets] = useState([
    "Job — বিসিএস (BCS)",
  ]);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const toggleTarget = (label) => {
    setSelectedTargets((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label],
    );
  };

  const handleSaveMultiSubjects = async () => {
    if (!rawInput.trim()) {
      alert("অনুগ্রহ করে বিষয়ের তালিকা লিখুন বা JSON পেস্ট করুন।");
      return;
    }
    if (selectedTargets.length === 0) {
      alert("অন্তত একটি শ্রেণি বা জব সেক্টর নির্বাচন করুন।");
      return;
    }

    let subjectItems = [];
    const trimmed = rawInput.trim();

    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const cleaned = trimmed.startsWith("[") ? trimmed : `[${trimmed}]`;
        const parsed = JSON.parse(cleaned);
        subjectItems = parsed
          .map((item) =>
            typeof item === "string"
              ? { title: item.trim(), subtitle: "", badge: "" }
              : {
                  title: String(item.title || item.name || "").trim(),
                  subtitle: String(item.subtitle || "").trim(),
                  badge: String(item.badge || "").trim(),
                },
          )
          .filter((x) => x.title);
      } catch {
        alert(
          "JSON ফরম্যাট সঠিক নয়! 'স্যাম্পল ১০টি BCS বিষয়' বাটন থেকে ফরম্যাট দেখে নিন।",
        );
        return;
      }
    } else {
      // প্রতি লাইনে একটি করে বিষয়ের নাম লিখলেও কাজ করবে
      subjectItems = trimmed
        .split("\n")
        .map((line) => line.replace(/^[০-৯0-9]+[.)-]?\s*/, "").trim())
        .filter(Boolean)
        .map((title) => ({ title, subtitle: "", badge: "" }));
    }

    if (subjectItems.length === 0) {
      alert("কোনো বৈধ বিষয়ের নাম পাওয়া যায়নি।");
      return;
    }

    setSaving(true);
    try {
      const batch = writeBatch(db);
      const joinedTargetClass = selectedTargets.join(", ");

      subjectItems.forEach((sub) => {
        const ref = doc(collection(db, "subjects"));
        batch.set(ref, {
          title: sub.title,
          subtitle: sub.subtitle || selectedTargets[0],
          badge: sub.badge || sub.title.charAt(0).toUpperCase(),
          targetClass: joinedTargetClass,
          targetClasses: selectedTargets,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();
      alert(`সফলভাবে ${subjectItems.length}টি বিষয় ডাটাবেসে যুক্ত হয়েছে!`);
      setRawInput("");
      onClose();
    } catch (err) {
      alert("বিষয়গুলো সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 z-50 text-left">
      <div className="bg-white w-full max-w-2xl rounded-2xl border-2 border-[#000080] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* হেডার */}
        <div className="bg-linear-to-r from-[#000080] to-indigo-900 text-white px-5 py-3.5 flex items-center justify-between border-b-2 border-yellow-400">
          <div>
            <h3 className="text-base sm:text-lg font-black">
              📚 একসাথে একাধিক বিষয় যোগ করুন (Multi-Subject)
            </h3>
            <p className="text-xs text-yellow-300 mt-0.5">
              JSON অ্যারে পেস্ট করে অথবা প্রতি লাইনে একটি করে বিষয়ের নাম লিখে
              সেভ করুন
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="bg-white/15 hover:bg-red-600 text-white text-xs font-black px-3 py-1.5 rounded-lg cursor-pointer transition"
          >
            ✕ বন্ধ
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* ১. একাধিক শ্রেণি বা জব সেক্টর নির্বাচন */}
          <div className="space-y-2">
            <label className="block text-xs font-black text-[#000080]">
              🎯 কোন কোন শ্রেণি বা জব সেক্টরে এই বিষয়গুলো থাকবে? (একাধিক সিলেক্ট
              করা যাবে)
            </label>
            <div className="flex flex-wrap gap-1.5 bg-slate-50 border border-slate-200 p-2.5 rounded-xl max-h-36 overflow-y-auto">
              {SECTOR_OPTIONS.map((opt) => {
                const active = selectedTargets.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleTarget(opt)}
                    className={`px-2.5 py-1 text-xs font-extrabold rounded-lg border transition cursor-pointer ${
                      active
                        ? "bg-[#000080] text-yellow-300 border-red-600 shadow-2xs"
                        : "bg-white text-[#000080] border-slate-300 hover:bg-blue-50"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ২. বিষয়ের তালিকা ইনপুট বক্স */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-black text-[#000080]">
                📝 বিষয়সমূহের নাম লিখুন বা JSON পেস্ট করুন:
              </label>
              <button
                type="button"
                onClick={() => setRawInput(SAMPLE_BULK_SUBJECTS)}
                className="text-xs bg-amber-100 hover:bg-amber-200 text-[#000080] border border-amber-400 font-black px-3 py-1 rounded-lg cursor-pointer transition"
              >
                ✨ স্যাম্পল ১০টি BCS বিষয় বসান
              </button>
            </div>

            <textarea
              rows={7}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder={`উদাহরণ ১ (প্রতি লাইনে একটি বিষয়):\nবাংলা ভাষা ও সাহিত্য\nEnglish Language & Literature\nসাধারণ বিজ্ঞান\n\nউদাহরণ ২ (JSON ফরম্যাট):\n[{"title": "বাংলা", "subtitle": "ব্যাকরণ ও সাহিত্য", "badge": "বা"}]`}
              className="w-full bg-slate-900 text-emerald-300 font-mono text-xs p-3.5 rounded-xl border-2 border-[#000080] focus:outline-none leading-relaxed"
            />
          </div>
        </div>

        {/* ফুটার বাটন */}
        <div className="bg-slate-100 px-5 py-3 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold bg-white border border-slate-300 text-slate-700 rounded-xl cursor-pointer"
          >
            বাতিল
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveMultiSubjects}
            className="px-5 py-2 text-xs sm:text-sm font-black bg-[#000080] hover:bg-emerald-600 text-yellow-300 hover:text-white rounded-xl shadow-sm cursor-pointer transition"
          >
            {saving ? "সেভ হচ্ছে..." : "💾 সব বিষয় একসাথে সেভ করুন"}
          </button>
        </div>
      </div>
    </div>
  );
}
