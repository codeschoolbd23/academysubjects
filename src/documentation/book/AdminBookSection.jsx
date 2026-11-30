import { useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminBookSection({ books = [] }) {
  const [bookTitle, setBookTitle] = useState("");
  const [bookCategory, setBookCategory] = useState("textbook"); // textbook | guide
  const [targetClass, setTargetClass] = useState("all");
  const [bookUrl, setBookUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!bookTitle.trim() || !bookUrl.trim()) {
      alert("অনুগ্রহ করে বইয়ের নাম এবং PDF/Google Drive লিংক দিন।");
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "books"), {
        title: bookTitle.trim(),
        category: bookCategory,
        targetClass,
        url: bookUrl.trim(),
        createdAt: serverTimestamp(),
      });
      setBookTitle("");
      setBookUrl("");
    } catch (err) {
      console.error("Book add error:", err);
      alert("বই যুক্ত করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBook = async (bookId, title) => {
    if (
      !window.confirm(`আপনি কি "${title}" বইটি লাইব্রেরি থেকে মুছে ফেলতে চান?`)
    ) {
      return;
    }
    try {
      await deleteDoc(doc(db, "books", bookId));
    } catch (err) {
      console.error("Book delete error:", err);
      alert("ডিলিট করতে সমস্যা হয়েছে।");
    }
  };
  return (
    <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-yellow-400 shadow-md overflow-hidden mb-6 text-left">
      {/* ওপরে ৩ রঙের (Navy-Red-Yellow) 3D স্মার্ট স্ট্রিপ */}
      <div className="w-full h-1.5 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-red-600" />
        <div className="flex-1 bg-yellow-400" />
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* ১. হেডার অংশ */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-blue-100 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 bg-gradient-to-br from-[#000080] to-blue-900 text-yellow-300 border-b-3 border-red-600 flex items-center justify-center shrink-0 shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="w-5 h-5"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-red-600 text-yellow-300 text-[11px] font-black px-2.5 py-0.5">
                  DIGITAL LIBRARY
                </span>
                <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  TEXTBOOKS & GUIDES
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-[#000080] leading-tight">
                পাঠ্যবই ও গাইড বই লাইব্রেরি ব্যবস্থাপনা
              </h3>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                NCTB মূল পাঠ্যবই ও সহায়ক গাইড বইয়ের PDF লিংক যুক্ত করলে
                শিক্ষার্থীরা লাইব্রেরি থেকে পড়তে পারবে।
              </p>
            </div>
          </div>

          <span className="bg-yellow-50 text-[#000080] border border-yellow-300 border-l-4 border-l-red-600 text-xs font-black px-3 py-1.5 shrink-0 self-start sm:self-center">
            মোট বই: {books.length}টি
          </span>
        </div>

        {/* ২. নতুন বই যুক্ত করার ইনপুট ফর্ম */}
        <form
          onSubmit={handleAddBook}
          className="bg-slate-50 border-2 border-slate-200 p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
        >
          <div className="md:col-span-4">
            <input
              type="text"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="বইয়ের নাম (যেমন: রসায়ন ১ম পত্র - হাজারী নাগ)"
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none transition-colors"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={bookCategory}
              onChange={(e) => setBookCategory(e.target.value)}
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-2.5 py-2.5 text-xs font-extrabold text-[#000080] focus:outline-none cursor-pointer"
            >
              <option value="textbook">📘 পাঠ্যবই</option>
              <option value="guide">📙 গাইড বই</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <input
              type="url"
              value={bookUrl}
              onChange={(e) => setBookUrl(e.target.value)}
              placeholder="Google Drive বা PDF লিংক পেস্ট করুন..."
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none transition-colors"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-[#000080] hover:bg-red-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black px-4 py-2.5 border-b-2 border-yellow-400 shadow-sm transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <span className="text-base leading-none">+</span>
              <span>{saving ? "যুক্ত হচ্ছে..." : "বই যুক্ত করুন"}</span>
            </button>
          </div>
        </form>
        {/* ৩. সংরক্ষিত বইয়ের কার্ড তালিকা */}
        {books.length === 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-300 p-8 text-center text-xs sm:text-sm font-bold text-slate-500">
            লাইব্রেরিতে এখনো কোনো পাঠ্যবই বা গাইড বই যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {books.map((book, index) => {
              const isGuide = book.category === "guide";
              return (
                <div
                  key={book.id}
                  className={`group bg-white hover:bg-blue-50/40 border-2 border-slate-200 hover:border-[#000080] border-l-4 ${
                    isGuide ? "border-l-red-600" : "border-l-[#000080]"
                  } p-3.5 flex flex-col justify-between gap-3 transition-all shadow-2xs`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 bg-[#000080] text-yellow-300 text-xs font-black flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 ${
                          isGuide
                            ? "bg-red-100 text-red-700"
                            : "bg-blue-100 text-[#000080]"
                        }`}
                      >
                        {isGuide ? "📙 গাইড বই" : "📘 পাঠ্যবই"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteBook(book.id, book.title)}
                      className="bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 text-[11px] font-extrabold px-2.5 py-1 transition-colors cursor-pointer shrink-0"
                    >
                      ডিলিট
                    </button>
                  </div>

                  <div>
                    <h4 className="text-sm font-black text-[#000080] line-clamp-2 leading-snug">
                      {book.title}
                    </h4>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <a
                      href={book.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-600 hover:text-red-600 transition-colors"
                    >
                      <span>বইটি ওপেন করে পড়ুন</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="w-3.5 h-3.5"
                      >
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
