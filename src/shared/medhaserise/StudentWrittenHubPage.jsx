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
    if (gCode === "engineering") {
      const UNIQUE_ENG_BOOKS = [
        {
          key: "bcs_math",
          code: "ENGINEERING",
          badge: "HIGHER MATH 1ST",
          title: "উচ্চতর গণিত ১ম পত্র",
        },
        {
          key: "bcs_mental",
          code: "ENGINEERING",
          badge: "HIGHER MATH 2ND",
          title: "উচ্চতর গণিত ২য় পত্র",
        },
        {
          key: "bcs_ict",
          code: "ENGINEERING",
          badge: "PHYSICS 1ST",
          title: "পদার্থবিজ্ঞান ১ম পত্র",
        },
        {
          key: "bcs_ethics",
          code: "ENGINEERING",
          badge: "PHYSICS 2ND",
          title: "পদার্থবিজ্ঞান ২য় পত্র",
        },
        {
          key: "bcs_science",
          code: "ENGINEERING",
          badge: "CHEMISTRY 1ST",
          title: "রসায়ন ১ম পত্র",
        },
        {
          key: "bcs_geo",
          code: "ENGINEERING",
          badge: "CHEMISTRY 2ND",
          title: "রসায়ন ২য় পত্র",
        },
        {
          key: "bcs_english",
          code: "ENGINEERING",
          badge: "ENGLISH",
          title: "Engineering English",
        },
        {
          key: "bcs_bd",
          code: "ENGINEERING",
          badge: "ICT & CODING",
          title: "ICT ও প্রোগ্রামিং",
        },
        {
          key: "bcs_bangla",
          code: "ENGINEERING",
          badge: "BUET Q-BANK",
          title: "BUET প্রশ্নব্যাংক",
        },
        {
          key: "bcs_intl",
          code: "ENGINEERING",
          badge: "CKRUET / IUT",
          title: "CKRUET ও IUT মডেল টেস্ট",
        },
      ];
      const engSubjects = subjects.filter((s) =>
        /engineer|admission/i.test(
          [s.sector, s.category, s.targetClass, s.className, s.title, s.name]
            .filter(Boolean)
            .join(" "),
        ),
      );
      const books = UNIQUE_ENG_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch =
          engSubjects.find((s) =>
            String(s.name || s.title || "")
              .toLowerCase()
              .includes(needle),
          ) ||
          subjects.find((s) =>
            String(s.name || s.title || "")
              .toLowerCase()
              .includes(needle),
          );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "ইঞ্জিনিয়ারিং ভর্তি গাইড ও ব্যাখ্যা",
          className: "ইঞ্জিনিয়ারিং ভর্তি প্রস্তুতি",
          examRoute: subId
            ? "/quiz/subject/" + subId
            : "/admission/engineering",
        };
      });
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(books.slice(0, 2), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(books.slice(2, 8), 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(books.slice(8, 10), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    if (gCode === "university") {
      const UNIQUE_UNI_BOOKS = [
        {
          key: "bcs_geo",
          code: "UNIVERSITY",
          badge: "HUMANITIES / B",
          title: "মানবিক ও সমাজবিজ্ঞান (খ ইউনিট)",
        },
        {
          key: "bcs_ethics",
          code: "UNIVERSITY",
          badge: "COMMERCE / C",
          title: "হিসাববিজ্ঞান ও ব্যবসায় (গ ইউনিট)",
        },
        {
          key: "bcs_bangla",
          code: "UNIVERSITY",
          badge: "COMMON • BANGLA",
          title: "বাংলা (ভর্তি প্রস্তুতি)",
        },
        {
          key: "bcs_english",
          code: "UNIVERSITY",
          badge: "COMMON • ENGLISH",
          title: "English (Varsity)",
        },
        {
          key: "bcs_bd",
          code: "UNIVERSITY",
          badge: "COMMON • GK",
          title: "সাধারণ জ্ঞান (GK)",
        },
        {
          key: "bcs_ict",
          code: "UNIVERSITY",
          badge: "KA UNIT • PHYSICS",
          title: "পদার্থবিজ্ঞান (ক ইউনিট)",
        },
        {
          key: "bcs_science",
          code: "UNIVERSITY",
          badge: "KA UNIT • CHEMISTRY",
          title: "রসায়ন (ক ইউনিট)",
        },
        {
          key: "bcs_math",
          code: "UNIVERSITY",
          badge: "KA UNIT • MATH & BIO",
          title: "উচ্চতর গণিত ও জীববিজ্ঞান (ক)",
        },
        {
          key: "bcs_mental",
          code: "UNIVERSITY",
          badge: "DU / RU / JU",
          title: "ঢাবি, রাবি ও জাবি প্রশ্নব্যাংক",
        },
        {
          key: "bcs_intl",
          code: "UNIVERSITY",
          badge: "GST CLUSTER",
          title: "GST গুচ্ছ মডেল টেস্ট",
        },
      ];
      const books = UNIQUE_UNI_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch = subjects.find((s) =>
          String(s.name || s.title || "")
            .toLowerCase()
            .includes(needle),
        );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "ঢাবি, রাবি, চবি, জাবি ও GST গাইড",
          className: "বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি",
          examRoute: subId ? "/quiz/subject/" + subId : "/admission/varsity",
        };
      });
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(books.slice(0, 2), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(books.slice(2, 8), 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(books.slice(8, 10), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    if (gCode === "medical") {
      const UNIQUE_MEDICAL_BOOKS = [
        {
          key: "bcs_science",
          code: "MEDICAL",
          badge: "BIOLOGY 1ST",
          title: "জীববিজ্ঞান ১ম পত্র (উদ্ভিদ)",
        },
        {
          key: "bcs_geo",
          code: "MEDICAL",
          badge: "BIOLOGY 2ND",
          title: "জীববিজ্ঞান ২য় পত্র (প্রাণি)",
        },
        {
          key: "bcs_math",
          code: "MEDICAL",
          badge: "CHEMISTRY 1ST",
          title: "রসায়ন ১ম পত্র",
        },
        {
          key: "bcs_mental",
          code: "MEDICAL",
          badge: "CHEMISTRY 2ND",
          title: "রসায়ন ২য় পত্র",
        },
        {
          key: "bcs_ict",
          code: "MEDICAL",
          badge: "PHYSICS 1ST",
          title: "পদার্থবিজ্ঞান ১ম পত্র",
        },
        {
          key: "bcs_ethics",
          code: "MEDICAL",
          badge: "PHYSICS 2ND",
          title: "পদার্থবিজ্ঞান ২য় পত্র",
        },
        {
          key: "bcs_english",
          code: "MEDICAL",
          badge: "ENGLISH",
          title: "Medical English",
        },
        {
          key: "bcs_bd",
          code: "MEDICAL",
          badge: "GENERAL KNOWLEDGE",
          title: "সাধারণ জ্ঞান (GK)",
        },
        {
          key: "bcs_bangla",
          code: "MEDICAL",
          badge: "QUESTION BANK",
          title: "মেডিকেল প্রশ্নব্যাংক",
        },
        {
          key: "bcs_intl",
          code: "MEDICAL",
          badge: "MODEL TEST",
          title: "মেডিকেল মডেল টেস্ট",
        },
      ];
      const medSubjects = subjects.filter((s) =>
        /medical|admission/i.test(
          [s.sector, s.category, s.targetClass, s.className, s.title, s.name]
            .filter(Boolean)
            .join(" "),
        ),
      );
      const books = UNIQUE_MEDICAL_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch =
          medSubjects.find((s) =>
            String(s.name || s.title || "")
              .toLowerCase()
              .includes(needle),
          ) ||
          subjects.find((s) =>
            String(s.name || s.title || "")
              .toLowerCase()
              .includes(needle),
          );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "মেডিকেল ভর্তি গাইড ও ব্যাখ্যা",
          className: "মেডিকেল ভর্তি প্রস্তুতি",
          examRoute: subId ? "/quiz/subject/" + subId : "/admission-model-test",
        };
      });
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(books.slice(0, 2), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(books.slice(2, 8), 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(books.slice(8, 10), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    if (gCode === "primary") {
      const UNIQUE_PRIMARY_BOOKS = [
        {
          key: "bcs_bangla",
          code: "PRIMARY",
          badge: "BANGLA",
          title: "বাংলা সাহিত্য ও ব্যাকরণ",
        },
        {
          key: "bcs_english",
          code: "PRIMARY",
          badge: "ENGLISH",
          title: "Primary English & Grammar",
        },
        {
          key: "bcs_math",
          code: "PRIMARY",
          badge: "MATHEMATICS",
          title: "প্রাথমিক গণিত ও পাটিগণিত",
        },
        {
          key: "bcs_bd",
          code: "PRIMARY",
          badge: "BANGLADESH",
          title: "বাংলাদেশ বিষয়াবলি",
        },
        {
          key: "bcs_intl",
          code: "PRIMARY",
          badge: "INTERNATIONAL",
          title: "আন্তর্জাতিক বিষয়াবলি",
        },
        {
          key: "bcs_science",
          code: "PRIMARY",
          badge: "SCIENCE & ICT",
          title: "দৈনন্দিন বিজ্ঞান ও ICT",
        },
        {
          key: "bcs_ethics",
          code: "PRIMARY",
          badge: "PEDAGOGY",
          title: "শিশু মনোবিজ্ঞান ও শিক্ষণনীতি",
        },
        {
          key: "bcs_mental",
          code: "PRIMARY",
          badge: "RECENT GK",
          title: "সাধারণ জ্ঞান ও সাম্প্রতিক",
        },
        {
          key: "bcs_geo",
          code: "PRIMARY",
          badge: "PRIMARY Q-BANK",
          title: "প্রাইমারি শিক্ষক প্রশ্নব্যাংক",
        },
        {
          key: "bcs_ict",
          code: "PRIMARY",
          badge: "FINAL MODEL",
          title: "প্রাইমারি চূড়ান্ত মডেল টেস্ট",
        },
      ];
      const books = UNIQUE_PRIMARY_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch = subjects.find((s) =>
          String(s.name || s.title || "")
            .toLowerCase()
            .includes(needle),
        );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "সহকারী শিক্ষক নিয়োগ গাইড",
          className: "প্রাথমিক শিক্ষক নিয়োগ",
          examRoute: subId ? "/quiz/subject/" + subId : "/job/model-test",
        };
      });
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(books.slice(0, 2), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(books.slice(2, 8), 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(books.slice(8, 10), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    if (gCode === "ntrca") {
      const UNIQUE_NTRCA_BOOKS = [
        {
          key: "bcs_bangla",
          code: "NTRCA",
          badge: "BANGLA",
          title: "বাংলা সাহিত্য ও ব্যাকরণ",
        },
        {
          key: "bcs_english",
          code: "NTRCA",
          badge: "ENGLISH",
          title: "English Grammar & Comp.",
        },
        {
          key: "bcs_math",
          code: "NTRCA",
          badge: "MATHEMATICS",
          title: "সাধারণ গণিত ও পাটিগণিত",
        },
        {
          key: "bcs_bd",
          code: "NTRCA",
          badge: "BANGLADESH",
          title: "বাংলাদেশ বিষয়াবলি",
        },
        {
          key: "bcs_intl",
          code: "NTRCA",
          badge: "INTERNATIONAL",
          title: "আন্তর্জাতিক বিষয়াবলি",
        },
        {
          key: "bcs_science",
          code: "NTRCA",
          badge: "SCIENCE & ICT",
          title: "দৈনন্দিন বিজ্ঞান ও ICT",
        },
        {
          key: "bcs_ethics",
          code: "NTRCA",
          badge: "PEDAGOGY",
          title: "শিক্ষা ও শিক্ষকতা নীতি",
        },
        {
          key: "bcs_mental",
          code: "NTRCA",
          badge: "MENTAL ABILITY",
          title: "মানসিক দক্ষতা ও বুদ্ধিমত্তা",
        },
        {
          key: "bcs_geo",
          code: "NTRCA",
          badge: "SCHOOL Q-BANK",
          title: "স্কুল পর্যায় প্রশ্নব্যাংক",
        },
        {
          key: "bcs_ict",
          code: "NTRCA",
          badge: "COLLEGE MODEL",
          title: "কলেজ পর্যায় মডেল টেস্ট",
        },
      ];
      const books = UNIQUE_NTRCA_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch = subjects.find((s) =>
          String(s.name || s.title || "")
            .toLowerCase()
            .includes(needle),
        );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "স্কুল ও কলেজ পর্যায় গাইড",
          className: "শিক্ষক নিবন্ধন (NTRCA)",
          examRoute: subId ? "/quiz/subject/" + subId : "/job/model-test",
        };
      });
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(books.slice(0, 2), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(books.slice(2, 8), 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(books.slice(8, 10), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    if (gCode === "bank") {
      const UNIQUE_BANK_BOOKS = [
        {
          key: "bcs_bangla",
          code: "BANK JOB",
          badge: "BANGLA",
          title: "বাংলা সাহিত্য ও ব্যাকরণ",
        },
        {
          key: "bcs_english",
          code: "BANK JOB",
          badge: "ENGLISH",
          title: "Banking English & Focus",
        },
        {
          key: "bcs_mental",
          code: "BANK JOB",
          badge: "ANALYTICAL",
          title: "Analytical Ability & Puzzle",
        },
        {
          key: "bcs_math",
          code: "BANK JOB",
          badge: "MATHEMATICS",
          title: "Bank Mathematics",
        },
        {
          key: "bcs_ict",
          code: "BANK JOB",
          badge: "COMPUTER & IT",
          title: "Computer & IT (Bank)",
        },
        {
          key: "bcs_bd",
          code: "BANK JOB",
          badge: "ECONOMY & GK",
          title: "সাধারণ জ্ঞান ও অর্থনীতি",
        },
        {
          key: "bcs_science",
          code: "BANK JOB",
          badge: "BANKING & FIN",
          title: "ব্যাংকিং ও ফিন্যান্স জ্ঞান",
        },
        {
          key: "bcs_intl",
          code: "BANK JOB",
          badge: "INTL TRADE",
          title: "আন্তর্জাতিক বাণিজ্য ও GK",
        },
        {
          key: "bcs_geo",
          code: "BANK JOB",
          badge: "BB Q-BANK",
          title: "বাংলাদেশ ব্যাংক প্রশ্নব্যাংক",
        },
        {
          key: "bcs_ethics",
          code: "BANK JOB",
          badge: "MODEL TEST",
          title: "সমন্বিত ব্যাংক মডেল টেস্ট",
        },
      ];
      const books = UNIQUE_BANK_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch = subjects.find((s) =>
          String(s.name || s.title || "")
            .toLowerCase()
            .includes(needle),
        );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "বাংলাদেশ ব্যাংক ও সমন্বিত ব্যাংক গাইড",
          className: "ব্যাংক জব প্রস্তুতি",
          examRoute: subId ? "/quiz/subject/" + subId : "/job/model-test",
        };
      });
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(books.slice(0, 2), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(books.slice(2, 8), 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(books.slice(8, 10), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    if (gCode === "primary") {
      const UNIQUE_PRIMARY_BOOKS = [
        {
          key: "bcs_bangla",
          code: "PRIMARY",
          badge: "BANGLA",
          title: "বাংলা সাহিত্য ও ব্যাকরণ",
        },
        {
          key: "bcs_english",
          code: "PRIMARY",
          badge: "ENGLISH",
          title: "Primary English & Grammar",
        },
        {
          key: "bcs_math",
          code: "PRIMARY",
          badge: "MATHEMATICS",
          title: "প্রাথমিক গণিত ও পাটিগণিত",
        },
        {
          key: "bcs_bd",
          code: "PRIMARY",
          badge: "BANGLADESH",
          title: "বাংলাদেশ বিষয়াবলি",
        },
        {
          key: "bcs_intl",
          code: "PRIMARY",
          badge: "INTERNATIONAL",
          title: "আন্তর্জাতিক বিষয়াবলি",
        },
        {
          key: "bcs_science",
          code: "PRIMARY",
          badge: "SCIENCE & ICT",
          title: "দৈনন্দিন বিজ্ঞান ও ICT",
        },
        {
          key: "bcs_ethics",
          code: "PRIMARY",
          badge: "PEDAGOGY",
          title: "শিশু মনোবিজ্ঞান ও শিক্ষণনীতি",
        },
        {
          key: "bcs_mental",
          code: "PRIMARY",
          badge: "RECENT GK",
          title: "সাধারণ জ্ঞান ও সাম্প্রতিক",
        },
        {
          key: "bcs_geo",
          code: "PRIMARY",
          badge: "PRIMARY Q-BANK",
          title: "প্রাইমারি শিক্ষক প্রশ্নব্যাংক",
        },
        {
          key: "bcs_ict",
          code: "PRIMARY",
          badge: "FINAL MODEL",
          title: "প্রাইমারি চূড়ান্ত মডেল টেস্ট",
        },
      ];
      const books = UNIQUE_PRIMARY_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch = subjects.find((s) =>
          String(s.name || s.title || "")
            .toLowerCase()
            .includes(needle),
        );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "সহকারী শিক্ষক নিয়োগ গাইড",
          className: "প্রাথমিক শিক্ষক নিয়োগ",
          examRoute: subId ? "/quiz/subject/" + subId : "/job/model-test",
        };
      });
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(books.slice(0, 2), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(books.slice(2, 8), 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(books.slice(8, 10), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    if (gCode === "ntrca") {
      const UNIQUE_NTRCA_BOOKS = [
        {
          key: "bcs_bangla",
          code: "NTRCA",
          badge: "BANGLA",
          title: "বাংলা সাহিত্য ও ব্যাকরণ",
        },
        {
          key: "bcs_english",
          code: "NTRCA",
          badge: "ENGLISH",
          title: "English Grammar & Comp.",
        },
        {
          key: "bcs_math",
          code: "NTRCA",
          badge: "MATHEMATICS",
          title: "সাধারণ গণিত ও পাটিগণিত",
        },
        {
          key: "bcs_bd",
          code: "NTRCA",
          badge: "BANGLADESH",
          title: "বাংলাদেশ বিষয়াবলি",
        },
        {
          key: "bcs_intl",
          code: "NTRCA",
          badge: "INTERNATIONAL",
          title: "আন্তর্জাতিক বিষয়াবলি",
        },
        {
          key: "bcs_science",
          code: "NTRCA",
          badge: "SCIENCE & ICT",
          title: "দৈনন্দিন বিজ্ঞান ও ICT",
        },
        {
          key: "bcs_ethics",
          code: "NTRCA",
          badge: "PEDAGOGY",
          title: "শিক্ষা ও শিক্ষকতা নীতি",
        },
        {
          key: "bcs_mental",
          code: "NTRCA",
          badge: "MENTAL ABILITY",
          title: "মানসিক দক্ষতা ও বুদ্ধিমত্তা",
        },
        {
          key: "bcs_geo",
          code: "NTRCA",
          badge: "SCHOOL Q-BANK",
          title: "স্কুল পর্যায় প্রশ্নব্যাংক",
        },
        {
          key: "bcs_ict",
          code: "NTRCA",
          badge: "COLLEGE MODEL",
          title: "কলেজ পর্যায় মডেল টেস্ট",
        },
      ];
      const books = UNIQUE_NTRCA_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch = subjects.find((s) =>
          String(s.name || s.title || "")
            .toLowerCase()
            .includes(needle),
        );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "স্কুল ও কলেজ পর্যায় গাইড",
          className: "শিক্ষক নিবন্ধন (NTRCA)",
          examRoute: subId ? "/quiz/subject/" + subId : "/job/model-test",
        };
      });
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(books.slice(0, 2), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(books.slice(2, 8), 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(books.slice(8, 10), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    if (gCode === "bank") {
      const UNIQUE_BANK_BOOKS = [
        {
          key: "bcs_bangla",
          code: "BANK JOB",
          badge: "BANGLA",
          title: "বাংলা সাহিত্য ও ব্যাকরণ",
        },
        {
          key: "bcs_english",
          code: "BANK JOB",
          badge: "ENGLISH",
          title: "Banking English & Focus",
        },
        {
          key: "bcs_mental",
          code: "BANK JOB",
          badge: "ANALYTICAL",
          title: "Analytical Ability & Puzzle",
        },
        {
          key: "bcs_math",
          code: "BANK JOB",
          badge: "MATHEMATICS",
          title: "Bank Mathematics",
        },
        {
          key: "bcs_ict",
          code: "BANK JOB",
          badge: "COMPUTER & IT",
          title: "Computer & IT (Bank)",
        },
        {
          key: "bcs_bd",
          code: "BANK JOB",
          badge: "ECONOMY & GK",
          title: "সাধারণ জ্ঞান ও অর্থনীতি",
        },
        {
          key: "bcs_science",
          code: "BANK JOB",
          badge: "BANKING & FIN",
          title: "ব্যাংকিং ও ফিন্যান্স জ্ঞান",
        },
        {
          key: "bcs_intl",
          code: "BANK JOB",
          badge: "INTL TRADE",
          title: "আন্তর্জাতিক বাণিজ্য ও GK",
        },
        {
          key: "bcs_geo",
          code: "BANK JOB",
          badge: "BB Q-BANK",
          title: "বাংলাদেশ ব্যাংক প্রশ্নব্যাংক",
        },
        {
          key: "bcs_ethics",
          code: "BANK JOB",
          badge: "MODEL TEST",
          title: "সমন্বিত ব্যাংক মডেল টেস্ট",
        },
      ];
      const books = UNIQUE_BANK_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch = subjects.find((s) =>
          String(s.name || s.title || "")
            .toLowerCase()
            .includes(needle),
        );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "বাংলাদেশ ব্যাংক ও সমন্বিত ব্যাংক গাইড",
          className: "ব্যাংক জব প্রস্তুতি",
          examRoute: subId ? "/quiz/subject/" + subId : "/job/model-test",
        };
      });
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(books.slice(0, 2), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(books.slice(2, 8), 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(books.slice(8, 10), 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    if (gCode === "bcs") {
      const UNIQUE_BCS_BOOKS = [
        {
          key: "bcs_bangla",
          code: "BCS",
          badge: "BANGLA",
          title: "বাংলা ভাষা ও সাহিত্য",
        },
        {
          key: "bcs_english",
          code: "BCS",
          badge: "ENGLISH",
          title: "English Language",
        },
        {
          key: "bcs_bd",
          code: "BCS",
          badge: "BD AFFAIRS",
          title: "বাংলাদেশ বিষয়াবলি",
        },
        {
          key: "bcs_intl",
          code: "BCS",
          badge: "INTL AFFAIRS",
          title: "আন্তর্জাতিক বিষয়াবলি",
        },
        { key: "bcs_math", code: "BCS", badge: "MATH", title: "গাণিতিক যুক্তি" },
        {
          key: "bcs_mental",
          code: "BCS",
          badge: "MENTAL",
          title: "মানসিক দক্ষতা",
        },
        {
          key: "bcs_science",
          code: "BCS",
          badge: "SCIENCE",
          title: "সাধারণ বিজ্ঞান",
        },
        { key: "bcs_ict", code: "BCS", badge: "ICT", title: "কম্পিউটার ও ICT" },
        {
          key: "bcs_geo",
          code: "BCS",
          badge: "GEOGRAPHY",
          title: "ভূগোল ও পরিবেশ",
        },
        {
          key: "bcs_ethics",
          code: "BCS",
          badge: "ETHICS",
          title: "নৈতিকতা ও সুশাসন",
        },
      ];
      const bcsSubjects = subjects.filter((s) =>
        /bcs|বিসিএস|job|জব/i.test(
          [s.sector, s.category, s.targetClass, s.className, s.title, s.name]
            .filter(Boolean)
            .join(" "),
        ),
      );
      const books = UNIQUE_BCS_BOOKS.map((item) => {
        const needle = item.title
          .split("(")[0]
          .split(" ")[0]
          .trim()
          .toLowerCase();
        const dbMatch =
          bcsSubjects.find((s) =>
            String(s.name || s.title || "")
              .toLowerCase()
              .includes(needle),
          ) ||
          subjects.find((s) =>
            String(s.name || s.title || "")
              .toLowerCase()
              .includes(needle),
          );
        const subId = dbMatch?.id || "";
        return {
          key: item.key,
          subjectId: subId,
          qtype: "mcq",
          code: item.code,
          badge: item.badge,
          title: item.title,
          sub: "প্রিলি, লিখিত গাইড ও ব্যাখ্যা",
          className: "বিসিএস (BCS) ও জব প্রস্তুতি",
          examRoute: subId ? "/quiz/subject/" + subId : "/job-model-test",
        };
      });
      const leftBooks = books.slice(0, 2);
      const centerBooks = books.slice(2, 8);
      const rightBooks = books.slice(8, 10);
      const toRows = (arr, cols) => {
        const r = [];
        for (let i = 0; i < arr.length; i += cols)
          r.push(arr.slice(i, i + cols));
        while (r.length < 2) r.push([]);
        return r.reverse();
      };
      return [
        {
          rows: toRows(leftBooks, 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-left",
          label: "Left Wall Shelf",
        },
        {
          rows: toRows(centerBooks, 3),
          cols: 3,
          span: "lg:col-span-6",
          sideClass: "mp-wall-back",
          label: "Main Center Bookshelf",
        },
        {
          rows: toRows(rightBooks, 2),
          cols: 2,
          span: "lg:col-span-3",
          sideClass: "mp-wall-right",
          label: "Right Wall Shelf",
        },
      ];
    }
    const baseCode = gCode.startsWith("9-10")
      ? "9-10"
      : gCode.startsWith("11-12")
        ? "11-12"
        : gCode;
    const matchedItems = BOOK_CATALOG.filter(
      (b) =>
        b.groups.includes("all") ||
        b.groups.includes(baseCode) ||
        b.groups.includes(gCode),
    );

    const books = [];
    matchedItems.forEach((item) => {
      const titleNeedle = item.title.split("(")[0].trim().toLowerCase();
      const titleCandidates = subjects.filter((s) =>
        String(s.name || s.title || "")
          .toLowerCase()
          .includes(titleNeedle),
      );
      const isSameClass = (s) => {
        const cls = String(
          s.className || s.class || s.classId || s.grade || "",
        ).toLowerCase();
        if (!cls) return false;
        if (baseCode === "6") return cls.includes("6") || cls.includes("ষষ্ঠ");
        if (baseCode === "7") return cls.includes("7") || cls.includes("সপ্তম");
        if (baseCode === "8") return cls.includes("8") || cls.includes("অষ্টম");
        if (baseCode === "9-10")
          return (
            cls.includes("9") ||
            cls.includes("10") ||
            cls.includes("ssc") ||
            cls.includes("নবম") ||
            cls.includes("দশম")
          );
        if (baseCode === "11-12")
          return (
            cls.includes("11") ||
            cls.includes("12") ||
            cls.includes("hsc") ||
            cls.includes("একাদশ") ||
            cls.includes("দ্বাদশ")
          );
        return false;
      };
      const dbMatch =
        titleCandidates.find((s) => subjectMatchesSection(s, selectedClass)) ||
        titleCandidates.find(isSameClass) ||
        titleCandidates[0];
      const subId = dbMatch?.id || "";
      if (item.single) {
        books.push({
          key: item.key,
          subjectId: subId,
          qtype: "written",
          code: item.key === "eng1" ? "ENG 1ST" : "ENG 2ND",
          badge: item.key === "eng1" ? "PART A+B" : "GRAMMAR",
          title: item.title,
          sub:
            item.key === "eng1"
              ? "Reading & Guided Writing"
              : "Grammar & Composition",
          className: selectedClass,
          examRoute:
            item.key === "eng1"
              ? "/english-first-paper"
              : "/english-second-paper",
        });
      } else {
        books.push(
          {
            key: item.key,
            subjectId: subId,
            qtype: "cq",
            code: "CQ",
            badge: "CQ",
            title: item.title + " - CQ",
            sub: "সৃজনশীল (CQ) গাইড ও ব্যাখ্যা",
            className: selectedClass,
            examRoute: subId ? "/quiz/subject/" + subId : "/quiz",
          },
          {
            key: item.key,
            subjectId: subId,
            qtype: "mcq",
            code: "MCQ",
            badge: "MCQ",
            title: item.title + " - MCQ",
            sub: "বহুনির্বাচনি (MCQ) উত্তর ও ব্যাখ্যা",
            className: selectedClass,
            examRoute: subId ? "/quiz/subject/" + subId : "/quiz",
          },
        );
      }
    });

    const sideCount = Math.max(2, Math.floor(books.length / 4));
    const leftBooks = books.slice(0, sideCount);
    const rightBooks = books.slice(books.length - sideCount);
    const centerBooks = books.slice(sideCount, books.length - sideCount);
    const toRows = (arr, cols) => {
      const r = [];
      for (let i = 0; i < arr.length; i += cols) r.push(arr.slice(i, i + cols));
      while (r.length < 2) r.push([]);
      return r.reverse();
    };
    return [
      {
        rows: toRows(leftBooks, 2),
        cols: 2,
        span: "lg:col-span-3",
        sideClass: "mp-wall-left",
        label: "Left Wall Shelf",
      },
      {
        rows: toRows(centerBooks, 5),
        cols: 5,
        span: "lg:col-span-6",
        sideClass: "mp-wall-back",
        label: "Main Center Bookshelf",
      },
      {
        rows: toRows(rightBooks, 2),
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
              className={`relative grid min-h-[195px] items-end justify-items-center gap-1.5 px-1.5 pt-1.5 pb-1 sm:min-h-[162px] sm:gap-1.5 sm:px-2 ${cols === 5 ? "grid-cols-2 sm:grid-cols-5" : cols === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"}`}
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
                  key={selectedCode + "_" + b.key + "_" + b.qtype}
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
