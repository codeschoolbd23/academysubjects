import { useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

// যেকোনো YouTube লিংক থেকে Video ID বের করার ফাংশন
export function extractYouTubeId(url) {
  if (!url) return null;
  const regExp =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regExp);
  return match ? match.at(1) : null;
}
  

export default function AdminVideoSection({ activeSubject, videos }) {
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!activeSubject) return null;

  const subjectVideos = videos.filter((v) => v.subjectId === activeSubject.id);

  const handleAddVideo = async (e) => {
    e.preventDefault();
    if (!videoTitle.trim() || !videoUrl.trim()) return;

    const ytId = extractYouTubeId(videoUrl.trim());
    if (!ytId) {
      alert(
        "সঠিক YouTube ভিডিও লিংক দিন (যেমন: https://youtu.be... বা ://youtube.com...)",
      );
      return;
    }

    setIsSaving(true);
    try {
      await addDoc(collection(db, "subjectVideos"), {
        subjectId: activeSubject.id,
        title: videoTitle.trim(),
        url: videoUrl.trim(),
        videoId: ytId,
        createdAt: serverTimestamp(),
      });
      setVideoTitle("");
      setVideoUrl("");
    } catch (err) {
      alert("ভিডিও লিংক সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteVideo = async (id, title) => {
    if (!window.confirm(`আপনি কি "${title}" ভিডিওটি মুছে ফেলতে চান?`)) return;
    try {
      await deleteDoc(doc(db, "subjectVideos", id));
    } catch (err) {
      alert("মুছে ফেলতে সমস্যা হয়েছে: " + err.message);
    }
  };

  return (
    <div className="relative overflow-hidden bg-linear-to-br from-rose-50/50 via-white to-amber-50/40 rounded-3xl p-6 sm:p-7 border border-rose-200/70 shadow-2xs mb-6">
      {/* সেকশন হেডার */}
      <div className="flex items-center gap-3.5 text-left pb-5 mb-5 border-b border-rose-200/60">
        <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-red-600 to-rose-500 text-white font-black text-xl flex items-center justify-center shadow-md shrink-0">
          ▶
        </div>

        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-red-100 text-red-800 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
              {activeSubject.title}
            </span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Video Lectures
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
            YouTube ক্লাস ভিডিও ব্যবস্থাপনা
          </h3>
          <p className="text-xs text-slate-500">
            যেকোনো YouTube ভিডিও লিংক যুক্ত করলে শিক্ষার্থীরা সরাসরি পেজের
            ভেতরেই ক্লাস দেখতে পারবে।
          </p>
        </div>
      </div>

      {/* ভিডিও যোগ করার ফর্ম */}
      <form
        onSubmit={handleAddVideo}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-5"
      >
        <input
          type="text"
          value={videoTitle}
          onChange={(e) => setVideoTitle(e.target.value)}
          placeholder="ক্লাসের শিরোনাম (যেমন: অধ্যায় ১ - বেসিক ক্লাস)"
          required
          className="md:col-span-5 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-400 transition"
        />
        <input
          type="url"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="YouTube লিংক পেস্ট করুন (https://youtu.be...)"
          required
          className="md:col-span-5 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-400 transition"
        />
        <button
          type="submit"
          disabled={isSaving}
          className="md:col-span-2 bg-linear-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-sm px-4 py-3 rounded-xl shadow-md transition-all  flex items-center justify-center gap-1.5"
        >
          <span>+</span>
          <span>{isSaving ? "সেভ হচ্ছে..." : "ভিডিও যোগ করুন"}</span>
        </button>
      </form>

      {/* যুক্ত করা ভিডিও তালিকা */}
      {subjectVideos.length === 0 ? (
        <div className="bg-white/70 rounded-2xl py-4 px-5 text-center border border-dashed border-slate-300 text-xs font-medium text-slate-500">
          এই বিষয়ে এখনো কোনো YouTube ক্লাস ভিডিও যুক্ত করা হয়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {subjectVideos.map((vid) => (
            <div
              key={vid.id}
              className="flex items-center justify-between bg-white border border-slate-200 hover:border-red-300 rounded-2xl p-3 shadow-2xs transition-all gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 text-left">
                <img
                  src={`https://youtube.com{vid.videoId}/mqdefault.jpg`}
                  alt={vid.title}
                  className="w-20 h-12 object-cover rounded-xl shrink-0 border border-slate-200"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {vid.title}
                  </p>
                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-red-600 hover:underline truncate block"
                  >
                    YouTube-এ দেখুন ↗
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDeleteVideo(vid.id, vid.title)}
                className="text-xs bg-red-50 hover:bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-xl transition  shrink-0"
              >
                ডিলিট
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
