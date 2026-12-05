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
  const CHAPTERS_PER_PAGE = 4; // প্রতি পেজে ৬টি অধ্যায় দেখাবে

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
    <div className="mb-6 overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-[#000080] bg-white text-left shadow-md">
      <div className="flex h-1.5 w-full">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 border-b-2 border-blue-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-3 border-red-600 bg-gradient-to-br from-[#000080] to-indigo-900 text-yellow-300 shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="h-5 w-5"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>

            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="bg-[#000080] px-2.5 py-0.5 text-[11px] font-black text-yellow-300">
                  {activeSubject.title}
                </span>
                <span className="text-[11px] font-extrabold tracking-widest text-slate-400 uppercase">
                  UNIFIED CHAPTER MCQ BANK
                </span>
              </div>
              <h3 className="text-lg leading-tight font-black text-[#000080] sm:text-xl">
                অধ্যায়ভিত্তিক সমন্বিত MCQ ব্যাংক ({mergedChapters.length}টি অধ্যায়)
              </h3>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                একই অধ্যায়ের সব MCQ প্রশ্ন একসাথে সংরক্ষিত রয়েছে। প্রশ্ন যোগ করতে
                অধ্যায়ে ক্লিক করুন।
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setShowBulkChapters((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1 border-b-2 border-yellow-300 bg-emerald-600 px-4 py-2.5 text-xs font-black text-white shadow-md transition-all hover:bg-emerald-700 sm:text-sm"
            >
              <span>📋</span>
              <span>সব অধ্যায় (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowQuizModal(true)}
              className="inline-flex shrink-0 items-center justify-center gap-1 border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] to-indigo-800 px-2 py-2.5 text-xs font-black text-yellow-300 shadow-md transition-all hover:-translate-y-0.5 hover:from-red-600 hover:to-orange-600 hover:text-white sm:text-sm"
            >
              <span className="text-base leading-none">+</span>
              <span>নতুন অধ্যায় / প্রশ্ন ব্যাংক</span>
            </button>
          </div>
        </div>

        {/* একসাথে অনেক অধ্যায় যোগ করার JSON বক্স */}
        {showBulkChapters && (
          <div className="space-y-3 border-2 border-emerald-500 bg-emerald-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-[#000080] sm:text-sm">
                📑 "{activeSubject.title}"-এ একসাথে অনেক অধ্যায় যোগ করুন (JSON):
              </span>
              <button
                type="button"
                onClick={() =>
                  setBulkChapterText(
                    `[\n  "অধ্যায় ১: প্রথম অধ্যায়ের নাম",\n  "অধ্যায় ২: দ্বিতীয় অধ্যায়ের নাম",\n  "অধ্যায় ৩: তৃতীয় অধ্যায়ের নাম"\n]`,
                  )
                }
                className="border border-emerald-400 bg-white px-2.5 py-1 text-xs font-extrabold text-[#000080]"
              >
                ✨ উদাহরণ JSON বসান
              </button>
            </div>

            <textarea
              rows={4}
              value={bulkChapterText}
              onChange={(e) => setBulkChapterText(e.target.value)}
              placeholder={`["অধ্যায় ১: ...", "অধ্যায় ২: ...", "অধ্যায় ৩: ..."]`}
              className="w-full border-2 border-[#000080] bg-slate-900 p-3 font-mono text-xs text-emerald-300 focus:outline-none"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkChapters(false)}
                className="bg-slate-200 px-4 py-2 text-xs font-black text-slate-700"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                disabled={savingBulk}
                onClick={handleBulkChapterSave}
                className="border-b-2 border-yellow-400 bg-[#000080] px-2 py-2 text-xs font-black text-yellow-300 transition hover:bg-emerald-700 hover:text-white"
              >
                {savingBulk ? "সংরক্ষণ হচ্ছে..." : "💾 সব অধ্যায় সেভ করুন"}
              </button>
            </div>
          </div>
        )}
        {mergedChapters.length === 0 ? (
          <div className="space-y-3 border-2 border-dashed border-amber-400 bg-slate-50 p-8 text-center">
            <p className="text-sm font-bold text-slate-700">
              <span className="font-black text-[#000080]">
                "{activeSubject.title}"
              </span>{" "}
              বিষয়ে এখনো কোনো অধ্যায় বা MCQ ব্যাংক তৈরি করা হয়নি।
            </p>
            <button
              type="button"
              onClick={() => setShowQuizModal(true)}
              className="inline-flex items-center gap-2 border-b-2 border-yellow-300 bg-linear-to-r from-orange-500 to-red-600 px-5 py-2.5 text-xs font-black text-white shadow-md transition-all hover:from-[#000080] hover:to-indigo-800 sm:text-sm"
            >
              <span>+ প্রথম অধ্যায় তৈরি করুন</span>
            </button>
          </div>
        ) : (
          <>
            {/* অধ্যায় সার্চ বার ও পরিসংখ্যান */}
            {mergedChapters.length > CHAPTERS_PER_PAGE && (
              <div className="flex flex-col justify-between gap-2 border border-slate-200 bg-slate-50 p-2.5 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  placeholder="🔍 অধ্যায়ের নাম বা নম্বর লিখে খুঁজুন (যেমন: অধ্যায় ১২)..."
                  className="w-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:w-80"
                />
                <span className="px-1 text-xs font-extrabold text-slate-600">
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
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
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
                    className={`group relative flex flex-col justify-between overflow-hidden border-2 border-b-4 text-left transition-all duration-300 ${
                      isGroupActive
                        ? "-translate-y-1 border-[#000080] border-b-orange-500 bg-gradient-to-br from-[#000080] via-blue-950 to-indigo-950 text-white shadow-[0_18px_38px_-10px_rgba(0,0,128,0.45)]"
                        : "border-blue-200 border-b-[#000080] bg-white text-[#000080] shadow-sm hover:-translate-y-1 hover:border-[#000080] hover:bg-blue-50/40 hover:shadow-lg"
                    }`}
                  >
                    <div className="flex h-1.5 w-full">
                      <div className="flex-1 bg-[#000080]" />
                      <div className="flex-1 bg-yellow-400" />
                      <div className="flex-1 bg-red-600" />
                    </div>

                    <div className="space-y-2 p-2.5 sm:p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`border-b-2 px-3 py-1 text-xs font-black ${
                            isGroupActive
                              ? "border-red-600 bg-yellow-400 text-[#000080]"
                              : "border-orange-500 bg-[#000080] text-yellow-300"
                          }`}
                        >
                          📘 অধ্যায় #{startIndex + idx + 1}
                        </span>

                        <div
                          className="flex shrink-0 items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span
                            className={`border px-3 py-1 text-xs font-black ${
                              isGroupActive
                                ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-300"
                                : "border-emerald-200 bg-emerald-50 text-emerald-800"
                            }`}
                          >
                            ✅ {group.totalQuestions} MCQ
                          </span>

                          {primaryBank && setEditingQuizBank && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingQuizBank(primaryBank);
                              }}
                              title="অধ্যায় এডিট করুন"
                              className="flex h-6 w-6 cursor-pointer items-center justify-center bg-amber-400 text-xs font-black text-[#000080] transition hover:bg-amber-300"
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
                              className="flex h-6 w-6 cursor-pointer items-center justify-center bg-red-600 text-xs font-black text-white transition hover:bg-red-500"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4
                          className={`line-clamp-1 text-xs leading-snug font-black sm:text-sm ${
                            isGroupActive ? "text-white" : "text-[#000080]"
                          }`}
                        >
                          {group.chapterName}
                        </h4>
                      </div>

                      <div
                        className={`flex items-center justify-between border-t pt-1.5 text-[11px] font-bold ${
                          isGroupActive
                            ? "border-white/15 text-blue-200"
                            : "border-slate-100 text-slate-600"
                        }`}
                      >
                        <span>❓ {group.totalQuestions}টি</span>
                        <span>⏱ {group.timeLimit}s</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* প্যাজিনেশন কন্ট্রোল বার */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-blue-100 pt-4">
                <span className="text-xs font-extrabold text-slate-500">
                  পেজ {safePage} / {totalPages}
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-black text-[#000080] transition hover:bg-blue-100 disabled:opacity-40"
                  >
                    ← পূর্ববর্তী
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`h-8 w-8 border-b-2 text-xs font-black transition ${
                          safePage === pageNum
                            ? "border-red-600 bg-[#000080] text-yellow-300 shadow-xs"
                            : "border-slate-300 bg-white text-[#000080] hover:bg-blue-50"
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
                    className="border-b-2 border-yellow-400 bg-[#000080] px-3 py-1.5 text-xs font-black text-yellow-300 transition hover:bg-red-600 hover:text-white disabled:opacity-40"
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
