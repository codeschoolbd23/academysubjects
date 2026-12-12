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
      alert("নিয়োগ বিজ্ঞপ্তি সফলভাবে প্রকাশিত হয়েছে!");
    } catch (err) {
      alert("বিজ্ঞপ্তি প্রকাশ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCircular = async (id, circTitle) => {
    if (!window.confirm(`আপনি কি "${circTitle}" বিজ্ঞপ্তিটি মুছে ফেলতে চান?`)) {
      return;
    }
    try {
      await deleteDoc(doc(db, "jobCirculars", id));
    } catch (err) {
      alert("মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  return (
    <div className="w-full space-y-2 text-left bg-transparent">
      {/* নতুন নিয়োগ বিজ্ঞপ্তি প্রকাশ ফর্ম */}
      <div className="border-2 -4  -red-600 p-2 shadow-md sm:p-2 bg-transparent">
        <h2
          style={{ fontSize: "18px", lineHeight: "1.3", margin: 0 }}
          className="mb-1.5 font-black "
        >
          📢 নতুন চাকরির নিয়োগ বিজ্ঞপ্তি প্রকাশ করুন
        </h2>

        <form onSubmit={handleAddCircular} className="space-y-1.5">
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 bg-transparent">
            <div className="sm:col-span-2 bg-transparent">
              <label className="mb-1 block text-xs font-black ">
                বিজ্ঞপ্তির শিরোনাম / পদের নাম *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: বাংলাদেশ ব্যাংক অফিসার নিয়োগ বিজ্ঞপ্তি ২০২৬"
                required
                className="w-full border   p-2.5 text-xs font-bold   focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-black ">
                আবেদনের শেষ তারিখ
              </label>
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="যেমন: 2026-12-30"
                className="w-full border   p-2.5 text-xs font-bold   focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-black ">
              অফিশিয়াল আবেদন লিংক (Website URL)
            </label>
            <input
              type="url"
              value={applyUrl}
              onChange={(e) => setApplyUrl(e.target.value)}
              placeholder="https://bb.org.bd"
              className="w-full border   p-2.5 text-xs font-bold   focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-black ">
              বিস্তারিত বিবরণ ও যোগ্যতা
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="পদের সংখ্যা, শিক্ষাগত যোগ্যতা ও আবেদন নির্দেশিকা লিখুন..."
              className="w-full border   p-2.5 text-xs font-semibold   focus:outline-none sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer    px-2.5 py-2.5 font-black sm: transition-all duration-200      shadow-xs border  rounded-xl text-xs"
          >
            {saving ? "প্রকাশ হচ্ছে..." : "📢 বিজ্ঞপ্তি প্রকাশ করুন"}
          </button>
        </form>
      </div>

      {/* প্রকাশিত নিয়োগ বিজ্ঞপ্তি তালিকা */}
      <div className="space-y-1.5 border-2  p-2 shadow-sm sm:p-2 bg-transparent">
        <h3 className="text-base font-black ">
          📋 প্রকাশিত নিয়োগ বিজ্ঞপ্তিসমূহ ({circulars.length}টি)
        </h3>

        {circulars.length === 0 ? (
          <p className="py-2 text-center text-xs font-bold ">
            এখনো কোনো নিয়োগ বিজ্ঞপ্তি প্রকাশ করা হয়নি।
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3 bg-transparent">
            {circulars.map((circ) => (
              <div
                key={circ.id}
                className="flex flex-col justify-between gap-2 border-2 border-l-4  border-l-red-600 p-3.5 bg-transparent"
              >
                <div>
                  <h4 className="line-clamp-1 text-xs font-black  sm:text-sm">
                    {circ.title}
                  </h4>
                  {circ.deadline && (
                    <span className="mt-1 inline-block  px-2 py-0.5 text-[10px] font-black ">
                      শেষ তারিখ: {circ.deadline}
                    </span>
                  )}
                  <p className="mt-1.5 line-clamp-2 text-[11px] ">
                    {circ.description}
                  </p>
                </div>

                <div className="flex justify-end pt-2 bg-transparent">
                  <button
                    type="button"
                    onClick={() => handleDeleteCircular(circ.id, circ.title)}
                    className="cursor-pointer  px-3 py-1 text-[11px] font-black   delete-btn-red"
                  >
                    ✕ ডিলিট
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
