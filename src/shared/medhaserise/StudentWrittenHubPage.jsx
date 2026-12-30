import { subjectMatchesSection } from "../../constants/portalSections";
import LibraryRoomScene from "./LibraryRoomScene";
import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { collection, doc, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../../firebase";
import BookCoverRenderer from "../bookCovers/BookCoverRenderer";
import Footer from "../../components/shared/Footer";

const CLASS_OPTIONS = [
  { code: "engineering", label: "ইঞ্জিনিয়ারিং ভর্তি প্রস্তুতি" },
  { code: "university", label: "বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি" },
  { code: "medical", label: "মেডিকেল ভর্তি প্রস্তুতি" },
  { code: "primary", label: "প্রাথমিক শিক্ষক নিয়োগ" },
  { code: "ntrca", label: "শিক্ষক নিবন্ধন (NTRCA)" },
  { code: "bank", label: "ব্যাংক জব প্রস্তুতি" },
  { code: "primary", label: "প্রাথমিক শিক্ষক নিয়োগ" },
  { code: "ntrca", label: "শিক্ষক নিবন্ধন (NTRCA)" },
  { code: "bank", label: "ব্যাংক জব প্রস্তুতি" },
  { code: "bcs", label: "বিসিএস (BCS) ও জব প্রস্তুতি" },
  { code: "6", label: "ষষ্ঠ শ্রেণি" },
  { code: "7", label: "সপ্তম শ্রেণি" },
  { code: "8", label: "অষ্টম শ্রেণি" },
  { code: "9-10-sci", label: "নবম-দশম (বিজ্ঞান)" },
  { code: "9-10-arts", label: "নবম-দশম (মানবিক)" },
  { code: "9-10-com", label: "নবম-দশম (ব্যবসায় শিক্ষা)" },
  { code: "11-12-sci", label: "একাদশ-দ্বাদশ (বিজ্ঞান)" },
  { code: "11-12-arts", label: "একাদশ-দ্বাদশ (মানবিক)" },
  { code: "11-12-com", label: "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)" },
];
const BCS_BOOK_CATALOG = [
  { key: "bcs_bangla", title: "বাংলা ভাষা ও সাহিত্য" },
  { key: "bcs_english", title: "English Language" },
  { key: "bcs_bd", title: "বাংলাদেশ বিষয়াবলি" },
  { key: "bcs_intl", title: "আন্তর্জাতিক বিষয়াবলি" },
  { key: "bcs_math", title: "গাণিতিক যুক্তি (Math)" },
  { key: "bcs_mental", title: "মানসিক দক্ষতা (Mental Ability)" },
  { key: "bcs_science", title: "সাধারণ বিজ্ঞান (General Science)" },
  { key: "bcs_ict", title: "কম্পিউটার ও ICT" },
  { key: "bcs_geo", title: "ভূগোল ও পরিবেশ" },
  { key: "bcs_ethics", title: "নৈতিকতা ও সুশাসন" },
];

const BOOK_CATALOG = [
  { key: "bangla1", title: "বাংলা ১ম পত্র", groups: ["all"] },
  { key: "bangla2", title: "বাংলা ২য় পত্র", groups: ["all"] },
  { key: "eng1", title: "English 1st Paper", single: true, groups: ["all"] },
  { key: "eng2", title: "English 2nd Paper", single: true, groups: ["all"] },
  { key: "ict", title: "তথ্য ও যোগাযোগ প্রযুক্তি (ICT)", groups: ["all"] },
  { key: "gen_math", title: "সাধারণ গণিত", groups: ["6", "7", "8", "9-10"] },
  {
    key: "science",
    title: "সাধারণ বিজ্ঞান",
    groups: ["6", "7", "8", "9-10-arts", "9-10-com"],
  },
  { key: "physics", title: "পদার্থবিজ্ঞান", groups: ["9-10-sci", "11-12-sci"] },
  { key: "chemistry", title: "রসায়ন", groups: ["9-10-sci", "11-12-sci"] },
  { key: "math", title: "উচ্চতর গণিত", groups: ["9-10-sci", "11-12-sci"] },
  { key: "biology", title: "জীববিজ্ঞান", groups: ["9-10-sci"] },
  { key: "botany", title: "উদ্ভিদবিজ্ঞান", groups: ["11-12-sci"] },
  { key: "zoology", title: "প্রাণিবিজ্ঞান", groups: ["11-12-sci"] },
  {
    key: "accounting",
    title: "হিসাববিজ্ঞান",
    groups: ["9-10-com", "11-12-com"],
  },
  {
    key: "finance",
    title: "ফিন্যান্স ও ব্যাংকিং",
    groups: ["9-10-com", "11-12-com"],
  },
  {
    key: "business",
    title: "ব্যবসায় সংগঠন ও ব্যবস্থাপনা",
    groups: ["9-10-com", "11-12-com"],
  },
  {
    key: "economics",
    title: "অর্থনীতি",
    groups: ["9-10-arts", "11-12-arts", "11-12-com"],
  },
  { key: "sociology", title: "সমাজবিজ্ঞান", groups: ["11-12-arts"] },
  {
    key: "agriculture",
    title: "কৃষিশিক্ষা",
    groups: ["6", "7", "8", "9-10-arts", "11-12-arts"],
  },
  {
    key: "islam",
    title: "ইসলাম ও নৈতিক শিক্ষা",
    groups: ["6", "7", "8", "9-10"],
  },
  {
    key: "hinduism",
    title: "হিন্দুধর্ম ও নৈতিক শিক্ষা",
    groups: ["6", "7", "8", "9-10"],
  },
];

const getActiveLayoutText = () => {
  try {
    const raw = localStorage.getItem("mp_active_course_layout") || "";
    const track = localStorage.getItem("medhapulse_admission_track") || "";
    const cls = localStorage.getItem("medhapulse_student_class") || "";
    const joined = [
      raw,
      track,
      cls,
      document.querySelector("header")?.innerText || "",
    ].join(" ");
    return joined.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) =>
      String.fromCharCode(parseInt(h, 16)),
    );
  } catch {
    return "";
  }
};
const toGroupCode = (label) => {
  if (/primary|প্রাইমারি|প্রাথমিক/i.test(String(label || ""))) return "primary";
  if (/ntrca|নিবন্ধন/i.test(String(label || ""))) return "ntrca";
  if (/bank|ব্যাংক/i.test(String(label || ""))) return "bank";
  if (/bank|ব্যাংক/i.test(String(label || ""))) return "bank";
  if (/varsity|university|বিশ্ববিদ্যালয়|ভর্তি পরীক্ষা/i.test(String(label || "")))
    return "university";
  if (/engineer|ইঞ্জিনিয়ারিং/i.test(String(label || ""))) return "engineering";
  if (/medical|মেডিকেল/i.test(String(label || ""))) return "medical";
  const s = String(label || "").toLowerCase();
  if (
    s.includes("bcs") ||
    s.includes("বিসিএস") ||
    s.includes("job") ||
    s.includes("জব") ||
    s.includes("প্রাথমিক") ||
    s.includes("ব্যাংক") ||
    s.includes("নিবন্ধন")
  ) {
    const tLow = getActiveLayoutText();
    if (/primary|প্রাইমারি|প্রাথমিক/i.test(tLow)) return "primary";
    if (/ntrca|নিবন্ধন/i.test(tLow)) return "ntrca";
    if (/bank|ব্যাংক/i.test(tLow)) return "bank";
    return "bcs";
  }
  const isSci = s.includes("science") || s.includes("বিজ্ঞান");
  const isArts =
    s.includes("arts") || s.includes("humanities") || s.includes("মানবিক");
  const isCom =
    s.includes("commerce") || s.includes("business") || s.includes("ব্যবসায়");
  if (
    s.includes("11") ||
    s.includes("12") ||
    s.includes("hsc") ||
    s.includes("একাদশ")
  ) {
    return isArts ? "11-12-arts" : isCom ? "11-12-com" : "11-12-sci";
  }
  if (
    s.includes("9") ||
    s.includes("10") ||
    s.includes("ssc") ||
    s.includes("নবম")
  ) {
    return isArts ? "9-10-arts" : isCom ? "9-10-com" : "9-10-sci";
  }
  if (s.includes("8") || s.includes("eight") || s.includes("অষ্টম")) return "8";
  if (s.includes("7") || s.includes("seven") || s.includes("সপ্তম")) return "7";
  if (s.includes("6") || s.includes("six") || s.includes("ষষ্ঠ")) return "6";
  return "11-12-sci";
};

