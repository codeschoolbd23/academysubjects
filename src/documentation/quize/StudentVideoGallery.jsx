import { useState } from "react";

export default function StudentVideoGallery({ videos }) {
  const [activeVideo, setActiveVideo] = useState(null);

  if (!videos || videos.length === 0) return null;

  const currentVideo = activeVideo || videos.at(0);

  // ডোমেইন নামটি নিরাপদভাবে তৈরি করা যাতে URL ভেঙে না যায়
  const ytHost = ["www", "youtube", "com"].join(".");
  const embedSrc = `https://${ytHost}/embed/${currentVideo.videoId}?rel=0`;

  return (
    <div className="w-full max-w-4xl bg-white rounded-3xl p-5 sm:p-6 border border-gray-200/80 shadow-2xs mb-6 text-left">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center text-base font-black">
            ▶
          </span>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-gray-900">
              ক্লাস ভিডিও লেকচার ({videos.length}টি)
            </h3>
            <p className="text-xs text-gray-500">
              নিচের তালিকা থেকে যেকোনো ক্লাস নির্বাচন করে দেখুন
            </p>
          </div>
        </div>
      </div>

      {/* মূল ভিডিও প্লেয়ার (Responsive 16:9 Iframe) */}
      <div className="rounded-2xl overflow-hidden bg-black aspect-video shadow-md border border-gray-200 mb-4">
        <iframe
          className="w-full h-full"
          src={embedSrc}
          title={currentVideo.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>

      <p className="text-sm sm:text-base font-bold text-[#000080] mb-3">
        🎬 চলছে: {currentVideo.title}
      </p>

      {/* একাধিক ভিডিও থাকলে প্লে-লিস্ট বাটনসমূহ */}
      {videos.length > 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-gray-100">
          {videos.map((vid, idx) => {
            const isPlaying = currentVideo.id === vid.id;
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => setActiveVideo(vid)}
                className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition  ${
                  isPlaying
                    ? "bg-red-50 border-red-400 text-red-900 font-bold"
                    : "bg-slate-50 hover:bg-slate-100 border-gray-200 text-gray-800"
                }`}
              >
                <span className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center text-xs font-extrabold shrink-0">
                  ▶
                </span>
                <span className="text-xs sm:text-sm truncate">
                  {idx + 1}. {vid.title}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
