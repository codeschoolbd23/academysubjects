import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminCircularsTab() {
  const [circulars, setCirculars] = useState([]);
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [applyUrl, setApplyUrl] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, "jobCirculars"),
      orderBy("createdAt", "desc"),
    );
    const unsub = onSnapshot(q, (snap) => {
      setCirculars(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const handleAddCircular = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    try {
      await addDoc(collection(db, "jobCirculars"), {
        title: title.trim(),
        deadline: deadline.trim(),
        applyUrl: applyUrl.trim(),
        description: description.trim(),
        createdAt: serverTimestamp(),
      });

      setTitle("");
      setDeadline("");
      setApplyUrl("");
      setDescription("");
      alert("নতুন নিয়োগ বিজ্ঞপ্তি সফলভাবে প্রকাশিত হয়েছে!");
    } catch (err) {
      alert("বিজ্ঞপ্তি প্রকাশ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("আপনি কি এই নিয়োগ বিজ্ঞপ্তিটি মুছে ফেলতে চান?")) return;
    await deleteDoc(doc(db, "jobCirculars", id));
  };

  return (
    <div className="space-y-5 text-left">
      {/* নতুন নিয়োগ বিজ্ঞপ্তি ও লিংক যুক্ত করার ফর্ম */}
      <div className="space-y-4 border-2 border-t-4 border-[#000080]/25 border-t-red-600 bg-white p-4 shadow-md sm:p-6">
        <div className="border-b border-slate-200 pb-2.5">
          <h2 className="text-base font-black text-[#000080] sm:text-lg">
            📢 নতুন চাকরির নিয়োগ বিজ্ঞপ্তি ও আবেদন লিংক যোগ করুন
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            এখানে দেওয়া লিংকটি শিক্ষার্থীদের জব পোর্টালে সরাসরি অ্যাপের ভেতরে ওপেন
            হবে।
          </p>
        </div>

        <form onSubmit={handleAddCircular} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-black text-[#000080]">
                বিজ্ঞপ্তির শিরোনাম *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: ৪৭তম বিসিএস নিয়োগ বিজ্ঞপ্তি ২০২৬"
                required
                className="w-full border-2 border-[#000080]/20 bg-blue-50/60 p-2.5 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-black text-[#000080]">
                আবেদনের শেষ তারিখ
              </label>
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="যেমন: ৩১ ডিসেম্বর ২০২৬"
                className="w-full border-2 border-[#000080]/20 bg-blue-50/60 p-2.5 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-black text-[#000080]">
              ওয়েবসাইট / আবেদন লিংক (URL)
            </label>
            <input
              type="url"
              value={applyUrl}
              onChange={(e) => setApplyUrl(e.target.value)}
              placeholder="https://teletalk.com.bd"
              className="w-full border-2 border-yellow-400 bg-yellow-50/70 p-2.5 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-black text-[#000080]">
              বিস্তারিত বিবরণ
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="পদসংখ্যা, যোগ্যতা বা প্রয়োজনীয় নির্দেশাবলি লিখুন..."
              className="w-full border-2 border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer border-b-2 border-yellow-400 bg-gradient-to-r from-[#000080] to-red-600 px-5 py-2.5 text-xs font-black text-yellow-300 shadow-md transition hover:from-red-600 hover:to-[#000080] hover:text-white sm:text-sm"
            >
              {saving ? "প্রকাশ হচ্ছে..." : "📢 বিজ্ঞপ্তি প্রকাশ করুন"}
            </button>
          </div>
        </form>
      </div>

      {/* প্রকাশিত বিজ্ঞপ্তি তালিকা */}
      <div className="space-y-3 border-2 border-[#000080]/20 bg-white p-4 sm:p-5">
        <h3 className="border-b pb-2 text-sm font-black text-[#000080] sm:text-base">
          প্রকাশিত নিয়োগ বিজ্ঞপ্তিসমূহ ({circulars.length}টি)
        </h3>

        {circulars.length === 0 ? (
          <p className="py-6 text-center text-xs font-bold text-slate-500">
            এখনো কোনো বিজ্ঞপ্তি যুক্ত করা হয়নি।
          </p>
        ) : (
          <div className="space-y-2.5">
            {circulars.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-3 border border-l-4 border-slate-200 border-l-red-600 bg-slate-50 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <h4 className="text-sm font-black text-[#000080]">
                    {c.title}
                  </h4>
                  {c.applyUrl && (
                    <p className="mt-0.5 truncate text-[11px] font-bold text-emerald-700">
                      🔗 {c.applyUrl}
                    </p>
                  )}
                  {c.deadline && (
                    <span className="mt-1 inline-block bg-red-100 px-2 py-0.5 text-[10px] font-black text-red-700">
                      শেষ তারিখ: {c.deadline}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="shrink-0 cursor-pointer bg-red-600 px-3 py-1.5 text-xs font-black text-white hover:bg-red-700"
                >
                  ✕ ডিলিট
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
