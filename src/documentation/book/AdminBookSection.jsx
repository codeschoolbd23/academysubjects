import { useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";
import { CLASS_OPTIONS } from "../constants/classes";

export default function AdminBookSection({ books }) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("academic"); // 'academic' | 'guide'
  const [targetClass, setTargetClass] = useState("all");
  const [driveUrl, setDriveUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!title.trim() || !driveUrl.trim()) return;

    setSaving(true);
    try {
      await addDoc(collection(db, "academicBooks"), {
        title: title.trim(),
        author:
          author.trim() ||
          (category === "academic" ? "NCTB পাঠ্যবই" : "সহায়ক গাইড"),
        category,
        targetClass,
        driveUrl: driveUrl.trim(),
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setAuthor("");
      setDriveUrl("");
      alert("বইটি সফলভাবে লাইব্রেরিতে যুক্ত হয়েছে!");
    } catch (err) {
      alert("বই যোগ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBook = async (id, bookTitle) => {
    if (!window.confirm(`আপনি কি "${bookTitle}" বইটি মুছে ফেলতে চান?`)) return;
    try {
      await deleteDoc(doc(db, "academicBooks", id));
    } catch (err) {
      alert("মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-2xs space-y-5 text-left mb-6">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#000080] to-orange-500 text-white text-xl flex items-center justify-center shadow-xs shrink-0">
          📚
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#000080]">
            পাঠ্যবই ও গাইড বই লাইব্রেরি ব্যবস্থাপনা
          </h2>
          <p className="text-xs text-slate-500">
            Google Drive-এ আপলোড করা বইয়ের পাবলিক PDF লিংক দিয়ে পাঠ্যবই বা গাইড
            বই যুক্ত করুন।
          </p>
        </div>
      </div>

      {/* বই যোগ করার ফর্ম */}
      <form
        onSubmit={handleAddBook}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="বইয়ের নাম (যেমন: জীববিজ্ঞান ১ম পত্র) *"
          required
          className="lg:col-span-3 bg-blue-50/60 border border-blue-200 rounded-xl px-3.5 py-2.5 text-sm text-[#000080] font-semibold focus:outline-none focus:ring-2 focus:ring-[#000080]"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="lg:col-span-2 bg-orange-50/70 border border-orange-200 rounded-xl px-3.5 py-2.5 text-sm text-[#000080] font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="academic">📘 পাঠ্যবই (Academic)</option>
          <option value="guide">📙 গাইড বই (Guide)</option>
        </select>

        <select
          value={targetClass}
          onChange={(e) => setTargetClass(e.target.value)}
          className="lg:col-span-2 bg-emerald-50/70 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-sm text-[#000080] font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
        >
          <option value="all">সকল শ্রেণি</option>
          {CLASS_OPTIONS.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="লেখক / প্রকাশনী (ঐচ্ছিক)"
          className="lg:col-span-2 bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#000080]"
        />

        <input
          type="url"
          value={driveUrl}
          onChange={(e) => setDriveUrl(e.target.value)}
          placeholder="Google Drive PDF লিংক *"
          required
          className="lg:col-span-3 bg-blue-50/60 border border-blue-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#000080]"
        />

        <button
          type="submit"
          disabled={saving}
          className="sm:col-span-2 lg:col-span-12 bg-gradient-to-r from-[#000080] via-[#16697a] to-orange-500 hover:opacity-95 text-white font-bold text-sm py-2.5 rounded-xl shadow-xs cursor-pointer"
        >
          {saving ? "যুক্ত হচ্ছে..." : "+ লাইব্রেরিতে বই যোগ করুন"}
        </button>
      </form>

      {/* যুক্ত করা বইয়ের তালিকা */}
      {books.length === 0 ? (
        <p className="text-center text-xs text-slate-500 py-4 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
          এখনো কোনো পাঠ্যবই বা গাইড বই যুক্ত করা হয়নি।
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          {books.map((book) => (
            <div
              key={book.id}
              className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 flex items-center justify-between gap-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      book.category === "guide"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-blue-100 text-[#000080]"
                    }`}
                  >
                    {book.category === "guide" ? "📙 গাইড বই" : "📘 পাঠ্যবই"}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500">
                    •{" "}
                    {book.targetClass === "all"
                      ? "সকল শ্রেণি"
                      : book.targetClass}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-[#000080] truncate">
                  {book.title}
                </p>
                <p className="text-xs text-slate-500 truncate">{book.author}</p>
              </div>

              <button
                type="button"
                onClick={() => handleDeleteBook(book.id, book.title)}
                className="text-xs bg-red-100 hover:bg-red-200 text-red-700 font-bold px-2.5 py-1.5 rounded-lg cursor-pointer shrink-0"
              >
                ডিলিট
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