export default function StudentWrittenHubPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [readMode, setReadMode] = useState("guide");
  const [subjects, setSubjects] = useState([]);
  const userChangedRef = useRef(false);
  const [selectedCode, setSelectedCode] = useState(() => {
    const spInit = new URLSearchParams(window.location.search);
    if (
      spInit.get("sector") === "job" ||
      localStorage.getItem("medhapulse_last_portal_mode") === "job"
    ) {
      const tLow = getActiveLayoutText();
      if (/primary|প্রাইমারি|প্রাথমিক/i.test(tLow)) return "primary";
      if (/ntrca|নিবন্ধন/i.test(tLow)) return "ntrca";
      if (/bank|ব্যাংক/i.test(tLow)) return "bank";
      return "bcs";
    }
    if (
      spInit.get("track") === "engineering" ||
      /engineer|ইঞ্জিনিয়ারিং/i.test(getActiveLayoutText())
    )
      return "engineering";
    if (
      spInit.get("track") === "medical" ||
      /medical|মেডিকেল/i.test(getActiveLayoutText())
    )
      return "medical";
    if (false) {
      const tLow = getActiveLayoutText();
      if (/primary|প্রাইমারি|প্রাথমিক/i.test(tLow)) return "primary";
      if (/ntrca|নিবন্ধন/i.test(tLow)) return "ntrca";
      if (/bank|ব্যাংক/i.test(tLow)) return "bank";
      return "bcs";
    }
    const fromUrl = spInit.get("class");
    const fromLs = localStorage.getItem("medhapulse_student_class");
    return toGroupCode(fromUrl || fromLs || "11-12-sci");
  });
  const selectedClass =
    CLASS_OPTIONS.find((x) => x.code === selectedCode)?.label ||
    CLASS_OPTIONS[6].label;

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "subjects"),
      (snap) => {
        setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {},
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const syncClass = () => {
      const navTxt = String(document.querySelector("header")?.innerText || "");
      const lsTrack = String(
        localStorage.getItem("medhapulse_admission_track") || "",
      );
      const lsCls = String(
        localStorage.getItem("medhapulse_student_class") || "",
      );
      if (
        searchParams.get("sector") === "job" ||
        localStorage.getItem("medhapulse_last_portal_mode") === "job"
      ) {
        if (
          searchParams.get("track") === "bank" ||
          /bank|ব্যাংক/i.test(getActiveLayoutText())
        ) {
          setSelectedCode("bank");
          return;
        }
        if (
          searchParams.get("track") === "ntrca" ||
          /ntrca|নিবন্ধন/i.test(getActiveLayoutText())
        ) {
          setSelectedCode("ntrca");
          return;
        }
        if (
          searchParams.get("track") === "bank" ||
          /bank|ব্যাংক/i.test(getActiveLayoutText())
        ) {
          setSelectedCode("bank");
          return;
        }
        {
          const tLow = getActiveLayoutText();
          if (/primary|প্রাইমারি|প্রাথমিক/i.test(tLow)) {
            setSelectedCode("primary");
            return;
          }
          if (/ntrca|নিবন্ধন/i.test(tLow)) {
            setSelectedCode("ntrca");
            return;
          }
          if (/bank|ব্যাংক/i.test(tLow)) {
            setSelectedCode("bank");
            return;
          }
          setSelectedCode("bcs");
        }
        return;
      }
      if (
        searchParams.get("track") === "engineering" ||
        /engineer|ইঞ্জিনিয়ারিং/i.test(lsTrack + " " + lsCls + " " + navTxt)
      ) {
        setSelectedCode("engineering");
        return;
      }
      if (searchParams.get("track") === "medical" || /medical/i.test(lsTrack)) {
        setSelectedCode("medical");
        return;
      }
      const fromUrl = searchParams.get("class");
      const fromLs = localStorage.getItem("medhapulse_student_class");
      const active = fromUrl || fromLs;
      if (active) setSelectedCode(toGroupCode(active));
    };
    syncClass();
    window.addEventListener("storage", syncClass);
    window.addEventListener("mp_course_layout_changed", syncClass);
    window.addEventListener("mp_course_layout_changed", syncClass);

    let unsubUser = null;
    const unsubAuth = onAuthStateChanged(auth, (uObj) => {
      if (unsubUser) {
        unsubUser();
        unsubUser = null;
      }
      if (!uObj) return;
      unsubUser = onSnapshot(
        doc(db, "users", uObj.uid),
        (snap) => {
          if (snap.exists()) {
            const d = snap.data();
            const combined = [
              d.studentClass,
              d.className,
              d.class,
              d.group,
              d.department,
              d.stream,
              d.hscBatch,
              d.category,
            ]
              .filter(Boolean)
              .join(" ");
            if (searchParams.get("sector") === "job") {
              if (
                searchParams.get("track") === "bank" ||
                /bank|ব্যাংক/i.test(getActiveLayoutText())
              ) {
                setSelectedCode("bank");
                return;
              }
              if (
                searchParams.get("track") === "ntrca" ||
                /ntrca|নিবন্ধন/i.test(getActiveLayoutText())
              ) {
                setSelectedCode("ntrca");
                return;
              }
              if (
                searchParams.get("track") === "bank" ||
                /bank|ব্যাংক/i.test(getActiveLayoutText())
              ) {
                setSelectedCode("bank");
                return;
              }
              {
                const tLow = getActiveLayoutText();
                if (/primary|প্রাইমারি|প্রাথমিক/i.test(tLow)) {
                  setSelectedCode("primary");
                  return;
                }
                if (/ntrca|নিবন্ধন/i.test(tLow)) {
                  setSelectedCode("ntrca");
                  return;
                }
                if (/bank|ব্যাংক/i.test(tLow)) {
                  setSelectedCode("bank");
                  return;
                }
                setSelectedCode("bcs");
              }
              return;
            }
            if (
              searchParams.get("track") === "engineering" ||
              /engineer|ইঞ্জিনিয়ারিং/i.test(getActiveLayoutText())
            ) {
              setSelectedCode("engineering");
              return;
            }
            if (
              searchParams.get("track") === "medical" ||
              /medical|মেডিকেল/i.test(getActiveLayoutText())
            ) {
              setSelectedCode("medical");
              return;
            }
            if (combined.trim()) setSelectedCode(toGroupCode(combined));
          }
        },
        () => {},
      );
    });
    return () => {
      window.removeEventListener("storage", syncClass);
      window.removeEventListener("mp_course_layout_changed", syncClass);
      window.removeEventListener("mp_course_layout_changed", syncClass);
      if (unsubUser) unsubUser();
      unsubAuth();
    };
  }, [searchParams]);

  const shelves = useMemo(() => {
    const gCode = selectedCode;
    const inferCoverKey = (titleStr, codeStr) => {
      const low = String(titleStr || "").toLowerCase();
      if (
        [
          "engineering",
          "university",
          "medical",
          "primary",
          "ntrca",
          "bank",
          "bcs",
        ].includes(codeStr)
      ) {
        if (/বাংলা|bangla/.test(low)) return "bcs_bangla";
        if (/english|ইংরেজি/.test(low)) return "bcs_english";
        if (/গণিত|math/.test(low)) return "bcs_math";
        if (/মানসিক|mental|analytical/.test(low)) return "bcs_mental";
        if (
          /বিজ্ঞান|science|পদার্থ|physics|রসায়ন|chemistry|জীব|biology|উদ্ভিদ|প্রাণি/.test(
            low,
          )
        )
          return "bcs_science";
        if (/ict|কম্পিউটার|প্রোগ্রামিং/.test(low)) return "bcs_ict";
        if (/ভূগোল|geo/.test(low)) return "bcs_geo";
        if (/নৈতিক|ethics|শিক্ষা|pedagogy/.test(low)) return "bcs_ethics";
        if (/আন্তর্জাতিক|intl|gst|ckruet/.test(low)) return "bcs_intl";
        return "bcs_bd";
      }
      if (/english|ইংরেজি/.test(low))
        return /2|২|second|grammar/.test(low) ? "eng2" : "eng1";
      if (/বাংলা|bangla/.test(low))
        return /2|২|second|ব্যাকরণ/.test(low) ? "bangla2" : "bangla1";
      if (/পদার্থ|physics/.test(low)) return "physics";
      if (/রসায়ন|chemistry/.test(low)) return "chemistry";
      if (/উচ্চতর|higher math/.test(low)) return "math";
      if (/গণিত|math/.test(low)) return "gen_math";
      if (/উদ্ভিদ|botany/.test(low)) return "botany";
      if (/প্রাণি|zoology/.test(low)) return "zoology";
      if (/জীব|biology/.test(low)) return "biology";
      if (/বিজ্ঞান|science/.test(low)) return "science";
      if (/হিসাব|accounting/.test(low)) return "accounting";
      if (/ফিন্যান্স|finance/.test(low)) return "finance";
      if (/ব্যবসায়|business/.test(low)) return "business";
      if (/অর্থনীতি|economics/.test(low)) return "economics";
      if (/সমাজ|sociology/.test(low)) return "sociology";
      if (/কৃষি|agriculture/.test(low)) return "agriculture";
      if (/ict|তথ্য/.test(low)) return "ict";
      if (/ইসলাম|islam/.test(low)) return "islam";
      if (/হিন্দু|hindu/.test(low)) return "hinduism";
      return "default_book";
    };

    const matchesActiveSection = (s) => {
      if (!selectedClass) return true;
      const tLow = String(s.title || s.name || "").toLowerCase();
      const clsLow = (gCode + " " + selectedClass).toLowerCase();
      if (
        /sci|বিজ্ঞান/.test(clsLow) &&
        (/হিসাব|ব্যবসায়|ফিন্যান্স|উৎপাদন|মার্কেটিং|accounting|business|finance|production|marketing/.test(
          tLow,
        ) ||
          /পৌরনীতি|ইতিহাস|যুক্তিবিদ্যা|সমাজবিজ্ঞান|সমাজকর্ম|ভূগোল|মনোবিজ্ঞান|civics|history|logic|sociology|geography|psychology/.test(
            tLow,
          ))
      )
        return false;
      if (
        /com|ব্যবসায়/.test(clsLow) &&
        (/পদার্থ|রসায়ন|উচ্চতর|জীববিজ্ঞান|উদ্ভিদ|প্রাণি|physics|chemistry|higher math|biology|botany|zoology/.test(
          tLow,
        ) ||
          /পৌরনীতি|ইতিহাস|যুক্তিবিদ্যা|সমাজবিজ্ঞান|সমাজকর্ম|ভূগোল|মনোবিজ্ঞান|civics|history|logic|sociology|geography|psychology/.test(
            tLow,
          ))
      )
        return false;
      if (
        /arts|মানবিক/.test(clsLow) &&
        (/পদার্থ|রসায়ন|উচ্চতর|জীববিজ্ঞান|উদ্ভিদ|প্রাণি|physics|chemistry|higher math|biology|botany|zoology/.test(
          tLow,
        ) ||
          /হিসাব|ব্যবসায়|ফিন্যান্স|উৎপাদন|মার্কেটিং|accounting|business|finance|production|marketing/.test(
            tLow,
          ))
      )
        return false;
      if (subjectMatchesSection(s, selectedClass)) return true;
      return false;
    };

    const codeLabelMap = {
      engineering: "ENGINEERING",
      university: "UNIVERSITY",
      medical: "MEDICAL",
      primary: "PRIMARY",
      ntrca: "NTRCA",
      bank: "BANK JOB",
      bcs: "BCS",
    };

    const seenTitles = new Set();
    const matchedSubjects = subjects
      .filter(matchesActiveSection)
      .sort((a, b) => {
        const rank = (x) => {
          const t = String(x.title || x.name || "").toLowerCase();
          if (/\u09AC\u09BE\u0982\u09B2\u09BE|bangla/.test(t)) return 1;
          if (/\u0987\u0982\u09B0\u09C7\u099C\u09BF|english/.test(t)) return 2;
          if (/ict/.test(t)) return 3;
          return 10;
        };
        return (
          rank(a) - rank(b) || Number(a.order ?? 999) - Number(b.order ?? 999)
        );
      })
      .filter((s) => {
        const k = String(s.title || s.name || "")
          .replace(/\u09AA\u09CD\u09B0\u09A5\u09AE/g, "\u09E7\u09AE")
          .replace(
            /\u09A6\u09CD\u09AC\u09BF\u09A4\u09C0\u09DF/g,
            "\u09E8\u09DF",
          )
          .trim()
          .toLowerCase();
        if (!k || seenTitles.has(k)) return false;
        seenTitles.add(k);
        return true;
      });

    const isJobOrAdm = Boolean(codeLabelMap[gCode]);
    const finalList = [...matchedSubjects];
    if (
      !isJobOrAdm &&
      (gCode.startsWith("9-10") || gCode.startsWith("11-12"))
    ) {
      if (
        !finalList.some((x) =>
          /english\s*first/i.test(String(x.title || x.name || "")),
        )
      ) {
        finalList.push({
          id: "",
          title: "English First Paper (Part A)",
          subtitle: selectedClass,
        });
      }
      if (
        !finalList.some((x) =>
          /english\s*2nd|english\s*second/i.test(
            String(x.title || x.name || ""),
          ),
        )
      ) {
        finalList.push({
          id: "",
          title: "English 2nd Paper (Grammar)",
          subtitle: selectedClass,
        });
      }
    }
    const books = finalList.map((s) => {
      const exactTitle = String(s.title || s.name || "").trim();
      const coverKey = inferCoverKey(exactTitle, gCode);
      return {
        key: coverKey,
        subjectId: s.id,
        qtype: "mcq",
        code: codeLabelMap[gCode] || s.code || "GUIDE",
        badge: s.badge || (isJobOrAdm ? codeLabelMap[gCode] : "GUIDE"),
        title: exactTitle,
        sub: s.subtitle || s.sub || selectedClass,
        className: selectedClass,
        examRoute: "/quiz/subject/" + s.id,
      };
    });

    const centerCols = isJobOrAdm ? 3 : 4;
    const centerBottom = books.slice(0, centerCols);
    const leftBottom = books.slice(centerCols, centerCols + 2);
    const rightBottom = books.slice(centerCols + 2, centerCols + 4);
    const rem = books.slice(centerCols + 4);
    const centerTop = rem.slice(0, centerCols);
    const leftTop = rem.slice(centerCols, centerCols + 2);
    const rightTop = rem.slice(centerCols + 2, centerCols + 4);

    return [
      {
        rows: [leftTop, leftBottom],
        cols: 2,
        span: "lg:col-span-3",
        sideClass: "mp-wall-left",
        label: "Left Wall Shelf",
      },
      {
        rows: [centerTop, centerBottom],
        cols: centerCols,
        span: "lg:col-span-6",
        sideClass: "mp-wall-back",
        label: "Main Center Bookshelf",
      },
      {
        rows: [rightTop, rightBottom],
        cols: 2,
        span: "lg:col-span-3",
        sideClass: "mp-wall-right",
        label: "Right Wall Shelf",
      },
    ];
  }, [selectedCode, selectedClass, subjects]);
  const renderWallShelf = ({ rows, cols, span, sideClass, label }, sKey) => (
    <div
      key={sKey}
      style={{
        background: "linear-gradient(180deg, #1c1008 0%, #120904 100%)",
        boxShadow:
          "0 24px 50px -12px rgba(15, 23, 42, 0.55), inset 0 2px 10px rgba(0,0,0,0.85)",
      }}
      className={`mp-shelf-stage ${span} ${sideClass} relative overflow-hidden rounded-none border-x-[8px] border-t-[10px] border-[#3d2314] pt-2 pb-1 sm:border-x-[12px] sm:border-t-[12px]`}
    >
      <div className="mx-2 mb-1.5 border-b border-amber-400/30 bg-black/45 py-1 text-center font-mono text-[9px] font-semibold tracking-[0.2em] text-amber-300 uppercase shadow-inner">
        {label}
      </div>
      <div className="space-y-2.5">
        {rows.map((rowBooks, rIdx) => (
          <div key={rIdx} className="relative">
            <div
              style={{
                background:
                  "radial-gradient(ellipse at 50% 0%, rgba(251, 191, 36, 0.16) 0%, rgba(28, 16, 8, 0.45) 58%, rgba(8, 4, 2, 0.88) 100%)",
              }}
              className={`relative grid min-h-[195px] items-end justify-items-center gap-1.5 px-1.5 pt-1.5 pb-1 sm:min-h-[162px] sm:gap-1.5 sm:px-2 ${cols === 5 ? "grid-cols-2 sm:grid-cols-5" : cols === 4 ? "grid-cols-2 sm:grid-cols-4" : cols === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"}`}
            >
              <div
                style={{
                  background:
                    "linear-gradient(90deg, transparent 5%, rgba(253, 224, 71, 0.45) 50%, transparent 95%)",
                }}
                className="pointer-events-none absolute top-0 right-4 left-4 h-[2px]"
              />
              {rowBooks.map((b) => (
                <BookCoverRenderer
                  key={
                    selectedCode +
                    "_" +
                    (b.subjectId || b.title) +
                    "_" +
                    b.qtype
                  }
                  book={b}
                  classLabel={selectedClass}
                  readMode={readMode}
                  onClick={() =>
                    navigate(
                      readMode === "guide"
                        ? `/medhaseris-guide?subjectId=${b.subjectId}&subject=${b.key}&title=${encodeURIComponent(b.title)}&class=${encodeURIComponent(selectedClass)}&qtype=${b.qtype}`
                        : b.examRoute,
                    )
                  }
                />
              ))}
            </div>
            <div className="relative z-10">
              <div
                style={{
                  background:
                    "linear-gradient(180deg, #5c351e 0%, #8c532e 100%)",
                }}
                className="h-2 w-full border-t border-amber-200/30"
              />
              <div
                style={{
                  background:
                    "linear-gradient(180deg, #7c4726 0%, #4e2b15 58%, #2c160a 100%)",
                  boxShadow: "0 12px 20px rgba(0, 0, 0, 0.8)",
                }}
                className="h-4 w-full border-t border-amber-300/45"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const shelfCss = [
    "@keyframes mpBookFadeUp{from{opacity:0;transform:translateY(16px) rotateY(-12deg)}to{opacity:1;transform:translateY(0) rotateY(-7deg)}}",
    ".mp-shelf-stage{perspective:1300px}",
    ".mp-shelf-stage .mp-shelf-book{animation:mpBookFadeUp .48s cubic-bezier(.22,1,.36,1) both}",
    ".mp-shelf-book{transform-style:preserve-3d;transform:rotateY(-7deg) rotateX(1deg);transition:transform .36s cubic-bezier(.22,1,.36,1),box-shadow .36s ease;box-shadow:6px 8px 14px rgba(28,16,8,.42),2px 0 0 #ffffff,4px 1px 0 #e2e8f0}",
    ".mp-shelf-book:hover{transform:rotateY(0deg) rotateX(0deg) translateY(-10px) scale(1.06);box-shadow:0 18px 30px rgba(251,191,36,0.32),12px 18px 26px rgba(28,16,8,.55),3px 0 0 #ffffff,6px 2px 0 #e2e8f0;z-index:30}",
    "@media (min-width: 1024px) {",
    "  .mp-wall-left { transform: perspective(680px) translateY(48px) rotateY(34deg); transform-origin: right bottom; box-shadow: 22px 20px 38px rgba(18, 9, 4, 0.78), 18px 0 0 #2b1508 !important;  }",
    "  ",
    "  .mp-wall-back { transform: translateY(48px); box-shadow: 0 18px 34px rgba(18, 9, 4, 0.65) !important;  }",
    "  .mp-wall-right { transform: perspective(680px) translateY(48px) rotateY(-34deg); transform-origin: left bottom; box-shadow: -22px 20px 38px rgba(18, 9, 4, 0.78), -18px 0 0 #2b1508 !important;  }",
    "  ",
    "}",
  ].join(" ");

  return (
    <div className="min-h-screen bg-[#f3eadc] pt-0">
      <style>{shelfCss}</style>
      <LibraryRoomScene
        stackTitles={Array.from(
          new Set(
            shelves
              .flatMap((s) => s.rows.flat())
              .map((b) =>
                b.title
                  .replace(/\s*-\s*(CQ|MCQ)$/i, "")
                  .replace(/Paper/i, "")
                  .trim(),
              ),
          ),
        ).slice(0, 5)}
        shelvesGrid={
          <div className="grid grid-cols-1 items-end gap-3 lg:grid-cols-12 lg:gap-0">
            {shelves.map((shelfCfg, sIdx) => renderWallShelf(shelfCfg, sIdx))}
          </div>
        }
      />
      <div className="mt-0">
        <Footer />
      </div>
    </div>
  );
}
