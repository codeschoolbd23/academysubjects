const BN_DIGITS = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};
const BN_WORDS = [
  ["প্রথম", 1],
  ["দ্বিতীয়", 2],
  ["তৃতীয়", 3],
  ["চতুর্থ", 4],
  ["পঞ্চম", 5],
  ["ষষ্ঠ", 6],
  ["সপ্তম", 7],
  ["অষ্টম", 8],
  ["নবম", 9],
  ["দশম", 10],
];

function getChapterNumberOrder(label = "") {
  const raw = String(label || "").trim();
  const norm = raw.replace(/[০-৯]/g, (d) => BN_DIGITS[d] || d);
  const m = norm.match(/(\d+)/);
  if (m) return parseInt(m[1], 10);
  for (const [w, num] of BN_WORDS) {
    if (raw.includes(w)) return num;
  }
  return 9999;
}

export function compareChaptersNaturally(labelA, labelB) {
  const na = getChapterNumberOrder(labelA);
  const nb = getChapterNumberOrder(labelB);
  if (na !== nb) return na - nb;
  return String(labelA || "").localeCompare(String(labelB || ""), "bn");
}
