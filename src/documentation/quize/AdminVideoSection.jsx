import { useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

function detectVideoMeta(url) {
  const cleanUrl = (url || "").trim();
  const ytMatch = cleanUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch.at(1) && !cleanUrl.includes("://google.com")) {
    const videoId = ytMatch.at(1);
    const imgHost = ["img", "youtube", "com"].join(".");
    return {
      sourceType: "YouTube",
      videoId,
      thumbnail: `https://${imgHost}/vi/${videoId}/mqdefault.jpg`,
    };
  }
  if (
    cleanUrl.includes("://google.com") ||
    cleanUrl.includes("://google.com")
  ) {
    return {
      sourceType: "Google Drive",
      videoId: "",
      thumbnail: null,
    };
  }
  return {
    sourceType: "Direct Video",
    videoId: "",
    thumbnail: null,
  };
}

export default function AdminVideoSection({ activeSubject, videos = [] }) {
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [saving, setSaving] = useState(false);

  if (!activeSubject) return null;

  const subjectVideos = videos.filter((v) => v.subjectId === activeSubject.id);

  const handleAddVideo = async (e) => {
    e.preventDefault();
    if (!videoTitle.trim() || !videoUrl.trim()) {
      alert("অনুগ্রহ করে ভিডিওর শিরোনাম এবং লিংক দুটিই দিন।");
      return;
    }

    const meta = detectVideoMeta(videoUrl);

    setSaving(true);
    try {
      await addDoc(collection(db, "subjectVideos"), {
        subjectId: activeSubject.id,
        title: videoTitle.trim(),
        youtubeUrl: videoUrl.trim(),
        url: videoUrl.trim(),
        videoId: meta.videoId,
        createdAt: serverTimestamp(),
      });
      setVideoTitle("");
      setVideoUrl("");
    } catch (err) {
      console.error("Video add error:", err);
      alert("ভিডিও যুক্ত করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVideo = async (videoId, title) => {
    if (!window.confirm(`আপনি কি "${title}" ভিডিওটি ডিলিট করতে চান?`)) return;
    try {
      await deleteDoc(doc(db, "subjectVideos", videoId));
    } catch (err) {
      console.error("Video delete error:", err);
      alert("ডিলিট করতে সমস্যা হয়েছে।");
    }
  };
  return (
    <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-red-600 shadow-md overflow-hidden mb-6 text-left">
      {/* ওপরে ৩ রঙের (Red-Yellow-Navy) 3D স্মার্ট স্ট্রিপ */}
      <div className="w-full h-1.5 flex">
        <div className="flex-1 bg-red-600" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-[#000080]" />
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* ১. হেডার অংশ */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-blue-100 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 bg-gradient-to-br from-red-600 to-orange-600 text-yellow-300 border-b-3 border-[#000080] flex items-center justify-center shrink-0 shadow-sm">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-[#000080] text-yellow-300 text-[11px] font-black px-2.5 py-0.5">
                  {activeSubject.title}
                </span>
                <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  VIDEO LECTURE THEATER
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-[#000080] leading-tight">
                ক্লাস ভিডিও লেকচার ব্যবস্থাপনা
              </h3>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                YouTube, Google Drive অথবা যেকোনো সরাসরি ভিডিও লিংক যুক্ত করলে
                শিক্ষার্থীরা ভিডিও থিয়েটারে দেখতে পারবে।
              </p>
            </div>
          </div>

          <span className="bg-red-50 text-red-700 border border-red-200 border-l-4 border-l-red-600 text-xs font-black px-3 py-1.5 shrink-0 self-start sm:self-center">
            মোট ভিডিও: {subjectVideos.length}টি
          </span>
        </div>

        {/* ২. নতুন ভিডিও যুক্ত করার ইনপুট ফর্ম */}
        <form
          onSubmit={handleAddVideo}
          className="bg-slate-50 border-2 border-slate-200 p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
        >
          <div className="md:col-span-5">
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder="ভিডিওর শিরোনাম (যেমন: অধ্যায় ১ - মাইটোকন্ড্রিয়া)"
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none transition-colors"
            />
          </div>

          <div className="md:col-span-5">
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="YouTube বা Google Drive ভিডিও লিংক পেস্ট করুন..."
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none transition-colors"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-red-600 hover:bg-[#000080] text-white hover:text-yellow-300 text-xs sm:text-sm font-black px-4 py-2.5 border-b-2 border-yellow-400 shadow-sm transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <span className="text-base leading-none">+</span>
              <span>{saving ? "যুক্ত হচ্ছে..." : "ভিডিও যুক্ত করুন"}</span>
            </button>
          </div>
        </form>
        {/* ৩. সংরক্ষিত ভিডিও কার্ড তালিকা */}
        {subjectVideos.length === 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-300 p-8 text-center text-xs sm:text-sm font-bold text-slate-500">
            "{activeSubject.title}" বিষয়ে এখনো কোনো ক্লাস ভিডিও যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {subjectVideos.map((vid, index) => {
              const rawLink = vid.youtubeUrl || vid.url || "";
              const meta = detectVideoMeta(rawLink);

              return (
                <div
                  key={vid.id}
                  className="group bg-white hover:bg-blue-50/50 border-2 border-slate-200 hover:border-[#000080] border-l-4 border-l-red-600 p-3 flex items-center justify-between gap-3 transition-all shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* ভিডিও থাম্বনেইল বা সোর্স আইকন */}
                    <div className="relative w-20 h-13 bg-slate-900 border border-slate-300 shrink-0 overflow-hidden flex items-center justify-center">
                      {meta.thumbnail ? (
                        <img
                          src={meta.thumbnail}
                          alt={vid.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-amber-300 text-base font-black">
                          {meta.sourceType === "Google Drive" ? "📁" : "🎬"}
                        </span>
                      )}
                      <span className="absolute top-0 left-0 bg-[#000080] text-yellow-300 text-[9px] font-black px-1.5 py-0.2">
                        #{index + 1}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="inline-block bg-slate-100 text-[#000080] text-[9px] font-black uppercase px-1.5 py-0.5 mb-0.5">
                        {meta.sourceType}
                      </span>
                      <h4 className="text-sm font-black text-[#000080] truncate">
                        {vid.title}
                      </h4>
                      {rawLink && (
                        <a
                          href={rawLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-extrabold text-orange-600 hover:text-red-600 mt-0.5 transition-colors"
                        >
                          <span>ভিডিও ওপেন করে দেখুন</span>
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            className="w-3 h-3"
                          >
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </a>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteVideo(vid.id, vid.title)}
                    className="bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 hover:border-red-600 text-xs font-extrabold px-3 py-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    ডিলিট
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
