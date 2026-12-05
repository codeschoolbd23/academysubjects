import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import Footer from "../footer/Footer";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";

function toDrivePreview(url) {
  const driveHost = ["drive", "google", "com"].join(".");
  const match = (url || "").match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match.at(1)) {
    return `https://${driveHost}/file/d/${match.at(1)}/preview`;
  }
  return url;
}

export default function AcademicBooksPage() {
  const [books, setBooks] = useState([]);
  const [userClass, setUserClass] = useState("");
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [categoryTab, setCategoryTab] = useState("all");
  const [search, setSearch] = useState("");
  const [readingBook, setReadingBook] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let unsubBooks = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/");
        return;
      }

      if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setIsAdminUser(true);
        setUserClass("all");
      } else {
        setIsAdminUser(false);
        const uSnap = await getDoc(doc(db, "users", user.uid));
        if (!uSnap.exists() || !uSnap.data().isApproved) {
          alert("বই লাইব্রেরি ব্যবহারের জন্য অ্যাডমিনের অনুমোদন প্রয়োজন।");
          navigate("/profile");
          return;
        }
        setUserClass((uSnap.data().studentClass || "").trim());
      }

      unsubBooks = onSnapshot(collection(db, "academicBooks"), (snap) => {
        setBooks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      });
    });

    return () => {
      unsubAuth();
      if (unsubBooks) unsubBooks();
    };
  }, [navigate]);

  // ইউজার Job / চাকরির প্রস্তুতি সিলেক্ট করেছে কি না তা যাচাই করা
  const isJobTrack =
    userClass.toLowerCase().includes("job") ||
    userClass.includes("চাকরি") ||
    userClass.toLowerCase().includes("bcs");

  const filteredBooks = books.filter((b) => {
    const bookClass = (b.targetClass || "").trim();
    const matchClass = isAdminUser
      ? true
      : isJobTrack
        ? bookClass.toLowerCase().includes("job") ||
          bookClass.includes("চাকরি") ||
          bookClass === userClass
        : userClass !== "" && (bookClass === "all" || bookClass === userClass);

    const matchCat = categoryTab === "all" || b.category === categoryTab;
    const matchSearch =
      (b.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (b.author || "").toLowerCase().includes(search.toLowerCase());

    return matchClass && matchCat && matchSearch;
  });
  return (
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-hidden bg-slate-50 text-left font-sans">
      {/* ১. মোবাইল থ্রি-লাইন মেনু ও ডেস্কটপ রেসপন্সিভ Fixed Navbar */}
      <header className="fixed top-0 right-0 left-0 z-50 w-full border-b border-amber-400/30 bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 select-none">
            <MedhaPulseLogo
              subtitle={`📚 বই লাইব্রেরি ${
                userClass && userClass !== `all` && userClass
                  ? `[${userClass}]`
                  : ""
              }`}
            />
          </div>

          <div className="hidden shrink-0 items-center gap-3 sm:flex">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              title="আমার প্রোফাইল"
              aria-label="আমার প্রোফাইল"
              className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/80 bg-amber-400 text-[#000080] shadow-md transition-all duration-200 hover:scale-105 hover:bg-amber-300 active:scale-95"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                <path
                  fillRule="evenodd"
                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/home")}
              className="group inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-sm font-extrabold text-gray-950 shadow-xs transition-all duration-200 hover:bg-amber-300 active:scale-95"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#000080] text-amber-300 transition-transform group-hover:rotate-12">
                {isJobTrack ? (
                  <span className="text-[11px]">💼</span>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </span>
              <span>{isJobTrack ? "জব পাতা" : "হোম পেইজ"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="মেনু খুলুন"
            className="shrink-0 rounded-lg border border-white/20 bg-white/10 p-2 text-amber-300 transition hover:bg-white/20 sm:hidden"
          >
            {mobileMenuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="space-y-2 border-t border-white/15 bg-[#000066] px-3.5 py-3 shadow-xl sm:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/profile");
              }}
              className="flex w-full items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2.5 text-left text-xs font-bold text-white hover:bg-white/20"
            >
              <span>👤</span>
              <span>শিক্ষার্থী প্রোফাইল</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(isJobTrack ? "/job" : "/home");
              }}
              className="flex w-full items-center gap-2 rounded-lg bg-amber-400 px-3.5 py-2.5 text-left text-xs font-extrabold text-gray-950"
            >
              <span>{isJobTrack ? "💼" : "✔"}</span>
              <span>{isJobTrack ? "জব পাতা" : "হোম পেইজ"}</span>
            </button>
          </div>
        )}
      </header>

      {/* ২. মূল বই লাইব্রেরি কন্টেন্ট */}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-3.5 pt-20 pb-10 sm:px-6">
        <div className="space-y-4 border-2 border-b-4 border-[#000080]/20 border-b-[#000080] bg-white p-4 shadow-md sm:p-5">
          <div className="flex h-1 w-full">
            <div className="flex-1 bg-red-600" />
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-emerald-500" />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCategoryTab("all")}
              className={`border-b-2 px-4 py-2 text-xs font-black transition sm:text-sm ${
                categoryTab === "all"
                  ? "border-red-600 bg-[#000080] text-yellow-300"
                  : "border-slate-300 bg-slate-100 text-[#000080] hover:bg-blue-50"
              }`}
            >
              সকল বই ({filteredBooks.length})
            </button>

            <button
              type="button"
              onClick={() => setCategoryTab("textbook")}
              className={`border-b-2 px-4 py-2 text-xs font-black transition sm:text-sm ${
                categoryTab === "textbook"
                  ? "border-yellow-400 bg-emerald-600 text-white"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              {isJobTrack ? "📘 চাকরির বই ও ডাইজেস্ট" : "📘 পাঠ্যবই (Academic)"}
            </button>

            <button
              type="button"
              onClick={() => setCategoryTab("guide")}
              className={`border-b-2 px-4 py-2 text-xs font-black transition sm:text-sm ${
                categoryTab === "guide"
                  ? "border-yellow-400 bg-red-600 text-yellow-300"
                  : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
              }`}
            >
              {isJobTrack ? "📙 প্রশ্নব্যাংক ও সাজেশন" : "📙 গাইড বই (Guide)"}
            </button>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="বই বা লেখকের নাম লিখে খুঁজুন..."
            className="w-full border-2 border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
          />
        </div>
        {loading ? (
          <div className="border-2 border-slate-200 bg-white p-10 text-center text-sm font-black text-[#000080]">
            বই লোড হচ্ছে...
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="border-2 border-slate-200 bg-white p-8 text-center text-xs font-extrabold text-[#000080] sm:text-sm">
            {userClass || "আপনার শ্রেণি"}-এর জন্য এই ক্যাটাগরিতে এখনো কোনো বই যুক্ত
            করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBooks.map((book) => (
              <div
                key={book.id}
                className="flex flex-col justify-between overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-[#000080] bg-white shadow-sm transition-all hover:border-[#000080] hover:shadow-lg"
              >
                <div className="flex h-1.5 w-full">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-red-600" />
                </div>

                <div className="space-y-3 p-5">
                  <span className="inline-block border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[10px] font-black text-[#000080] uppercase">
                    {book.category === "guide"
                      ? isJobTrack
                        ? "প্রশ্নব্যাংক ও সাজেশন"
                        : "গাইড বই"
                      : isJobTrack
                        ? "চাকরির বই ও ডাইজেস্ট"
                        : "পাঠ্যবই"}
                  </span>

                  <h3 className="text-base leading-snug font-black text-[#000080] sm:text-lg">
                    {book.title}
                  </h3>

                  {book.author && (
                    <p className="text-xs font-bold text-slate-500">
                      ✍️ লেখক/প্রকাশনী: {book.author}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
                  <button
                    type="button"
                    onClick={() => setReadingBook(book)}
                    className="flex-1 border-b-2 border-yellow-400 bg-[#000080] px-3 py-2 text-center text-xs font-black text-yellow-300 transition hover:bg-red-600 hover:text-white"
                  >
                    📖 বই পড়ুন
                  </button>

                  {book.pdfUrl && (
                    <a
                      href={book.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-b-2 border-yellow-300 bg-emerald-600 px-3 py-2 text-xs font-black text-white transition hover:bg-emerald-700"
                    >
                      ⬇ ডাউনলোড
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ৩. PDF রিডার মোডাল */}
      {readingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-5">
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden border-2 border-yellow-400 bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-3 bg-[#000080] px-4 py-2.5 text-white">
              <h4 className="truncate text-xs font-black sm:text-base">
                📖 {readingBook.title}
              </h4>
              <button
                type="button"
                onClick={() => setReadingBook(null)}
                className="bg-red-600 px-3 py-1.5 text-xs font-black text-white hover:bg-red-500"
              >
                ✕ বন্ধ করুন
              </button>
            </div>

            <iframe
              src={toDrivePreview(readingBook.pdfUrl || readingBook.url || "")}
              title={readingBook.title}
              className="w-full flex-1 border-0"
              allow="autoplay"
            />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
