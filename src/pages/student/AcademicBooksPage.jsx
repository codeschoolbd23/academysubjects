import PermissionGuard from "../../components/shared/PermissionGuard";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import JobNavbar from "../../features/job/JobNavbar";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";
import Footer from "../../components/shared/Footer";

export default function AcademicBooksPage() {
  return (
    <PermissionGuard>
      <AcademicBooksPageInner />
    </PermissionGuard>
  );
}

function AcademicBooksPageInner() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isNctbOpenMode = searchParams.get("mode") === "nctb";

  const [books, setBooks] = useState([]);
  const [userClass, setUserClass] = useState("");
  const [selectedNctbClass, setSelectedNctbClass] = useState("all");
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  // BOOK_LOAD_SAFETY_TIMEOUT
  useEffect(() => { const t = setTimeout(() => setLoading(false), 1500); return () => clearTimeout(t); }, []);
  const [categoryTab, setCategoryTab] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let unsubBooks = () => {};
    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!u) { setLoading(false); }
      const adminFlag = u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      setIsAdmin(adminFlag);
      if (adminFlag) {
        setUserClass("all");
      } else {
        try {
          const snap = await getDoc(doc(db, "users", u.uid));
          if (snap.exists()) setUserClass(snap.data().studentClass || "all");
        } catch {}
      }
      unsubBooks = onSnapshot(
        collection(db, "academicBooks"),
        (snap) => { setBooks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))); setLoading(false); },
        () => setLoading(false),
      );
    });
    return () => { unsubAuth(); unsubBooks(); };
  }, [navigate]);

  const lowerUserClass = String(userClass || "").toLowerCase();
  const isJobTrack = ["job", "চাকরি", "bcs", "bank", "ntrca", "primary"].some((k) => lowerUserClass.includes(k));
  const isJobBook = (b) => ["job", "চাকরি", "bcs", "bank", "ntrca", "primary"].some((k) => `${b.targetClass || ""} ${b.bookType || ""} ${b.category || ""}`.toLowerCase().includes(k));

  
  const getClassRank = (clsName) => {
    const s = String(clsName || "").toLowerCase();
    if (s.includes("1") && !s.includes("10") && !s.includes("11") && !s.includes("12") || s.includes("প্রথম") || s.includes("১ম")) return 1;
    if (s.includes("2") && !s.includes("12") || s.includes("দ্বিতীয়") || s.includes("২য়")) return 2;
    if (s.includes("3") || s.includes("তৃতীয়") || s.includes("৩য়")) return 3;
    if (s.includes("4") || s.includes("চতুর্থ") || s.includes("৪র্থ")) return 4;
    if (s.includes("5") || s.includes("পঞ্চম") || s.includes("৫ম")) return 5;
    if (s.includes("6") || s.includes("ষষ্ঠ") || s.includes("৬ষ্ঠ")) return 6;
    if (s.includes("7") || s.includes("সপ্তম") || s.includes("৭ম")) return 7;
    if (s.includes("8") || s.includes("অষ্টম") || s.includes("৮ম")) return 8;
    if (s.includes("9") || s.includes("10") || s.includes("নবম") || s.includes("দশম") || s.includes("ssc")) return 9;
    if (s.includes("11") || s.includes("12") || s.includes("একাদশ") || s.includes("দ্বাদশ") || s.includes("hsc")) return 11;
    return 99;
  };

  const availableNctbClasses = Array.from(
    new Set(books.filter((b) => !isJobBook(b) && b.targetClass && b.targetClass !== "all").map((b) => String(b.targetClass).trim()))
  ).sort((a, b) => getClassRank(a) - getClassRank(b) || a.localeCompare(b));

  const filteredBooks = books.filter((b) => {
    const typeStr = String(b.bookType || b.category || "").toLowerCase();
    const isGuide = ["guide", "গাইড", "suggestion", "সাজেশন"].some((k) => typeStr.includes(k));
    if (isNctbOpenMode) {
      if (isJobBook(b) || isGuide) return false;
      if (selectedNctbClass !== "all" && String(b.targetClass || "").trim() !== selectedNctbClass) return false;
    } else {
      if (!isAdmin && userClass && userClass !== "all") {
        const target = String(b.targetClass || "all").toLowerCase();
        if (target !== "all" && target !== lowerUserClass) return false;
      }
      if (categoryTab === "textbook" && isGuide) return false;
      if (categoryTab === "guide" && !isGuide) return false;
    }
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return [b.title, b.subjectName, b.author, b.targetClass].some((v) => String(v || "").toLowerCase().includes(q));
  }).sort((a, b) => getClassRank(a.targetClass) - getClassRank(b.targetClass) || String(a.title || "").localeCompare(String(b.title || "")));

  const openBook = (book) => {
    const url = book.pdfUrl || book.url || "";
    if (!url) return;
    navigate(`/external?doc=medhapulse-${encodeURIComponent(String(book.title || "book").trim().replace(/\s+/g, "-"))}`, { state: { url, title: book.title } });
  };

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-hidden text-left font-sans rounded-none shadow-none border-0 bg-transparent">
      

      <main className={`mx-auto w-full max-w-full w-full flex-1 space-y-0.5 px-3.5 pb-8 sm:px-2.5 ${isJobTrack || isNctbOpenMode ? "pt-0 mt-0" : "pt-0 mt-0 sm:pt-0 mt-0 mt-0"}`}>
        <div className="flex flex-col justify-between gap-0.5.5 -200/15 p-3.5 sm:flex-row sm:items-center -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 transition-all hover: bg-transparent rounded-2xl  backdrop-blur-md p-3 shadow-sm hover:-translate-y-0.5  hover:shadow-md">
          {isNctbOpenMode ? (
            <div className="flex flex-wrap items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
              <span className=" px-3 py-1.5 text-xs font-semibold ">📚 সকল শ্রেণির NCTB পাঠ্যবই ({filteredBooks.length})</span>
              <select value={selectedNctbClass} onChange={(e) => setSelectedNctbClass(e.target.value)} className="cursor-pointer -200  px-3 py-1.5 text-xs font-semibold  focus:outline-none">
                <option value="all">🏫 সকল শ্রেণি (All Classes)</option>
                {availableNctbClasses.map((cls) => (<option key={cls} value={cls}>{cls}</option>))}
              </select>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
              <button type="button" onClick={() => setCategoryTab(categoryTab === "textbook" ? "all" : "textbook")} className={`cursor-pointer -2 px-2 py-2 text-xs font-semibold transition sm:text-sm ${categoryTab === "textbook" ? "-400  " : "-200   "}`}>
                {isJobTrack ? "📘 মেধা সিরিজ বই" : "📘 পাঠ্যবই (Academic)"}
              </button>
              <button type="button" onClick={() => setCategoryTab(categoryTab === "guide" ? "all" : "guide")} className={`cursor-pointer -2 px-2 py-2 text-xs font-semibold transition sm:text-sm ${categoryTab === "guide" ? "-400  " : "-200   "}`}>
                {isJobTrack ? "📙 মেধা সিরিজ প্রশ্নব্যাংক সাজেশন" : "📙 গাইড বই (Guide)"}
              </button>
            </div>
          )}
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="বই বা শ্রেণির নাম লিখে খুঁজুন..." className="w-full -200  px-2 py-2 text-xs font-bold  -[#000080] focus:outline-none sm:w-64 sm:text-sm" />
        </div>

        {loading ? (
          <div className="-200/15 p-2.5 text-center text-sm font-semibold  -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">বই লোড হচ্ছে...</div>
        ) : filteredBooks.length === 0 ? (
          <div className="-300 p-2.5 text-center text-xs font-bold  sm:text-sm -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">এই ক্যাটাগরিতে এখনো কোনো বই যুক্ত করা হয়নি।</div>
        ) : (
          <div className="grid grid-cols-1 gap-0.5.5 sm:grid-cols-2 lg:grid-cols-3 rounded-none shadow-none border-0 bg-transparent">
            {filteredBooks.map((book) => {
              const coverImg = book.coverUrl || book.coverImage || book.imageUrl || book.thumbnail || book.photoUrl || "";
              return (
                <div key={book.id} className="group flex flex-col justify-between gap-0.5 -4 -[#000080]/15 -red-600 p-2 transition hover:-translate-y-0.5 hover:-[#000080] -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 transition-all hover: bg-transparent rounded-2xl  backdrop-blur-md p-3 shadow-sm  hover:shadow-md">
                  <div className="space-y-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                    {/* ????? ???? ??? ??????? */}
                    <div
                      onClick={() => openBook(book)}
                      className="relative h-24 w-full cursor-pointer overflow-hidden -[#000080]/15 bg-linear-to-br   "
                    >
                      {coverImg ? (
                        <img
                          src={coverImg}
                          alt={book.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-2.5 text-center  rounded-none shadow-none border-0 bg-transparent">
                          <div className="mb-1 flex h-9 w-9 items-center justify-center rounded-full -300/60 /15 text-lg -200/60 shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
                            📖
                          </div>
                          <span className="line-clamp-2 text-xs font-semibold  drop-shadow-none">
                            {book.title}
                          </span>
                          {book.targetClass && book.targetClass !== "all" && (
                            <span className="mt-1  px-2 py-0.5 text-[9px] font-bold ">
                              {book.targetClass}
                            </span>
                          )}
                        </div>
                      )}

                      <span className="absolute top-1.5 left-1.5   px-1.5 py-0.5 text-[9px] font-semibold  shadow-none pointer-events-none">
                        {book.bookType ||((book?.targetClass || book?.category || "").toLowerCase().includes("job") || (book?.targetClass || "").includes("চাকরি") || (book?.targetClass || "").toLowerCase().includes("bcs") || (book?.targetClass || "").toLowerCase().includes("bank")) ? "মেধা বুক" : "NCTB বই"}
                      </span>
                      {book.targetClass && book.targetClass !== "all" && (
                        <span className="absolute top-1.5 right-1.5  px-1.5 py-0.5 text-[9px] font-semibold  shadow-none pointer-events-none">
                          {book.targetClass}
                        </span>
                      )}
                    </div>

                    <h3 className="line-clamp-1 text-xs font-semibold  sm:text-sm">{book.title}</h3>
                    {book.subjectName && (
                      <p className="text-[11px] font-bold ">📘 বিষয়: {book.subjectName}</p>
                    )}
                  </div>

                  <button type="button" onClick={() => openBook(book)} className="w-full cursor-pointer bg-linear-to-r   py-1.5 text-center text-xs font-semibold  transition hover: hover: ">
                    📖 বই পড়ুন →
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
