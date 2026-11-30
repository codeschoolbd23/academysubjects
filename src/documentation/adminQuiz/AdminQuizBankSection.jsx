
import { useState } from "react";
import {
  collection,
  doc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

function resolveChapterGroupName(qb, activeSubject) {
  if (qb.chapter && qb.chapter.trim()) return qb.chapter.trim();

  const title = (qb.title || "").toLowerCase();
  const sub = (activeSubject?.title || "").toLowerCase();

  if (
    (sub.includes("রসায়ন") || sub.includes("chemistry")) &&
    (title.includes("block") || title.includes("মৌল"))
  ) {
    return "রসায়ন ১ম পত্র — ৩য় অধ্যায় (মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন)";
  }

  return (qb.title || "সাধারণ অধ্যায়")
    .replace(/[-–—:]?\s*(কুইজ|quiz|সেট|set)?\s*[-–—:]?\s*[০-৯0-9]+\s*$/i, "")
    .trim();
}

export default function AdminQuizBankSection({
  activeSubject,
  subjectQuizBanks = [],
  questions = [],
  selectedQuizId,
  setSelectedQuizId,
  setShowQuizModal,
  setEditingQuizBank,
  handleDeleteQuizBank,
  
}) {
  const [showBulkChapters, setShowBulkChapters] = useState(false);
  const [bulkChapterText, setBulkChapterText] = useState("");
  const [savingBulk, setSavingBulk] = useState(false);
  
  if (!activeSubject) return null;
  const handleBulkChapterSave = async () => {
    if (!bulkChapterText.trim()) {
      alert("অনুগ্রহ করে অধ্যায়ের নামগুলো JSON অ্যারে আকারে পেস্ট করুন।");
      return;
    }

    let parsed = [];
    try {
      let cleaned = bulkChapterText.trim();
      if (!cleaned.startsWith("[")) cleaned = `[${cleaned}]`;
      const data = JSON.parse(cleaned);
      parsed = Array.isArray(data) ? data : data.chapters;
      if (!Array.isArray(parsed) || parsed.length === 0) throw new Error();
    } catch {
      alert('ভুল JSON ফরম্যাট! উদাহরণ: ["অধ্যায় ১: ...", "অধ্যায় ২: ..."]');
      return;
    }

    const titles = parsed
      .map((item) =>
        typeof item === "string"
          ? item.trim()
          : String(item.chapter || item.title || "").trim(),
      )
      .filter(Boolean);

    if (titles.length === 0) {
      alert("কোনো বৈধ অধ্যায়ের নাম পাওয়া যায়নি।");
      return;
    }

    setSavingBulk(true);
    try {
      const batch = writeBatch(db);
      titles.forEach((chTitle, i) => {
        // আপনার Firestore কালেকশন "quizBanks"-এ সরাসরি অধ্যায় সেভ হবে
        const ref = doc(collection(db, "quizBanks"));
        batch.set(ref, {
          subjectId: activeSubject.id,
          subjectTitle: activeSubject.title,
          targetClass: activeSubject.targetClass || "",
          chapter: chTitle,
          title: chTitle,
          timeLimit: 30,
          order: subjectQuizBanks.length + i + 1,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();
      alert(`সফলভাবে ${titles.length}টি অধ্যায় যুক্ত হয়েছে!`);
      setBulkChapterText("");
      setShowBulkChapters(false);
    } catch (err) {
      alert("অধ্যায় সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSavingBulk(false);
    }
  };


  const chapterGroupsMap = new Map();

  subjectQuizBanks.forEach((qb) => {
    const chapName = resolveChapterGroupName(qb, activeSubject);
    const qbQuestions = questions.filter((q) => q.quizId === qb.id);

    if (!chapterGroupsMap.has(chapName)) {
      chapterGroupsMap.set(chapName, {
        chapterName: chapName,
        totalQuestions: 0,
        timeLimit: qb.timeLimit || 30,
        banks: [],
      });
    }

    const group = chapterGroupsMap.get(chapName);
    group.totalQuestions += qbQuestions.length;
    group.banks.push({ ...qb, qCount: qbQuestions.length });
  });

  const mergedChapters = Array.from(chapterGroupsMap.values());

  return (
    <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-[#000080] shadow-md overflow-hidden mb-6 text-left">
      <div className="w-full h-1.5 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-blue-100 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 bg-gradient-to-br from-[#000080] to-indigo-900 text-yellow-300 border-b-3 border-red-600 flex items-center justify-center shrink-0 shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="w-5 h-5"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-[#000080] text-yellow-300 text-[11px] font-black px-2.5 py-0.5">
                  {activeSubject.title}
                </span>
                <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  UNIFIED CHAPTER MCQ BANK
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-[#000080] leading-tight">
                অধ্যায়ভিত্তিক সমন্বিত MCQ ব্যাংক ({mergedChapters.length}টি
                অধ্যায়)
              </h3>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                একই অধ্যায়ের সব MCQ প্রশ্ন একসাথে সংরক্ষিত রয়েছে। প্রশ্ন যোগ
                করতে অধ্যায়ে ক্লিক করুন।
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setShowBulkChapters((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black px-4 py-2.5 border-b-2 border-yellow-300 shadow-md cursor-pointer transition-all"
            >
              <span>📋</span>
              <span>সব অধ্যায়  (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowQuizModal(true)}
              className="inline-flex items-center justify-center gap-1 bg-gradient-to-r from-[#000080] to-indigo-800 hover:from-red-600 hover:to-orange-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black px-2 py-2.5 border-b-2 border-yellow-400 shadow-md hover:-translate-y-0.5 transition-all cursor-pointer shrink-0"
            >
              <span className="text-base leading-none">+</span>
              <span>নতুন অধ্যায় / প্রশ্ন ব্যাংক</span>
            </button>
          </div>
        </div>

        {/* একসাথে অনেক অধ্যায় যোগ করার JSON বক্স */}
        {showBulkChapters && (
          <div className="bg-emerald-50/70 border-2 border-emerald-500 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-black text-[#000080]">
                📑 "{activeSubject.title}"-এ একসাথে অনেক অধ্যায় যোগ করুন
                (JSON):
              </span>
              <button
                type="button"
                onClick={() =>
                  setBulkChapterText(
                    `[\n  "অধ্যায় ১: প্রথম অধ্যায়ের নাম",\n  "অধ্যায় ২: দ্বিতীয় অধ্যায়ের নাম",\n  "অধ্যায় ৩: তৃতীয় অধ্যায়ের নাম"\n]`,
                  )
                }
                className="bg-white border border-emerald-400 text-[#000080] text-xs font-extrabold px-2.5 py-1 cursor-pointer"
              >
                ✨ উদাহরণ JSON বসান
              </button>
            </div>

            <textarea
              rows={4}
              value={bulkChapterText}
              onChange={(e) => setBulkChapterText(e.target.value)}
              placeholder={`["অধ্যায় ১: ...", "অধ্যায় ২: ...", "অধ্যায় ৩: ..."]`}
              className="w-full bg-slate-900 text-emerald-300 font-mono text-xs p-3 border-2 border-[#000080] focus:outline-none"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkChapters(false)}
                className="bg-slate-200 text-slate-700 text-xs font-black px-4 py-2 cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                disabled={savingBulk}
                onClick={handleBulkChapterSave}
                className="bg-[#000080] hover:bg-emerald-700 text-yellow-300 hover:text-white text-xs font-black px-2 py-2 border-b-2 border-yellow-400 cursor-pointer transition"
              >
                {savingBulk ? "সংরক্ষণ হচ্ছে..." : "💾 সব অধ্যায় সেভ করুন"}
              </button>
            </div>
          </div>
        )}

        {mergedChapters.length === 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-amber-400 p-8 text-center space-y-3">
            <p className="text-sm font-bold text-slate-700">
              <span className="text-[#000080] font-black">
                "{activeSubject.title}"
              </span>{" "}
              বিষয়ে এখনো কোনো অধ্যায় বা MCQ ব্যাংক তৈরি করা হয়নি।
            </p>
            <button
              type="button"
              onClick={() => setShowQuizModal(true)}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-600 hover:from-[#000080] hover:to-indigo-800 text-white font-black text-xs sm:text-sm px-2 py-2.5 border-b-2 border-yellow-300 shadow-md cursor-pointer transition-all"
            >
              <span>+ প্রথম অধ্যায় তৈরি করুন</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {mergedChapters.map((group, idx) => {
              const isGroupActive = group.banks.some(
                (b) => b.id === selectedQuizId,
              );
              const primaryBank = group.banks.at(0);

              return (
                <div
                  key={group.chapterName}
                  onClick={() =>
                    primaryBank && setSelectedQuizId(primaryBank.id)
                  }
                  className={`group relative overflow-hidden border-2 border-b-4 transition-all duration-300 cursor-pointer flex flex-col justify-between text-left ${
                    isGroupActive
                      ? "bg-gradient-to-br from-[#000080] via-blue-950 to-indigo-950 text-white border-[#000080] border-b-orange-500 shadow-[0_18px_38px_-10px_rgba(0,0,128,0.45)] -translate-y-1"
                      : "bg-white hover:bg-blue-50/40 text-[#000080] border-blue-200 hover:border-[#000080] border-b-[#000080] shadow-sm hover:shadow-lg hover:-translate-y-1"
                  }`}
                >
                  <div className="w-full h-1.5 flex">
                    <div className="flex-1 bg-[#000080]" />
                    <div className="flex-1 bg-yellow-400" />
                    <div className="flex-1 bg-red-600" />
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={`text-xs font-black px-3 py-1 border-b-2 ${
                          isGroupActive
                            ? "bg-yellow-400 text-[#000080] border-red-600"
                            : "bg-[#000080] text-yellow-300 border-orange-500"
                        }`}
                      >
                        📘 অধ্যায় #{idx + 1}
                      </span>

                      <div
                        className="flex items-center gap-2 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span
                          className={`text-xs font-black px-3 py-1 border ${
                            isGroupActive
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
                              : "bg-emerald-50 text-emerald-800 border-emerald-200"
                          }`}
                        >
                          ✅ মোট: {group.totalQuestions}টি MCQ
                        </span>

                        {primaryBank && setEditingQuizBank && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingQuizBank({ ...primaryBank });
                            }}
                            title="অধ্যায় এডিট করুন"
                            className="w-7 h-7 bg-amber-400 hover:bg-amber-300 text-gray-950 flex items-center justify-center text-xs font-bold cursor-pointer transition"
                          >
                            ✏️
                          </button>
                        )}

                        {primaryBank && handleDeleteQuizBank && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteQuizBank(
                                primaryBank.id,
                                group.chapterName,
                              );
                            }}
                            title="অধ্যায় ডিলিট করুন"
                            className="w-7 h-7 bg-red-600 hover:bg-red-500 text-white flex items-center justify-center text-xs font-black cursor-pointer transition"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4
                        className={`text-lg sm:text-xl font-black leading-snug ${
                          isGroupActive ? "text-white" : "text-[#000080]"
                        }`}
                      >
                        {group.chapterName}
                      </h4>
                    </div>

                    <div
                      className={`pt-3 border-t flex items-center justify-between text-xs font-extrabold ${
                        isGroupActive
                          ? "border-white/15 text-amber-200"
                          : "border-slate-100 text-slate-700"
                      }`}
                    >
                      <span>❓ {group.totalQuestions}টি প্রশ্ন সংরক্ষিত</span>
                      <span>⏱ {group.timeLimit} সেকেন্ড/প্রশ্ন</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
