import { compareChaptersNaturally } from "../../utils/chapterSorter";
import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import {
  collection,
  doc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

const u = (s) =>
  s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) =>
    String.fromCharCode(parseInt(h, 16)),
  );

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
  const [showBulk, setShowBulk] = useState(false);
  const [bulkTxt, setBulkTxt] = useState("");
  const [saving, setSaving] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const portalRef = useRef(null);

  if (!activeSubject) return null;

  const grouped = new Map();
  subjectQuizBanks.forEach((qb) => {
    const name =
      (qb.chapter && qb.chapter.trim()) || qb.title || u("সাধারণ অধ্যায়");
    if (!grouped.has(name))
      grouped.set(name, {
        chapterName: name,
        banks: [],
        totalQuestions: 0,
        timeLimit: qb.timeLimit || 30,
      });
    const entry = grouped.get(name);
    entry.banks.push(qb);
    entry.totalQuestions += questions.filter((q) => q.quizId === qb.id).length;
  });

  const chapters = Array.from(grouped.values()).sort((a, b) =>
    compareChaptersNaturally(a.chapterName, b.chapterName),
  );
  const validBankIds = new Set(subjectQuizBanks.map((b) => b.id));
  const unassignedQs = questions.filter(
    (q) =>
      q.subjectId === activeSubject.id &&
      (!q.quizId || !validBankIds.has(q.quizId)),
  );
  if (unassignedQs.length > 0) {
    chapters.unshift({
      chapterName: u("\�\� \অ\ধ\্\য\া\য় \ছ\া\ড়\া MCQ (\অ\ন\ি\র\্\ধ\া\র\ি\ত)"),
      banks: [
        {
          id: "__UNASSIGNED__",
          chapter: u("\অ\ধ\্\য\া\য় \ছ\া\ড়\া MCQ"),
          title: u("\অ\ধ\্\য\া\য় \ছ\া\ড়\া MCQ"),
          timeLimit: 30,
          isVirtual: true,
        },
      ],
      totalQuestions: unassignedQs.length,
      timeLimit: 30,
    });
  }
  const visible = chapters.filter((g) =>
    g.chapterName.toLowerCase().includes(searchQ.trim().toLowerCase()),
  );
  const selIdx = chapters.findIndex((g) =>
    g.banks.some((b) => b.id === selectedQuizId),
  );
  const selGrp = (selIdx >= 0 ? chapters[selIdx] : chapters[0]) || null;
  const primaryBank = selGrp?.banks[0] || null;
  const chapNum = selIdx >= 0 ? selIdx + 1 : 1;

  const handleDeleteUnassigned = async () => {
    if (!unassignedQs.length) return;
    if (
      !window.confirm(
        unassignedQs.length +
          "টি অধ্যায়বিহীন প্রশ্ন ডাটাবেজ থেকে স্থায়ীভাবে ডিলিট করবেন?",
      )
    )
      return;
    for (let i = 0; i < unassignedQs.length; i += 400) {
      const b = writeBatch(db);
      unassignedQs
        .slice(i, i + 400)
        .forEach((q) => b.delete(doc(db, "quizzes", q.id)));
      await b.commit();
    }
  };

  const saveBulk = async () => {
    try {
      const arr = JSON.parse(bulkTxt);
      if (!Array.isArray(arr) || !arr.length) return;
      setSaving(true);
      const batch = writeBatch(db);
      arr.forEach((it, idx) => {
        const t = typeof it === "string" ? it : it.chapter || it.title;
        if (t)
          batch.set(doc(collection(db, "quizBanks")), {
            subjectId: activeSubject.id,
            title: t,
            chapter: t,
            timeLimit: 30,
            order: subjectQuizBanks.length + idx + 1,
            createdAt: serverTimestamp(),
          });
      });
      await batch.commit();
      setBulkTxt("");
      setShowBulk(false);
    } catch {
      alert("JSON format error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col space-y-3 p-3.5 text-left">
      <div className="border-primary/15 flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
        <div className="flex items-center gap-2">
          <span
            style={{
              background:
                "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/70 text-base text-amber-300"
          >
            {u("📑")}
          </span>
          <div>
            <span className="text-secondary text-[10px] font-semibold tracking-widest uppercase">
              CHAPTER & QUIZ BANK ({chapters.length})
            </span>
            <h2 className="text-primary text-sm font-semibold sm:text-base">
              {u("অধ্যায় নির্বাচন করুন")}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowBulk((v) => !v)}
            className="btn btn-xs btn-outline btn-primary rounded-full font-semibold"
          >
            {u("সব অধ্যায় (JSON)")}
          </button>
          <button
            type="button"
            onClick={() => setShowQuizModal(true)}
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="btn btn-xs sm:btn-sm rounded-full border-amber-400/75 px-3 font-semibold text-white"
          >
            {u("+ নতুন অধ্যায়")}
          </button>
        </div>
      </div>
      {showBulk && (
        <div className="border-primary/20 bg-base-100 space-y-2 rounded-2xl border p-3">
          <textarea
            value={bulkTxt}
            onChange={(e) => setBulkTxt(e.target.value)}
            placeholder='["১ম অধ্যায়", "২য় অধ্যায়"]'
            className="textarea textarea-bordered h-20 w-full rounded-xl font-mono text-xs"
          />
          <button
            type="button"
            disabled={saving}
            onClick={saveBulk}
            className="btn btn-xs btn-success w-full rounded-xl font-semibold text-white"
          >
            {saving ? "Saving..." : u("সেভ করুন")}
          </button>
        </div>
      )}
      {chapters.length > 0 ? (
        <div className="space-y-3">
          <div>
            <label className="text-primary/80 mb-1 block text-[11px] font-semibold">
              {u("অধ্যায় ড্রপডাউন থেকে বাছাই করুন")}
            </label>
            <button
              type="button"
              onClick={() => setOpenMenu(true)}
              className="bg-base-100 border-base-300 text-base-content hover:bg-base-200 flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold sm:text-sm"
            >
              <span className="truncate">
                {selGrp
                  ? `${chapNum}. ${selGrp.chapterName} (${selGrp.totalQuestions} MCQ)`
                  : u("অধ্যায় বাছাই করুন")}
              </span>
              <span className="text-primary">▼</span>
            </button>
            {openMenu &&
              createPortal(
                <div
                  className="fixed inset-0 z-[9998] bg-black/35 backdrop-blur-[1px]"
                  onClick={() => setOpenMenu(false)}
                >
                  <div
                    ref={portalRef}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-base-100 border-base-300 fixed inset-x-3 top-20 z-[9999] mx-auto max-w-7xl overflow-hidden rounded-2xl border shadow-2xl sm:inset-x-6 lg:inset-x-10"
                  >
                    <div className="bg-base-200 border-base-300 flex items-center gap-2 border-b p-3">
                      <input
                        type="text"
                        value={searchQ}
                        onChange={(e) => setSearchQ(e.target.value)}
                        placeholder={u("🔍 অধ্যায়ের নাম খুঁজুন...")}
                        className="input input-sm bg-base-100 text-base-content border-base-300 flex-1 rounded-xl border font-bold"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setOpenMenu(false)}
                        className="btn btn-sm btn-circle btn-ghost font-semibold"
                      >
                        {u("✕")}
                      </button>
                    </div>
                    <div className="mp-sleek-scroll bg-base-100 grid max-h-[70vh] grid-cols-1 gap-2.5 overflow-y-auto p-3 sm:grid-cols-2 lg:grid-cols-3">
                      {visible.map((grp, i) => {
                        const realIdx =
                          chapters.findIndex(
                            (x) => x.chapterName === grp.chapterName,
                          ) + 1;
                        const bank = grp.banks[0];
                        const firstId = bank?.id || "";
                        const picked = firstId === primaryBank?.id;
                        return (
                          <div
                            key={firstId || i}
                            onClick={() => {
                              setSelectedQuizId(firstId);
                              setOpenMenu(false);
                              setSearchQ("");
                            }}
                            className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 transition-colors ${picked ? "border-primary bg-primary/10" : "border-base-300 bg-base-100 hover:bg-base-200"}`}
                          >
                            <span className="text-base-content min-w-0 flex-1 truncate text-xs font-semibold">
                              {picked ? "✓ " : ""}
                              {realIdx}. {grp.chapterName}
                            </span>
                            <span className="badge badge-warning badge-xs text-neutral shrink-0 font-semibold">
                              {grp.totalQuestions} MCQ
                            </span>
                            {bank && bank.isVirtual && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteUnassigned();
                                }}
                                title="সব ডিলিট করুন"
                                className="btn btn-xs btn-circle btn-error text-white"
                              >
                                ✕
                              </button>
                            )}
                            {bank && !bank.isVirtual && (
                              <div
                                className="flex shrink-0 items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenu(false);
                                    setEditingQuizBank({ ...bank });
                                  }}
                                  className="btn btn-xs btn-circle border-base-300 bg-base-200"
                                >
                                  {u("✏️")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteQuizBank(bank.id)}
                                  className="btn btn-xs btn-circle btn-error text-white"
                                >
                                  {u("✕")}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>,
                document.body,
              )}
          </div>
          {selGrp && primaryBank && !primaryBank.isVirtual && (
            <div className="border-base-300 bg-base-100 flex items-center justify-between gap-2 rounded-xl border p-2.5">
              <div className="min-w-0">
                <div className="text-primary truncate text-xs font-semibold sm:text-sm">
                  {selGrp.chapterName}
                </div>
                <span className="badge badge-warning badge-xs text-neutral font-semibold">
                  {selGrp.totalQuestions} MCQ • {selGrp.timeLimit}s
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditingQuizBank({ ...primaryBank })}
                  className="btn btn-xs btn-circle border-base-300 bg-base-200"
                >
                  {u("✏️")}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteQuizBank(primaryBank.id)}
                  className="btn btn-xs btn-circle btn-error text-white"
                >
                  {u("✕")}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowQuizModal(true)}
          className="btn btn-xs btn-warning text-neutral w-full rounded-xl font-semibold"
        >
          {u("+ প্রথম অধ্যায় যোগ করুন")}
        </button>
      )}
    </div>
  );
}
