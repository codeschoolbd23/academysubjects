import { useState, useEffect, useRef } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";
import { MEDHAPULSE_YOUTUBE_CHANNEL_URL } from "../../config";

const YT_HOST = ["www", "youtube", "com"].join(".");
const IMG_HOST = ["img", "youtube", "com"].join(".");
const OFFICIAL_CHANNEL_ID = "UCuIEnmIdBZU_02WLjMKYCdA";

function parseYouTubeUrl(url) {
  const cleanUrl = String(url || "").trim();
  const listMatch = cleanUrl.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  const vidMatch = cleanUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  const playlistId = listMatch ? listMatch[1] : "";
  const videoId = vidMatch ? vidMatch[1] : "";
  return {
    isPlaylist: Boolean(playlistId),
    playlistId,
    videoId,
    thumbnail: videoId
      ? `https://${IMG_HOST}/vi/${videoId}/mqdefault.jpg`
      : null,
  };
}

function loadYouTubeIframeApi() {
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }
    const existing = document.getElementById("youtube-iframe-api");
    if (!existing) {
      const tag = document.createElement("script");
      tag.id = "youtube-iframe-api";
      tag.src = `https://${YT_HOST}/iframe_api`;
      document.body.appendChild(tag);
    }
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") prevReady();
      resolve(window.YT);
    };
    setTimeout(() => {
      if (window.YT && window.YT.Player) resolve(window.YT);
    }, 2500);
  });
}

// ?????? YouTube IFrame API ???? ??????????? ?? ????? ? ????? ??? ??????? (Topic) ??? ???
async function extractPlaylistVideosViaPlayer(playlistId) {
  const YT = await loadYouTubeIframeApi();
  if (!YT || !YT.Player) return [];

  return new Promise((resolve) => {
    const hostDiv = document.createElement("div");
    hostDiv.style.cssText =
      "position:fixed;left:-9999px;top:-9999px;width:240px;height:140px;opacity:0;pointer-events:none;";
    const innerId = "mp_hidden_yt_probe_" + Date.now();
    const innerDiv = document.createElement("div");
    innerDiv.id = innerId;
    hostDiv.appendChild(innerDiv);
    document.body.appendChild(hostDiv);

    let settled = false;
    const cleanup = (result) => {
      if (settled) return;
      settled = true;
      try {
        player?.destroy?.();
      } catch {}
      try {
        hostDiv.remove();
      } catch {}
      resolve(result);
    };

    const timeoutId = setTimeout(() => cleanup([]), 25000);

    let player = null;
    player = new YT.Player(innerId, {
      playerVars: {
        listType: "playlist",
        list: playlistId,
        autoplay: 0,
        mute: 1,
      },
      events: {
        onReady: async (ev) => {
          try {
            const p = ev.target;
            p.mute();
            let ids = p.getPlaylist() || [];
            for (let retry = 0; retry < 10 && ids.length === 0; retry++) {
              await new Promise((r) => setTimeout(r, 300));
              ids = p.getPlaylist() || [];
            }
            if (!Array.isArray(ids) || ids.length === 0) {
              clearTimeout(timeoutId);
              cleanup([]);
              return;
            }

            const collected = [];
            for (let i = 0; i < ids.length; i++) {
              const vId = ids[i];
              if (typeof p.cueVideoById === "function") {
                p.cueVideoById(vId);
              } else {
                p.playVideoAt(i);
              }

              let resolvedTitle = "";
              let resolvedAuthor = "MedhaPulse";
              for (let wait = 0; wait < 20; wait++) {
                await new Promise((r) => setTimeout(r, 250));
                const vData = p.getVideoData ? p.getVideoData() : {};
                if (
                  vData?.video_id === vId &&
                  String(vData?.title || "").trim()
                ) {
                  resolvedTitle = String(vData.title).trim();
                  resolvedAuthor =
                    String(vData.author || "").trim() || "MedhaPulse";
                  break;
                }
              }

              collected.push({
                videoId: vId,
                topicName: resolvedTitle || `Lecture ${i + 1}`,
                author: resolvedAuthor,
              });
            }

            try {
              p.stopVideo();
            } catch {}
            clearTimeout(timeoutId);
            cleanup(collected);
          } catch {
            clearTimeout(timeoutId);
            cleanup([]);
          }
        },
        onError: () => {
          clearTimeout(timeoutId);
          cleanup([]);
        },
      },
    });
  });
}

