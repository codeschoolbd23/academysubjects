export const DEFAULT_HUMAN_AVATAR =
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23312e81%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23701a75%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22120%22%20height%3D%22120%22%20rx%3D%2260%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2246%22%20r%3D%2222%22%20fill%3D%22%23fde68a%22%2F%3E%3Cpath%20d%3D%22M24%20108%20C26%2078%2C%2094%2078%2C%2096%20108%20Z%22%20fill%3D%22%23f59e0b%22%2F%3E%3Ccircle%20cx%3D%2252%22%20cy%3D%2244%22%20r%3D%223%22%20fill%3D%22%231e1b4b%22%2F%3E%3Ccircle%20cx%3D%2268%22%20cy%3D%2244%22%20r%3D%223%22%20fill%3D%22%231e1b4b%22%2F%3E%3Cpath%20d%3D%22M52%2054%20Q60%2061%2068%2054%22%20fill%3D%22none%22%20stroke%3D%22%231e1b4b%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E";
export const OFFLINE_HUMAN_AVATAR =
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23312e81%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23701a75%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22120%22%20height%3D%22120%22%20rx%3D%2260%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2246%22%20r%3D%2222%22%20fill%3D%22%23fde68a%22%2F%3E%3Cpath%20d%3D%22M24%20108%20C26%2078%2C%2094%2078%2C%2096%20108%20Z%22%20fill%3D%22%23f59e0b%22%2F%3E%3Ccircle%20cx%3D%2252%22%20cy%3D%2244%22%20r%3D%223%22%20fill%3D%22%231e1b4b%22%2F%3E%3Ccircle%20cx%3D%2268%22%20cy%3D%2244%22%20r%3D%223%22%20fill%3D%22%231e1b4b%22%2F%3E%3Cpath%20d%3D%22M52%2054%20Q60%2061%2068%2054%22%20fill%3D%22none%22%20stroke%3D%22%231e1b4b%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E";
function getSafeAvatar(photoURL) {
  const url = String(photoURL || "").trim();
  if (
    url &&
    /^https?:\/\//i.test(url) &&
    !url.includes("default") &&
    !url.includes("placeholder")
  )
    return url;
  return DEFAULT_HUMAN_AVATAR;
}
