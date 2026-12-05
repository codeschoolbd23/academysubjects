import { useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc, updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

const ALL_CLASS_NAMES = [
  "ষষ্ঠ শ্রেণি",
  "সপ্তম শ্রেণি",
  "অষ্টম শ্রেণি",
  "নবম-দশম (সকল বিভাগ)",
  "নবম-দশম (বিজ্ঞান)",
  "নবম-দশম (মানবিক)",
  "নবম-দশম (ব্যবসায় শিক্ষা)",
  "একাদশ-দ্বাদশ (বিজ্ঞান)",
  "একাদশ-দ্বাদশ (মানবিক)",
  "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
  "একাদশ-দ্বাদশ (সকল বিভাগ)",
  "ডিপ্লোমা (আইসিটি)",
  "ভর্তি পরীক্ষা (Admission)",
  "Admission — মেডিকেল (Medical)",
  "Admission — ইঞ্জিনিয়ারিং (BUET/CKRUET)",
  "Admission — বিশ্ববিদ্যালয় (ক ইউনিট / বিজ্ঞান)",
  "Admission — বিশ্ববিদ্যালয় (খ ইউনিট / মানবিক)",
  "Admission — বিশ্ববিদ্যালয় (গ ইউনিট / ব্যবসায়)",
  "Job — বিসিএস (BCS)",
  "Job — ব্যাংক জব (Bank)",
  "Job — প্রাইমারি শিক্ষক (Primary)",
  "Job — NTRCA নিবন্ধন",
  "Job — সাম্প্রতিক ও সাধারণ জ্ঞান",
];

const CLASS_OPTIONS = [
  { value: "all", label: "সকল শ্রেণি (All Classes)" },
  ...ALL_CLASS_NAMES.map((cls) => ({ value: cls, label: cls })),
];

export default function AdminBookSection({ books = [] }) {
  const [bookTitle, setBookTitle] = useState("");
  const [bookCategory, setBookCategory] = useState("textbook");
  const [targetClass, setTargetClass] = useState("all");
  const [bookUrl, setBookUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const [driveFolderUrl, setDriveFolderUrl] = useState("");
  const [folderClass, setFolderClass] = useState("নবম-দশম (সকল বিভাগ)");
  const [folderCategory, setFolderCategory] = useState("textbook");
  const APPS_SCRIPT_WEB_URL = "https://script.google.com/macros/s/AKfycbwQdnZ8K6UPsGF1IPaIg_xDSmh1JaAk83KmgF2OZDudNDPktC5DFFukLC9P3e00ZKUj/exec";

const BOOK_TITLE_BN_MAP = {
  "arbi": "আরবি",
  "arabic": "আরবি",
  "pali": "পালি",
  "islam": "ইসলাম শিক্ষা",
  "islamic studies": "ইসলাম শিক্ষা",
  "hindu": "হিন্দুধর্ম শিক্ষা",
  "hindu religion": "হিন্দুধর্ম শিক্ষা",
  "buddhist": "বৌদ্ধধর্ম শিক্ষা",
  "christian": "খ্রিষ্টধর্ম শিক্ষা",
  "songgit": "সংগীত",
  "music": "সংগীত",
  "songskrito": "সংস্কৃত",
  "sanskrit": "সংস্কৃত",
  "bangla": "বাংলা",
  "bangla sahitya": "বাংলা সাহিত্য",
  "sahopath": "সহপাঠ",
  "bangla 1st paper": "বাংলা ১ম পত্র",
  "bangla 2nd paper": "বাংলা ২য় পত্র",
  "bangla grammar": "বাংলা ব্যাকরণ ও নির্মিতি",
  "math": "গণিত",
  "mathematics": "গণিত",
  "general math": "সাধারণ গণিত",
  "higher math": "উচ্চতর গণিত",
  "higher mathematics": "উচ্চতর গণিত",
  "physics": "পদার্থবিজ্ঞান",
  "chemistry": "রসায়ন",
  "biology": "জীববিজ্ঞান",
  "ict": "তথ্য ও যোগাযোগ প্রযুক্তি",
  "bgs": "বাংলাদেশ ও বিশ্বপরিচয়",
  "bangladesh and global studies": "বাংলাদেশ ও বিশ্বপরিচয়",
  "science": "বিজ্ঞান",
  "general science": "সাধারণ বিজ্ঞান",
  "accounting": "হিসাববিজ্ঞান",
  "finance": "ফিন্যান্স ও ব্যাংকিং",
  "finance and banking": "ফিন্যান্স ও ব্যাংকিং",
  "business entrepreneurship": "ব্যবসায় উদ্যোগ",
  "economics": "অর্থনীতি",
  "civics": "পৌরনীতি ও নাগরিকতা",
  "geography": "ভূগোল ও পরিবেশ",
  "history": "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা",
  "agriculture": "কৃষিশিক্ষা",
  "home science": "গার্হস্থ্য বিজ্ঞান",
  "physical education": "শারীরিক শিক্ষা ও স্বাস্থ্য",
  "career education": "ক্যারিয়ার শিক্ষা",
  "arts and crafts": "চারু ও কারুকলা",
  "charu o karukola": "চারু ও কারুকলা",
  "english for today": "English For Today",
  "english grammar": "English Grammar and Composition",
  "english grammar and composition": "English Grammar and Composition"
};

function formatBookTitleToBangla(rawName) {
  let name = String(rawName || "")
    .replace(/\.pdf$/i, "")
    .replace(/_compressed/gi, "")
    .replace(/\(\s*compressed\s*\)/gi, "")
    .replace(/^(?:Secondary|Higher Secondary|Primary|Junior)\s*\([^)]+\)\s*[-–_]?\s*\d{4}\s*[-–_]?\s*/i, "")
    .replace(/^Class\s*\d+(?:\s*[-–]\s*\d+)?\s*[-–_:]\s*/i, "")
    .replace(/[_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const lower = name.toLowerCase();
  if (BOOK_TITLE_BN_MAP[lower]) {
    return BOOK_TITLE_BN_MAP[lower];
  }

  for (const [engKey, bnVal] of Object.entries(BOOK_TITLE_BN_MAP)) {
    if (lower === engKey || lower.endsWith(" " + engKey)) {
      return bnVal;
    }
  }

  return name;
}
  const [importingFolder, setImportingFolder] = useState(false);
  const [bookPage, setBookPage] = useState(1);
  const [editingBookId, setEditingBookId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editClass, setEditClass] = useState("all");
  const [updatingBook, setUpdatingBook] = useState(false);
  const [normalizingBooks, setNormalizingBooks] = useState(false);

  const handleNormalizeExistingBooks = async () => {
    const targets = books.filter((b) => formatBookTitleToBangla(b.title) !== b.title);
    if (targets.length === 0) {
      alert("সবগুলো বইয়ের নাম ইতিমধ্যে সঠিক ও পরিচ্ছন্ন অবস্থায় আছে!");
      return;
    }
    if (!window.confirm(`${targets.length}টি বইয়ের নাম স্বয়ংক্রিয়ভাবে পরিষ্কার ও বাংলায় রূপান্তর করতে চান?`)) {
      return;
    }
    setNormalizingBooks(true);
    try {
      for (const b of targets) {
        await updateDoc(doc(db, "academicBooks", b.id), {
          title: formatBookTitleToBangla(b.title),
        });
      }
      alert(`সফলভাবে ${targets.length}টি বইয়ের নাম বাংলায় আপডেট হয়েছে!`);
    } catch (err) {
      console.error(err);
      alert("নাম আপডেট করতে সমস্যা হয়েছে।");
    } finally {
      setNormalizingBooks(false);
    }
  };

  const handleStartEdit = (book) => {
    setEditingBookId(book.id);
    setEditTitle(book.title || "");
    setEditClass(book.targetClass || "all");
  };

  const handleSaveEdit = async (bookId) => {
    if (!editTitle.trim()) {
      alert("বইয়ের নাম খালি রাখা যাবে না।");
      return;
    }
    setUpdatingBook(true);
    try {
      await updateDoc(doc(db, "academicBooks", bookId), {
        title: editTitle.trim(),
        targetClass: editClass,
      });
      setEditingBookId(null);
    } catch (err) {
      console.error("Book update error:", err);
      alert("বই আপডেট করতে সমস্যা হয়েছে।");
    } finally {
      setUpdatingBook(false);
    }
  };

  const extractFolderId = (url) => {
    const clean = String(url || "").trim();
    const m1 = clean.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    if (m1) return m1[1];
    const m2 = clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (m2) return m2[1];
    if (/^[a-zA-Z0-9_-]{15,}$/.test(clean)) return clean;
    return null;
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!bookTitle.trim() || !bookUrl.trim()) {
      alert("অনুগ্রহ করে বইয়ের নাম এবং PDF/Google Drive লিংক দিন।");
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "academicBooks"), {
        title: bookTitle.trim(),
        category: bookCategory,
        targetClass,
        pdfUrl: bookUrl.trim(),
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

  const handleImportDriveFolder = async (e) => {
    e.preventDefault();
    const folderId = extractFolderId(driveFolderUrl);
    if (!folderId) {
      alert("সঠিক Google Drive ফোল্ডার লিংক বা Folder ID দিন।");
      return;
    }

    setImportingFolder(true);

    try {
      const res = await fetch(
        `${APPS_SCRIPT_WEB_URL}?folderId=${encodeURIComponent(folderId)}`,
      );
      const data = await res.json();

      if (data.error) {
        alert(`Google Drive ত্রুটি: ${data.error}`);
        return;
      }

      const files = data.files || [];
      if (files.length === 0) {
        alert("এই ফোল্ডারে কোনো PDF ফাইল পাওয়া যায়নি।");
        return;
      }

      const driveHost = ["drive", "google", "com"].join(".");
      const existingUrls = new Set(books.map((b) => b.pdfUrl || b.url));
      let addedCount = 0;

      for (const file of files) {
        const cleanTitle = formatBookTitleToBangla(file.name);
        const viewUrl =
          file.url && file.url.includes("/file/d/")
            ? file.url
            : `https://${driveHost}/file/d/${file.id}/view`;

        if (existingUrls.has(viewUrl)) continue;

        await addDoc(collection(db, "academicBooks"), {
          title: cleanTitle,
          category: folderCategory,
          targetClass: folderClass,
          pdfUrl: viewUrl,
          url: viewUrl,
          driveFileId: file.id,
          createdAt: serverTimestamp(),
        });
        addedCount++;
      }

      alert(
        `সফলভাবে ${addedCount}টি নতুন NCTB বই (${folderClass}) লাইব্রেরিতে যুক্ত হয়েছে!`,
      );
      setDriveFolderUrl("");
    } catch (err) {
      console.error("Folder import error:", err);
      alert("ফোল্ডার ইমপোর্ট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setImportingFolder(false);
    }
  };

  const handleDeleteBook = async (bookId, title) => {
    if (
      !window.confirm(`আপনি কি "${title}" বইটি লাইব্রেরি থেকে মুছে ফেলতে চান?`)
    ) {
      return;
    }
    try {
      await deleteDoc(doc(db, "academicBooks", bookId));
    } catch (err) {
      console.error("Book delete error:", err);
      alert("ডিলিট করতে সমস্যা হয়েছে।");
    }
  };
  return (
    <div className="mb-6 overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-yellow-400 bg-white text-left shadow-md">
      <div className="flex h-1.5 w-full">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-red-600" />
        <div className="flex-1 bg-yellow-400" />
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 border-b-2 border-blue-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-3 border-red-600 bg-gradient-to-br from-[#000080] to-blue-900 text-yellow-300 shadow-sm">
              📚
            </div>
            <div>
              <h3 className="text-lg leading-tight font-black text-[#000080] sm:text-xl">
                পাঠ্যবই ও গাইড বই লাইব্রেরি ব্যবস্থাপনা
              </h3>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Google Drive ফোল্ডার লিংক দিয়ে এক ক্লিকে সব NCTB বই ইমপোর্ট করুন
                অথবা একক বই যোগ করুন।
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            
              <button
                type="button"
                disabled={normalizingBooks}
                onClick={handleNormalizeExistingBooks}
                className="cursor-pointer border-b-2 border-yellow-400 bg-red-600 px-3 py-1.5 text-xs font-black text-yellow-300 transition hover:bg-[#000080] disabled:opacity-50"
              >
                {normalizingBooks ? "রূপান্তর হচ্ছে..." : "✨ সব নাম বাংলা করুন"}
              </button>
            <span className="shrink-0 border border-l-4 border-yellow-300 border-l-red-600 bg-yellow-50 px-3 py-1.5 text-xs font-black text-[#000080]">
              মোট বই: {books.length}টি
            </span>
          </div>
        </div>

        <form
          onSubmit={handleImportDriveFolder}
          className="space-y-3 border-2 border-emerald-600/30 bg-emerald-50/50 p-3.5 sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-emerald-900 sm:text-sm">
              📂 Google Drive ফোল্ডার থেকে এক ক্লিকে সব NCTB বই ইমপোর্ট করুন
            </span>
            <select
              value={folderCategory}
              onChange={(e) => setFolderCategory(e.target.value)}
              className="border border-emerald-300 bg-white px-2 py-0.5 text-xs font-black text-[#000080]"
            >
              <option value="textbook">📘 পাঠ্যবই</option>
              <option value="guide">📙 গাইড বই</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
            <div className="md:col-span-7"><input
                type="text"
                value={driveFolderUrl}
                onChange={(e) => setDriveFolderUrl(e.target.value)}
                placeholder="Google Drive ফোল্ডার লিংক বা Folder ID..."
                className="w-full border-2 border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-[#000080] focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={folderClass}
                onChange={(e) => setFolderClass(e.target.value)}
                className="w-full border-2 border-emerald-200 bg-white px-2.5 py-2 text-xs font-extrabold text-[#000080] focus:border-emerald-700 focus:outline-none"
              >
                {CLASS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={importingFolder}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1 border-b-2 border-yellow-400 bg-emerald-700 px-3 py-2 text-xs font-black text-white transition hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-50"
              >
                <span>
                  {importingFolder ? "ইমপোর্ট হচ্ছে..." : "⚡ ফোল্ডার ইমপোর্ট"}
                </span>
              </button>
            </div>
          </div>
        </form>
        <form
          onSubmit={handleAddBook}
          className="grid grid-cols-1 items-center gap-2.5 border-2 border-slate-200 bg-slate-50 p-3.5 sm:p-4 md:grid-cols-12"
        >
          <div className="md:col-span-3">
            <input
              type="text"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="একক বইয়ের নাম..."
              className="w-full border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={targetClass}
              onChange={(e) => setTargetClass(e.target.value)}
              className="w-full border-2 border-slate-200 bg-white px-2 py-2 text-xs font-extrabold text-[#000080] focus:border-[#000080] focus:outline-none"
            >
              {CLASS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={bookCategory}
              onChange={(e) => setBookCategory(e.target.value)}
              className="w-full border-2 border-slate-200 bg-white px-2 py-2 text-xs font-extrabold text-[#000080] focus:border-[#000080] focus:outline-none"
            >
              <option value="textbook">📘 পাঠ্যবই</option>
              <option value="guide">📙 গাইড বই</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <input
              type="url"
              value={bookUrl}
              onChange={(e) => setBookUrl(e.target.value)}
              placeholder="PDF বা Google Drive লিংক..."
              className="w-full border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1 border-b-2 border-yellow-400 bg-[#000080] px-3 py-2 text-xs font-black text-yellow-300 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
            >
              <span>{saving ? "যুক্ত হচ্ছে..." : "+ বই যুক্ত করুন"}</span>
            </button>
          </div>
        </form>

        {books.length === 0 ? (
          <div className="border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs font-bold text-slate-500 sm:text-sm">
            লাইব্রেরিতে এখনো কোনো পাঠ্যবই বা গাইড বই যুক্ত করা হয়নি।
          </div>
        ) : ((() => {
            const perPage = 6;
            const totalPgs = Math.max(1, Math.ceil(books.length / perPage));
            const safePg = Math.min(bookPage, totalPgs);
            const startIdx = (safePg - 1) * perPage;
            const visibleBooks = books.slice(startIdx, startIdx + perPage);

            return (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {visibleBooks.map((book, subIdx) => {
                    const index = startIdx + subIdx;
                    
              const isGuide = book.category === "guide";
              const isEditing = editingBookId === book.id;
              return (
                <div
                  key={book.id}
                  className={`group flex flex-col justify-between gap-2.5 border-2 border-l-4 border-slate-200 bg-white p-3 shadow-2xs transition-all hover:border-[#000080] hover:bg-blue-50/40 ${
                    isGuide ? "border-l-red-600" : "border-l-[#000080]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#000080] text-[11px] font-black text-yellow-300">
                        {index + 1}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-black ${
                          isGuide
                            ? "bg-red-100 text-red-700"
                            : "bg-blue-100 text-[#000080]"
                        }`}
                      >
                        {isGuide ? "📙 গাইড" : "📘 পাঠ্যবই"}
                      </span>
                      {!isEditing && book.targetClass && book.targetClass !== "all" && (
                        <span className="bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                          {book.targetClass}
                        </span>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(book)}
                          className="cursor-pointer border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-[#000080] transition-colors hover:bg-amber-400"
                        >
                          ✏️ এডিট
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteBook(book.id, book.title)}
                        className="cursor-pointer border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-extrabold text-red-600 transition-colors hover:bg-red-600 hover:text-white"
                      >
                        মুছুন
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2 border border-amber-300 bg-amber-50/60 p-2">
                      <div>
                        <label className="mb-0.5 block text-[10px] font-black text-[#000080]">
                          বই / বিষয়ের নাম:
                        </label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full border border-[#000080]/40 bg-white px-2 py-1 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-0.5 block text-[10px] font-black text-[#000080]">
                          শ্রেণি নির্বাচন:
                        </label>
                        <select
                          value={editClass}
                          onChange={(e) => setEditClass(e.target.value)}
                          className="w-full border border-[#000080]/40 bg-white px-2 py-1 text-xs font-extrabold text-[#000080] focus:border-[#000080] focus:outline-none"
                        >
                          {CLASS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-end gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingBookId(null)}
                          className="cursor-pointer border border-slate-300 bg-white px-2.5 py-1 text-[10px] font-black text-slate-600 hover:bg-slate-100"
                        >
                          বাতিল
                        </button>
                        <button
                          type="button"
                          disabled={updatingBook}
                          onClick={() => handleSaveEdit(book.id)}
                          className="cursor-pointer bg-emerald-700 px-2.5 py-1 text-[10px] font-black text-white hover:bg-[#000080] disabled:opacity-50"
                        >
                          {updatingBook ? "সেভ হচ্ছে..." : "✓ সেভ করুন"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <h4 className="line-clamp-2 text-xs leading-snug font-black text-[#000080] sm:text-sm">
                      {book.title}
                    </h4>
                  )}

                  <a
                    href={book.pdfUrl || book.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-between border-t border-slate-100 pt-1.5 text-[11px] font-black text-emerald-700 hover:text-red-600"
                  >
                    <span>📄 PDF বইটি খুলুন</span>
                    <span>↗</span>
                  </a>
                </div>
              );
            
                  })}
                </div>

                {totalPgs > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border border-[#000080]/20 bg-slate-50 px-3 py-2">
                    <span className="text-xs font-black text-[#000080]">
                      পেজ {safePg} / {totalPgs} (মোট {books.length}টি বই)
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        disabled={safePg === 1}
                        onClick={() => setBookPage((p) => Math.max(1, p - 1))}
                        className="cursor-pointer border border-[#000080]/30 bg-white px-2.5 py-1 text-xs font-black text-[#000080] hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-40"
                      >
                        ◀ পূর্ববর্তী
                      </button>
                      {Array.from({ length: totalPgs }, (_, i) => i + 1).map((pg) => (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setBookPage(pg)}
                          className={
                            "h-7 w-7 cursor-pointer text-xs font-black transition " +
                            (safePg === pg
                              ? "bg-red-600 text-yellow-300"
                              : "border border-slate-200 bg-white text-[#000080] hover:bg-blue-50")
                          }
                        >
                          {pg}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={safePg === totalPgs}
                        onClick={() => setBookPage((p) => Math.min(totalPgs, p + 1))}
                        className="cursor-pointer border border-[#000080]/30 bg-white px-2.5 py-1 text-xs font-black text-[#000080] hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-40"
                      >
                        পরবর্তী ▶
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })())}
      </div>
    </div>
  );
}
