import { useState, useEffect, useRef } from "react";

function parseVideoSource(vid) {
  if (!vid)
    return {
      type: "none",
      id: null,
      playlistId: "",
      playlistIndex: 0,
      embedUrl: "",
      downloadUrl: "#",
    };
  const rawUrl = vid.youtubeUrl || vid.url || "";

  const listMatch = rawUrl.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  const idxMatch = rawUrl.match(/[?&]index=(\d+)/);
  const playlistId = vid.playlistId || (listMatch && listMatch[1]) || "";
  const playlistIndex =
    Number(vid.playlistIndex ?? (idxMatch ? idxMatch[1] : 0)) || 0;

  const ytMatch = rawUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  const ytId = vid.videoId || (ytMatch && ytMatch.at(1)) || null;

  if (playlistId && !ytId) {
    return {
      type: "youtube_playlist",
      id: null,
      playlistId,
      playlistIndex,
      embedUrl: `https://youtube.com{playlistId}&index=${playlistIndex}&rel=0`,
      downloadUrl: `https://youtube.com{playlistId}&index=${playlistIndex}`,
      thumbnail: null,
    };
  }

  const isDemoItem =
    String(vid.title || "").includes("_DEMO") ||
    /demo/i.test(String(ytId || ""));
  if (
    !isDemoItem &&
    ytId &&
    /^[a-zA-Z0-9_-]{11}$/.test(String(ytId)) &&
    !rawUrl.includes("google.com")
  ) {
    return {
      type: "youtube",
      id: ytId,
      playlistId,
      playlistIndex,
      embedUrl: `https://youtube.com{ytId}`,
      downloadUrl: `https://youtube.com{ytId}`,
      thumbnail: `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`,
    };
  }

  const driveMatch =
    rawUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    rawUrl.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/) ||
    rawUrl.match(/docs\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);

  if (driveMatch && driveMatch.at(1)) {
    const id = driveMatch.at(1);
    return {
      type: "drive",
      id,
      playlistId: "",
      playlistIndex: 0,
      embedUrl: `https://google.com{id}/preview`,
      downloadUrl: `https://google.com{id}`,
      thumbnail: null,
    };
  }

  return {
    type: "direct",
    id: null,
    playlistId: "",
    playlistIndex: 0,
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

  useEffect(() => {
    if (!videos || videos.length === 0) return;

    const switchToVideoObj = (targetVid, explicitIdx = -1) => {
      if (!targetVid) return;
      setSelectedVideo(targetVid);
      const p = ytPlayerRef.current;
      if (p) {
        try {
          const arrIdx = videos.findIndex(
            (x) => x === targetVid || (x.title && x.title === targetVid.title),
          );
          const pIdx =
            explicitIdx >= 0
              ? explicitIdx
              : targetVid.playlistIndex != null
                ? Number(targetVid.playlistIndex)
                : arrIdx;
          if (
            typeof p.playVideoAt === "function" &&
            pIdx >= 0 &&
            targetVid.playlistId
          ) {
            p.playVideoAt(pIdx);
          } else if (
            targetVid.videoId &&
            typeof p.loadVideoById === "function"
          ) {
            p.loadVideoById(targetVid.videoId);
          }
        } catch {}
      }
    };

    const pickByTopic = (rawQuery) => {
      const rawStr = String(rawQuery || "").trim();
      if (!rawStr) return;

      if (rawStr === "__PLAY__" || rawStr === "__PAUSE__") {
        const shouldPlay = rawStr === "__PLAY__";
        const p = ytPlayerRef.current;
        try {
          if (shouldPlay && typeof p?.playVideo === "function") p.playVideo();
          if (!shouldPlay && typeof p?.pauseVideo === "function")
            p.pauseVideo();
        } catch {}
        try {
          if (htmlVideoRef.current) {
            if (shouldPlay) htmlVideoRef.current.play().catch(() => {});
            else htmlVideoRef.current.pause();
          }
        } catch {}
        setIsPlaying(shouldPlay);
        return;
      }
      if (rawStr === "__NEXT__" || rawStr === "__PREV__") {
        const curIdx = videos.findIndex(
          (v) =>
            selectedVideo &&
            ((v.id && v.id === selectedVideo.id) ||
              (v.videoId && v.videoId === selectedVideo.videoId) ||
              (v.title && v.title === selectedVideo.title)),
        );
        const safeIdx = curIdx >= 0 ? curIdx : 0;
        const nextIdx =
          rawStr === "__NEXT__"
            ? (safeIdx + 1) % videos.length
            : (safeIdx - 1 + videos.length) % videos.length;
        const nextVid = videos[nextIdx] || videos[0];
        if (nextVid) {
          switchToVideoObj(nextVid, nextIdx);
        }
        return;
      }

      const q = rawStr.toLowerCase();
      const words = q.split(/\s+/).filter((w) => w.length >= 2);
      let bestVid = null;
      let bestIdx = -1;
      let bestScore = 0;

      videos.forEach((v, idx) => {
        const hay =
          `${v.title || ""} ${v.chapterName || ""} ${v.subjectName || ""}`.toLowerCase();
        if (hay.includes(q)) {
          if (100 > bestScore) {
            bestScore = 100;
            bestVid = v;
            bestIdx = idx;
          }
          return;
        }
        const hits = words.filter((w) => hay.includes(w)).length;
        if (hits > bestScore) {
          bestScore = hits;
          bestVid = v;
          bestIdx = idx;
        }
      });

      if (bestVid && bestScore > 0) {
        switchToVideoObj(bestVid, bestIdx);
      }
    };

    try {
      const saved = localStorage.getItem("mp_voice_target_topic");
      if (saved) {
        pickByTopic(saved);
        localStorage.removeItem("mp_voice_target_topic");
      }
    } catch {}

    const onLiveVoiceVideo = (e) =>
      pickByTopic(e?.detail || localStorage.getItem("mp_voice_target_topic"));
    window.addEventListener("mp_voice_select_video", onLiveVoiceVideo);
    return () =>
      window.removeEventListener("mp_voice_select_video", onLiveVoiceVideo);
  }, [videos]);

  const currentVideo =
    videos.find(
      (v) =>
        selectedVideo &&
        ((v.id && v.id === selectedVideo.id) ||
          (v.videoId && v.videoId === selectedVideo.videoId) ||
          (v.title && v.title === selectedVideo.title)),
    ) ||
    videos.at(0) ||
    null;
  useEffect(() => {
    window.__mpVideoIsPlaying = Boolean(isPlaying);
    return () => {
      window.__mpVideoIsPlaying = false;
    };
  }, [isPlaying]);

  const source = parseVideoSource(currentVideo);
  useEffect(() => {
    setIsPlaying(false);
    setPlaybackRate(1);
    setShowSpeedMenu(false);
    if (
      (source.type !== "youtube" && source.type !== "youtube_playlist") ||
      (!source.id && !source.playlistId)
    )
      return;

    const initPlayer = () => {
      if (ytPlayerRef.current && ytPlayerRef.current.destroy) {
        ytPlayerRef.current.destroy();
      }
      ytPlayerRef.current = new window.YT.Player(playerContainerId, {
        ...(source.id ? { videoId: source.id } : {}),
        playerVars: {
          ...(source.playlistId
            ? {
                listType: "playlist",
                list: source.playlistId,
                index: source.playlistIndex,
              }
            : {}),
          autoplay: 1,
          playsinline: 1,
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
            try {
              event.target.playVideo();
              setIsPlaying(true);
            } catch {}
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
  }, [
    source.type,
    source.id,
    source.playlistId,
    source.playlistIndex,
    ccEnabled,
    ccLang,
  ]);

  if (!videos || videos.length === 0) {
    return (
      <div
        style={{ backgroundColor: "#090d16", color: "#ffffff" }}
        className="mp-video-player-box -200 -200/60 transition- rounded-none border-0 bg-transparent p-12 text-center shadow-none duration-200"
      >
        <p className="text-sm font-bold">
          এই বিষয়ে এখনো কোনো ক্লাস ভিডিও যুক্ত করা হয়নি।
        </p>
      </div>
    );
  }

  const sendYtCmd = (func, args = []) => {
    const iframe = document.getElementById(playerContainerId);
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "*",
      );
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      if (source.type === "youtube") {
        ytPlayerRef.current?.pauseVideo
          ? ytPlayerRef.current.pauseVideo()
          : sendYtCmd("pauseVideo");
        setIsPlaying(false);
      } else if (source.type === "direct" && htmlVideoRef.current) {
        htmlVideoRef.current.pause();
        setIsPlaying(false);
      }
    } else {
      if (source.type === "youtube") {
        ytPlayerRef.current?.playVideo
          ? ytPlayerRef.current.playVideo()
          : sendYtCmd("playVideo");
        setIsPlaying(true);
      } else if (source.type === "direct" && htmlVideoRef.current) {
        htmlVideoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleStop = () => {
    if (source.type === "youtube") {
      ytPlayerRef.current?.stopVideo
        ? ytPlayerRef.current.stopVideo()
        : sendYtCmd("stopVideo");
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
    if (source.type === "youtube") {
      const fn = nextMute ? "mute" : "unMute";
      ytPlayerRef.current?.[fn] ? ytPlayerRef.current[fn]() : sendYtCmd(fn);
    } else if (source.type === "direct" && htmlVideoRef.current)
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
      className={`grid grid-cols-1 items-start gap-4 ${
        isTheaterMode ? "lg:grid-cols-1" : "lg:grid-cols-12"
      }`}
    >
      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div
        className={`card border-primary/20 bg-base-100 overflow-hidden rounded-3xl border text-left shadow-xl ${
          isTheaterMode ? "lg:col-span-12" : "lg:col-span-8"
        }`}
      >
        <div
          className={`relative w-full overflow-hidden bg-slate-950 ${
            isTheaterMode ? "h-[55vh] sm:h-[75vh]" : "aspect-video"
          }`}
        >
          {source.type === "youtube" || source.type === "youtube_playlist" ? (
            <div id={playerContainerId} className="h-full w-full" />
          ) : source.type === "drive" ? (
            <iframe
              key={currentVideo.id}
              src={source.embedUrl}
              title={currentVideo.title}
              className="h-full w-full border-0"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          ) : (
            <video
              ref={htmlVideoRef}
              key={currentVideo.id}
              src={source.embedUrl}
              controls
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="h-full w-full object-contain"
            />
          )}
        </div>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        {source.type !== "drive" && (
          <div
            style={{
              background:
                "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-400/50 px-3.5 py-2 text-white"
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="btn btn-xs sm:btn-sm btn-circle btn-warning text-neutral font-semibold shadow-xs"
              >
                {isPlaying ? "||" : "▶"}
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="btn btn-xs btn-circle border-white/25 bg-white/15 text-white hover:bg-white/25"
              >
                ■
              </button>

              <div className="flex items-center gap-1.5 pl-1">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="btn btn-xs btn-ghost btn-circle text-white"
                >
                  {isMuted || volume === 0 ? "🔇" : "🔊"}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="range range-warning range-xs w-16 sm:w-24"
                />
              </div>
            </div>

            <div className="relative flex flex-wrap items-center gap-1.5">
              {source.type === "youtube" && (
                <>
                  <button
                    type="button"
                    onClick={() => setCcEnabled((c) => !c)}
                    className={`btn btn-xs rounded-full font-semibold ${
                      ccEnabled
                        ? "btn-warning text-neutral"
                        : "border-white/25 bg-white/15 text-white"
                    }`}
                  >
                    CC
                  </button>
                  {ccEnabled && (
                    <button
                      type="button"
                      onClick={() =>
                        setCcLang((l) => (l === "bn" ? "en" : "bn"))
                      }
                      className="btn btn-xs btn-outline rounded-full border-amber-300/70 font-semibold text-amber-200"
                    >
                      {ccLang.toUpperCase()}
                    </button>
                  )}
                </>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowSpeedMenu((s) => !s)}
                  className="btn btn-xs rounded-full border-white/25 bg-white/15 font-semibold text-white"
                >
                  {playbackRate}x
                </button>
                {showSpeedMenu && (
                  <div className="menu rounded-box border-primary/20 bg-base-100 text-primary absolute right-0 bottom-8 z-50 w-24 border p-1 shadow-xl">
                    {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handleSpeedChange(rate)}
                        className={`btn btn-xs justify-start font-semibold ${
                          playbackRate === rate
                            ? "btn-primary text-white"
                            : "btn-ghost"
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsTheaterMode((t) => !t)}
                className="btn btn-xs btn-warning text-neutral rounded-full font-semibold"
              >
                {isTheaterMode ? "স্ট্যান্ডার্ড" : "থিয়েটার"}
              </button>
            </div>
          </div>
        )}

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div className="space-y-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {currentVideo.subjectName && (
                  <span className="badge badge-primary badge-sm font-semibold text-white">
                    📘 {currentVideo.subjectName}
                  </span>
                )}
                <span className="badge badge-secondary badge-outline badge-sm font-semibold">
                  🎬 HD CLASS LECTURE
                </span>
              </div>
              <h2 className="text-primary text-base leading-snug font-semibold sm:text-xl">
                {currentVideo.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleSaveLocal(currentVideo)}
                className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${
                  isCurrentSaved
                    ? "btn-success text-white"
                    : "btn-outline btn-primary"
                }`}
              >
                {isCurrentSaved ? "✓ সেভ করা আছে" : "🔖 সেভ করুন"}
              </button>

              {source.downloadUrl && source.downloadUrl !== "#" && (
                <a
                  href={source.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-xs sm:btn-sm btn-secondary rounded-full font-semibold text-white"
                >
                  ⬇ ডাউনলোড / ওপেন
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div
        className={`card border-primary/20 bg-base-100 overflow-hidden rounded-3xl border text-left shadow-xl ${
          isTheaterMode ? "lg:col-span-12" : "lg:col-span-4"
        }`}
      >
        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="flex items-center justify-between gap-2 border-b-2 border-amber-400/80 px-4 py-3 text-white"
        >
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-ping rounded-full bg-amber-300" />
            <h3 className="text-sm font-semibold sm:text-base">
              🎬 ক্লাস প্লে-লিস্ট
            </h3>
          </div>
          <span className="badge badge-warning badge-sm text-neutral font-semibold">
            {videos.length}টি
          </span>
        </div>

        <div
          className={`p-3 ${
            isTheaterMode
              ? "grid max-h-72 grid-cols-1 gap-2.5 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3"
              : "max-h-[480px] space-y-2.5 overflow-y-auto"
          }`}
        >
          {videos.map((vid, idx) => {
            const isPlayingNow = currentVideo?.id === vid.id;
            const itemSource = parseVideoSource(vid);

            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => setSelectedVideo(vid)}
                className={`group relative flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-2xl border p-2.5 text-left transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md ${
                  isPlayingNow
                    ? "bg-primary border-2 border-amber-400 text-white shadow-md"
                    : "border-base-300 bg-base-200/50 text-primary hover:border-secondary hover:bg-base-100"
                }`}
              >
                {/* সেকশন ও কম্পোনেন্ট অংশ */}
                <div
                  style={{
                    background: isPlayingNow
                      ? "linear-gradient(135deg, #d611d0 0%, #f59e0b 100%)"
                      : "linear-gradient(135deg, #090d3a 0%, #3b0764 100%)",
                  }}
                  className="relative flex h-14 w-24 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl text-white shadow-xs transition-transform duration-300 group-hover:scale-105"
                >
                  {itemSource.thumbnail && !isPlayingNow && (
                    <img
                      src={itemSource.thumbnail}
                      alt={vid.title}
                      className="absolute inset-0 h-full w-full object-cover opacity-75 transition-transform duration-300 group-hover:scale-110"
                    />
                  )}

                  {isPlayingNow ? (
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="flex h-4 items-end gap-0.5">
                        <span className="h-3 w-1 animate-bounce rounded-full bg-white" />
                        <span className="h-4 w-1 animate-pulse rounded-full bg-amber-200" />
                        <span className="h-2.5 w-1 animate-bounce rounded-full bg-white" />
                      </div>
                      <span className="mt-0.5 text-[9px] font-semibold tracking-wider uppercase">
                        চলছে
                      </span>
                    </div>
                  ) : (
                    <div className="backdrop-blur-2xs relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-xs font-semibold text-amber-300 transition-transform duration-300 group-hover:scale-125">
                      ▶
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`line-clamp-2 text-xs leading-snug sm:text-sm ${
                      isPlayingNow
                        ? "font-semibold text-white"
                        : "text-primary group-hover:text-secondary font-extrabold"
                    }`}
                  >
                    {idx + 1}. {vid.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    <span
                      className={`badge badge-xs font-bold ${
                        isPlayingNow
                          ? "badge-warning text-neutral"
                          : "badge-ghost border-base-300 text-base-content/75"
                      }`}
                    >
                      {vid.topicName
                        ? `Topic #${idx + 1} • MedhaPulse`
                        : vid.subjectName || `Topic #${idx + 1}`}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
