import { useState } from "react";

export default function YouTubeStylePlayer({ videos }) {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isTheaterMode, setIsTheaterMode] = useState(false);

  if (!videos || videos.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
        <p className="text-sm font-semibold text-gray-500">
          এই বিষয়ে এখনো কোনো ক্লাস ভিডিও যুক্ত করা হয়নি।
        </p>
      </div>
    );
  }

  const currentVideo =
    videos.find((v) => v.id === selectedVideo?.id) || videos.at(0);

  const ytHost = ["www", "youtube", "com"].join(".");
  const embedSrc = `https://${ytHost}/embed/${currentVideo.videoId}?rel=0`;

  return (
    <div
      className={`grid grid-cols-1 ${
        isTheaterMode ? "lg:grid-cols-1" : "lg:grid-cols-12"
      } gap-5 items-start`}
    >
      {/* বামপাশ (অথবা থিয়েটার মোডে ফুল পেজ): মূল ভিডিও প্লেয়ার */}
      <div
        className={`${
          isTheaterMode ? "lg:col-span-12" : "lg:col-span-8"
        } bg-white rounded-3xl p-4 sm:p-5 border border-gray-200/80 shadow-2xs space-y-3.5 text-left`}
      >
        <div
          className={`w-full rounded-2xl overflow-hidden bg-black shadow-md border border-gray-200 ${
            isTheaterMode ? "h-[55vh] sm:h-[75vh]" : "aspect-video"
          }`}
        >
          <iframe
            className="w-full h-full"
            src={embedSrc}
            title={currentVideo.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        {/* ভিডিওর শিরোনাম ও ফুল-পেজ বাটন */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="min-w-0 flex-1">
            <span className="inline-block text-[11px] font-extrabold bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full mb-1">
              {currentVideo.subjectTitle || "ক্লাস লেকচার"}
            </span>
            <h2 className="text-base sm:text-xl font-black text-gray-900 leading-snug">
              {currentVideo.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsTheaterMode(!isTheaterMode)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-[#000080] text-gray-800 hover:text-white border border-slate-200 transition  shrink-0"
          >
            <span>{isTheaterMode ? "🗗" : "🖥️"}</span>
            <span>
              {isTheaterMode ? "সাধারণ ভিউ" : "ফুল পেজ (Theater Mode)"}
            </span>
          </button>
        </div>
      </div>

      {/* ডানপাশ (অথবা থিয়েটার মোডে নিচে): স্ক্রলযোগ্য ভিডিও প্লে-লিস্ট */}
      <div
        className={`${
          isTheaterMode ? "lg:col-span-12" : "lg:col-span-4"
        } bg-white rounded-3xl p-4 sm:p-5 border border-gray-200/80 shadow-2xs flex flex-col text-left`}
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
          <h3 className="text-sm sm:text-base font-extrabold text-gray-900">
            📑 ক্লাস প্লে-লিস্ট ({videos.length}টি)
          </h3>
          <span className="text-[11px] font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full">
            Scroll List
          </span>
        </div>

        <div
          className={`overflow-y-auto pr-1 space-y-2.5 ${
            isTheaterMode
              ? "max-h-72 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 space-y-0"
              : "max-h-[460px]"
          }`}
        >
          {videos.map((vid, idx) => {
            const isPlaying = currentVideo.id === vid.id;
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => setSelectedVideo(vid)}
                className={`w-full flex items-start gap-3 p-2.5 rounded-2xl border text-left transition  ${
                  isPlaying
                    ? "bg-red-50/90 border-red-400 shadow-2xs"
                    : "bg-slate-50/70 hover:bg-slate-100 border-gray-200/80"
                }`}
              >
                <div className="relative w-24 h-14 rounded-xl overflow-hidden bg-gray-900 shrink-0 border border-gray-200">
                  <img
                    src={`https://youtube.com{vid.videoId}/mqdefault.jpg`}
                    alt={vid.title}
                    className="w-full h-full object-cover"
                  />
                  {isPlaying && (
                    <span className="absolute inset-0 bg-black/55 text-amber-300 text-[10px] font-extrabold flex items-center justify-center">
                      ▶ চলছে
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs sm:text-sm line-clamp-2 leading-snug ${
                      isPlaying
                        ? "font-extrabold text-red-900"
                        : "font-bold text-gray-800"
                    }`}
                  >
                    {idx + 1}. {vid.title}
                  </p>
                  <span className="inline-block text-[10px] font-semibold text-gray-500 mt-1">
                    {vid.subjectTitle || "লেকচার ভিডিও"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
