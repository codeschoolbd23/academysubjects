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
    <div className="mb-2 overflow-hidden border-2 -4  -red-600 text-left shadow-md bg-transparent">
      {/* ওপরে ৩ রঙের (Red-Yellow-Navy) 3D স্মার্ট স্ট্রিপ */}
      <div className="flex h-1.5 w-full bg-transparent">
        <div className="flex-1  bg-transparent" />
        <div className="flex-1  bg-transparent" />
        <div className="flex-1  bg-transparent" />
      </div>

      <div className="space-y-2 p-2 sm:p-2.5 bg-transparent">
        {/* ১. হেডার অংশ */}
        <div className="flex flex-col justify-between gap-1.5 pb-4 sm:flex-row sm:items-center bg-transparent">
          <div className="flex items-center gap-1.5.5 bg-transparent">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center -3  bg-gradient-  shadow-sm bg-transparent">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>

            <div>
              <div className="mb-1 flex items-center gap-2 bg-transparent">
                <span className=" px-2.5 py-0.5 text-[11px] font-black ">
                  {activeSubject.title}
                </span>
                <span className="text-[11px] font-extrabold tracking-widest  uppercase">
                  VIDEO LECTURE THEATER
                </span>
              </div>
              <h3 className="text-lg leading-tight font-black  sm:text-xl">
                ক্লাস ভিডিও লেকচার ব্যবস্থাপনা
              </h3>
              <p className="mt-0.5 text-xs font-medium ">
                YouTube, Google Drive অথবা যেকোনো সরাসরি ভিডিও লিংক যুক্ত করলে
                শিক্ষার্থীরা ভিডিও থিয়েটারে দেখতে পারবে।
              </p>
            </div>
          </div>

          <span className="shrink-0 self-start border border-l-4  border-l-red-600  px-3 py-1.5 text-xs font-black  sm:self-center">
            মোট ভিডিও: {subjectVideos.length}টি
          </span>
        </div>

        {/* ২. নতুন ভিডিও যুক্ত করার ইনপুট ফর্ম */}
        <form
          onSubmit={handleAddVideo}
          className="grid grid-cols-1 items-center gap-1.5 border-2   p-3.5 sm:p-2 md:grid-cols-12"
        >
          <div className="md:col-span-5 bg-transparent">
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder="ভিডিওর শিরোনাম (যেমন: অধ্যায় ১ - মাইটোকন্ড্রিয়া)"
              className="w-full border-2   px-3.5 py-2.5 text-xs font-bold  transition-colors  focus:outline-none sm:text-sm"
            />
          </div>

          <div className="md:col-span-5 bg-transparent">
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="YouTube বা Google Drive ভিডিও লিংক পেস্ট করুন..."
              className="w-full border-2   px-3.5 py-2.5 text-xs font-bold  transition-colors  focus:outline-none sm:text-sm"
            />
          </div>

          <div className="md:col-span-2 bg-transparent">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-1.5 px-2 py-2.5 font-black whitespace-nowrap transition-all  disabled:opacity-50 sm: duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              <span className="text-base leading-none">+</span>
              <span>{saving ? "যুক্ত হচ্ছে..." : "ভিডিও যুক্ত করুন"}</span>
            </button>
          </div>
        </form>
        {/* ৩. সংরক্ষিত ভিডিও কার্ড তালিকা */}
        {subjectVideos.length === 0 ? (
          <div className="border-2 border-dashed  p-2.5 text-center text-xs font-bold  sm:text-sm bg-transparent">
            "{activeSubject.title}" বিষয়ে এখনো কোনো ক্লাস ভিডিও যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-1.5.5 md:grid-cols-2 bg-transparent">
            {subjectVideos.map((vid, index) => {
              const rawLink = vid.youtubeUrl || vid.url || "";
              const meta = detectVideoMeta(rawLink);

              return (
                <div
                  key={vid.id}
                  className="group flex items-center justify-between gap-1.5 border-2 border-l-4  border-l-red-600 p-3 shadow-2xs transition-all  hover: bg-transparent"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-1.5 bg-transparent">
                    {/* ভিডিও থাম্বনেইল বা সোর্স আইকন */}
                    <div className="relative flex h-13 w-20 shrink-0 items-center justify-center overflow-hidden border  bg-transparent">
                      {meta.thumbnail ? (
                        <img
                          src={meta.thumbnail}
                          alt={vid.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-base font-black ">
                          {meta.sourceType === "Google Drive" ? "📁" : "🎬"}
                        </span>
                      )}
                      <span className="py-0.2 absolute top-0 left-0  px-1.5 text-[9px] font-black  pointer-events-none">
                        #{index + 1}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 bg-transparent">
                      <span className="mb-0.5 inline-block  px-1.5 py-0.5 text-[9px] font-black  uppercase">
                        {meta.sourceType}
                      </span>
                      <h4 className="truncate text-sm font-black ">
                        {vid.title}
                      </h4>
                      {rawLink && (
                        <a
                          href={rawLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-extrabold  transition-colors "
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
                    className="shrink-0 border   px-3 py-1.5 text-xs font-extrabold  transition-colors    delete-btn-red"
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
