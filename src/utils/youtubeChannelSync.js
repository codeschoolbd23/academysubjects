const YT_W = "www.youtube.com";
const IMG_W = "img.youtube.com";
const DEFAULT_CHANNEL_ID = "UCuIEnmIdBZU_02WLjMKYCdA";
const DEFAULT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwZ1lljTpCDpq8cEETyU3QF7svbKenuEdRwIrbmLzUnJG0xzLLIZZU228ENjX0nar82/exec";
const CACHE_KEY = "mp_yt_live_sync_v12";
const CACHE_TTL_MS = 2 * 60 * 1000;

function getStoredChannelAccess() {
  try {
    const savedUrl = localStorage.getItem("mp_yt_script_url") || "";
    const validUrl = savedUrl.includes(
      "AKfycbwZ1lljTpCDpq8cEETyU3QF7svbKenuEdRwIrbmLzUnJG0xzLLIZZU228ENjX0nar82",
    )
      ? savedUrl
      : DEFAULT_SCRIPT_URL;
    if (savedUrl !== validUrl)
      localStorage.setItem("mp_yt_script_url", validUrl);
    return {
      scriptUrl: validUrl,
      channelId: localStorage.getItem("mp_yt_channel_id") || DEFAULT_CHANNEL_ID,
    };
  } catch {
    return { scriptUrl: DEFAULT_SCRIPT_URL, channelId: DEFAULT_CHANNEL_ID };
  }
}

export function extractVideoOrderIndex(vid = {}) {
  if (
    typeof vid.playlistIndex === "number" &&
    !Number.isNaN(vid.playlistIndex)
  ) {
    return vid.playlistIndex;
  }
  return 9999;
}

export function detectCategoryFromPlaylistName(playlistOrTitle = "") {
  const t = String(playlistOrTitle || "")
    .toLowerCase()
    .replace(/[_-]+/g, " ");
  if (/\bjob\b|\bbcs\b|বিসিএস|bank|ব্যাংক|ntrca|primary|চাকরি/.test(t))
    return "job";
  if (/admission|ভর্তি|medical|মেডিকেল|engineering|varsity|ভার্সিটি/.test(t))
    return "admission";
  return "class";
}

export function detectClassLevelFromPlaylistName(playlistOrTitle = "") {
  const t = String(playlistOrTitle || "")
    .toLowerCase()
    .replace(/[_-]+/g, " ");
  if (/\bhsc\b|একাদশ|দ্বাদশ|eleven|twelve|11|12/.test(t)) return "hsc";
  if (/\bssc\b|nine|ten|নবম|দশম|9|10/.test(t)) return "ssc";
  if (/eight|অষ্টম|\b8\b/.test(t)) return "8";
  if (/seven|সপ্তম|\b7\b/.test(t)) return "7";
  if (/six|ষষ্ঠ|\b6\b/.test(t)) return "6";
  return "all";
}

export function detectSubjectKey(text = "") {
  const t = String(text || "")
    .toLowerCase()
    .replace(/[_-]+/g, " ");
  const rules = [
    { key: "bangla", patterns: [/বাংলা/, /bangla/, /সাহিত্য/, /ব্যাকরণ/] },
    { key: "english", patterns: [/english/, /ইংরেজি/, /grammar/] },
    { key: "math", patterns: [/math/, /গণিত/, /উচ্চতর/] },
    { key: "physics", patterns: [/physics/, /পদার্থ/] },
    { key: "chemistry", patterns: [/chemistry/, /রসায়ন/] },
    { key: "biology", patterns: [/biology/, /জীববিজ্ঞান/, /উদ্ভিদ/, /প্রাণি/] },
    { key: "ict", patterns: [/\bict\b/, /তথ্য ও যোগাযোগ/] },
    { key: "logic", patterns: [/logic/, /যুক্তিবিদ্যা/] },
    { key: "statistics", patterns: [/statistics/, /পরিসংখ্যান/] },
    {
      key: "gk",
      patterns: [/general knowledge/, /সাধারণ জ্ঞান/, /bcs/, /বিসিএস/],
    },
  ];
  for (const r of rules) {
    if (r.patterns.some((rx) => rx.test(t))) return r.key;
  }
  return "";
}

export async function fetchLatestMedhaPulseChannelVideos(
  forceRefresh = false,
  overrideConfig = null,
) {
  const { scriptUrl, channelId } = overrideConfig || getStoredChannelAccess();
  if (!scriptUrl) return [];

  try {
    if (!forceRefresh) {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed?.ts &&
          Date.now() - parsed.ts < CACHE_TTL_MS &&
          Array.isArray(parsed.items) &&
          parsed.items.length > 0
        ) {
          return parsed.items;
        }
      }
    }
  } catch {}

  try {
    const sep = scriptUrl.includes("?") ? "&" : "?";
    const res = await fetch(
      `${scriptUrl}${sep}channelId=${encodeURIComponent(channelId)}`,
    );
    if (!res.ok) return [];
    const data = await res.json();
    const rawVideos = Array.isArray(data?.videos) ? data.videos : [];

    const mapped = rawVideos.map((v, idx) => {
      const plName = String(v.playlistName || "").trim();
      const vTitle = String(v.title || "").trim();
      return {
        id: `yt_gs_${v.playlistId || "pl"}_${v.videoId}`,
        videoId: v.videoId,
        title: vTitle,
        topicName: vTitle,
        playlistId: v.playlistId || "",
        playlistName: plName,
        playlistIndex:
          typeof v.playlistIndex === "number" ? v.playlistIndex : idx,
        categoryMode: detectCategoryFromPlaylistName(plName),
        classLevel: detectClassLevelFromPlaylistName(plName),
        detectedSubjectKey: detectSubjectKey(`${plName} ${vTitle}`),
        youtubeUrl: `https://${YT_W}/watch?v=${v.videoId}&list=${v.playlistId || ""}`,
        url: `https://${YT_W}/watch?v=${v.videoId}&list=${v.playlistId || ""}`,
        thumbnail: `https://${IMG_W}/vi/${v.videoId}/mqdefault.jpg`,
        channelVerified: "MedhaPulse24",
        isAutoSynced: true,
      };
    });

    if (mapped.length > 0) {
      try {
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ ts: Date.now(), items: mapped }),
        );
      } catch {}
    }
    return mapped;
  } catch {
    return [];
  }
}
