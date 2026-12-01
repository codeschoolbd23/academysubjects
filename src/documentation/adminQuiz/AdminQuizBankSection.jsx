
import { useEffect, useState } from "react";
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
  const [chapterSearch, setChapterSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const CHAPTERS_PER_PAGE = 6; // প্রতি পেজে ৬টি অধ্যায় দেখাবে

  // বিষয় পরিবর্তন বা সার্চ করলে ১ নম্বর পেজে রিসেট হবে
  useEffect(() => {
    setCurrentPage(1);
  }, [activeSubject?.id, chapterSearch]);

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
  function extractChapterOrder(group) {
    // ১. যদি ডাটাবেসে সেভ করা order নম্বর থাকে, তবে সেটি আগে নেবে
    const minOrder = Math.min(
      ...group.banks.map((b) =>
        typeof b.order === "number" ? b.order : Infinity,
      ),
    );
    if (minOrder !== Infinity) return minOrder;

    // ২. নাহলে অধ্যায়ের নাম থেকে বাংলা বা ইংরেজি সংখ্যা বের করবে (যেমন: "অধ্যায় ৪৩" -> 43)
    const bnToEn = {
      "০": "0",
      "১": "1",
      "২": "2",
      "৩": "3",
      "৪": "4",
      "৫": "5",
      "৬": "6",
      "৭": "7",
      "৮": "8",
      "৯": "9",
    };
    const normalized = group.chapterName.replace(
      /[০-৯]/g,
      (d) => bnToEn[d] || d,
    );
    const match = normalized.match(/(\d+)/);
    return match ? parseInt(match, 10) : 999999;
  }

  const mergedChapters = Array.from(chapterGroupsMap.values()).sort((a, b) => {
    const orderA = extractChapterOrder(a);
    const orderB = extractChapterOrder(b);
    if (orderA !== orderB) return orderA - orderB;
    return a.chapterName.localeCompare(b.chapterName, "bn");
  });
  // সার্চ অনুযায়ী অধ্যায় ফিল্টার করা
  const filteredChapters = mergedChapters.filter((g) =>
    g.chapterName.toLowerCase().includes(chapterSearch.trim().toLowerCase()),
  );

  // প্যাজিনেশন হিসাব
  const totalPages = Math.max(
    1,
    Math.ceil(filteredChapters.length / CHAPTERS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * CHAPTERS_PER_PAGE;
  const paginatedChapters = filteredChapters.slice(
    startIndex,
    startIndex + CHAPTERS_PER_PAGE,
  );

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
              <span>সব অধ্যায় (JSON)</span>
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
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-600 hover:from-[#000080] hover:to-indigo-800 text-white font-black text-xs sm:text-sm px-5 py-2.5 border-b-2 border-yellow-300 shadow-md cursor-pointer transition-all"
            >
              <span>+ প্রথম অধ্যায় তৈরি করুন</span>
            </button>
          </div>
        ) : (
          <>
            {/* অধ্যায় সার্চ বার ও পরিসংখ্যান */}
            {mergedChapters.length > CHAPTERS_PER_PAGE && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200 p-2.5">
                <input
                  type="text"
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  placeholder="🔍 অধ্যায়ের নাম বা নম্বর লিখে খুঁজুন (যেমন: অধ্যায় ১২)..."
                  className="w-full sm:w-80 bg-white border border-blue-200 focus:border-[#000080] px-3 py-1.5 text-xs font-bold text-[#000080] focus:outline-none"
                />
                <span className="text-xs font-extrabold text-slate-600 px-1">
                  দেখানো হচ্ছে {startIndex + 1}–
                  {Math.min(
                    startIndex + CHAPTERS_PER_PAGE,
                    filteredChapters.length,
                  )}{" "}
                  (মোট {filteredChapters.length}টি অধ্যায়)
                </span>
              </div>
            )}

            {/* প্রতি পেজে ৪টি করে অধ্যায়ের কার্ড গ্রিড */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {paginatedChapters.map((group, idx) => {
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
                          📘 অধ্যায় #{startIndex + idx + 1}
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
                                setEditingQuizBank(primaryBank);
                              }}
                              title="অধ্যায় এডিট করুন"
                              className="w-7 h-7 bg-amber-400 hover:bg-amber-300 text-[#000080] flex items-center justify-center text-xs font-black cursor-pointer transition"
                            >
                              ✎
                            </button>
                          )}

                          {primaryBank && handleDeleteQuizBank && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteQuizBank(primaryBank.id);
                              }}
                              title="অধ্যায় মুছুন"
                              className="w-7 h-7 bg-red-600 hover:bg-red-500 text-white flex items-center justify-center text-xs font-black cursor-pointer transition"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4
                          className={`text-base sm:text-lg font-black leading-snug ${
                            isGroupActive ? "text-white" : "text-[#000080]"
                          }`}
                        >
                          {group.chapterName}
                        </h4>
                      </div>

                      <div
                        className={`flex items-center justify-between pt-3 border-t text-xs font-bold ${
                          isGroupActive
                            ? "border-white/15 text-blue-200"
                            : "border-slate-100 text-slate-600"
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
            {/* প্যাজিনেশন কন্ট্রোল বার */}
            {totalPages > 1 && (
              <div className="pt-4 border-t border-blue-100 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-extrabold text-slate-500">
                  পেজ {safePage} / {totalPages}
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 text-xs font-black bg-slate-100 hover:bg-blue-100 disabled:opacity-40 text-[#000080] border border-slate-300 cursor-pointer transition"
                  >
                    ← পূর্ববর্তী
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 text-xs font-black border-b-2 cursor-pointer transition ${
                          safePage === pageNum
                            ? "bg-[#000080] text-yellow-300 border-red-600 shadow-xs"
                            : "bg-white hover:bg-blue-50 text-[#000080] border-slate-300"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ),
                  )}
                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="px-3 py-1.5 text-xs font-black bg-[#000080] hover:bg-red-600 disabled:opacity-40 text-yellow-300 hover:text-white border-b-2 border-yellow-400 cursor-pointer transition"
                  >
                    পরবর্তী →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
