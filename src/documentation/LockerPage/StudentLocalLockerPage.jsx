import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import Footer from "../footer/Footer";
const LOCKER_STORAGE_KEY = "academic_samadhan_locker_v1";

export default function StudentLocalLockerPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCKER_STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [itemType, setItemType] = useState("text");
  const [title, setTitle] = useState("");
  const [contentUrl, setContentUrl] = useState("");
  const [noteText, setNoteText] = useState("");
  const [fileData, setFileData] = useState("");
  const [fileName, setFileName] = useState("");
  const [previewItem, setPreviewItem] = useState(null);
 

  // কম্পোনেন্টের ভেতরে:
  const [isJobTrack, setIsJobTrack] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) return;
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        const cls = String(snap.data()?.studentClass || "").toLowerCase();
        setIsJobTrack(
          cls.includes("job") || cls.includes("চাকরি") || cls.includes("bcs"),
        );
      } catch (err) {
        console.error(err);
      }
    });
    return () => unsub();
  }, []);
  
  useEffect(() => {
    try {
      localStorage.setItem(LOCKER_STORAGE_KEY, JSON.stringify(items));
    } catch {
      alert("ব্রাউজার স্টোরেজ পূর্ণ হয়ে গেছে! পুরোনো কিছু ফাইল ডিলিট করুন।");
    }
  }, [items]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  // ছবি বা Word (.doc/.docx) ফাইল ডিভাইস থেকে পড়ে Base64 করা
  const handleDeviceFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("দয়া করে ২ মেগাবাইটের (2 MB) চেয়ে ছোট ফাইল নির্বাচন করুন।");
      return;
    }

    setFileName(file.name);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, ""));
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFileData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert("অনুগ্রহ করে একটি শিরোনাম লিখুন।");
      return;
    }

    let finalData = "";
    if (itemType === "text") {
      if (!noteText.trim()) return alert("নোটের লেখা লিখুন।");
      finalData = noteText.trim();
    } else if (itemType === "image" || itemType === "word") {
      finalData = fileData || contentUrl.trim();
      if (!finalData) {
        return alert(
          itemType === "word"
            ? "দয়া করে একটি Word (.doc/.docx) ফাইল নির্বাচন করুন।"
            : "দয়া করে একটি ছবি নির্বাচন করুন।",
        );
      }
    } else {
      if (!contentUrl.trim()) return alert("ভিডিও বা PDF লিংক দিন।");
      finalData = contentUrl.trim();
    }

    const newItem = {
      id: Date.now().toString(),
      type: itemType,
      title: title.trim(),
      fileName: fileName || "",
      data: finalData,
      savedAt: new Date().toLocaleDateString("bn-BD"),
    };

    setItems([newItem, ...items]);
    setTitle("");
    setContentUrl("");
    setNoteText("");
    setFileData("");
    setFileName("");
  };

  const handleDelete = (id) => {
    if (!window.confirm("আপনি কি এটি লোকাল স্টোরেজ থেকে মুছে ফেলতে চান?"))
      return;
    setItems(items.filter((i) => i.id !== id));
    if (previewItem?.id === id) setPreviewItem(null);
  };

  // সংরক্ষিত টেক্সট, Word (.docx), ছবি, PDF বা ভিডিও ডাউনলোড ফাংশন
  const handleDownloadItem = (item) => {
    const safeFileName = (item.title || "study-material")
      .replace(/[^a-zA-Z0-9\u0980-\u09FF_-]/g, "_")
      .slice(0, 40);

    if (item.type === "text") {
      const content = `${item.title}\nতারিখ: ${item.savedAt}\n----------------------------\n\n${item.data}`;
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${safeFileName}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      return;
    }

    if (item.data.startsWith("data:")) {
      const link = document.createElement("a");
      link.href = item.data;
      if (item.type === "word") {
        link.download = item.fileName || `${safeFileName}.docx`;
      } else {
        link.download = item.fileName || `${safeFileName}.png`;
      }
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    let downloadTarget = item.data;
    const driveMatch =
      downloadTarget.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
      downloadTarget.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);

    if (driveMatch && driveMatch.at(1)) {
      const driveHost = ["drive", "google", "com"].join(".");
      downloadTarget = `https://${driveHost}/uc?export=download&id=${driveMatch.at(1)}`;
    }

    window.open(downloadTarget, "_blank", "noopener,noreferrer");
  };

  const filteredItems = items.filter((item) => {
    const matchTab = activeTab === "all" || item.type === activeTab;
    const matchSearch = item.title.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });
  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-slate-50 font-sans overflow-x-hidden">
      {/* রেসপন্সিভ ও পরিমিত উচ্চতার Fixed Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1 text-left">
            <span className="w-8 h-8 sm:w-9 sm:h-9 bg-amber-400 text-[#000080] flex items-center justify-center shrink-0 shadow-xs">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                className="w-4.5 h-4.5"
              >
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
            </span>
            <div className="min-w-0">
              <span className="block text-white font-extrabold text-sm sm:text-lg leading-tight truncate">
                আমার স্টাডি লকার
              </span>
              <span className="hidden sm:block text-[10px] text-amber-300 font-semibold truncate mt-0.5">
                Word (.docx), ভিডিও, PDF, ছবি ও নোট সংরক্ষণ করুন
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/quiz")}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border border-white/25 px-4 py-2 rounded-full text-xs sm:text-sm font-black transition cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-yellow-400 text-[#000080] flex items-center justify-center text-xs shrink-0">
                {isJobTrack ? "💼" : "📋"}
              </span>
              <span>{isJobTrack ? "জব পাতা" : "কুইজ পাতা"}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/profile")}
              title="আমার প্রোফাইল"
              className="group w-9 h-9 sm:w-10 sm:h-10 bg-white/12 hover:bg-amber-400 border-2 border-white/25 hover:border-white text-amber-300 hover:text-[#000080] !rounded-full flex items-center justify-center shadow-sm hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path
                  fillRule="evenodd"
                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="লগআউট"
              className="group w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-amber-400 to-orange-500 hover:from-red-500 hover:to-rose-600 text-gray-950 hover:text-white border-2 border-white/40 hover:border-white !rounded-full flex items-center justify-center shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                className="w-5 h-5"
              >
                <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                <line x1="12" y1="2" x2="12" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-20 sm:pt-24 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pb-10 space-y-5 text-left">
        <form
          onSubmit={handleAddItem}
          className="relative bg-white border-2 border-[#000080]/20 shadow-sm overflow-hidden"
        >
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-amber-400" />
            <div className="flex-1 bg-red-600" />
          </div>

          <div className="p-4 sm:p-5 space-y-3.5">
            <h2 className="text-sm sm:text-base font-black text-[#000080]">
              নতুন Word ফাইল, ভিডিও, PDF, ছবি বা নোট সেভ করুন
            </h2>

            {/* ধরন নির্বাচন বাটনসমূহ (Word .docx সহ) */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "text", label: "📝 টেক্সট নোট" },
                { id: "word", label: "📘 Word (.docx)" },
                { id: "pdf", label: "📄 PDF লিংক" },
                { id: "video", label: "🎬 ভিডিও লিংক" },
                { id: "image", label: "🖼️ ছবি (Image)" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setItemType(t.id);
                    setFileData("");
                    setFileName("");
                  }}
                  className={`px-3.5 py-2 text-xs font-extrabold border-b-2 cursor-pointer transition ${
                    itemType === t.id
                      ? "bg-[#000080] text-amber-300 border-red-600 shadow-2xs"
                      : "bg-slate-100 text-slate-700 border-slate-300 hover:bg-blue-50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="শিরোনাম লিখুন (যেমন: জীববিজ্ঞান অ্যাসাইনমেন্ট)..."
                className="w-full bg-slate-50 border-2 border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none focus:border-[#000080] focus:bg-white transition-colors"
              />

              {itemType === "word" ? (
                <input
                  type="file"
                  accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleDeviceFileChange}
                  className="w-full bg-blue-50/70 border-2 border-blue-200 px-3 py-2 text-xs font-bold text-[#000080] cursor-pointer"
                />
              ) : itemType === "image" ? (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleDeviceFileChange}
                  className="w-full bg-slate-50 border-2 border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                />
              ) : itemType !== "text" ? (
                <input
                  type="url"
                  value={contentUrl}
                  onChange={(e) => setContentUrl(e.target.value)}
                  placeholder={
                    itemType === "video"
                      ? "YouTube বা Google Drive ভিডিও লিংক দিন..."
                      : "Google Drive বা PDF লিংক দিন..."
                  }
                  className="w-full bg-slate-50 border-2 border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none focus:border-[#000080] focus:bg-white transition-colors"
                />
              ) : null}
            </div>

            {itemType === "text" && (
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="আপনার গুরুত্বপূর্ণ পড়া, সূত্র বা নোট এখানে লিখে সেভ করুন..."
                className="w-full bg-slate-50 border-2 border-slate-200 p-3 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:border-[#000080] focus:bg-white transition-colors"
              />
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#000080] to-indigo-700 hover:from-red-600 hover:to-orange-600 text-white text-xs sm:text-sm font-extrabold px-5 py-2.5 border-b-2 border-amber-400 cursor-pointer transition shadow-sm"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                className="w-4 h-4 text-amber-300"
              >
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              <span>ডিভাইসে সেভ করুন</span>
            </button>
          </div>
        </form>
        {/* ফিল্টার ট্যাব ও সার্চ */}
        <div className="bg-white border-2 border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: `সব (${items.length})` },
              { id: "word", label: "📘 Word" },
              { id: "pdf", label: "📄 PDF" },
              { id: "video", label: "🎬 ভিডিও" },
              { id: "image", label: "🖼️ ছবি" },
              { id: "text", label: "📝 নোট" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-extrabold cursor-pointer transition ${
                  activeTab === tab.id
                    ? "bg-red-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="সেভ করা ফাইল খুঁজুন..."
            className="bg-slate-50 border-2 border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#000080]"
          />
        </div>

        {/* প্রিভিউ বক্স */}
        {previewItem && (
          <div className="bg-white border-2 border-[#000080] p-4 shadow-lg space-y-3">
            <div className="flex items-center justify-between border-b pb-2 gap-2">
              <h3 className="text-sm sm:text-base font-black text-[#000080] truncate">
                {previewItem.title}
              </h3>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDownloadItem(previewItem)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1 cursor-pointer"
                >
                  ⬇ ডাউনলোড
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="bg-red-600 text-white text-xs font-bold px-3 py-1 cursor-pointer"
                >
                  ✕ বন্ধ করুন
                </button>
              </div>
            </div>

            {previewItem.type === "word" && (
              <div className="bg-blue-50 border-2 border-blue-200 p-6 text-center space-y-3">
                <span className="text-4xl block">📘</span>
                <p className="text-sm font-extrabold text-[#000080]">
                  Microsoft Word ফাইল:{" "}
                  {previewItem.fileName || `${previewItem.title}.docx`}
                </p>
                <p className="text-xs text-slate-600">
                  Word ফাইলটি আপনার ডিভাইসে ডাউনলোড করে Microsoft Word বা WPS
                  Office দিয়ে পড়ুন ও এডিট করুন।
                </p>
                <button
                  type="button"
                  onClick={() => handleDownloadItem(previewItem)}
                  className="bg-[#000080] hover:bg-emerald-600 text-white text-xs font-extrabold px-5 py-2.5 cursor-pointer transition"
                >
                  ⬇ এখনই Word ফাইল ডাউনলোড করুন
                </button>
              </div>
            )}

            {previewItem.type === "text" && (
              <p className="text-sm text-slate-800 whitespace-pre-line bg-amber-50/60 p-4 border-l-4 border-amber-500">
                {previewItem.data}
              </p>
            )}

            {previewItem.type === "image" && (
              <img
                src={previewItem.data}
                alt={previewItem.title}
                className="max-h-[70vh] mx-auto border border-slate-200"
              />
            )}

            {(previewItem.type === "video" || previewItem.type === "pdf") && (
              <iframe
                src={previewItem.data.replace("/view", "/preview")}
                title={previewItem.title}
                className="w-full h-[65vh] border-0"
                allowFullScreen
              />
            )}
          </div>
        )}

        {/* সংরক্ষিত আইটেমের তালিকা */}
        {filteredItems.length === 0 ? (
          <div className="bg-white border-2 border-slate-200 p-8 text-center text-xs sm:text-sm font-bold text-slate-500">
            আপনার লোকাল স্টোরেজে এই ক্যাটাগরিতে এখনো কিছু সেভ করা নেই।
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border-2 border-slate-200 border-l-4 border-l-[#000080] p-4 flex flex-col justify-between gap-3 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-extrabold mb-1.5">
                    <span
                      className={`px-2 py-0.5 uppercase ${
                        item.type === "word"
                          ? "bg-blue-700 text-white"
                          : "bg-blue-100 text-[#000080]"
                      }`}
                    >
                      {item.type === "word" ? "📘 WORD (.DOCX)" : item.type}
                    </span>
                    <span className="text-slate-400">{item.savedAt}</span>
                  </div>
                  <h4 className="text-sm font-black text-[#000080] line-clamp-2">
                    {item.title}
                  </h4>
                  {item.fileName && (
                    <p className="text-[11px] font-semibold text-indigo-600 truncate mt-1">
                      📎 {item.fileName}
                    </p>
                  )}
                  {item.type === "text" && (
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      {item.data}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 pt-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="flex-1 bg-[#000080] hover:bg-indigo-700 text-white text-xs font-extrabold py-2 px-2 cursor-pointer transition"
                  >
                    দেখুন / পড়ুন
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadItem(item)}
                    title="ডিভাইসে ডাউনলোড করুন"
                    className="inline-flex items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-3 py-2 cursor-pointer transition shrink-0"
                  >
                    <span>⬇</span>
                    <span>ডাউনলোড</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="মুছে ফেলুন"
                    className="bg-red-100 hover:bg-red-600 text-red-700 hover:text-white text-xs font-extrabold px-2.5 py-2 cursor-pointer transition shrink-0"
                  >
                    ✕
                  </button>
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
