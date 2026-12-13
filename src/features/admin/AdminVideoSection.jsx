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
  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    const imgHost = ["img", "youtube", "com"].join(".");
    return {
      sourceType: "YouTube",
      videoId,
      thumbnail: `https://${imgHost}/vi/${videoId}/mqdefault.jpg`,
    };
  }
  if (cleanUrl.toLowerCase().includes("google.com")) {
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
    <div className="card border-primary/15 bg-base-100 mb-3 overflow-hidden rounded-2xl border text-left shadow-md">
      <div className="flex h-1.5 w-full">
        <div className="bg-error flex-1" />
        <div className="bg-warning flex-1" />
        <div className="bg-primary flex-1" />
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {/* ?. ????? ??? */}
        <div className="border-base-200 flex flex-col justify-between gap-3 border-b pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="from-primary to-secondary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm">
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5"
              >
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>

            <div>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="badge badge-primary badge-sm font-black text-white">
                  {activeSubject.title}
                </span>
                <span className="badge badge-secondary badge-outline badge-xs font-extrabold tracking-widest uppercase">
                  VIDEO LECTURE THEATER
                </span>
              </div>
              <h3 className="text-primary text-base font-black sm:text-xl">
                ক্লাস ভিডিও লেকচার ব্যবস্থাপনা
              </h3>
              <p className="text-base-content/75 mt-0.5 text-xs font-medium">
                YouTube, Google Drive অথবা যেকোনো সরাসরি ভিডিও লিংক যুক্ত করলে
                শিক্ষার্থীরা ভিডিও থিয়েটারে দেখতে পারবে।
              </p>
            </div>
          </div>

          <span className="badge badge-lg border-l-error bg-base-200 text-primary self-start border-l-4 px-3.5 py-3 text-xs font-black sm:self-center">
            মোট ভিডিও: {subjectVideos.length}টি
          </span>
        </div>

        {/* ?. ???? ????? ????? ???? ????? ???? */}
        <form
          onSubmit={handleAddVideo}
          className="border-primary/15 bg-base-200/70 grid grid-cols-1 items-center gap-2.5 rounded-xl border p-3 md:grid-cols-12"
        >
          <div className="md:col-span-5">
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder="ভিডিওর শিরোনাম (যেমন: অধ্যায় ১ - মাইটোকন্ড্রিয়া)"
              className="input input-bordered input-sm sm:input-md border-primary/25 bg-base-100 focus:border-primary w-full rounded-xl font-bold"
            />
          </div>

          <div className="md:col-span-5">
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="YouTube বা Google Drive ভিডিও লিংক পেস্ট করুন..."
              className="input input-bordered input-sm sm:input-md border-primary/25 bg-base-100 focus:border-primary w-full rounded-xl font-bold"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-sm sm:btn-md btn-primary w-full rounded-xl font-black text-white shadow-sm"
            >
              <span className="text-base leading-none">+</span>
              <span>{saving ? "যুক্ত হচ্ছে..." : "ভিডিও যুক্ত করুন"}</span>
            </button>
          </div>
        </form>

        {/* ?. ???????? ????? ????? ?????? */}
        {subjectVideos.length === 0 ? (
          <div className="border-primary/20 bg-base-200/40 text-base-content/75 rounded-2xl border-2 border-dashed p-6 text-center text-xs font-bold sm:text-sm">
            "{activeSubject.title}" বিষয়ে এখনো কোনো ক্লাস ভিডিও যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {subjectVideos.map((vid, index) => {
              const rawLink = vid.youtubeUrl || vid.url || "";
              const meta = detectVideoMeta(rawLink);

              return (
                <div
                  key={vid.id}
                  className="card border-primary/15 border-l-error bg-base-100 flex-row items-center justify-between gap-3 rounded-2xl border border-l-4 p-3 shadow-xs transition-all hover:shadow-md"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="border-base-300 bg-base-200 relative flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border">
                      {meta.thumbnail ? (
                        <img
                          src={meta.thumbnail}
                          alt={vid.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-lg font-black">
                          {meta.sourceType === "Google Drive" ? "📁" : "🎬"}
                        </span>
                      )}
                      <span className="badge badge-neutral badge-xs pointer-events-none absolute top-1 left-1 font-black">
                        #{index + 1}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="badge badge-secondary badge-outline badge-xs mb-1 font-black uppercase">
                        {meta.sourceType}
                      </span>
                      <h4 className="text-primary truncate text-sm font-black">
                        {vid.title}
                      </h4>
                      {rawLink && (
                        <a
                          href={rawLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link link-primary mt-0.5 inline-flex items-center gap-1 text-[11px] font-extrabold no-underline hover:underline"
                        >
                          <span>ভিডিও ওপেন করে দেখুন</span>
                          <svg
                            xmlns="http://w3.org"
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
                    style={{
                      backgroundColor: "#dc2626",
                      borderColor: "#991b1b",
                      color: "#ffffff",
                    }}
                    className="btn btn-xs sm:btn-sm btn-error shrink-0 rounded-lg font-black text-white shadow-xs"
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