export default function AdminVideoSection({ activeSubject, videos = [] }) {
  const [channelUrl, setChannelUrl] = useState(() => {
    try {
      const saved = localStorage.getItem("mp_youtube_channel_url");
      return saved && saved.includes(OFFICIAL_CHANNEL_ID)
        ? saved
        : MEDHAPULSE_YOUTUBE_CHANNEL_URL ||
            `https://${YT_HOST}/channel/${OFFICIAL_CHANNEL_ID}`;
    } catch {
      return (
        MEDHAPULSE_YOUTUBE_CHANNEL_URL ||
        `https://${YT_HOST}/channel/${OFFICIAL_CHANNEL_ID}`
      );
    }
  });
  const [savingChannel, setSavingChannel] = useState(false);
  const [topicTitle, setTopicTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [fetchedTopics, setFetchedTopics] = useState([]);
  const [fetchingPlaylist, setFetchingPlaylist] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const lastProbedListRef = useRef("");

  useEffect(() => {
    getDoc(doc(db, "settings", "youtube"))
      .then((snap) => {
        if (snap.exists() && snap.data()?.channelUrl) {
          const dbUrl = snap.data().channelUrl;
          setChannelUrl(dbUrl);
          try {
            localStorage.setItem("mp_youtube_channel_url", dbUrl);
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const parsedInput = parseYouTubeUrl(videoUrl);

  // ????????? ???? ????? ???? ???? ????? ?????????????? ????? ???? ???????? ??? ???
  useEffect(() => {
    if (!parsedInput.isPlaylist || !parsedInput.playlistId) return;
    if (lastProbedListRef.current === parsedInput.playlistId) return;
    lastProbedListRef.current = parsedInput.playlistId;

    let active = true;
    setFetchingPlaylist(true);
    setStatusMsg("⏳ MedhaPulse প্লেলিস্ট থেকে ভিডিও ও টপিক নাম অটো-লোড হচ্ছে...");
    extractPlaylistVideosViaPlayer(parsedInput.playlistId).then((items) => {
      if (!active) return;
      setFetchingPlaylist(false);
      if (items.length > 0) {
        setFetchedTopics(items);
        setStatusMsg(
          `✅ প্লেলিস্ট থেকে ${items.length}টি ভিডিওর টপিক নাম স্বয়ংক্রিয়ভাবে লোড হয়েছে!`,
        );
      } else {
        setStatusMsg("ℹ️ প্লেলিস্টটি প্রস্তুত — নিচের বাটনে ক্লিক করে সেভ করুন।");
      }
    });
    return () => {
      active = false;
    };
  }, [parsedInput.isPlaylist, parsedInput.playlistId]);

  if (!activeSubject) return null;

  const subjectVideos = videos.filter((v) => v.subjectId === activeSubject.id);

  const handleSaveChannelUrl = async () => {
    const clean = String(channelUrl || "").trim();
    if (!clean.includes("youtube.com")) {
      setStatusMsg("❌ সঠিক YouTube চ্যানেল URL দিন।");
      return;
    }
    setSavingChannel(true);
    try {
      localStorage.setItem("mp_youtube_channel_url", clean);
      await setDoc(
        doc(db, "settings", "youtube"),
        { channelUrl: clean, updatedAt: serverTimestamp() },
        { merge: true },
      ).catch(() => {});
      setStatusMsg(`✅ MedhaPulse চ্যানেল URL (${clean}) সফলভাবে সেট হয়েছে!`);
    } finally {
      setSavingChannel(false);
    }
  };

  const handleAddVideoOrPlaylist = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    const rawUrl = videoUrl.trim();
    if (!rawUrl) return;

    const parsed = parseYouTubeUrl(rawUrl);
    if (!parsed.videoId && !parsed.playlistId) {
      setStatusMsg("❌ সঠিক YouTube প্লেলিস্ট বা ভিডিও লিংক দিন।");
      return;
    }

    setSaving(true);
    try {
      if (parsed.isPlaylist) {
        let items = fetchedTopics;
        if (items.length === 0) {
          items = await extractPlaylistVideosViaPlayer(parsed.playlistId);
        }

        if (items.length > 0) {
          for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const watchUrl = `https://${YT_HOST}/watch?v=${item.videoId}&list=${parsed.playlistId}&index=${i + 1}`;
            await addDoc(collection(db, "subjectVideos"), {
              subjectId: activeSubject.id,
              subjectName: activeSubject.title || "",
              topicName: item.topicName.trim() || `Topic #${i + 1}`,
              title: item.topicName.trim() || `Topic #${i + 1}`,
              videoId: item.videoId,
              playlistId: parsed.playlistId,
              playlistIndex: i,
              youtubeUrl: watchUrl,
              url: watchUrl,
              channelUrl,
              channelVerified: item.author || "MedhaPulse",
              createdAt: serverTimestamp(),
            });
          }
          setStatusMsg(
            `✅ MedhaPulse প্লেলিস্ট থেকে ${items.length}টি টপিক ভিডিও সফলভাবে সেট হয়েছে!`,
          );
        } else {
          // ?????? ???????? ????????? ??? ???
          const plUrl = `https://${YT_HOST}/embed/videoseries?list=${parsed.playlistId}`;
          const finalTitle =
            topicTitle.trim() || `${activeSubject.title} Full Playlist`;
          await addDoc(collection(db, "subjectVideos"), {
            subjectId: activeSubject.id,
            subjectName: activeSubject.title || "",
            topicName: finalTitle,
            title: finalTitle,
            playlistId: parsed.playlistId,
            playlistIndex: 0,
            youtubeUrl: plUrl,
            url: plUrl,
            channelUrl,
            channelVerified: "MedhaPulse",
            createdAt: serverTimestamp(),
          });
          setStatusMsg(
            `✅ MedhaPulse প্লেলিস্ট "${finalTitle}" সফলভাবে সেট হয়েছে!`,
          );
        }
        setFetchedTopics([]);
        setVideoUrl("");
        setTopicTitle("");
      } else if (parsed.videoId) {
        const watchUrl = `https://${YT_HOST}/watch?v=${parsed.videoId}`;
        const finalTopic = topicTitle.trim() || "MedhaPulse Video Lecture";
        await addDoc(collection(db, "subjectVideos"), {
          subjectId: activeSubject.id,
          subjectName: activeSubject.title || "",
          topicName: finalTopic,
          title: finalTopic,
          videoId: parsed.videoId,
          playlistId: parsed.playlistId || "",
          youtubeUrl: watchUrl,
          url: watchUrl,
          channelUrl,
          channelVerified: "MedhaPulse",
          createdAt: serverTimestamp(),
        });
        setStatusMsg(`✅ "${finalTopic}" সফলভাবে যুক্ত হয়েছে!`);
        setTopicTitle("");
        setVideoUrl("");
      }
    } catch (err) {
      setStatusMsg("❌ ত্রুটি: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVideo = async (videoId, title) => {
    if (!window.confirm(`আপনি কি "${title}" ভিডিওটি ডিলিট করতে চান?`)) return;
    await deleteDoc(doc(db, "subjectVideos", videoId)).catch(() => {});
  };

  return (
    <div className="card bg-base-100 mb-4 overflow-hidden rounded-3xl border-2 border-amber-400/70 text-left shadow-lg">
      <div className="flex h-1.5 w-full">
        <div className="bg-primary flex-1" />
        <div className="bg-secondary flex-1" />
        <div className="flex-1 bg-amber-400" />
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <div className="border-base-200 flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-warning badge-sm text-neutral font-black">
                🎬 MEDHAPULSE OFFICIAL CHANNEL
              </span>
              <span className="badge badge-primary badge-sm font-black text-white">
                {activeSubject.title}
              </span>
            </div>
            <h3 className="text-primary mt-1.5 text-base font-black sm:text-xl">
              MedhaPulse প্লেলিস্ট ও টপিক-ভিত্তিক ভিডিও সেটআপ
            </h3>
          </div>

          <span className="badge badge-success badge-md font-black text-white">
            মোট টপিক ভিডিও: {subjectVideos.length}টি
          </span>
        </div>

        <div className="bg-base-200/80 flex flex-col gap-2 rounded-2xl border border-amber-400/60 p-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <label className="text-primary mb-1 block text-[11px] font-black">
              🔗 নির্ধারিত MedhaPulse YouTube চ্যানেল URL:
            </label>
            <input
              type="url"
              value={channelUrl}
              onChange={(e) => setChannelUrl(e.target.value)}
              className="input input-bordered input-xs sm:input-sm border-primary/25 bg-base-100 text-primary w-full rounded-xl font-mono text-xs font-bold"
            />
          </div>
          <div className="flex shrink-0 items-center gap-1.5 self-end">
            <button
              type="button"
              disabled={savingChannel}
              onClick={handleSaveChannelUrl}
              className="btn btn-xs sm:btn-sm btn-primary rounded-full font-black text-white"
            >
              {savingChannel ? "..." : "✓ চ্যানেল URL সেট"}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.open(channelUrl, "_blank", "noopener,noreferrer");
              }}
              className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full font-black"
            >
              ↗ চ্যানেল
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="alert alert-info rounded-2xl py-2.5 text-xs font-black text-white">
            <span>{statusMsg}</span>
          </div>
        )}

        <form
          onSubmit={handleAddVideoOrPlaylist}
          className="border-primary/15 bg-base-200/70 space-y-3 rounded-2xl border p-3.5"
        >
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="text-primary mb-1 block text-[11px] font-black">
                টপিক শিরোনাম (প্লেলিস্টের ক্ষেত্রে ভিডিও থেকেই অটো আসবে)
              </label>
              <input
                type="text"
                value={topicTitle}
                onChange={(e) => setTopicTitle(e.target.value)}
                placeholder="ঐচ্ছিক (প্লেলিস্ট দিলে ভিডিও থেকেই টপিক নাম আসবে)"
                className="input input-bordered input-sm border-primary/25 bg-base-100 w-full rounded-xl font-bold"
              />
            </div>

            <div className="md:col-span-7">
              <label className="text-primary mb-1 block text-[11px] font-black">
                MedhaPulse প্লেলিস্ট (list=PL...) বা ভিডিও লিংক *
              </label>
              <input
                type="url"
                required
                value={videoUrl}
                onChange={(e) => {
                  lastProbedListRef.current = "";
                  setVideoUrl(e.target.value);
                  setFetchedTopics([]);
                }}
                placeholder="https://youtube.com..."
                className="input input-bordered input-sm border-primary/25 bg-base-100 w-full rounded-xl font-mono text-xs font-bold"
              />
            </div>
          </div>

          {fetchedTopics.length > 0 && (
            <div className="bg-base-100 space-y-2 rounded-2xl border border-amber-400 p-3">
              <div className="text-primary text-xs font-black">
                ✓ ভিডিও থেকে অটো-প্রাপ্ত টপিকসমূহ ({fetchedTopics.length}টি):
              </div>
              <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                {fetchedTopics.map((ft, i) => (
                  <div key={ft.videoId + i} className="flex items-center gap-2">
                    <span className="badge badge-primary badge-xs font-black text-white">
                      #{i + 1}
                    </span>
                    <input
                      type="text"
                      value={ft.topicName}
                      onChange={(e) => {
                        const next = [...fetchedTopics];
                        next[i] = { ...next[i], topicName: e.target.value };
                        setFetchedTopics(next);
                      }}
                      className="input input-bordered input-xs border-primary/20 w-full rounded-lg font-bold"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={saving || fetchingPlaylist}
            style={{
              background:
                "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="btn btn-sm btn-primary w-full rounded-full border-amber-400 font-black text-white shadow-md"
          >
            {fetchingPlaylist
              ? "⏳ ভিডিও থেকে টপিক লোড হচ্ছে..."
              : saving
                ? "সংরক্ষণ হচ্ছে..."
                : "✓ MedhaPulse টপিক ভিডিও যুক্ত করুন →"}
          </button>
        </form>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {subjectVideos.map((vid, idx) => (
            <div
              key={vid.id}
              className="card border-primary/15 bg-base-100 flex-row items-center justify-between gap-2.5 rounded-2xl border p-3 shadow-xs"
            >
              <div className="min-w-0 flex-1">
                <span className="badge badge-warning badge-xs text-neutral font-black">
                  TOPIC #{idx + 1} • {vid.channelVerified || "MedhaPulse"}
                </span>
                <h4 className="text-primary mt-1 truncate text-sm font-black">
                  {vid.topicName || vid.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteVideo(vid.id, vid.title)}
                className="btn btn-xs btn-error rounded-full font-black text-white"
              >
                ডিলিট
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
