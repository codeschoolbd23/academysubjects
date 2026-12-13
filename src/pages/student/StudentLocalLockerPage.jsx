import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import Footer from "../../components/shared/Footer";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";
const LOCKER_STORAGE_KEY = "academic_samadhan_locker_v1";

export default function StudentLocalLockerPage() {
  const navigate = useNavigate();
  const location = useLocation();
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
    if (!window.confirm("আপনি কি এটি লোকাল স্টোরেজ থেকে মুছে ফেলতে চান?")) return;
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
    <div className="flex min-h-[100dvh] w-full flex-col overflow-x-hidden rounded-none border-0 bg-transparent font-sans shadow-none">
      {/* রেসপন্সিভ ও পরিমিত উচ্চতার Fixed Navbar */}

      {/* Main Content */}
      <main className="m-0 w-full max-w-full flex-1 space-y-0.5 bg-transparent p-0.5 pt-[60px] text-left">
        <form
          onSubmit={handleAddItem}
          className="00/20 relative overflow-hidden shadow-none"
        >
          <div className="flex h-1.5 w-full rounded-none border-0 bg-transparent shadow-none">
            <div className="flex-1 rounded-none border-0 bg-transparent shadow-none" />
            <div className="flex-1 rounded-none border-0 bg-transparent shadow-none" />
            <div className="flex-1 rounded-none border-0 bg-transparent shadow-none" />
          </div>

          <div className="space-y-3 rounded-none border-0 bg-transparent p-2 shadow-none">
            <h2 className="text-base text-sm font-semibold">
              নতুন Word ফাইল, ভিডিও, PDF, ছবি বা নোট সেভ করুন
            </h2>

            {/* ধরন নির্বাচন বাটনসমূহ (Word .docx সহ) */}
            <div className="flex flex-wrap gap-0.5 rounded-none border-0 bg-transparent shadow-none">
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
                  className={`px-3.5 py-2 text-xs font-medium transition ${
                    itemType === t.id ? " shadow-none" : " "
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 grid-cols-2 gap-3 rounded-none border-0 bg-transparent shadow-none">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="শিরোনাম লিখুন (যেমন: জীববিজ্ঞান অ্যাসাইনমেন্ট)..."
                className="00 w-full px-3.5 py-2.5 text-sm text-xs font-bold transition-colors focus:outline-none"
              />

              {itemType === "word" ? (
                <input
                  type="file"
                  accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleDeviceFileChange}
                  className="00 w-full px-3 py-2 text-xs font-bold"
                />
              ) : itemType === "image" ? (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleDeviceFileChange}
                  className="00 w-full px-3 py-2 text-xs font-bold"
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
                  className="00 w-full px-3.5 py-2.5 text-sm text-xs font-bold transition-colors focus:outline-none"
                />
              ) : null}
            </div>

            {itemType === "text" && (
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="আপনার গুরুত্বপূর্ণ পড়া, সূত্র বা নোট এখানে লিখে সেভ করুন..."
                className="00 w-full p-3 text-sm text-xs font-medium transition-colors focus:outline-none"
              />
            )}

            <button
              type="submit"
              className="! inline-flex items-center gap-0.5 rounded-xl border-0 !bg-transparent px-2.5 py-2.5 text-xs font-medium shadow-xs transition transition-all duration-200"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                className="h-4 w-4"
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
        <div className="00 00/60 flex flex-col flex-row items-center justify-between gap-3 rounded-none border-0 bg-transparent p-3.5 shadow-none transition-all duration-200">
          <div className="flex flex-wrap gap-3 rounded-none border-0 bg-transparent shadow-none">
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
                className={`px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === tab.id ? " 00 " : " "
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
            className="00 px-3 py-1.5 text-xs font-bold focus:outline-none"
          />
        </div>

        {/* প্রিভিউ বক্স */}
        {previewItem && (
          <div className="00 00/60 space-y-3 rounded-none border-0 bg-transparent p-2 shadow-none duration-200">
            <div className="flex items-center justify-between gap-0.5 rounded-none border-0 bg-transparent pb-2 shadow-none transition-all duration-200">
              <h3 className="truncate text-base text-sm font-semibold">
                {previewItem.title}
              </h3>
              <div className="flex shrink-0 items-center gap-0.5 rounded-none border-0 bg-transparent shadow-none">
                <button
                  type="button"
                  onClick={() => handleDownloadItem(previewItem)}
                  className="px-3 py-1 text-xs font-bold"
                >
                  ⬇ ডাউনলোড
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="px-3 py-1 text-xs font-bold"
                >
                  ✕ বন্ধ করুন
                </button>
              </div>
            </div>

            {previewItem.type === "word" && (
              <div className="00 space-y-3 rounded-none border-0 bg-transparent p-2.5 text-center shadow-none">
                <span className="block text-4xl">📘</span>
                <p className="text-sm font-medium">
                  Microsoft Word ফাইল:{" "}
                  {previewItem.fileName || `${previewItem.title}.docx`}
                </p>
                <p className="text-xs">
                  Word ফাইলটি আপনার ডিভাইসে ডাউনলোড করে Microsoft Word বা WPS
                  Office দিয়ে পড়ুন ও এডিট করুন।
                </p>
                <button
                  type="button"
                  onClick={() => handleDownloadItem(previewItem)}
                  className="px-2.5 py-2.5 text-xs font-medium transition"
                >
                  ⬇ এখনই Word ফাইল ডাউনলোড করুন
                </button>
              </div>
            )}

            {previewItem.type === "text" && (
              <p className="p-2 text-sm whitespace-pre-line">
                {previewItem.data}
              </p>
            )}

            {previewItem.type === "image" && (
              <img
                src={previewItem.data}
                alt={previewItem.title}
                className="00 mx-auto max-h-[70vh]"
              />
            )}

            {(previewItem.type === "video" || previewItem.type === "pdf") && (
              <iframe
                src={previewItem.data.replace("/view", "/preview")}
                title={previewItem.title}
                className="h-[65vh] w-full"
                allowFullScreen
              />
            )}
          </div>
        )}

        {/* সংরক্ষিত আইটেমের তালিকা */}
        {filteredItems.length === 0 ? (
          <div className="00 00/60 rounded-none border-0 bg-transparent p-2.5 text-center text-sm text-xs font-bold shadow-none duration-200">
            আপনার লোকাল স্টোরেজে এই ক্যাটাগরিতে এখনো কিছু সেভ করা নেই।
          </div>
        ) : (
          <div className="grid grid-cols-1 grid-cols-2 gap-3 rounded-none border-0 bg-transparent shadow-none lg:grid-cols-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="00 00/60 flex flex-col justify-between gap-3 rounded-none border-0 bg-transparent p-2 shadow-none transition-all duration-200"
              >
                <div>
                  <div className="mb-1.5 flex items-center justify-between rounded-none border-0 bg-transparent text-[10px] font-medium shadow-none transition-all duration-200">
                    <span
                      className={`px-2 py-0.5 uppercase ${
                        item.type === "word" ? " " : " "
                      }`}
                    >
                      {item.type === "word" ? "📘 WORD (.DOCX)" : item.type}
                    </span>
                    <span className="">{item.savedAt}</span>
                  </div>
                  <h4 className="line-clamp-2 text-sm font-semibold">
                    {item.title}
                  </h4>
                  {item.fileName && (
                    <p className="mt-1 truncate text-[11px] font-semibold">
                      📎 {item.fileName}
                    </p>
                  )}
                  {item.type === "text" && (
                    <p className="mt-1 line-clamp-2 text-xs">{item.data}</p>
                  )}
                </div>

                <div className="mt-0.5 flex items-center gap-3 rounded-none border-0 bg-transparent pt-0 shadow-none">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="flex-1 px-2 py-2 text-xs font-medium transition"
                  >
                    দেখুন / পড়ুন
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadItem(item)}
                    title="ডিভাইসে ডাউনলোড করুন"
                    className="inline-flex shrink-0 items-center justify-center gap-0.5 px-3 py-2 text-xs font-medium transition"
                  >
                    <span>⬇</span>
                    <span>ডাউনলোড</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="মুছে ফেলুন"
                    className="delete-btn-red shrink-0 px-2.5 py-2 text-xs font-medium transition"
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
