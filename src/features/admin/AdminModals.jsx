import { useState } from "react";
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../firebase";
import { CLASS_OPTIONS } from "../../utils/classes";

export default function AdminModals({
  showSubjectModal,
  onCloseSubjectModal,
  showQuizModal,
  onCloseQuizModal,
  selectedSubjectId,
  onQuizCreated,
}) {
  const [subjectAddMode, setSubjectAddMode] = useState("single");
  const [bulkSubjectsInput, setBulkSubjectsInput] = useState("");
  const [selectedSubClasses, setSelectedSubClasses] = useState([]);
  const [newSubTitle, setNewSubTitle] = useState("");
  const [newSubSubtitle, setNewSubSubtitle] = useState("");
  const [newSubBadge, setNewSubBadge] = useState("");

  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [newQuizTime, setNewQuizTime] = useState(30);
  const [isSaving, setIsSaving] = useState(false);

  const toggleSubClassOption = (clsOption) => {
    setSelectedSubClasses((prev) =>
      prev.includes(clsOption)
        ? prev.filter((item) => item !== clsOption)
        : [...prev, clsOption],
    );
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    const finalClasses =
      selectedSubClasses.length > 0 ? selectedSubClasses : ["all"];
    const joinedClassString = finalClasses.join(", ");

    if (subjectAddMode === "single") {
      if (!newSubTitle.trim()) return;
      setIsSaving(true);
      try {
        await addDoc(collection(db, "subjects"), {
          title: newSubTitle.trim(),
          subtitle: newSubSubtitle.trim(),
          badge:
            newSubBadge.trim() || newSubTitle.trim().charAt(0).toUpperCase(),
          targetClass: joinedClassString,
          targetClasses: finalClasses,
          createdAt: serverTimestamp(),
        });
        setNewSubTitle("");
        setNewSubSubtitle("");
        setNewSubBadge("");
        setSelectedSubClasses([]);
        onCloseSubjectModal();
      } catch (err) {
        alert("বিষয় তৈরি করতে সমস্যা হয়েছে: " + err.message);
      } finally {
        setIsSaving(false);
      }
      return;
    }

    if (!bulkSubjectsInput.trim()) {
      alert("অনুগ্রহ করে বিষয়ের নামগুলো লিখুন বা JSON পেস্ট করুন।");
      return;
    }

    let itemsToSave = [];
    const raw = bulkSubjectsInput.trim();

    if (raw.startsWith("[") || raw.startsWith("{")) {
      try {
        const cleaned = raw.startsWith("[") ? raw : `[${raw}]`;
        const parsed = JSON.parse(cleaned);
        itemsToSave = parsed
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
        alert("JSON ফরম্যাট সঠিক নয়! 'স্যাম্পল JSON' বাটনে ক্লিক করে দেখে নিন।");
        return;
      }
    } else {
      itemsToSave = raw
        .split("\n")
        .map((line) => line.replace(/^[০-৯0-9]+[.)-]?\s*/, "").trim())
        .filter(Boolean)
        .map((title) => ({ title, subtitle: "", badge: "" }));
    }

    if (itemsToSave.length === 0) {
      alert("কোনো বৈধ বিষয়ের নাম পাওয়া যায়নি।");
      return;
    }

    setIsSaving(true);
    try {
      const batch = writeBatch(db);
      itemsToSave.forEach((sub) => {
        const ref = doc(collection(db, "subjects"));
        batch.set(ref, {
          title: sub.title,
          subtitle: sub.subtitle || "",
          badge: sub.badge || sub.title.charAt(0).toUpperCase(),
          targetClass: joinedClassString,
          targetClasses: finalClasses,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();
      alert(`সফলভাবে ${itemsToSave.length}টি বিষয় যুক্ত হয়েছে!`);
      setBulkSubjectsInput("");
      setSelectedSubClasses([]);
      onCloseSubjectModal();
    } catch (err) {
      alert("বিষয়গুলো সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateQuizBank = async (e) => {
    e.preventDefault();
    if (!newQuizTitle.trim() || !selectedSubjectId) return;
    setIsSaving(true);
    try {
      const docRef = await addDoc(collection(db, "quizBanks"), {
        subjectId: selectedSubjectId,
        title: newQuizTitle.trim(),
        timeLimit: Number(newQuizTime) || 30,
        createdAt: serverTimestamp(),
      });
      onQuizCreated(docRef.id);
      setNewQuizTitle("");
      setNewQuizTime(30);
      onCloseQuizModal();
    } catch (err) {
      alert("কুইজ সেট তৈরি করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <>
      {showSubjectModal && (
        <div className="w-full max-w-4xl mx-auto px-2 py-3 bg-transparent">
          <div className="max-h-[92vh] w-full overflow-y-auto rounded-2xl border-2  p-2 shadow-2xl sm:p-2.5 bg-transparent">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 pb-3 bg-transparent">
              <h3 className="text-base font-black  sm:text-lg">
                {subjectAddMode === "single"
                  ? "📘 নতুন বিষয় যোগ করুন"
                  : "📚 একসাথে একাধিক বিষয় (Multi-Subject)"}
              </h3>

              <div className="flex items-center gap-1 rounded-xl p-1 bg-transparent">
                <button
                  type="button"
                  onClick={() => setSubjectAddMode("single")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                    subjectAddMode === "single"
                      ? "  border    shadow-2xs"
                      : " "
                  }`}
                >
                  একক বিষয়
                </button>
                <button
                  type="button"
                  onClick={() => setSubjectAddMode("multi")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                    subjectAddMode === "multi"
                      ? "  shadow-2xs"
                      : " "
                  }`}
                >
                  + মাল্টি-সাবজেক্ট
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateSubject} className="space-y-1.5">
              {subjectAddMode === "single" ? (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-bold ">
                      বিষয়ের নাম (বাংলায়) *
                    </label>
                    <input
                      type="text"
                      value={newSubTitle}
                      onChange={(e) => setNewSubTitle(e.target.value)}
                      placeholder="যেমন: জীববিজ্ঞান"
                      required
                      className="w-full rounded-xl  p-2.5 text-sm font-semibold focus:ring-2  focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 bg-transparent">
                    <div>
                      <label className="mb-1 block text-xs font-bold ">
                        ইংরেজি নাম (Subtitle)
                      </label>
                      <input
                        type="text"
                        value={newSubSubtitle}
                        onChange={(e) => setNewSubSubtitle(e.target.value)}
                        placeholder="যেমন: Biology"
                        className="w-full rounded-xl  p-2.5 text-sm font-semibold focus:ring-2  focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold ">
                        শর্ট ব্যাজ (১-২ অক্ষর)
                      </label>
                      <input
                        type="text"
                        maxLength={2}
                        value={newSubBadge}
                        onChange={(e) => setNewSubBadge(e.target.value)}
                        placeholder="যেমন: B"
                        className="w-full rounded-xl  p-2.5 text-sm font-semibold focus:ring-2  focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-2 bg-transparent">
                  <div className="flex items-center justify-between gap-2 bg-transparent">
                    <label className="block text-xs font-extrabold ">
                      প্রতি লাইনে একটি বিষয়ের নাম লিখুন অথবা JSON পেস্ট করুন *
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setBulkSubjectsInput(
                          `[\n  { "title": "বাংলা ভাষা ও সাহিত্য", "subtitle": "Bangla", "badge": "বা" },\n  { "title": "English Language", "subtitle": "English", "badge": "EN" },\n  { "title": "সাধারণ বিজ্ঞান", "subtitle": "General Science", "badge": "SC" },\n  { "title": "কম্পিউটার ও তথ্যপ্রযুক্তি (ICT)", "subtitle": "ICT", "badge": "IC" }\n]`,
                        )
                      }
                      className="rounded-lg border   px-2.5 py-1 text-[11px] font-black  "
                    >
                      ✨ স্যাম্পল JSON বসান
                    </button>
                  </div>

                  <textarea
                    rows={5}
                    value={bulkSubjectsInput}
                    onChange={(e) => setBulkSubjectsInput(e.target.value)}
                    placeholder={`উদাহরণ ১ (প্রতি লাইনে একটি নাম):\nবাংলা ভাষা ও সাহিত্য\nEnglish Language\nসাধারণ বিজ্ঞান\n\nউদাহরণ ২ (JSON ফরম্যাট):\n[{"title": "বাংলা", "subtitle": "Bangla", "badge": "বা"}]`}
                    className="w-full rounded-xl border   p-3 font-mono text-xs  focus:outline-none"
                  />
                </div>
              )}

              <div className="space-y-1.5 bg-transparent">
                <label className="block text-xs font-extrabold ">
                  🎯 কোন কোন শ্রেণি বা জব সেক্টরের জন্য? (একাধিক সিলেক্ট করতে ক্লিক
                  করুন)
                </label>

                <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-xl border  p-2.5 bg-transparent">
                  {["all", ...CLASS_OPTIONS].map((cls) => {
                    const label = cls === "all" ? "সকল শ্রেণি (All)" : cls;
                    const isSelected = selectedSubClasses.includes(cls);
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => toggleSubClassOption(cls)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold transition ${
                          isSelected
                            ? "   border    shadow-2xs"
                            : "   "
                        }`}
                      >
                        {isSelected ? "✓ " : "+ "}
                        {label}
                      </button>
                    );
                  })}
                </div>

                {selectedSubClasses.length > 0 && (
                  <p className="text-[11px] font-bold ">
                    নির্বাচিত ({selectedSubClasses.length}টি):{" "}
                    {selectedSubClasses.join(" • ")}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 bg-transparent">
                <button
                  type="button"
                  onClick={onCloseSubjectModal}
                  className="px-2 py-2 font-bold sm: transition-all duration-200      shadow-xs border  rounded-xl text-xs"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className=" px-2.5 py-2 font-black transition  sm: transition-all duration-200      shadow-xs border  rounded-xl text-xs"
                >
                  {isSaving
                    ? "সেভ হচ্ছে..."
                    : subjectAddMode === "multi"
                      ? "💾 সব বিষয় একসাথে তৈরি করুন"
                      : "বিষয় তৈরি করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showQuizModal && (
        <div className="w-full max-w-4xl mx-auto px-2 py-3 bg-transparent">
          <div className="w-full rounded-2xl border  p-2.5 shadow-xl bg-transparent">
            <h3 className="mb-1 text-lg font-semibold ">
              নতুন কুইজ সেট তৈরি করুন
            </h3>
            <p className="mb-1.5 text-xs ">
              নির্বাচিত বিষয়ের অধীনে নতুন অধ্যায় বা মডেল টেস্ট সেট যোগ করুন।
            </p>

            <form onSubmit={handleCreateQuizBank} className="space-y-2">
              <div>
                <label className="mb-1 block text-xs font-semibold ">
                  কুইজ সেটের নাম *
                </label>
                <input
                  type="text"
                  value={newQuizTitle}
                  onChange={(e) => setNewQuizTitle(e.target.value)}
                  placeholder="যেমন: অধ্যায় ১ - ভৌত জগৎ ও পরিমাপ"
                  required
                  className="w-full rounded-xl  p-2.5 text-sm focus:ring-2  focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold ">
                  প্রতি প্রশ্নের সময়সীমা (সেকেন্ড) *
                </label>
                <input
                  type="number"
                  min="5"
                  max="300"
                  value={newQuizTime}
                  onChange={(e) => setNewQuizTime(e.target.value)}
                  required
                  className="w-full rounded-xl  p-2.5 text-sm focus:ring-2  focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 bg-transparent">
                <button
                  type="button"
                  onClick={onCloseQuizModal}
                  className="px-2 py-2 transition-all duration-200      shadow-xs border  rounded-xl text-xs"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-2.5 py-2 font-semibold transition-all duration-200      shadow-xs border  rounded-xl text-xs"
                >
                  {isSaving ? "তৈরি হচ্ছে..." : "কুইজ সেট তৈরি করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
