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
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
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
    <div className="mb-6 overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-red-600 bg-white text-left shadow-md">
      {/* ওপরে ৩ রঙের (Red-Yellow-Navy) 3D স্মার্ট স্ট্রিপ */}
      <div className="flex h-1.5 w-full">
        <div className="flex-1 bg-red-600" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-[#000080]" />
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* ১. হেডার অংশ */}
        <div className="flex flex-col justify-between gap-3 border-b-2 border-blue-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-3 border-[#000080] bg-gradient-to-br from-red-600 to-orange-600 text-yellow-300 shadow-sm">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>

            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="bg-[#000080] px-2.5 py-0.5 text-[11px] font-black text-yellow-300">
                  {activeSubject.title}
                </span>
                <span className="text-[11px] font-extrabold tracking-widest text-slate-400 uppercase">
                  VIDEO LECTURE THEATER
                </span>
              </div>
              <h3 className="text-lg leading-tight font-black text-[#000080] sm:text-xl">
                ক্লাস ভিডিও লেকচার ব্যবস্থাপনা
              </h3>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                YouTube, Google Drive অথবা যেকোনো সরাসরি ভিডিও লিংক যুক্ত করলে
                শিক্ষার্থীরা ভিডিও থিয়েটারে দেখতে পারবে।
              </p>
            </div>
          </div>

          <span className="shrink-0 self-start border border-l-4 border-red-200 border-l-red-600 bg-red-50 px-3 py-1.5 text-xs font-black text-red-700 sm:self-center">
            মোট ভিডিও: {subjectVideos.length}টি
          </span>
        </div>

        {/* ২. নতুন ভিডিও যুক্ত করার ইনপুট ফর্ম */}
        <form
          onSubmit={handleAddVideo}
          className="grid grid-cols-1 items-center gap-3 border-2 border-slate-200 bg-slate-50 p-3.5 sm:p-4 md:grid-cols-12"
        >
          <div className="md:col-span-5">
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder="ভিডিওর শিরোনাম (যেমন: অধ্যায় ১ - মাইটোকন্ড্রিয়া)"
              className="w-full border-2 border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#000080] transition-colors focus:border-[#000080] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="md:col-span-5">
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="YouTube বা Google Drive ভিডিও লিংক পেস্ট করুন..."
              className="w-full border-2 border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#000080] transition-colors focus:border-[#000080] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-1.5 border-b-2 border-yellow-400 bg-red-600 px-4 py-2.5 text-xs font-black whitespace-nowrap text-white shadow-sm transition-all hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-50 sm:text-sm"
            >
              <span className="text-base leading-none">+</span>
              <span>{saving ? "যুক্ত হচ্ছে..." : "ভিডিও যুক্ত করুন"}</span>
            </button>
          </div>
        </form>
        {/* ৩. সংরক্ষিত ভিডিও কার্ড তালিকা */}
        {subjectVideos.length === 0 ? (
          <div className="border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs font-bold text-slate-500 sm:text-sm">
            "{activeSubject.title}" বিষয়ে এখনো কোনো ক্লাস ভিডিও যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {subjectVideos.map((vid, index) => {
              const rawLink = vid.youtubeUrl || vid.url || "";
              const meta = detectVideoMeta(rawLink);

              return (
                <div
                  key={vid.id}
                  className="group flex items-center justify-between gap-3 border-2 border-l-4 border-slate-200 border-l-red-600 bg-white p-3 shadow-2xs transition-all hover:border-[#000080] hover:bg-blue-50/50"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {/* ভিডিও থাম্বনেইল বা সোর্স আইকন */}
                    <div className="relative flex h-13 w-20 shrink-0 items-center justify-center overflow-hidden border border-slate-300 bg-slate-900">
                      {meta.thumbnail ? (
                        <img
                          src={meta.thumbnail}
                          alt={vid.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-base font-black text-amber-300">
                          {meta.sourceType === "Google Drive" ? "📁" : "🎬"}
                        </span>
                      )}
                      <span className="py-0.2 absolute top-0 left-0 bg-[#000080] px-1.5 text-[9px] font-black text-yellow-300">
                        #{index + 1}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="mb-0.5 inline-block bg-slate-100 px-1.5 py-0.5 text-[9px] font-black text-[#000080] uppercase">
                        {meta.sourceType}
                      </span>
                      <h4 className="truncate text-sm font-black text-[#000080]">
                        {vid.title}
                      </h4>
                      {rawLink && (
                        <a
                          href={rawLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-extrabold text-orange-600 transition-colors hover:text-red-600"
                        >
                          <span>ভিডিও ওপেন করে দেখুন</span>
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            className="h-3 w-3"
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
                    className="shrink-0 border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-extrabold text-red-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white"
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
