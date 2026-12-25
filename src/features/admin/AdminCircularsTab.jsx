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
      setCirculars(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter(
            (item) => item.id !== "medha_voice_config" && !item.isSystemConfig,
          ),
      );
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
    <div className="w-full space-y-2 bg-transparent text-left">
      {/* নতুন নিয়োগ বিজ্ঞপ্তি প্রকাশ ফর্ম */}
      <div className="bg-base-100 border-primary/15 rounded-2xl border-2 p-2 shadow-md shadow-sm">
        <h2
          style={{ fontSize: "18px", lineHeight: "1.3", margin: 0 }}
          className="mb-1.5 font-semibold"
        >
          📢 নতুন চাকরির নিয়োগ বিজ্ঞপ্তি প্রকাশ করুন
        </h2>

        <form onSubmit={handleAddCircular} className="space-y-1.5">
          <div className="grid grid-cols-1 grid-cols-3 gap-1.5 bg-transparent">
            <div className="col-span-2 bg-transparent">
              <label className="mb-1 block text-xs font-semibold">
                বিজ্ঞপ্তির শিরোনাম / পদের নাম *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: বাংলাদেশ ব্যাংক অফিসার নিয়োগ বিজ্ঞপ্তি ২০২৬"
                required
                className="w-full border p-2.5 text-sm text-xs font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                আবেদনের শেষ তারিখ
              </label>
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="যেমন: 2026-12-30"
                className="w-full border p-2.5 text-sm text-xs font-bold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              অফিশিয়াল আবেদন লিংক (Website URL)
            </label>
            <input
              type="url"
              value={applyUrl}
              onChange={(e) => setApplyUrl(e.target.value)}
              placeholder="https://bb.org.bd"
              className="w-full border p-2.5 text-sm text-xs font-bold focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              বিস্তারিত বিবরণ ও যোগ্যতা
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="পদের সংখ্যা, শিক্ষাগত যোগ্যতা ও আবেদন নির্দেশিকা লিখুন..."
              className="w-full border p-2.5 text-sm text-xs font-semibold focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn btn-sm btn-primary cursor-pointer rounded-xl border px-2.5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-xs transition-all duration-200"
          >
            {saving ? "প্রকাশ হচ্ছে..." : "📢 বিজ্ঞপ্তি প্রকাশ করুন"}
          </button>
        </form>
      </div>

      {/* প্রকাশিত নিয়োগ বিজ্ঞপ্তি তালিকা */}
      <div className="bg-base-100 border-primary/15 space-y-1.5 rounded-2xl border-2 p-2 shadow-sm">
        <h3 className="text-base font-semibold">
          📋 প্রকাশিত নিয়োগ বিজ্ঞপ্তিসমূহ ({circulars.length}টি)
        </h3>

        {circulars.length === 0 ? (
          <p className="py-2 text-center text-xs font-bold">
            এখনো কোনো নিয়োগ বিজ্ঞপ্তি প্রকাশ করা হয়নি।
          </p>
        ) : (
          <div className="grid grid-cols-1 grid-cols-2 gap-1.5 bg-transparent lg:grid-cols-3">
            {circulars.map((circ) => (
              <div
                key={circ.id}
                className="bg-base-100 border-primary/15 flex flex-col justify-between gap-2 rounded-2xl border-2 border-l-4 border-l-red-600 p-3.5 shadow-sm"
              >
                <div>
                  <h4 className="line-clamp-1 text-sm text-xs font-semibold">
                    {circ.title}
                  </h4>
                  {circ.deadline && (
                    <span className="mt-1 inline-block px-2 py-0.5 text-[10px] font-semibold">
                      শেষ তারিখ: {circ.deadline}
                    </span>
                  )}
                  <p className="mt-1.5 line-clamp-2 text-[11px]">
                    {circ.description}
                  </p>
                </div>

                <div className="flex justify-end bg-transparent pt-2">
                  <button
                    type="button"
                    onClick={() => handleDeleteCircular(circ.id, circ.title)}
                    className="btn btn-xs btn-error delete-btn-red cursor-pointer rounded-lg px-3 py-1 text-[11px] font-semibold text-white"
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
