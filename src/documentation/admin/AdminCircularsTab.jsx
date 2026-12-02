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
      <div className="bg-white border-2 border-[#000080]/25 border-t-4 border-t-red-600 p-4 sm:p-6 shadow-md space-y-4">
        <div className="border-b border-slate-200 pb-2.5">
          <h2 className="text-base sm:text-lg font-black text-[#000080]">
            📢 নতুন চাকরির নিয়োগ বিজ্ঞপ্তি ও আবেদন লিংক যোগ করুন
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            এখানে দেওয়া লিংকটি শিক্ষার্থীদের জব পোর্টালে সরাসরি অ্যাপের ভেতরে
            ওপেন হবে।
          </p>
        </div>

        <form onSubmit={handleAddCircular} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-black text-[#000080] mb-1">
                বিজ্ঞপ্তির শিরোনাম *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: ৪৭তম বিসিএস নিয়োগ বিজ্ঞপ্তি ২০২৬"
                required
                className="w-full bg-blue-50/60 border-2 border-[#000080]/20 focus:border-[#000080] p-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-[#000080] mb-1">
                আবেদনের শেষ তারিখ
              </label>
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="যেমন: ৩১ ডিসেম্বর ২০২৬"
                className="w-full bg-blue-50/60 border-2 border-[#000080]/20 focus:border-[#000080] p-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-[#000080] mb-1">
              ওয়েবসাইট / আবেদন লিংক (URL)
            </label>
            <input
              type="url"
              value={applyUrl}
              onChange={(e) => setApplyUrl(e.target.value)}
              placeholder="https://teletalk.com.bd"
              className="w-full bg-yellow-50/70 border-2 border-yellow-400 focus:border-[#000080] p-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-[#000080] mb-1">
              বিস্তারিত বিবরণ
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="পদসংখ্যা, যোগ্যতা বা প্রয়োজনীয় নির্দেশাবলি লিখুন..."
              className="w-full bg-slate-50 border-2 border-slate-200 focus:border-[#000080] p-2.5 text-xs sm:text-sm font-semibold text-[#000080] focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-gradient-to-r from-[#000080] to-red-600 hover:from-red-600 hover:to-[#000080] text-yellow-300 hover:text-white border-b-2 border-yellow-400 text-xs sm:text-sm font-black cursor-pointer transition shadow-md"
            >
              {saving ? "প্রকাশ হচ্ছে..." : "📢 বিজ্ঞপ্তি প্রকাশ করুন"}
            </button>
          </div>
        </form>
      </div>

      {/* প্রকাশিত বিজ্ঞপ্তি তালিকা */}
      <div className="bg-white border-2 border-[#000080]/20 p-4 sm:p-5 space-y-3">
        <h3 className="text-sm sm:text-base font-black text-[#000080] border-b pb-2">
          প্রকাশিত নিয়োগ বিজ্ঞপ্তিসমূহ ({circulars.length}টি)
        </h3>

        {circulars.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center font-bold">
            এখনো কোনো বিজ্ঞপ্তি যুক্ত করা হয়নি।
          </p>
        ) : (
          <div className="space-y-2.5">
            {circulars.map((c) => (
              <div
                key={c.id}
                className="bg-slate-50 border border-slate-200 border-l-4 border-l-red-600 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h4 className="text-sm font-black text-[#000080]">
                    {c.title}
                  </h4>
                  {c.applyUrl && (
                    <p className="text-[11px] font-bold text-emerald-700 truncate mt-0.5">
                      🔗 {c.applyUrl}
                    </p>
                  )}
                  {c.deadline && (
                    <span className="inline-block mt-1 bg-red-100 text-red-700 text-[10px] font-black px-2 py-0.5">
                      শেষ তারিখ: {c.deadline}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black cursor-pointer shrink-0"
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
