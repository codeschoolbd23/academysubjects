import { useNavigate } from "react-router-dom";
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
    (sub.includes("রসায়ন") || sub.includes("chemistry")) &&
    (title.includes("block") || title.includes("মৌল"))
  ) {
    return "রসায়ন ১ম পত্র — ৩য় অধ্যায় (মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন)";
  }
  return qb.title || "সাধারণ অধ্যায়";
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
  const navigate = useNavigate();
  const [chapterSearch, setChapterSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showBulkChapters, setShowBulkChapters] = useState(false);
  const [bulkChapterText, setBulkChapterText] = useState("");
  const [savingBulk, setSavingBulk] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
    setChapterSearch("");
  }, [activeSubject?.id]);

  if (!activeSubject) return null;

  const groupedMap = new Map();
  subjectQuizBanks.forEach((qb) => {
    const chName = resolveChapterGroupName(qb, activeSubject);
    if (!groupedMap.has(chName)) {
      groupedMap.set(chName, {
        chapterName: chName,
        banks: [],
        totalQuestions: 0,
        timeLimit: qb.timeLimit || 30,
      });
    }
    const entry = groupedMap.get(chName);
    entry.banks.push(qb);
    entry.totalQuestions += questions.filter((q) => q.quizId === qb.id).length;
  });

  const mergedChapters = Array.from(groupedMap.values()).filter((g) =>
    g.chapterName.toLowerCase().includes(chapterSearch.trim().toLowerCase()),
  );

  const perPage = 1;
  const totalPages = Math.max(1, Math.ceil(mergedChapters.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedChapters = mergedChapters.slice(
    (safePage - 1) * perPage,
    safePage * perPage,
  );

  const handleBulkChapterSave = async () => {
    try {
      const parsed = JSON.parse(bulkChapterText);
      if (!Array.isArray(parsed) || parsed.length === 0) return;
      setSavingBulk(true);
      const batch = writeBatch(db);
      parsed.forEach((item, idx) => {
        const chTitle =
          typeof item === "string" ? item : item.chapter || item.title;
        if (!chTitle) return;
        const ref = doc(collection(db, "quizBanks"));
        batch.set(ref, {
          subjectId: activeSubject.id,
          title: chTitle,
          chapter: chTitle,
          timeLimit: 30,
          order: subjectQuizBanks.length + idx + 1,
          createdAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setBulkChapterText("");
      setShowBulkChapters(false);
    } catch (e) {
      alert("JSON format error");
    } finally {
      setSavingBulk(false);
    }
  };

  return (
    <div className="m-0 flex h-full flex-1 flex-col justify-between overflow-hidden border-0 bg-transparent p-0 text-left shadow-none">
      <div className="flex h-full flex-1 flex-col justify-between space-y-1.5 bg-transparent p-0">
        <div className="flex flex-col flex-row items-center justify-between gap-1.5 bg-transparent pb-1">
          <div className="flex min-w-0 flex-wrap items-center gap-1 bg-transparent">
            <h3 className="shrink-0 text-sm text-xs font-black whitespace-nowrap">
              MCQ ({mergedChapters.length}টি অধ্যায়)
            </h3>
            <input
              type="text"
              value={chapterSearch}
              onChange={(e) => setChapterSearch(e.target.value)}
              placeholder="🔍 অধ্যায়..."
              className="h-7 w-20 rounded-md border px-2 text-[10.5px] font-bold focus:outline-none xl:w-24"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1 bg-transparent">
            <button
              type="button"
              onClick={() => setShowBulkChapters((p) => !p)}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-1.5 text-[10px] font-black whitespace-nowrap"
            >
              <span>📋</span>
              <span>সব অধ্যায় (JSON)</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/add-chapter")}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-1.5 text-[10px] font-black whitespace-nowrap"
            >
              <span>+</span>
              <span>নতুন অধ্যায়</span>
            </button>
          </div>
        </div>

        {showBulkChapters && (
          <div className="bg-base-100 border-primary/15 space-y-1.5 rounded-2xl border-2 p-1.5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-1 bg-transparent">
              <span className="text-xs font-black">
                📑 "{activeSubject.title}"-এ JSON অধ্যায়:
              </span>
              <button
                type="button"
                onClick={() =>
                  setBulkChapterText(
                    '[\n  "অধ্যায় ১: নাম",\n  "অধ্যায় ২: নাম"\n]',
                  )
                }
                className="border px-1.5 py-0.5 text-xs font-extrabold"
              >
                ✨ উদাহরণ JSON
              </button>
            </div>
            <textarea
              rows={3}
              value={bulkChapterText}
              onChange={(e) => setBulkChapterText(e.target.value)}
              className="w-full border-2 p-1 font-mono text-xs focus:outline-none"
            />
            <div className="flex justify-end gap-1 bg-transparent">
              <button
                type="button"
                onClick={() => setShowBulkChapters(false)}
                className="px-1.5 py-0.5 text-xs font-black"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                disabled={savingBulk}
                onClick={handleBulkChapterSave}
                className="btn btn-xs btn-outline btn-primary rounded-lg rounded-xl border px-1.5 py-0.5 text-xs font-black font-extrabold shadow-xs transition-all duration-200 active:scale-[0.99]"
              >
                {savingBulk ? "সেভ হচ্ছে..." : "💾 সেভ করুন"}
              </button>
            </div>
          </div>
        )}

        {mergedChapters.length === 0 ? (
          <div className="bg-base-100 border-primary/15 space-y-1.5 rounded-2xl border-2 border-dashed p-2 text-center shadow-sm">
            <p className="text-xs font-bold">
              "{activeSubject.title}" বিষয়ে কোনো অধ্যায় নেই।
            </p>
            <button
              type="button"
              onClick={() => navigate("/admin/add-chapter")}
              className="px-2.5 py-1 text-xs font-black"
            >
              + প্রথম অধ্যায় তৈরি করুন
            </button>
          </div>
        ) : (
          <>
            <div className="grid flex-1 grid-cols-1 gap-1.5 bg-transparent">
              {paginatedChapters.map((group) => {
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
                    className={`overflow-hidden border-2 border-b-4 text-left transition-all ${isGroupActive ? " shadow-md" : " shadow-sm "}`}
                  >
                    <div className="flex h-1.5 w-full bg-transparent">
                      <div className="flex-1 bg-transparent" />
                      <div className="flex-1 bg-transparent" />
                      <div className="flex-1 bg-transparent" />
                    </div>
                    <div className="space-y-1 bg-transparent p-2">
                      <div
                        className="flex w-full items-center justify-between gap-1 bg-transparent"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span
                          className={`inline-flex h-7 items-center border px-2 text-xs font-black ${isGroupActive ? " " : " "}`}
                        >
                          {group.totalQuestions} MCQ
                        </span>
                        <div className="flex items-center gap-1 bg-transparent">
                          {primaryBank && setEditingQuizBank && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingQuizBank(primaryBank);
                                navigate("/admin/edit-chapter");
                              }}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center text-xs font-black"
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
                              className="btn btn-xs btn-error delete-btn-red flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-xs font-black text-white"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>
                      <h4
                        className={`line-clamp-1 text-sm text-xs font-black ${isGroupActive ? "" : ""}`}
                      >
                        {group.chapterName}
                      </h4>
                      <div
                        className={`flex items-center justify-between text-[11px] font-bold ${isGroupActive ? "" : ""}`}
                      >
                        <span>{group.totalQuestions}টি</span>
                        <span>⏱ {group.timeLimit}s</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center gap-1 bg-transparent pt-1">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="border px-2 py-1 text-xs font-black disabled:opacity-40"
                >
                  পূর্ববর্তী
                </button>
                {Array.from(
                  { length: Math.min(7, totalPages) },
                  (_, idx) => idx + 1,
                ).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-7 min-w-7 px-1.5 text-xs font-black ${safePage === pageNum ? " " : "border "}`}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="px-2 py-1 text-xs font-black disabled:opacity-40"
                >
                  পরবর্তী
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
