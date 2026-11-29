import { useState, useEffect, useRef } from "react";

function parseVideoSource(vid) {
  if (!vid) return { type: "none", id: null, embedUrl: "", downloadUrl: "#" };
  const rawUrl = vid.youtubeUrl || vid.url || "";

  const ytMatch = rawUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  const ytId = vid.videoId || (ytMatch && ytMatch.at(1)) || null;

  if (ytId && !rawUrl.includes("://google.com")) {
    const ytHost = ["www", "youtube", "com"].join(".");
    const imgHost = ["img", "youtube", "com"].join(".");
    return {
      type: "youtube",
      id: ytId,
      embedUrl: `https://${ytHost}/embed/${ytId}`,
      downloadUrl: `https://${ytHost}/watch?v=${ytId}`,
      thumbnail: `https://${imgHost}/vi/${ytId}/mqdefault.jpg`,
    };
  }

  const driveMatch =
    rawUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    rawUrl.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/) ||
    rawUrl.match(/docs\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);

  if (driveMatch && driveMatch.at(1)) {
    const id = driveMatch.at(1);
    const driveHost = ["drive", "google", "com"].join(".");
    return {
      type: "drive",
      id,
      embedUrl: `https://${driveHost}/file/d/${id}/preview`,
      downloadUrl: `https://${driveHost}/uc?export=download&id=${id}`,
      thumbnail: null,
    };
  }

  return {
    type: "direct",
    id: null,
    embedUrl: rawUrl,
    downloadUrl: rawUrl || "#",
    thumbnail: null,
  };
}

