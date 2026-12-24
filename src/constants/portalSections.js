export const PORTAL_SECTIONS = {
  class: [
    "ষষ্ঠ শ্রেণি",
    "সপ্তম শ্রেণি",
    "অষ্টম শ্রেণি",
    "নবম-দশম (বিজ্ঞান)",
    "নবম-দশম (মানবিক)",
    "নবম-দশম (ব্যবসায় শিক্ষা)",
    "একাদশ-দ্বাদশ (বিজ্ঞান)",
    "একাদশ-দ্বাদশ (মানবিক)",
    "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
  ],
  job: ["Job: BCS", "Job: Bank", "Job: NTRCA", "Job: Primary"],
  admission: [
    "Admission: Medical",
    "Admission: Engineering",
    "Admission: University (ক ইউনিট)",
    "Admission: University (খ ইউনিট)",
    "Admission: University (গ ইউনিট)",
    "Admission: University (ঘ ইউনিট)",
  ],
};

const ALL_SECTIONS = [
  ...PORTAL_SECTIONS.class,
  ...PORTAL_SECTIONS.job,
  ...PORTAL_SECTIONS.admission,
];

const normText = (s) =>
  String(s || "")
    .normalize("NFC")
    .replace(/য়/g, "য়")
    .toLowerCase()
    .trim();

export function subjectMatchesSection(subject, sectionLabel) {
  const sec = normText(sectionLabel);
  if (!sec) return false;
  const targets = normText(
    Array.isArray(subject?.targetClasses)
      ? subject.targetClasses.join(" ")
      : String(subject?.targetClass || subject?.studentClass || ""),
  );
  const title = normText(subject?.name || subject?.title || "");
  const combined = `${targets} ${title}`;

  if (sec.includes("bcs")) return /bcs|বিসিএস/.test(combined);
  if (sec.includes("bank")) return /bank|ব্যাংক/.test(combined);
  if (sec.includes("ntrca")) return /ntrca|নিবন্ধন/.test(combined);
  if (sec.includes("primary")) return /primary|প্রাইমারি/.test(combined);
  if (sec.includes("medical")) return /medical|মেডিকেল/.test(combined);
  if (sec.includes("engineering"))
    return /engineering|ইঞ্জিনিয়ারিং/.test(combined);
  if (sec.includes("university")) {
    if (!/university|varsity|বিশ্ববিদ্যালয়|admission|ভর্তি/.test(combined))
      return false;
    if (sec.includes("ক"))
      return !/খ|গ|arts|commerce|মানবিক|ব্যবসায়/.test(combined);
    if (sec.includes("খ"))
      return !/ক|গ|science|commerce|বিজ্ঞান|ব্যবসায়/.test(combined);
    if (sec.includes("গ"))
      return !/ক|খ|science|arts|বিজ্ঞান|মানবিক/.test(combined);
    return true;
  }

  const baseCls = sec.split("(")[0].trim();
  if (!baseCls || !targets.includes(baseCls)) return false;

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  if (targets.includes(sec)) return true;
  if (targets.includes(baseCls + " (সকল বিভাগ)")) return true;

  const isGenSci = /general\s*science|সাধারণ\s*বিজ্ঞান/.test(title);
  const isSciSub =
    !isGenSci &&
    /physics|chemistry|biology|higher\s*math|পদার্থ|রসায়ন|জীববিজ্ঞান|উচ্চতর\s*গণিত|পরিসংখ্যান/.test(
      title,
    );
  const isComSub =
    /accounting|finance|banking|business|management|marketing|হিসাববিজ্ঞান|ফিন্যান্স|ব্যাংকিং|ব্যবসায়|উৎপাদন\s*ব্যবস্থাপনা/.test(
      title,
    );
  const isArtSub =
    /history|civics|geography|economics|logic|sociology|social\s*work|psychology|ইতিহাস|পৌরনীতি|ভূগোল|অর্থনীতি|যুক্তিবিদ্যা|সমাজবিজ্ঞান|সমাজকর্ম|মনোবিজ্ঞান|গার্হস্থ্য/.test(
      title,
    );

  if (sec.includes("বিজ্ঞান"))
    return !isComSub && !isArtSub && !/মানবিক|ব্যবসায়/.test(targets);
  if (sec.includes("মানবিক"))
    return !isSciSub && !isComSub && !/বিজ্ঞান|ব্যবসায়/.test(targets);
  if (sec.includes("ব্যবসায়"))
    return !isSciSub && !isArtSub && !/বিজ্ঞান|মানবিক/.test(targets);
  return true;
}
