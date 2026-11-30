import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  writeBatch,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

const JOB_SECTOR_OPTIONS = [
  { id: "bcs", label: "🏛️ বিসিএস (BCS)" },
  { id: "bank", label: "🏦 ব্যাংক জব (Bank)" },
  { id: "primary", label: "🏫 প্রাইমারি শিক্ষক (Primary)" },
  { id: "ntrca", label: "🎓 NTRCA নিবন্ধন" },
  { id: "gk", label: "📰 সাম্প্রতিক ও সাধারণ জ্ঞান" },
];

export default function AdminJobManagerSection({ allQuestions = [] }) {
  const [jobSubjects, setJobSubjects] = useState([]);
  const [selectedJobSub, setSelectedJobSub] = useState(null);

  // নতুন জব বিষয় যোগ করার স্টেট
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("bcs");
  const [newTopics, setNewTopics] = useState("");
  const [savingSub, setSavingSub] = useState(false);

  // JSON প্রশ্ন আপলোড স্টেট
  const [jsonText, setJsonText] = useState("");
  const [uploadingQ, setUploadingQ] = useState(false);

  // Firestore থেকে অ্যাডমিনের যোগ করা জব বিষয়গুলো লোড করা
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "jobSubjects"), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setJobSubjects(list);
      if (!selectedJobSub && list.length > 0) {
        setSelectedJobSub(list);
      }
    });
    return () => unsub();
  }, []);

  // ১. নতুন জব বিষয় যুক্ত করা
  const handleAddJobSubject = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      alert("অনুগ্রহ করে জব বিষয়ের নাম লিখুন।");
      return;
    }

    setSavingSub(true);
    try {
      const docRef = await addDoc(collection(db, "jobSubjects"), {
        title: newTitle.trim(),
        category: newCategory,
        topics: newTopics.trim() || "মডেল টেস্ট ও গুরুত্বপূর্ণ প্রশ্ন ব্যাংক",
        createdAt: serverTimestamp(),
      });
      setSelectedJobSub({
        id: docRef.id,
        title: newTitle.trim(),
        category: newCategory,
      });
      setNewTitle("");
      setNewTopics("");
      alert("নতুন জব বিষয় সফলভাবে যুক্ত হয়েছে!");
    } catch (err) {
      alert("বিষয় যুক্ত করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSavingSub(false);
    }
  };

  // ২. জব বিষয় ডিলিট করা
  const handleDeleteJobSubject = async (sub) => {
    if (!window.confirm(`আপনি কি "${sub.title}" জব বিষয়টি মুছে ফেলতে চান?`))
      return;
    try {
      await deleteDoc(doc(db, "jobSubjects", sub.id));
      if (selectedJobSub?.id === sub.id) setSelectedJobSub(null);
    } catch (err) {
      alert("ডিলিট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // ৩. নির্বাচিত জব বিষয়ে একসাথে অনেক MCQ প্রশ্ন আপলোড করা
  const handleUploadJobQuestions = async () => {
    if (!selectedJobSub) {
      alert("প্রথমে নিচ থেকে একটি জব বিষয় নির্বাচন করুন।");
      return;
    }
    if (!jsonText.trim()) {
      alert("অনুগ্রহ করে JSON প্রশ্ন পেস্ট করুন।");
      return;
    }

    let parsed = [];
    try {
      parsed = JSON.parse(jsonText.trim());
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error("Invalid");
      }
    } catch {
      alert("JSON ফরম্যাট সঠিক নয়! অনুগ্রহ করে কমা ও ব্র্যাকেট চেক করুন।");
      return;
    }

    setUploadingQ(true);
    try {
      const chunkSize = 400;
      for (let i = 0; i < parsed.length; i += chunkSize) {
        const batch = writeBatch(db);
        parsed.slice(i, i + chunkSize).forEach((item) => {
          const ref = doc(collection(db, "quizzes"));
          const ansIdx = Number(item.answer ?? item.correctAnswer ?? 0);

          batch.set(ref, {
            isJobExam: true,
            jobCategory: selectedJobSub.category,
            jobSubjectId: selectedJobSub.id,
            subjectTitle: selectedJobSub.title,
            chapter: selectedJobSub.title,
            question: String(item.question || ""),
            options: Array.isArray(item.options)
              ? item.options.map(String)
              : [],
            answer: isNaN(ansIdx) ? 0 : ansIdx,
            correctAnswer: isNaN(ansIdx) ? 0 : ansIdx,
            createdAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }

      alert(
        `সফলভাবে ${parsed.length}টি জব MCQ প্রশ্ন "${selectedJobSub.title}"-এ যুক্ত হয়েছে!`,
      );
      setJsonText("");
    } catch (err) {
      alert("প্রশ্ন আপলোড করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setUploadingQ(false);
    }
  };
  const selectedSubQuestions = selectedJobSub
    ? allQuestions.filter((q) => q.jobSubjectId === selectedJobSub.id)
    : [];

  return (
    <div className="bg-white border-2 border-[#000080]/25 border-t-4 border-t-red-600 border-b-4 border-b-[#000080] shadow-md overflow-hidden mb-8 text-left">
      <div className="w-full h-1.5 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* হেডার */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-blue-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 bg-gradient-to-br from-[#000080] to-indigo-900 text-yellow-300 border-b-3 border-red-600 flex items-center justify-center text-xl font-black shrink-0">
              💼
            </span>
            <div>
              <span className="bg-red-600 text-yellow-300 text-[10px] font-black px-2 py-0.5 uppercase tracking-wider">
                JOB PORTAL ADMIN CONTROL
              </span>
              <h3 className="text-lg sm:text-xl font-black text-[#000080] mt-0.5">
                চাকরির প্রস্তুতি — বিষয় ও MCQ কুইজ ব্যবস্থাপনা
              </h3>
              <p className="text-xs font-medium text-slate-500">
                BCS, Bank, Primary, NTRCA ও সাধারণ জ্ঞানের নতুন বিষয় তৈরি করুন
                এবং JSON প্রশ্ন আপলোড করুন।
              </p>
            </div>
          </div>

          <span className="bg-blue-50 text-[#000080] border border-blue-200 border-l-4 border-l-orange-500 text-xs font-black px-3 py-1.5 shrink-0 self-start sm:self-center">
            মোট জব বিষয়: {jobSubjects.length}টি
          </span>
        </div>

        {/* ১. নতুন জব বিষয় যোগ করার ফর্ম */}
        <form
          onSubmit={handleAddJobSubject}
          className="bg-slate-50 border-2 border-slate-200 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
        >
          <div className="md:col-span-3">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-3 py-2.5 text-xs font-extrabold text-[#000080] focus:outline-none cursor-pointer"
            >
              {JOB_SECTOR_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="বিষয়ের নাম (যেমন: বাংলা ভাষা ও সাহিত্য)"
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <input
              type="text"
              value={newTopics}
              onChange={(e) => setNewTopics(e.target.value)}
              placeholder="টপিকসমূহ (ঐচ্ছিক)..."
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={savingSub}
              className="w-full bg-[#000080] hover:bg-red-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black py-2.5 px-3 border-b-2 border-yellow-400 cursor-pointer transition whitespace-nowrap"
            >
              {savingSub ? "যুক্ত হচ্ছে..." : "+ বিষয় যোগ করুন"}
            </button>
          </div>
        </form>

        {/* ২. জব বিষয় নির্বাচন কার্ড গ্রিড */}
        {jobSubjects.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {jobSubjects.map((sub) => {
              const isSelected = selectedJobSub?.id === sub.id;
              const qCount = allQuestions.filter(
                (q) => q.jobSubjectId === sub.id,
              ).length;

              return (
                <div
                  key={sub.id}
                  onClick={() => setSelectedJobSub(sub)}
                  className={`p-4 border-2 border-b-4 cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#000080] text-white border-[#000080] border-b-yellow-400 shadow-md -translate-y-0.5"
                      : "bg-white hover:bg-blue-50 text-[#000080] border-blue-200 border-b-[#000080]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 ${
                        isSelected
                          ? "bg-yellow-400 text-[#000080]"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {sub.category}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteJobSubject(sub);
                      }}
                      className="w-6 h-6 bg-red-600 text-white text-xs font-black flex items-center justify-center cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <h4 className="text-sm sm:text-base font-black leading-snug">
                    {sub.title}
                  </h4>

                  <span
                    className={`block text-xs font-extrabold mt-2 ${
                      isSelected ? "text-amber-300" : "text-orange-600"
                    }`}
                  >
                    ❓ মোট {qCount}টি MCQ প্রশ্ন
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* ৩. নির্বাচিত জব বিষয়ে JSON MCQ প্রশ্ন আপলোড বক্স */}
        {selectedJobSub && (
          <div className="bg-blue-50/50 border-2 border-[#000080]/20 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm sm:text-base font-black text-[#000080]">
                ⚡ "{selectedJobSub.title}" (
                {selectedJobSub.category.toUpperCase()}) বিষয়ে MCQ প্রশ্ন যোগ
                করুন
              </h4>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2.5 py-0.5">
                বর্তমান প্রশ্ন: {selectedSubQuestions.length}টি
              </span>
            </div>

            <textarea
              rows={6}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder={`এখানে JSON অ্যারে পেস্ট করুন...\nউদাহরণ:\n[\n  {\n    "question": "বাংলাদেশের সংবিধান কত তারিখে কার্যকর হয়?",\n    "options": ["১৬ ডিসেম্বর ১৯৭২", "৪ নভেম্বর ১৯৭২", "২৬ মার্চ ১৯৭১", "১৭ এপ্রিল ১৯৭১"],\n    "answer": 0\n  }\n]`}
              className="w-full bg-slate-900 text-emerald-300 font-mono text-xs p-3.5 border-2 border-[#000080] focus:outline-none"
            />

            <button
              type="button"
              disabled={uploadingQ}
              onClick={handleUploadJobQuestions}
              className="bg-gradient-to-r from-[#000080] to-indigo-800 hover:from-red-600 hover:to-orange-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black px-6 py-2.5 border-b-2 border-yellow-400 shadow-md cursor-pointer transition-all"
            >
              {uploadingQ
                ? "আপলোড হচ্ছে..."
                : `🚀 সব প্রশ্ন "${selectedJobSub.title}"-এ যুক্ত করুন`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
