import { useState, useEffect, useRef } from "react";

function parseVideoSource(vid) {
  if (!vid) return { type: "none", id: null, embedUrl: "", downloadUrl: "#" };
  const rawUrl = vid.youtubeUrl || vid.url || "";

  const ytMatch = rawUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  const ytId = vid.videoId || (ytMatch && ytMatch.at(1)) || null;

  const isDemoItem = String(vid.title || "").includes("_DEMO") || /demo/i.test(String(ytId || ""));
  if (!isDemoItem && ytId && /^[a-zA-Z0-9_-]{11}$/.test(String(ytId)) && !rawUrl.includes("://google.com")) {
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
        tag.src = "https://www.youtube.com/iframe_api";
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
    <div style={{ backgroundColor: "#090d16", color: "#ffffff" }} className="mp-video-player-box -200 p-12 text-center -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent">
        <p className="text-sm font-bold ">
          এই বিষয়ে এখনো কোনো ক্লাস ভিডিও যুক্ত করা হয়নি।
        </p>
      </div>
    );
  }

  const sendYtCmd = (func, args = []) => {
    const iframe = document.getElementById(playerContainerId);
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      if (source.type === "youtube") { ytPlayerRef.current?.pauseVideo ? ytPlayerRef.current.pauseVideo() : sendYtCmd("pauseVideo"); setIsPlaying(false); }
      else if (source.type === "direct" && htmlVideoRef.current) {
        htmlVideoRef.current.pause();
        setIsPlaying(false);
      }
    } else {
      if (source.type === "youtube") { ytPlayerRef.current?.playVideo ? ytPlayerRef.current.playVideo() : sendYtCmd("playVideo"); setIsPlaying(true); }
      else if (source.type === "direct" && htmlVideoRef.current) {
        htmlVideoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleStop = () => {
    if (source.type === "youtube") { ytPlayerRef.current?.stopVideo ? ytPlayerRef.current.stopVideo() : sendYtCmd("stopVideo"); setIsPlaying(false); } else if (source.type === "direct" && htmlVideoRef.current) {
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
    if (source.type === "youtube") { const fn = nextMute ? "mute" : "unMute"; ytPlayerRef.current?.[fn] ? ytPlayerRef.current[fn]() : sendYtCmd(fn); }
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
      className={`grid grid-cols-1 ${isTheaterMode ? "lg:grid-cols-1" : "lg:grid-cols-12"} items-start gap-0.5`}
    >
      <div
        className={`${isTheaterMode ? "lg:col-span-12" : "lg:col-span-8"} overflow-hidden rounded-none  -200  text-left shadow-none`}
      >
        <div
          style={{ backgroundColor: "#090d16", color: "#ffffff" }} className={`mp-video-player-box group relative w-full overflow-hidden rounded-lg select-none ${
            isTheaterMode ? "h-[55vh] sm:h-[75vh]" : "aspect-video"
          }`}
        >
          {source.type === "youtube" && (
          <iframe
            key={source.id}
            id={playerContainerId}
            src={`https://www.youtube.com/embed/${source.id}?rel=0&modestbranding=1&enablejsapi=1&controls=1&hl=${ccLang}&cc_load_policy=${ccEnabled ? 1 : 0}`}
            title={currentVideo.title}
            className="pointer-events-auto h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        )}

          {source.type === "drive" && (
            <iframe
              key={source.embedUrl}
              src={source.embedUrl}
              title={currentVideo.title}
              className="h-full w-full"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          )}

          {(source.type === "direct" || (!["youtube", "drive"].includes(source.type))) && (
          <video
            ref={htmlVideoRef}
            key={source.embedUrl || currentVideo.id}
            src={source.embedUrl && source.embedUrl.startsWith("http") && !String(currentVideo.title || "").includes("_DEMO") && !source.embedUrl.includes("youtube.com") ? source.embedUrl : "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"}
            controls
            playsInline
            onError={(e) => {
              if (e.currentTarget.src !== "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4") {
                e.currentTarget.src = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
              }
            }}
            onClick={handleTogglePlay}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="h-full w-full object-contain"
          />
        )}

          </div>
        <div style={{ backgroundColor: "#0f172a", color: "#ffffff", WebkitTextFillColor: "#ffffff", borderTop: "1px solid rgba(56, 189, 248, 0.35)" }} className="mp-virtual-bar relative z-20 w-full rounded-b-lg px-3 py-2"
          >
            <div className="mb-2.5 h-1 w-full overflow-hidden /25 rounded-none transition- duration-200 shadow-none border-0 bg-transparent">
              <div
                className={`h-full  transition-all duration-500 ${isPlaying ? "w-full" : "w-1/3"}`}
              />
            </div>

            <div className="flex items-center justify-between gap-0.5  rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
              <div className="flex items-center gap-0.5 sm:gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                {source.type !== "drive" && (
                  <>
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      title={isPlaying ? "Pause" : "Play"}
                      className="p-1 transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
                    >
                      {isPlaying ? (
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="h-5 w-5"
                        >
                          <rect x="6" y="4" width="4" height="16" />
                          <rect x="14" y="4" width="4" height="16" />
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="h-5 w-5"
                        >
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleStop}
                      title="Stop"
                      className="p-1 /85 transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-4 w-4"
                      >
                        <rect x="5" y="5" width="14" height="14" />
                      </svg>
                    </button>

                    <div className="flex items-center gap-0.5 text-xs rounded-none shadow-none border-0 bg-transparent">
                      <button
                        type="button"
                        onClick={handleToggleMute}
                        title="Mute / Unmute"
                        className="p-1 transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
                      >
                        {isMuted || volume === 0 ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-4.5 w-4.5"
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
                            className="h-4.5 w-4.5"
                          >
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                          </svg>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVolumeChange(volume - 15)}
                        className="px-1 font-bold  "
                      >
                        -
                      </button>
                      <span className="w-7 text-center text-[11px] font-semibold ">
                        {isMuted ? 0 : volume}%
                      </span>
                      <button
                        type="button"
                        onClick={() => handleVolumeChange(volume + 15)}
                        className="px-1 font-bold  "
                      >
                        +
                      </button>
                    </div>
                  </>
                )}
              </div>
              <div className="flex items-center gap-0.5 sm:gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                {source.type === "youtube" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setCcEnabled(!ccEnabled)}
                      title="Subtitles / CC"
                      className={`-2 px-1.5 py-0.5 text-[10px] font-bold transition ${
                        ccEnabled
                          ? "-600 "
                          : "  "
                      }`}
                    >
                      CC
                    </button>
                    <button
                      type="button"
                      onClick={() => setCcLang(ccLang === "bn" ? "en" : "bn")}
                      title="Subtitle Language"
                      className=" px-1.5 py-0.5 text-[10px] font-bold  transition  "
                    >
                      {ccLang.toUpperCase()}
                    </button>
                  </>
                )}

                {source.type !== "drive" && (
                  <div className="relative rounded-none shadow-none border-0 bg-transparent">
                    <button
                      type="button"
                      onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                      title="Playback Speed"
                      className=" px-1.5 py-0.5 text-[11px] font-bold  transition  "
                    >
                      {playbackRate}x
                    </button>

                    {showSpeedMenu && (
                      <div className="absolute right-0 bottom-8 z-30 min-w-[70px]  py-1 rounded-none shadow-none border-0 bg-transparent pointer-events-none">
                        {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => handleSpeedChange(rate)}
                            className={`flex w-full items-center justify-between px-3 py-1 text-left text-[11px] font-semibold  ${
                              playbackRate === rate
                                ? "font-bold "
                                : ""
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
                  className={`p-1 transition ${isCurrentSaved ? "" : " "}`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill={isCurrentSaved ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4.5 w-4.5"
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
                  className="p-1  transition "
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    className="h-4.5 w-4.5"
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
                  className="p-1  transition "
                >
                  {isTheaterMode ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      className="h-4.5 w-4.5"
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
                      className="h-4.5 w-4.5"
                    >
                      <rect x="2" y="5" width="20" height="14" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        
        {/* ভিডিওর নিচে বিষয়, শিরোনাম ও বিস্তারিত তথ্য বক্স */}
        <div className="space-y-0.5.5 -2 -[#000080]/15 bg-linear- p-2 text-left sm:p-2 rounded-none shadow-none border-0 bg-transparent">
          {/* বিষয় ও ক্লাস লেকচার ব্যাজ */}
          <div className="flex flex-wrap items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
            <span className="inline-flex items-center gap-0.5.5 rounded-none -2 -500  px-3 py-1 text-xs font-medium ">
              <span>📘</span>
              <span>বিষয়: {currentVideo.subjectTitle || "সাধারণ বিজ্ঞান"}</span>
            </span>

            <span className="inline-block rounded-none -200  px-2.5 py-0.5 text-[11px] font-bold ">
              🎬 ক্লাস লেকচার ভিডিও
            </span>
          </div>

          {/* মূল টপিক / ভিডিওর শিরোনাম */}
          <h2 className="text-lg leading-snug font-semibold  sm:text-2xl">
            {currentVideo.title}
          </h2>

          {/* ভিডিওর বিস্তারিত বিবরণ বা টপিক পরিচিতি */}
          <p className="-3 -orange-500  py-1.5 pl-3 text-xs leading-relaxed font-medium  sm:text-sm">
            {currentVideo.description ||
              currentVideo.details ||
              `${currentVideo.subjectTitle || "এই"} বিষয়ের "${currentVideo.title}" টপিকের ওপর বিস্তারিত আলোচনা ও একাডেমিক ক্লাস লেকচার।`}
          </p>
        </div>
            </div>

      <div
        className={`${
          isTheaterMode ? "lg:col-span-12" : "lg:col-span-4"
        } flex flex-col overflow-hidden rounded-none  -200  text-left shadow-none`}
      >
        <div className="p-2 sm:p-2 rounded-none shadow-none border-0 bg-transparent">
          <div className="mb-1.5 flex items-center justify-between pb-3 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
            <h3 className="text-sm font-semibold  sm:text-base">
              ক্লাস প্লে-লিস্ট ({videos.length}টি)
            </h3>
            {savedIds.length > 0 && (
              <span className=" px-2.5 py-0.5 text-[11px] font-bold ">
                ★ {savedIds.length}টি সেভড
              </span>
            )}
          </div>

          <div
            className={`space-y-0.5 overflow-y-auto pr-1 ${
              isTheaterMode
                ? "grid max-h-72 grid-cols-1 gap-0.5.5 space-y-0 sm:grid-cols-2 lg:grid-cols-3"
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
                  style={{ borderRadius: "10px", textAlign: "left" }} className={`mp-playlist-card flex w-full items-center gap-3 p-2.5 text-left transition ${
                    isPlayingNow
                      ? "-400 "
                      : "-200  "
                  }`}
                >
                  <div className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden  rounded-none shadow-none border-0 bg-transparent">
                    {vInfo.thumbnail ? (
                      <img
                        src={vInfo.thumbnail}
                        alt={vid.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-base font-bold ">
                        {vInfo.type === "drive" ? "📁" : "▶"}
                      </span>
                    )}
                    {isPlayingNow && (
                      <span className="absolute inset-0 flex items-center justify-center  text-[10px] font-bold  pointer-events-none">
                        ▶ চলছে
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 rounded-none shadow-none border-0 bg-transparent">
                    <p
                      className={`line-clamp-2 text-xs leading-snug sm:text-sm ${
                        isPlayingNow
                          ? "font-semibold "
                          : "font-bold "
                      }`}
                    >
                      {idx + 1}. {vid.title}
                    </p>
                    <div className="mt-1 flex items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                      <span className="inline-block text-[10px] font-semibold ">
                        {vid.subjectTitle || "লেকচার ভিডিও"}
                      </span>
                      {isSaved && (
                        <span className="text-[10px] font-bold ">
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
