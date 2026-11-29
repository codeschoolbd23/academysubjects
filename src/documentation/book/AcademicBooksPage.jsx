import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { ADMIN_EMAIL } from '../../config';
import Footer from '../footer/Footer';

function toDrivePreview(url) {
  const driveHost = ['drive', 'google', 'com'].join('.');
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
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

      if (user.email === ADMIN_EMAIL) {
        setIsAdminUser(true);
        setUserClass("all");
      } else {
        setIsAdminUser(false);
        const uSnap = await getDoc(doc(db, "users", user.uid));
        if (!uSnap.exists() || !uSnap.data().isApproved) {
          alert("বই লাইব্রেরি ব্যবহারের জন্য অ্যাডমিনের অনুমোদন প্রয়োজন।");
          navigate("/student/profile");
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

  const filteredBooks = books.filter((b) => {
    const bookClass = (b.targetClass || "").trim();
    const matchClass = isAdminUser
      ? true
      : userClass !== "" && bookClass === userClass;

    const matchCat = categoryTab === "all" || b.category === categoryTab;
    const matchSearch =
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      (b.author || "").toLowerCase().includes(search.toLowerCase());

    return matchClass && matchCat && matchSearch;
  });
  return (
    <div className="min-h-[100dvh] w-full max-w-full flex flex-col bg-slate-50 font-sans overflow-x-hidden">
      {/* মোবাইল থ্রি-লাইন মেনু ও ডেস্কটপ রেসপন্সিভ Fixed Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          {/* বাম পাশ: আইকন, শিরোনাম ও ছোট শ্রেণি ব্যাজ */}
          <div className="flex items-center gap-2 min-w-0 flex-1 select-none">
            <span className="text-lg sm:text-xl shrink-0">📚</span>
            <div className="min-w-0 text-left">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-white font-extrabold text-sm sm:text-lg leading-tight truncate">
                  বই লাইব্রেরি
                </span>
                {userClass && userClass !== "all" && (
                  <span className="bg-amber-400 text-gray-950 text-[8px] sm:text-xs font-bold px-1.5 py-0.5 rounded-full truncate max-w-[125px] sm:max-w-none">
                    {userClass}
                  </span>
                )}
              </div>
              <span className="hidden sm:block text-[10px] text-amber-300 font-semibold">
                আপনার শ্রেণির নির্ধারিত পাঠ্যবই ও গাইড বইসমূহ
              </span>
            </div>
          </div>

          {/* ডেস্কটপ ও ট্যাবলেট বাটনসমূহ */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/student/profile")}
              title="আমার প্রোফাইল"
              aria-label="আমার প্রোফাইল"
              className="group w-10 h-10 rounded-full bg-amber-400 hover:bg-amber-300 text-[#000080] border-2 border-white/80 flex items-center justify-center shadow-md transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shrink-0"
            >
              {/* বড় ও স্পষ্ট 3D-স্টাইল হিউম্যান প্রোফাইল SVG আইকন */}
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
              onClick={() => navigate("/quiz")}
              className="group inline-flex items-center gap-2 text-sm bg-amber-400 hover:bg-amber-300 text-gray-950 font-extrabold px-4 py-2 rounded-full shadow-xs transition-all duration-200 active:scale-95 cursor-pointer"
            >
              {/* তীর চিহ্নের বদলে স্মার্ট কুইজ ব্যাজ আইকন */}
              <span className="w-5 h-5 rounded-full bg-[#000080] text-amber-300 flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform">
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
              </span>
              <span>কুইজ পাতা</span>
            </button>
          </div>

          {/* মোবাইল থ্রি-লাইন (Hamburger) বাটন */}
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

        {/* মোবাইল থ্রি-লাইন ড্রপডাউন মেনু */}
        {mobileMenuOpen && (
          <div className="sm:hidden bg-[#000066] border-t border-white/15 px-3.5 py-3 space-y-2 shadow-xl">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/student/profile");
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
                navigate("/quiz");
              }}
              className="w-full text-left flex items-center gap-2 px-3.5 py-2.5 rounded-none bg-amber-400 hover:bg-amber-300 text-gray-950 font-bold text-xs cursor-pointer"
            >
              <span>←</span>
              <span>কুইজ পাতায় ফিরে যান</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-18 sm:pt-24 max-w-6xl w-full mx-auto px-0 sm:px-6 pb-2 sm:pb-8 space-y-2.5 sm:space-y-4">
        {/* প্রোফাইলে শ্রেণি সেট করা না থাকলে সতর্কবার্তা */}
        {!loading && !isAdminUser && !userClass && (
          <div className="bg-amber-50 border-y sm:border border-amber-300 rounded-none p-4 text-center space-y-2">
            <p className="text-xs sm:text-sm font-extrabold text-[#000080]">
              ⚠️ আপনার প্রোফাইলে এখনো কোনো শ্রেণি নির্বাচন করা হয়নি!
            </p>
            <p className="text-xs text-slate-700">
              আপনার শ্রেণির বই দেখতে প্রথমে প্রোফাইল এডিট করে আপনার শ্রেণি সেভ
              করুন।
            </p>
            <button
              type="button"
              onClick={() => navigate("/student/profile")}
              className="bg-[#000080] text-white text-xs font-bold px-4 py-2 rounded-none cursor-pointer"
            >
              প্রোফাইলে গিয়ে শ্রেণি সেট করুন →
            </button>
          </div>
        )}

        {/* শার্প-এজ ও Red-Blue-Green কালার ক্যাটাগরি ট্যাব ও সার্চ বার */}
        <div className="relative bg-white rounded-none border-2 border-[#000080]/20 shadow-md overflow-hidden">
          {/* ওপরে ৩ রঙের (Red-Blue-Green) স্মার্ট অ্যাকসেন্ট স্ট্রিপ */}
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-red-600" />
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-emerald-600" />
          </div>

          <div className="p-3.5 sm:p-5 space-y-3">
            {/* ৩ রঙের শার্প-এজ ক্যাটাগরি বাটনসমূহ */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCategoryTab("all")}
                className={`px-3.5 py-2 text-xs sm:text-sm font-extrabold rounded-none border-b-2 cursor-pointer transition-all ${
                  categoryTab === "all"
                    ? "bg-[#000080] text-white border-red-500 shadow-xs"
                    : "bg-blue-50 text-[#000080] border-blue-200 hover:bg-blue-100"
                }`}
              >
                সকল বই ({filteredBooks.length})
              </button>

              <button
                type="button"
                onClick={() => setCategoryTab("academic")}
                className={`px-3.5 py-2 text-xs sm:text-sm font-extrabold rounded-none border-b-2 cursor-pointer transition-all ${
                  categoryTab === "academic"
                    ? "bg-emerald-600 text-white border-[#000080] shadow-xs"
                    : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                📘 পাঠ্যবই (Academic)
              </button>

              <button
                type="button"
                onClick={() => setCategoryTab("guide")}
                className={`px-3.5 py-2 text-xs sm:text-sm font-extrabold rounded-none border-b-2 cursor-pointer transition-all ${
                  categoryTab === "guide"
                    ? "bg-red-600 text-white border-emerald-400 shadow-xs"
                    : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                }`}
              >
                📙 গাইড বই (Guide)
              </button>
            </div>

            {/* শার্প-এজ সার্চ ইনপুট বক্স */}
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="বই বা লেখকের নাম লিখে খুঁজুন..."
                className="w-full bg-blue-50/70 border-2 border-blue-200 border-l-4 border-l-red-600 rounded-none px-4 py-2.5 text-xs sm:text-sm text-[#000080] font-bold placeholder:text-slate-500 focus:outline-none focus:border-[#000080] focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>
        {/* সরাসরি অনলাইন বই রিডার */}
        {readingBook && (
          <div className="bg-white rounded-none border-2 border-[#000080] overflow-hidden shadow-xl">
            <div className="bg-gradient-to-r from-red-600 via-[#000080] to-emerald-700 text-white px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-extrabold truncate">
                📖 পড়ছেন: {readingBook.title}
              </span>
              <button
                type="button"
                onClick={() => setReadingBook(null)}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold px-3 py-1 rounded-none border-b-2 border-white/60 cursor-pointer shrink-0"
              >
                ✕ বন্ধ করুন
              </button>
            </div>
            <iframe
              src={toDrivePreview(readingBook.driveUrl)}
              title={readingBook.title}
              className="w-full h-[75vh]"
            />
          </div>
        )}

        {/* বইয়ের গ্রিড তালিকা (শার্প-এজ Red-Blue-Green ডিজাইন) */}
        {loading ? (
          <div className="bg-white py-6 px-4 text-center text-xs sm:text-sm font-bold text-[#000080] border-2 border-blue-200 rounded-none">
            বই লাইব্রেরি লোড হচ্ছে...
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="bg-gradient-to-r from-red-50/70 via-blue-50/70 to-emerald-50/70 py-6 px-4 text-center text-xs sm:text-sm font-extrabold text-[#000080] border-2 border-[#000080]/20 border-l-4 border-l-red-600 rounded-none shadow-2xs">
            {userClass && userClass !== "all"
              ? `${userClass}-এর জন্য এই ক্যাটাগরিতে এখনো কোনো বই যুক্ত করা হয়নি।`
              : "এই ক্যাটাগরিতে এখনো কোনো বই যুক্ত করা হয়নি।"}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {filteredBooks.map((book, idx) => (
              <div
                key={book.id}
                className={`group rounded-none p-4 sm:p-5 border-2 border-[#000080]/15 hover:border-red-600 shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col justify-between gap-3 text-left ${
                  idx % 2 === 0
                    ? "bg-blue-50/40 hover:bg-white"
                    : "bg-emerald-50/40 hover:bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-none border-l-4 ${
                        book.category === "guide"
                          ? "bg-red-600 text-white border-[#000080]"
                          : "bg-emerald-600 text-white border-red-500"
                      }`}
                    >
                      {book.category === "guide" ? "📙 গাইড বই" : "📘 পাঠ্যবই"}
                    </span>
                    <span className="text-[10px] font-extrabold text-[#000080] bg-blue-100 px-2 py-0.5 rounded-none">
                      {book.targetClass}
                    </span>
                  </div>

                  <h2 className="text-base font-black text-[#000080] group-hover:text-red-600 transition-colors mt-2.5 leading-snug">
                    {book.title}
                  </h2>
                  <p className="text-xs font-bold text-emerald-700 mt-1">
                    ✍️ {book.author}
                  </p>
                </div>

                <div className="flex gap-2 pt-2.5 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setReadingBook(book)}
                    className="flex-1 bg-[#000080] hover:bg-red-600 text-white text-xs font-extrabold py-2.5 rounded-none border-b-2 border-emerald-400 cursor-pointer transition-colors"
                  >
                    📖 অনলাইনে পড়ুন
                  </button>
                  <a
                    href={book.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-600 hover:bg-red-600 text-white text-xs font-extrabold px-4 py-2.5 rounded-none border-b-2 border-[#000080] transition-colors flex items-center"
                  >
                    ⬇ PDF
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
