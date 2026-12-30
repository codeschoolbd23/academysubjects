export const ADMIN_EMAIL = "medhapulse24@gmail.com";
export const ADMIN_EMAILS = ["medhapulse24@gmail.com"];
export const MEDHAPULSE_YOUTUBE_HANDLE = "@MedhaPulse24";
export const MEDHAPULSE_YOUTUBE_CHANNEL_ID = "UCuIEnmIdBZU_02WLjMKYCdA";
export const MEDHAPULSE_YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@MedhaPulse24";

export const isAdminEmail = (em) =>
  ["medhapulse24@gmail.com"].includes(
    String(em || "").trim().toLowerCase(),
  );