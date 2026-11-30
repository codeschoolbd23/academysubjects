import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import Footer from "../footer/Footer";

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
        : userClass !== "" && bookClass === userClass;

    const matchCat = categoryTab === "all" || b.category === categoryTab;
    const matchSearch =
      (b.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (b.author || "").toLowerCase().includes(search.toLowerCase());

    return matchClass && matchCat && matchSearch;
  });
  return (
    <div className="min-h-[100dvh] w-full max-w-full flex flex-col bg-slate-50 font-sans overflow-x-hidden text-left">
      {/* ১. মোবাইল থ্রি-লাইন মেনু ও ডেস্কটপ রেসপন্সিভ Fixed Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1 select-none">
            <span className="text-lg sm:text-xl shrink-0">📚</span>
            <div className="min-w-0 text-left">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-white font-extrabold text-sm sm:text-lg leading-tight truncate">
                  বই লাইব্রেরি
                </span>
                {userClass && userClass !== "all" && (
                  <span className="bg-amber-400 text-gray-950 text-[8px] sm:text-xs font-bold px-1.5 py-0.5 rounded-full truncate max-w-[130px] sm:max-w-none">
                    {userClass}
                  </span>
                )}
              </div>
              <span className="hidden sm:block text-[10px] text-amber-300 font-semibold">
                {isJobTrack
                  ? "চাকরির প্রস্তুতির নির্ধারিত বই ও ডাইজেস্টসমূহ"
                  : "আপনার শ্রেণির নির্ধারিত পাঠ্যবই ও গাইড বইসমূহ"}
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              title="আমার প্রোফাইল"
              aria-label="আমার প্রোফাইল"
              className="group w-10 h-10 rounded-full bg-amber-400 hover:bg-amber-300 text-[#000080] border-2 border-white/80 flex items-center justify-center shadow-md transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shrink-0"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path
                  fillRule="evenodd"
                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/quiz")}
              className="group inline-flex items-center gap-2 text-sm bg-amber-400 hover:bg-amber-300 text-gray-950 font-extrabold px-4 py-2 rounded-full shadow-xs transition-all duration-200 active:scale-95 cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-[#000080] text-amber-300 flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform">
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
                    className="w-3.5 h-3.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </span>
              <span>{isJobTrack ? "জব পাতা" : "কুইজ পাতা"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="মেনু খুলুন"
            className="sm:hidden p-2 rounded-none bg-white/10 hover:bg-white/20 text-amber-300 border border-white/20 transition cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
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
                className="w-5 h-5"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="sm:hidden bg-[#000066] border-t border-white/15 px-3.5 py-3 space-y-2 shadow-xl">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/profile");
              }}
              className="w-full text-left flex items-center gap-2 px-3.5 py-2.5 rounded-none bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
            >
              <span>👤</span>
              <span>শিক্ষার্থী প্রোফাইল</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(isJobTrack ? "/job" : "/quiz");
              }}
              className="w-full text-left flex items-center gap-2 px-3.5 py-2.5 rounded-none bg-amber-400 text-gray-950 font-extrabold text-xs cursor-pointer"
            >
              <span>{isJobTrack ? "💼" : "✔"}</span>
              <span>{isJobTrack ? "জব পাতা" : "কুইজ পাতা"}</span>
            </button>
          </div>
        )}
      </header>

      {/* ২. মূল বই লাইব্রেরি কন্টেন্ট */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-20 pb-10 space-y-5">
        <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-[#000080] p-4 sm:p-5 shadow-md space-y-4">
          <div className="w-full h-1 flex">
            <div className="flex-1 bg-red-600" />
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-emerald-500" />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCategoryTab("all")}
              className={`px-4 py-2 text-xs sm:text-sm font-black border-b-2 cursor-pointer transition ${
                categoryTab === "all"
                  ? "bg-[#000080] text-yellow-300 border-red-600"
                  : "bg-slate-100 text-[#000080] border-slate-300 hover:bg-blue-50"
              }`}
            >
              সকল বই ({filteredBooks.length})
            </button>

            <button
              type="button"
              onClick={() => setCategoryTab("textbook")}
              className={`px-4 py-2 text-xs sm:text-sm font-black border-b-2 cursor-pointer transition ${
                categoryTab === "textbook"
                  ? "bg-emerald-600 text-white border-yellow-400"
                  : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
              }`}
            >
              {isJobTrack ? "📘 চাকরির বই ও ডাইজেস্ট" : "📘 পাঠ্যবই (Academic)"}
            </button>

            <button
              type="button"
              onClick={() => setCategoryTab("guide")}
              className={`px-4 py-2 text-xs sm:text-sm font-black border-b-2 cursor-pointer transition ${
                categoryTab === "guide"
                  ? "bg-red-600 text-yellow-300 border-yellow-400"
                  : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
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
            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-[#000080] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none"
          />
        </div>
        {loading ? (
          <div className="bg-white border-2 border-slate-200 p-10 text-center text-sm font-black text-[#000080]">
            বই লোড হচ্ছে...
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="bg-white border-2 border-slate-200 p-8 text-center text-xs sm:text-sm font-extrabold text-[#000080]">
            {userClass || "আপনার শ্রেণি"}-এর জন্য এই ক্যাটাগরিতে এখনো কোনো বই
            যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBooks.map((book) => (
              <div
                key={book.id}
                className="bg-white border-2 border-[#000080]/20 hover:border-[#000080] border-b-4 border-b-[#000080] shadow-sm hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden"
              >
                <div className="w-full h-1.5 flex">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-red-600" />
                </div>

                <div className="p-5 space-y-3">
                  <span className="inline-block bg-blue-50 text-[#000080] border border-blue-200 text-[10px] font-black px-2.5 py-0.5 uppercase">
                    {book.category === "guide"
                      ? isJobTrack
                        ? "প্রশ্নব্যাংক ও সাজেশন"
                        : "গাইড বই"
                      : isJobTrack
                        ? "চাকরির বই ও ডাইজেস্ট"
                        : "পাঠ্যবই"}
                  </span>

                  <h3 className="text-base sm:text-lg font-black text-[#000080] leading-snug">
                    {book.title}
                  </h3>

                  {book.author && (
                    <p className="text-xs font-bold text-slate-500">
                      ✍️ লেখক/প্রকাশনী: {book.author}
                    </p>
                  )}
                </div>

                <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setReadingBook(book)}
                    className="flex-1 bg-[#000080] hover:bg-red-600 text-yellow-300 hover:text-white text-xs font-black py-2 px-3 border-b-2 border-yellow-400 cursor-pointer transition text-center"
                  >
                    📖 বই পড়ুন
                  </button>

                  {book.pdfUrl && (
                    <a
                      href={book.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-2 px-3 border-b-2 border-yellow-300 transition"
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
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 sm:p-5">
          <div className="bg-white w-full max-w-5xl h-[88vh] border-2 border-yellow-400 flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-[#000080] text-white px-4 py-2.5 flex items-center justify-between gap-3">
              <h4 className="text-xs sm:text-base font-black truncate">
                📖 {readingBook.title}
              </h4>
              <button
                type="button"
                onClick={() => setReadingBook(null)}
                className="bg-red-600 hover:bg-red-500 text-white text-xs font-black px-3 py-1.5 cursor-pointer"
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