export default function YouTubeStylePlayer({ videos = [] }) {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [ccEnabled, setCcEnabled] = useState(false);
  const [ccLang, setCcLang] = useState("bn");
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("saved_theater_videos") || "[]");
    } catch {
      return [];
    }
  });

  const ytPlayerRef = useRef(null);
  const htmlVideoRef = useRef(null);
  const playerContainerId = "yt-theater-custom-player";

  const currentVideo =
    videos.find((v) => v.id === selectedVideo?.id) || videos.at(0) || null;
  const source = parseVideoSource(currentVideo);
  useEffect(() => {
    setIsPlaying(false);
    setPlaybackRate(1);
    setShowSpeedMenu(false);
    if (source.type !== "youtube" || !source.id) return;

    const initPlayer = () => {
      if (ytPlayerRef.current && ytPlayerRef.current.destroy) {
        ytPlayerRef.current.destroy();
      }
      ytPlayerRef.current = new window.YT.Player(playerContainerId, {
        videoId: source.id,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          controls: 0,
          cc_load_policy: ccEnabled ? 1 : 0,
          hl: ccLang,
          cc_lang_pref: ccLang,
        },
        events: {
          onReady: (event) => {
            event.target.setVolume(volume);
            if (isMuted) event.target.mute();
          },
          onStateChange: (event) => {
            setIsPlaying(event.data === 1);
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const existingScript = document.getElementById("youtube-iframe-api");
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.id = "youtube-iframe-api";
        tag.src = "https://youtube.com";
        document.body.appendChild(tag);
      }
      window.onYouTubeIframeAPIReady = () => initPlayer();
    }

    return () => {
      if (ytPlayerRef.current && ytPlayerRef.current.destroy) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
    };
  }, [source.type, source.id, ccEnabled, ccLang]);

  if (!videos || videos.length === 0) {
    return (
      <div className="bg-white rounded-none p-12 text-center border border-slate-200">
        <p className="text-sm font-bold text-slate-600">
          এই বিষয়ে এখনো কোনো ক্লাস ভিডিও যুক্ত করা হয়নি।
        </p>
      </div>
    );
  }

  const handleTogglePlay = () => {
    if (isPlaying) {
      if (source.type === "youtube" && ytPlayerRef.current?.pauseVideo)
        ytPlayerRef.current.pauseVideo();
      else if (source.type === "direct" && htmlVideoRef.current) {
        htmlVideoRef.current.pause();
        setIsPlaying(false);
      }
    } else {
      if (source.type === "youtube" && ytPlayerRef.current?.playVideo)
        ytPlayerRef.current.playVideo();
      else if (source.type === "direct" && htmlVideoRef.current) {
        htmlVideoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleStop = () => {
    if (source.type === "youtube" && ytPlayerRef.current?.stopVideo) {
      ytPlayerRef.current.stopVideo();
      setIsPlaying(false);
    } else if (source.type === "direct" && htmlVideoRef.current) {
      htmlVideoRef.current.pause();
      htmlVideoRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const handleSpeedChange = (newRate) => {
    setPlaybackRate(newRate);
    setShowSpeedMenu(false);
    if (source.type === "youtube" && ytPlayerRef.current?.setPlaybackRate)
      ytPlayerRef.current.setPlaybackRate(newRate);
    else if (source.type === "direct" && htmlVideoRef.current)
      htmlVideoRef.current.playbackRate = newRate;
  };

  const handleVolumeChange = (newVol) => {
    const clamped = Math.max(0, Math.min(100, newVol));
    setVolume(clamped);
    if (source.type === "youtube" && ytPlayerRef.current?.setVolume) {
      ytPlayerRef.current.setVolume(clamped);
      if (clamped > 0 && isMuted) {
        ytPlayerRef.current.unMute();
        setIsMuted(false);
      }
    } else if (source.type === "direct" && htmlVideoRef.current) {
      htmlVideoRef.current.volume = clamped / 100;
      if (clamped > 0 && isMuted) {
        htmlVideoRef.current.muted = false;
        setIsMuted(false);
      }
    }
  };

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (source.type === "youtube" && ytPlayerRef.current)
      nextMute ? ytPlayerRef.current.mute() : ytPlayerRef.current.unMute();
    else if (source.type === "direct" && htmlVideoRef.current)
      htmlVideoRef.current.muted = nextMute;
  };

  const handleToggleSaveLocal = (vid) => {
    const exists = savedIds.some((item) => item.id === vid.id);
    const updated = exists
      ? savedIds.filter((item) => item.id !== vid.id)
      : [
          ...savedIds,
          {
            id: vid.id,
            title: vid.title,
            url: source.downloadUrl,
            savedAt: Date.now(),
          },
        ];
    setSavedIds(updated);
    localStorage.setItem("saved_theater_videos", JSON.stringify(updated));
  };

  const isCurrentSaved = currentVideo
    ? savedIds.some((item) => item.id === currentVideo.id)
    : false;
  return (
    <div
      className={`grid grid-cols-1 ${isTheaterMode ? "lg:grid-cols-1" : "lg:grid-cols-12"} gap-5 items-start`}
    >
      <div
        className={`${isTheaterMode ? "lg:col-span-12" : "lg:col-span-8"} bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden text-left`}
      >
        <div
          className={`group relative w-full rounded-none overflow-hidden bg-black select-none ${
            isTheaterMode ? "h-[55vh] sm:h-[75vh]" : "aspect-video"
          }`}
        >
          {source.type === "youtube" && (
            <div
              id={playerContainerId}
              className="w-full h-full pointer-events-auto"
            />
          )}

          {source.type === "drive" && (
            <iframe
              key={source.embedUrl}
              src={source.embedUrl}
              title={currentVideo.title}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          )}

          {source.type === "direct" && (
            <video
              ref={htmlVideoRef}
              key={source.embedUrl}
              src={source.embedUrl}
              playsInline
              onClick={handleTogglePlay}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="w-full h-full object-contain bg-black cursor-pointer"
            />
          )}

          <div
            className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/75 to-transparent pt-8 pb-2.5 px-3 sm:px-4 transition-opacity duration-300 ${
              isPlaying ? "opacity-0 group-hover:opacity-100" : "opacity-100"
            }`}
          >
            <div className="w-full h-1 bg-white/25 mb-2.5 overflow-hidden">
              <div
                className={`h-full bg-red-600 transition-all duration-500 ${isPlaying ? "w-full" : "w-1/3"}`}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-2 sm:gap-3">
                {source.type !== "drive" && (
                  <>
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      title={isPlaying ? "Pause" : "Play"}
                      className="text-white hover:text-red-500 transition cursor-pointer p-1"
                    >
                      {isPlaying ? (
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-5 h-5"
                        >
                          <rect x="6" y="4" width="4" height="16" />
                          <rect x="14" y="4" width="4" height="16" />
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-5 h-5"
                        >
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleStop}
                      title="Stop"
                      className="text-white/85 hover:text-red-500 transition cursor-pointer p-1"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-4 h-4"
                      >
                        <rect x="5" y="5" width="14" height="14" />
                      </svg>
                    </button>

                    <div className="flex items-center gap-1 text-xs">
                      <button
                        type="button"
                        onClick={handleToggleMute}
                        title="Mute / Unmute"
                        className="text-white hover:text-amber-400 transition cursor-pointer p-1"
                      >
                        {isMuted || volume === 0 ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="w-4.5 h-4.5"
                          >
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                            <line x1="23" y1="9" x2="17" y2="15" />
                            <line x1="17" y1="9" x2="23" y2="15" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="w-4.5 h-4.5"
                          >
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                          </svg>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVolumeChange(volume - 15)}
                        className="px-1 text-white/80 hover:text-white font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="text-[11px] font-semibold text-white/90 w-7 text-center">
                        {isMuted ? 0 : volume}%
                      </span>
                      <button
                        type="button"
                        onClick={() => handleVolumeChange(volume + 15)}
                        className="px-1 text-white/80 hover:text-white font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2 sm:gap-2.5">
                {source.type === "youtube" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setCcEnabled(!ccEnabled)}
                      title="Subtitles / CC"
                      className={`px-1.5 py-0.5 text-[10px] font-bold border-b-2 transition cursor-pointer ${
                        ccEnabled
                          ? "text-white border-red-600"
                          : "text-white/70 border-transparent hover:text-white"
                      }`}
                    >
                      CC
                    </button>
                    <button
                      type="button"
                      onClick={() => setCcLang(ccLang === "bn" ? "en" : "bn")}
                      title="Subtitle Language"
                      className="px-1.5 py-0.5 text-[10px] font-bold text-white/85 hover:text-white bg-white/10 hover:bg-white/20 transition cursor-pointer"
                    >
                      {ccLang.toUpperCase()}
                    </button>
                  </>
                )}

                {source.type !== "drive" && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                      title="Playback Speed"
                      className="px-1.5 py-0.5 text-[11px] font-bold text-white/90 hover:text-white bg-white/10 hover:bg-white/20 transition cursor-pointer"
                    >
                      {playbackRate}x
                    </button>

                    {showSpeedMenu && (
                      <div className="absolute bottom-8 right-0 bg-black/95 border border-white/20 py-1 min-w-[70px] z-30 shadow-xl">
                        {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => handleSpeedChange(rate)}
                            className={`w-full px-3 py-1 text-left text-[11px] font-semibold hover:bg-white/15 cursor-pointer flex items-center justify-between ${
                              playbackRate === rate
                                ? "text-red-500 font-bold"
                                : "text-white/85"
                            }`}
                          >
                            <span>{rate}x</span>
                            {playbackRate === rate && <span>✓</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleToggleSaveLocal(currentVideo)}
                  title={
                    isCurrentSaved ? "সেভ করা আছে" : "Local Storage-এ সেভ করুন"
                  }
                  className={`p-1 transition cursor-pointer ${isCurrentSaved ? "text-amber-400" : "text-white/80 hover:text-white"}`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill={isCurrentSaved ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-4.5 h-4.5"
                  >
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                </button>

                <a
                  href={source.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  title="ডাউনলোড করুন"
                  className="p-1 text-white/80 hover:text-white transition"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    className="w-4.5 h-4.5"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </a>

                <button
                  type="button"
                  onClick={() => setIsTheaterMode(!isTheaterMode)}
                  title={isTheaterMode ? "Default View" : "Theater View"}
                  className="p-1 text-white/85 hover:text-white transition cursor-pointer"
                >
                  {isTheaterMode ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      className="w-4.5 h-4.5"
                    >
                      <polyline points="4 14 10 14 10 20" />
                      <polyline points="20 10 14 10 14 4" />
                      <line x1="14" y1="10" x2="21" y2="3" />
                      <line x1="3" y1="21" x2="10" y2="14" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      className="w-4.5 h-4.5"
                    >
                      <rect x="2" y="5" width="20" height="14" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ভিডিওর নিচে বিষয়, শিরোনাম ও বিস্তারিত তথ্য বক্স */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-white via-slate-50/80 to-blue-50/40 border-t-2 border-[#000080]/15 space-y-2.5 text-left">
          {/* বিষয় ও ক্লাস লেকচার ব্যাজ */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-[#000080] text-amber-300 px-3 py-1 rounded-none border-b-2 border-orange-500">
              <span>📘</span>
              <span>
                বিষয়: {currentVideo.subjectTitle || "সাধারণ বিজ্ঞান"}
              </span>
            </span>

            <span className="inline-block text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 rounded-none">
              🎬 ক্লাস লেকচার ভিডিও
            </span>
          </div>

          {/* মূল টপিক / ভিডিওর শিরোনাম */}
          <h2 className="text-lg sm:text-2xl font-black text-[#000080] leading-snug">
            {currentVideo.title}
          </h2>

          {/* ভিডিওর বিস্তারিত বিবরণ বা টপিক পরিচিতি */}
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed border-l-3 border-l-orange-500 pl-3 bg-white/80 py-1.5">
            {currentVideo.description ||
              currentVideo.details ||
              `${currentVideo.subjectTitle || "এই"} বিষয়ের "${currentVideo.title}" টপিকের ওপর বিস্তারিত আলোচনা ও একাডেমিক ক্লাস লেকচার।`}
          </p>
        </div>
      </div>
      <div
        className={`${
          isTheaterMode ? "lg:col-span-12" : "lg:col-span-4"
        } bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden flex flex-col text-left`}
      >
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              ক্লাস প্লে-লিস্ট ({videos.length}টি)
            </h3>
            {savedIds.length > 0 && (
              <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5">
                ★ {savedIds.length}টি সেভড
              </span>
            )}
          </div>

          <div
            className={`overflow-y-auto pr-1 space-y-2 ${
              isTheaterMode
                ? "max-h-72 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 space-y-0"
                : "max-h-[460px]"
            }`}
          >
            {videos.map((vid, idx) => {
              const isPlayingNow = currentVideo.id === vid.id;
              const vInfo = parseVideoSource(vid);
              const isSaved = savedIds.some((s) => s.id === vid.id);

              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setSelectedVideo(vid)}
                  className={`w-full flex items-start gap-3 p-2.5 rounded-none border text-left transition cursor-pointer ${
                    isPlayingNow
                      ? "bg-slate-100 border-slate-400"
                      : "bg-white hover:bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="relative w-24 h-14 rounded-none overflow-hidden bg-black shrink-0 flex items-center justify-center">
                    {vInfo.thumbnail ? (
                      <img
                        src={vInfo.thumbnail}
                        alt={vid.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white/80 text-base font-bold">
                        {vInfo.type === "drive" ? "📁" : "▶"}
                      </span>
                    )}
                    {isPlayingNow && (
                      <span className="absolute inset-0 bg-black/65 text-white text-[10px] font-bold flex items-center justify-center">
                        ▶ চলছে
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs sm:text-sm line-clamp-2 leading-snug ${
                        isPlayingNow
                          ? "font-black text-slate-950"
                          : "font-bold text-slate-800"
                      }`}
                    >
                      {idx + 1}. {vid.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-block text-[10px] font-semibold text-slate-500">
                        {vid.subjectTitle || "লেকচার ভিডিও"}
                      </span>
                      {isSaved && (
                        <span className="text-[10px] font-bold text-amber-600">
                          ★ সেভড
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
