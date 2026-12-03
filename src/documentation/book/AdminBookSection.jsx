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
    <div className="mb-6 overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-yellow-400 bg-white text-left shadow-md">
      {/* ওপরে ৩ রঙের (Navy-Red-Yellow) 3D স্মার্ট স্ট্রিপ */}
      <div className="flex h-1.5 w-full">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-red-600" />
        <div className="flex-1 bg-yellow-400" />
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* ১. হেডার অংশ */}
        <div className="flex flex-col justify-between gap-3 border-b-2 border-blue-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-3 border-red-600 bg-gradient-to-br from-[#000080] to-blue-900 text-yellow-300 shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="h-5 w-5"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>

            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="bg-red-600 px-2.5 py-0.5 text-[11px] font-black text-yellow-300">
                  DIGITAL LIBRARY
                </span>
                <span className="text-[11px] font-extrabold tracking-widest text-slate-400 uppercase">
                  TEXTBOOKS & GUIDES
                </span>
              </div>
              <h3 className="text-lg leading-tight font-black text-[#000080] sm:text-xl">
                পাঠ্যবই ও গাইড বই লাইব্রেরি ব্যবস্থাপনা
              </h3>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                NCTB মূল পাঠ্যবই ও সহায়ক গাইড বইয়ের PDF লিংক যুক্ত করলে শিক্ষার্থীরা
                লাইব্রেরি থেকে পড়তে পারবে।
              </p>
            </div>
          </div>

          <span className="shrink-0 self-start border border-l-4 border-yellow-300 border-l-red-600 bg-yellow-50 px-3 py-1.5 text-xs font-black text-[#000080] sm:self-center">
            মোট বই: {books.length}টি
          </span>
        </div>

        {/* ২. নতুন বই যুক্ত করার ইনপুট ফর্ম */}
        <form
          onSubmit={handleAddBook}
          className="grid grid-cols-1 items-center gap-3 border-2 border-slate-200 bg-slate-50 p-3.5 sm:p-4 md:grid-cols-12"
        >
          <div className="md:col-span-4">
            <input
              type="text"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="বইয়ের নাম (যেমন: রসায়ন ১ম পত্র - হাজারী নাগ)"
              className="w-full border-2 border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#000080] transition-colors focus:border-[#000080] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={bookCategory}
              onChange={(e) => setBookCategory(e.target.value)}
              className="w-full border-2 border-slate-200 bg-white px-2.5 py-2.5 text-xs font-extrabold text-[#000080] focus:border-[#000080] focus:outline-none"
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
              className="w-full border-2 border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#000080] transition-colors focus:border-[#000080] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-1.5 border-b-2 border-yellow-400 bg-[#000080] px-4 py-2.5 text-xs font-black whitespace-nowrap text-yellow-300 shadow-sm transition-all hover:bg-red-600 hover:text-white disabled:opacity-50 sm:text-sm"
            >
              <span className="text-base leading-none">+</span>
              <span>{saving ? "যুক্ত হচ্ছে..." : "বই যুক্ত করুন"}</span>
            </button>
          </div>
        </form>
        {/* ৩. সংরক্ষিত বইয়ের কার্ড তালিকা */}
        {books.length === 0 ? (
          <div className="border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs font-bold text-slate-500 sm:text-sm">
            লাইব্রেরিতে এখনো কোনো পাঠ্যবই বা গাইড বই যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {books.map((book, index) => {
              const isGuide = book.category === "guide";
              return (
                <div
                  key={book.id}
                  className={`group border-2 border-l-4 border-slate-200 bg-white hover:border-[#000080] hover:bg-blue-50/40 ${
                    isGuide ? "border-l-red-600" : "border-l-[#000080]"
                  } flex flex-col justify-between gap-3 p-3.5 shadow-2xs transition-all`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#000080] text-xs font-black text-yellow-300">
                        {index + 1}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-black ${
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
                      className="shrink-0 border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-extrabold text-red-600 transition-colors hover:bg-red-600 hover:text-white"
                    >
                      ডিলিট
                    </button>
                  </div>

                  <div>
                    <h4 className="line-clamp-2 text-sm leading-snug font-black text-[#000080]">
                      {book.title}
                    </h4>
                  </div>

                  <div className="border-t border-slate-100 pt-2">
                    <a
                      href={book.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-600 transition-colors hover:text-red-600"
                    >
                      <span>বইটি ওপেন করে পড়ুন</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="h-3.5 w-3.5"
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
