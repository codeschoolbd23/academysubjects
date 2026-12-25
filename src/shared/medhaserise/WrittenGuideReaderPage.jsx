import BookReaderFrontCover from "../bookCovers/BookReaderFrontCover";
import { BCS_COVER_THEMES } from "../bookCovers/BcsBookCover";
import { subjectMatchesSection } from "../../constants/portalSections";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import eng1Data from "./hsc_english_1st_partA.json";
import eng2Data from "../grammar/hsc_eng2_grammar.json";
import Footer from "../../components/shared/Footer";

const SUB_KEYWORDS = {
  bangla: ["bangla", "বাà¦‚লা"],
  gen_math: ["general math", "math", "সাধারণ à¦—ণিত", "à¦—ণিত"],
  science: ["science", "বিà¦œ্à¦žান"],
  physics: ["physics", "পদার্থ"],
  chemistry: ["chemistry", "রসাà§Ÿন"],
  math: ["higher math", "math", "উচ্à¦šতর à¦—ণিত", "à¦—ণিত"],
  biology: ["biology", "জীববিà¦œ্à¦žান"],
  botany: ["botany", "biology", "à¦‰দ্ভিদ", "জীব"],
  zoology: ["zoology", "biology", "প্রাণি", "জীব"],
  ict: ["ict", "তথ্য"],
};
const CLASS_TITLES = {
  6: "ষষ্ঠ শ্রà§‡ণি (CLASS 6)",
  7: "সপ্তম শ্রà§‡ণি (CLASS 7)",
  8: "à¦…ষ্à¦Ÿম শ্রà§‡ণি (CLASS 8)",
  ALL: "ALL CLASSES",
  "9-10": "নবম-দশম শ্রà§‡ণি (SSC)",
  "11-12": "এà¦•াদশ-দ্বাদশ শ্রà§‡ণি (HSC)",
};

export default function WrittenGuideReaderPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const subKey = searchParams.get("subject") || "eng1";
  const subjectIdParam = searchParams.get("subjectId") || "";
  const customTitleParam = searchParams.get("title") || "";
  const classKey = searchParams.get("class") || "ALL";
  const qtype = searchParams.get("qtype") || "ALL";
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [quizBanks, setQuizBanks] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [creativeQs, setCreativeQs] = useState([]);
  const [selectedChap, setSelectedChap] = useState("ALL");
  const [pageIndex, setPageIndex] = useState(0);
  const [pageTurnAnim, setPageTurnAnim] = useState(false);
  useEffect(() => {
    setPageIndex(0);
  }, [subKey, subjectIdParam, qtype, selectedChap]);

  useEffect(() => {
    const u1 = onSnapshot(
      collection(db, "subjects"),
      (s) => {
        setSubjects(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        markSnapDone();
      },
      () => {},
    );
    const u2 = onSnapshot(
      collection(db, "chapters"),
      (s) => setChapters(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {},
    );
    const u4 = onSnapshot(
      collection(db, "creativeQuestions"),
      (s) => setCreativeQs(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {},
    );
    setIsLoadingData(true);
    let loadedCount = 0;
    const markSnapDone = () => {
      loadedCount += 1;
      if (loadedCount >= 3) setIsLoadingData(false);
    };
    const safetyTimer = setTimeout(() => setIsLoadingData(false), 2800);
    const u3 = onSnapshot(
      collection(db, "quizzes"),
      (s) => {
        setQuizzes(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        markSnapDone();
      },
      () => {},
    );
    const u5 = onSnapshot(
      collection(db, "quizBanks"),
      (s) => {
        setQuizBanks(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        markSnapDone();
      },
      () => {},
    );
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
      clearTimeout(safetyTimer);
    };
  }, []);

  const renderMathText = (rawText) => {
    const replaceNestedSqrt = (str) => {
      let out = str;
      let safety = 0;
      while (out.includes("\\sqrt{") && safety++ < 8) {
        const idx = out.indexOf("\\sqrt{");
        let depth = 0;
        let endIdx = -1;
        for (let i = idx + 5; i < out.length; i++) {
          if (out[i] === "{") depth++;
          else if (out[i] === "}") {
            depth--;
            if (depth === 0) {
              endIdx = i;
              break;
            }
          }
        }
        if (endIdx === -1) break;
        const inner = out.slice(idx + 6, endIdx);
        out =
          out.slice(0, idx) + "\u221A(" + inner + ")" + out.slice(endIdx + 1);
      }
      return out;
    };

    let normRaw = rawText;
    if (normRaw && typeof normRaw === "object") {
      normRaw =
        normRaw.text ??
        normRaw.question ??
        normRaw.q ??
        normRaw.answer ??
        normRaw.ans ??
        JSON.stringify(normRaw);
    }
    let normStr = String(normRaw ?? "");
    const trimStr = normStr.trim();
    if (
      (trimStr.startsWith("{") && trimStr.endsWith("}")) ||
      (trimStr.startsWith('"') && trimStr.endsWith('"'))
    ) {
      try {
        const parsed = JSON.parse(trimStr);
        normStr =
          typeof parsed === "string"
            ? parsed
            : String(
                parsed?.text ??
                  parsed?.question ??
                  parsed?.q ??
                  parsed?.answer ??
                  normStr,
              );
      } catch {}
    }
    normStr = normStr
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/\\\\(?=[a-zA-Z()\[\]{}$])/g, "\\");
    const preCleaned = replaceNestedSqrt(normStr)
      .replace(/\{\{([a-z])(?:\|([^}]*))?\}\}/g, (_, k, h) =>
        h ? `(${k}) ________ (${h})` : `(${k}) ________`,
      )
      .replace(/\^\s*\{\s*\\circ\s*\}/g, "\u00B0")
      .replace(/\^\s*\\circ/g, "\u00B0")
      .replace(/\\circ\s*\\text\{([CFK])\}/gi, "\u00B0$1")
      .replace(/\\circ/g, "\u00B0")
      .replace(/\\(?:left|right)([()\[\]|.])/g, (_, ch) =>
        ch === "." ? "" : ch,
      )
      .replace(/\\(?:left|right)\b/g, "")
      .replace(
        /\\(sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|sinh|cosh|tanh|log|ln|lg|lim|max|min|det|exp|arg|deg|gcd)\b/g,
        "$1",
      )
      .replace(/\\times/g, "\u00D7")
      .replace(/\\cdot\s*/g, "\u00B7")
      .replace(/\\div/g, "\u00F7")
      .replace(/\\pm/g, "\u00B1")
      .replace(/\\mp/g, "\u2213")
      .replace(/\\(?:leq|le)\b/g, "\u2264")
      .replace(/\\(?:geq|ge)\b/g, "\u2265")
      .replace(/\\(?:neq|ne)\b/g, "\u2260")
      .replace(/\\approx/g, "\u2248")
      .replace(/\\equiv/g, "\u2261")
      .replace(/\\propto/g, "\u221D")
      .replace(/\\infty/g, "\u221E")
      .replace(/\\(?:rightarrow|to)\b/g, "\u2192")
      .replace(/\\leftarrow\b/g, "\u2190")
      .replace(/\\Rightarrow\b/g, "\u21D2")
      .replace(/\\Leftrightarrow\b/g, "\u21D4")
      .replace(/\\sum\b/g, "\u2211")
      .replace(/\\prod\b/g, "\u220F")
      .replace(/\\int\b/g, "\u222B")
      .replace(/\\partial\b/g, "\u2202")
      .replace(/\\nabla\b/g, "\u2207")
      .replace(/\\angle\b/g, "\u2220")
      .replace(/\\triangle\b/g, "\u25B3")
      .replace(/\\perp\b/g, "\u22A5")
      .replace(/\\parallel\b/g, "\u2225")
      .replace(/\\in\b/g, "\u2208")
      .replace(/\\notin\b/g, "\u2209")
      .replace(/\\subset\b/g, "\u2282")
      .replace(/\\cup\b/g, "\u222A")
      .replace(/\\cap\b/g, "\u2229")
      .replace(/\\pi\b/g, "\u03C0")
      .replace(/\\theta\b/g, "\u03B8")
      .replace(/\\Theta\b/g, "\u0398")
      .replace(/\\alpha\b/g, "\u03B1")
      .replace(/\\beta\b/g, "\u03B2")
      .replace(/\\gamma\b/g, "\u03B3")
      .replace(/\\Gamma\b/g, "\u0393")
      .replace(/\\delta\b/g, "\u03B4")
      .replace(/\\Delta\b/g, "\u0394")
      .replace(/\\epsilon\b/g, "\u03B5")
      .replace(/\\eta\b/g, "\u03B7")
      .replace(/\\lambda\b/g, "\u03BB")
      .replace(/\\mu\b/g, "\u03BC")
      .replace(/\\rho\b/g, "\u03C1")
      .replace(/\\sigma\b/g, "\u03C3")
      .replace(/\\Sigma\b/g, "\u03A3")
      .replace(/\\tau\b/g, "\u03C4")
      .replace(/\\phi\b/g, "\u03C6")
      .replace(/\\Phi\b/g, "\u03A6")
      .replace(/\\psi\b/g, "\u03C8")
      .replace(/\\omega\b/g, "\u03C9")
      .replace(/\\Omega\b/g, "\u03A9")
      .replace(
        /\\(?:text|mathrm|mathbf|mathit|textbf|textit)\{([^}]+)\}/g,
        "$1",
      )
      .replace(/\$([^$]+)\$/g, "$1");

    const tokenRe =
      /(\\begin\{(?:vmatrix|pmatrix|bmatrix|matrix)\}[\s\S]*?\\end\{(?:vmatrix|pmatrix|bmatrix|matrix)\}|\\frac\{[^{}]+\}\{[^{}]+\}|\\vec\{[^{}]+\}|\\hat\{[^{}]+\}|\\bar\{[^{}]+\}|\^\{[^{}]+\}|_\{[^{}]+\}|\^[0-9a-zA-Z+-]+|_[0-9a-zA-Z+-]+)/g;
    const parts = preCleaned.split(tokenRe);

    return parts.map((part, idx) => {
      if (!part) return null;
      const matMatch = part.match(
        /^\\begin\{(vmatrix|pmatrix|bmatrix|matrix)\}([\s\S]*?)\\end\{(?:vmatrix|pmatrix|bmatrix|matrix)\}$/,
      );
      if (matMatch) {
        const matType = matMatch[1];
        const rows = matMatch[2]
          .trim()
          .split(/\\\\/)
          .map((r) =>
            r
              .trim()
              .split("&")
              .map((cell) => cell.trim()),
          )
          .filter((r) => r.length > 0 && r.some(Boolean));
        const colCount = Math.max(1, ...rows.map((r) => r.length));
        const borderCls =
          matType === "vmatrix" || matType === "bmatrix"
            ? "border-x-[1.5px] border-current px-1.5"
            : "rounded-[6px] border-x-[1.5px] border-current px-2";
        return (
          <span
            key={idx}
            style={{
              gridTemplateColumns: `repeat(${colCount}, minmax(0, auto))`,
            }}
            className={`mx-1 my-0.5 inline-grid gap-x-2.5 gap-y-0.5 align-middle font-sans text-[12px] leading-tight font-bold ${borderCls}`}
          >
            {rows.flatMap((r, rIdx) =>
              Array.from({ length: colCount }).map((_, cIdx) => (
                <span
                  key={`${rIdx}-${cIdx}`}
                  className="text-center whitespace-nowrap"
                >
                  {renderMathText(r[cIdx] || "")}
                </span>
              )),
            )}
          </span>
        );
      }
      const fracMatch = part.match(/^\\frac\{([^{}]+)\}\{([^{}]+)\}$/);
      if (fracMatch) {
        return (
          <span
            key={idx}
            className="mx-0.5 inline-flex flex-col items-center align-middle font-sans text-[10.5px] leading-none font-bold"
          >
            <span className="border-b border-current px-0.5 pb-[1.5px]">
              {renderMathText(fracMatch[1])}
            </span>
            <span className="px-0.5 pt-[1.5px]">
              {renderMathText(fracMatch[2])}
            </span>
          </span>
        );
      }
      const vecMatch = part.match(/^\\vec\{([^{}]+)\}$/);
      if (vecMatch) {
        return (
          <span
            key={idx}
            className="relative mx-[1px] inline-block font-semibold"
          >
            <span className="pointer-events-none absolute -top-[0.48em] right-0 left-0 text-center text-[0.72em] leading-none">
              &#8594;
            </span>
            <span>{vecMatch[1]}</span>
          </span>
        );
      }
      const hatMatch = part.match(/^\\hat\{([^{}]+)\}$/);
      if (hatMatch) {
        return (
          <span
            key={idx}
            className="relative mx-[1px] inline-block font-semibold"
          >
            <span className="pointer-events-none absolute -top-[0.42em] right-0 left-0 text-center text-[0.75em] leading-none">
              ^
            </span>
            <span>{hatMatch[1]}</span>
          </span>
        );
      }
      const barMatch = part.match(/^\\bar\{([^{}]+)\}$/);
      if (barMatch) {
        return (
          <span
            key={idx}
            className="mx-[1px] inline-block border-t border-current leading-tight font-semibold"
          >
            {barMatch[1]}
          </span>
        );
      }
      if (part.startsWith("^")) {
        const val = part.replace(/^\^\{?|\}$/g, "");
        return (
          <sup key={idx} className="text-[75%] font-bold">
            {val}
          </sup>
        );
      }
      if (part.startsWith("_")) {
        const val = part.replace(/^_\{?|\}$/g, "");
        return (
          <sub key={idx} className="text-[75%] font-bold">
            {val}
          </sub>
        );
      }
      return part;
    });
  };

  const activeClassHeading =
    CLASS_TITLES[classKey] || decodeURIComponent(classKey || "ALL CLASSES");
  const displayBookTitle = (
    customTitleParam
      ? decodeURIComponent(customTitleParam)
      : subKey.toUpperCase()
  )
    .replace(/\s*-\s*(CQ|MCQ)\s*$/i, "")
    .trim();

  const kws = SUB_KEYWORDS[subKey] || [subKey.toLowerCase()];

  const decodedClassTarget = decodeURIComponent(String(classKey || "")).trim();
  const matchesClassText = (obj) => {
    if (!decodedClassTarget || decodedClassTarget.toUpperCase() === "ALL")
      return true;
    try {
      if (subjectMatchesSection(obj, decodedClassTarget)) return true;
    } catch {}
    const targetsArr = Array.isArray(obj.targetClasses)
      ? obj.targetClasses
      : [
          obj.targetClass ||
            obj.studentClass ||
            obj.className ||
            obj.class ||
            "",
        ];
    const raw = targetsArr.join(" ").toLowerCase();
    if (!raw.trim()) return false;
    const baseTarget = decodedClassTarget.split("(")[0].trim().toLowerCase();
    return raw.includes(baseTarget);
  };

  const hasValidSubId =
    subjectIdParam &&
    subjectIdParam !== "undefined" &&
    subjectIdParam !== "null";

  const titleMatchedSubs = subjects.filter(
    (s) =>
      kws.some((k) =>
        String(s.title || s.name || "")
          .toLowerCase()
          .includes(k.toLowerCase()),
      ) ||
      (displayBookTitle &&
        String(s.title || s.name || "")
          .toLowerCase()
          .includes(displayBookTitle.toLowerCase())),
  );
  const classScopedSubs = titleMatchedSubs.filter(matchesClassText);
  const finalSubs =
    classScopedSubs.length > 0 ? classScopedSubs : titleMatchedSubs;

  const paramSubObj = hasValidSubId
    ? subjects.find((s) => s.id === subjectIdParam)
    : null;
  const paramMatchesClass = !paramSubObj || matchesClassText(paramSubObj);
  const subIds = new Set([
    ...(hasValidSubId && (paramMatchesClass || classScopedSubs.length === 0)
      ? [subjectIdParam]
      : []),
    ...finalSubs.map((s) => s.id),
  ]);

  // Extract serial chapter number (supports both Bangla digits ?-? and English digits 0-9)
  const getChapSerial = (ch, fallbackIdx = 999) => {
    if (typeof ch.order === "number") return ch.order;
    if (typeof ch.serial === "number") return ch.serial;
    if (typeof ch.chapterNo === "number") return ch.chapterNo;
    const rawTitle = String(ch.title || ch.name || "");
    const normalized = rawTitle.replace(new RegExp("[০১২৩৪৫৬৭৮৯]", "g"), (d) =>
      String("০১২৩৪৫৬৭৮৯".indexOf(d)),
    );
    const m = normalized.match(/(\d+)/);
    return m ? parseInt(m[1], 10) : fallbackIdx;
  };

  const combinedChapterDocs = [
    ...chapters.filter((ch) => subIds.has(ch.subjectId)),
    ...quizBanks.filter((qb) => subIds.has(qb.subjectId)),
  ];
  const seenChapIds = new Set();
  const seenChapTitles = new Set();
  const subChaps = combinedChapterDocs
    .filter((ch) => {
      if (seenChapIds.has(ch.id)) return false;
      const normTitle = String(ch.title || ch.name || "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      if (normTitle && seenChapTitles.has(normTitle)) return false;
      seenChapIds.add(ch.id);
      if (normTitle) seenChapTitles.add(normTitle);
      return true;
    })
    .sort((a, b) => getChapSerial(a) - getChapSerial(b));

  const buildGuideEntries = () => {
    if (subKey === "eng1") {
      const pOne = eng1Data.seenPassage1 || {};
      const mcqs = (pOne.item1_mcq?.questions || []).map((q, i) => ({
        qTitle: `Q. 1(A) [${i + 1}]: ${q.question}`,
        qBody: (q.options || [])
          .map((o, oi) => `(${["i", "ii", "iii", "iv"][oi]}) ${o}`)
          .join("   "),
        ans: q.correctAnswer || q.options?.[q.correctIndex] || "",
        exp: "পাঠ্যবইয়à§‡র মà§‚ল ধারণা ও বà§‹র্ড মানদণ্ড à¦…নুযায়ী সমাধান ও ব্যাà¦–্যা।",
      }));
      const qas = (pOne.item1_comprehension?.questions || []).map((q, i) => ({
        qTitle: `Q. 1(B) [${i + 1}]: ${q.question}`,
        qBody: pOne.text?.slice(0, 240) + "...",
        ans: q.sampleAnswer || "",
        exp: "পাঠ্যবইয়à§‡র মà§‚ল ধারণা ও বà§‹র্ড মানদণ্ড à¦…নুযায়ী সমাধান ও ব্যাà¦–্যা।",
      }));
      return [...mcqs, ...qas];
    }
    if (subKey === "eng2") {
      return (eng2Data.questions || []).map((q) => ({
        qTitle: `Q. ${q.qNo}: ${q.title} (${q.marksLabel})`,
        qBody:
          q.passage ||
          (q.items || [])
            .map((it) => `(${it.id}) ${it.prompt || it.word}`)
            .join(" | "),
        ans:
          q.sampleAnswer ||
          (q.answers
            ? Object.entries(q.answers)
                .map(([k, v]) => `(${k}) ${Array.isArray(v) ? v[0] : v}`)
                .join(", ")
            : (q.items || [])
                .map(
                  (it) =>
                    `(${it.id}) ${it.sampleAnswer || (it.answers || [])[0]}`,
                )
                .join(" | ")),
        exp: "পাঠ্যবইয়à§‡র মà§‚ল ধারণা ও বà§‹র্ড মানদণ্ড à¦…নুযায়ী সমাধান ও ব্যাà¦–্যা।",
      }));
    }

    const filteredChaps = subChaps;
    const out = [];

    // 1. Creative Questions (CQ) in Chapter Serial Order
    if (qtype === "ALL" || qtype === "cq") {
      const pushCqEntry = (q, idx, chapName, isFirst) => {
        const stemText =
          q.uddipok || q.stem || q.passage || q.question || q.title || "";
        const subQs = [
          q.qA || q.ka ? `(ক) ${q.qA || q.ka}` : "",
          q.qB || q.kha ? `(খ) ${q.qB || q.kha}` : "",
          q.qC || q.ga ? `(গ) ${q.qC || q.ga}` : "",
          q.qD || q.gha ? `(ঘ) ${q.qD || q.gha}` : "",
        ].filter(Boolean);
        const fullBody = subQs.length
          ? stemText + "\n" + subQs.join("\n")
          : stemText;

        const subAns = [
          q.ansA || q.kaAns ? `(ক) ${q.ansA || q.kaAns}` : "",
          q.ansB || q.khaAns ? `(খ) ${q.ansB || q.khaAns}` : "",
          q.ansC || q.gaAns ? `(গ) ${q.ansC || q.gaAns}` : "",
          q.ansD || q.ghaAns ? `(ঘ) ${q.ansD || q.ghaAns}` : "",
        ].filter(Boolean);
        const fullAns = subAns.length
          ? subAns.join(" | ")
          : q.answer ||
            q.sampleAnswer ||
            "পাঠ্যবইয়à§‡র মà§‚ল ধারণা ও বà§‹র্ড মানদণ্ড à¦…নুযায়ী সমাধান ও ব্যাà¦–্যা।";

        out.push({
          chapterBanner: isFirst ? chapName : null,
          topicKey: "TOPIC::" + String(chapName || "").trim(),
          qTitle: `${chapName} - CQ ${idx + 1}`,
          qBody: fullBody,
          ans: fullAns,
          exp:
            q.explanation ||
            "পাঠ্যবইয়à§‡র মà§‚ল ধারণা ও বà§‹র্ড মানদণ্ড à¦…নুযায়ী সমাধান ও ব্যাà¦–্যা।",
        });
      };

      filteredChaps.forEach((ch, cIdx) => {
        const chapName = ch.title || `Chapter ${cIdx + 1}`;
        const chapCqs = [
          ...(ch.cqs || []),
          ...(ch.creativeQuestions || []),
          ...(ch.writtenQuestions || []),
          ...(ch.questions || []),
          ...(ch.cq || []),
          ...creativeQs.filter((cq) => cq.chapterId === ch.id),
        ];
        chapCqs.forEach((q, idx) => pushCqEntry(q, idx, chapName, idx === 0));
      });

      if (selectedChap === "ALL") {
        const unlinkedCqs = creativeQs.filter(
          (cq) => !cq.chapterId && subIds.has(cq.subjectId),
        );
        unlinkedCqs.forEach((q, idx) =>
          pushCqEntry(q, idx, q.chapterTitle || displayBookTitle, idx === 0),
        );
      }
    }

    // 2. Quiz MCQs Organized Chapter-by-Chapter in Exact Serial Order (oddai serial bave)
    if (
      qtype === "ALL" ||
      qtype === "mcq" ||
      (qtype === "cq" && out.length === 0)
    ) {
      const optLetters = ["ক", "খ", "গ", "ঘ"];
      const formatMcqEntry = (
        q,
        qIdx,
        chapName,
        isFirstInChap,
        chapIdVal = null,
      ) => {
        const opts = Array.isArray(q.options)
          ? q.options
          : Array.isArray(q.choices)
            ? q.choices
            : [];
        const optText = opts.length
          ? "\n" +
            opts
              .map((o, oi) => `(${optLetters[oi] || oi + 1}) ${o}`)
              .join("    ")
          : "";
        const rawCandidate =
          q.correctIndex ??
          q.answerIndex ??
          q.correctOption ??
          q.correct ??
          q.correctAnswer ??
          q.answer ??
          q.ans ??
          q.rightAnswer ??
          "";
        const strCand = String(rawCandidate).trim();
        let correctAns = "";
        if (opts.length && /^[0-3]$/.test(strCand)) {
          const idxNum = Number(strCand);
          correctAns = `(${optLetters[idxNum] || idxNum + 1}) ${opts[idxNum]}`;
        } else if (opts.length && /^[a-dA-D]$/.test(strCand)) {
          const idxNum = strCand.toLowerCase().charCodeAt(0) - 97;
          correctAns =
            opts[idxNum] !== undefined
              ? `(${optLetters[idxNum]}) ${opts[idxNum]}`
              : strCand;
        } else if (opts.length && optLetters.includes(strCand)) {
          const idxNum = optLetters.indexOf(strCand);
          correctAns =
            opts[idxNum] !== undefined
              ? `(${optLetters[idxNum]}) ${opts[idxNum]}`
              : strCand;
        } else if (opts.length && strCand) {
          const matchIdx = opts.findIndex((o) => String(o).trim() === strCand);
          correctAns =
            matchIdx !== -1
              ? `(${optLetters[matchIdx] || matchIdx + 1}) ${opts[matchIdx]}`
              : strCand;
        } else {
          correctAns = strCand;
        }
        return {
          chapterBanner: isFirstInChap ? chapName : null,
          chapId: chapIdVal,
          topicKey: "TOPIC::" + String(chapName || "").trim(),
          qTitle:
            q.question ||
            q.q ||
            q.text ||
            q.title ||
            `${chapName} - MCQ ${qIdx + 1}`,
          optionsList: opts.map(
            (o, oi) => `(${optLetters[oi] || oi + 1}) ${o}`,
          ),
          qBody: (q.question || q.q || q.text || q.title || "") + optText,
          ans: correctAns,
          exp: q.explanation || q.exp || "",
        };
      };

      // First iterate through chapters in strict serial order (?, ?, ?...)
      const usedQuizIds = new Set();
      filteredChaps.forEach((ch, cIdx) => {
        const chapName = ch.title || `Chapter ${cIdx + 1}`;
        const chapQuizzes = quizzes
          .filter(
            (qz) =>
              qz.chapterId === ch.id ||
              qz.quizId === ch.id ||
              qz.quizBankId === ch.id,
          )
          .sort(
            (a, b) =>
              (a.order ?? a.serial ?? a.createdAt?.seconds ?? 0) -
              (b.order ?? b.serial ?? b.createdAt?.seconds ?? 0),
          );
        let qCounter = 0;

        chapQuizzes.forEach((qz) => {
          usedQuizIds.add(qz.id);
          if (
            Array.isArray(qz.questions || qz.items || qz.mcqs) &&
            (qz.questions || qz.items || qz.mcqs).length > 0
          ) {
            (qz.questions || qz.items || qz.mcqs).forEach((q) => {
              out.push(
                formatMcqEntry(q, qCounter, chapName, qCounter === 0, ch.id),
              );
              qCounter++;
            });
          } else if (qz.question || qz.q || qz.text) {
            out.push(
              formatMcqEntry(qz, qCounter, chapName, qCounter === 0, ch.id),
            );
            qCounter++;
          }
        });
      });

      // Also include any subject-level quizzes not linked to a specific chapterId
      if (selectedChap === "ALL" || selectedChap.startsWith("TOPIC::")) {
        const unlinkedQuizzes = quizzes
          .filter(
            (qz) =>
              !usedQuizIds.has(qz.id) &&
              (subIds.has(qz.subjectId) ||
                (!hasValidSubId &&
                  kws.some((k) =>
                    String(qz.subjectTitle || qz.title || "")
                      .toLowerCase()
                      .includes(k.toLowerCase()),
                  ))),
          )
          .sort((a, b) => {
            const tA =
              a.chapterTitle ||
              a.chapterName ||
              a.chapter ||
              a.topic ||
              a.title ||
              "";
            const tB =
              b.chapterTitle ||
              b.chapterName ||
              b.chapter ||
              b.topic ||
              b.title ||
              "";
            return (
              getChapSerial({ title: tA }, 999) -
              getChapSerial({ title: tB }, 999)
            );
          });
        const seenTopicBanners = new Set();
        let extraCounter = 0;
        unlinkedQuizzes.forEach((qz) => {
          const rawGroupTitle =
            qz.chapterTitle ||
            qz.chapterName ||
            qz.chapter ||
            qz.topic ||
            qz.part ||
            qz.character ||
            "";
          const normGrp = String(rawGroupTitle || "").trim();
          const isFirstOfTopic =
            Boolean(normGrp) && !seenTopicBanners.has(normGrp);
          if (isFirstOfTopic) seenTopicBanners.add(normGrp);
          const groupTitle = rawGroupTitle;
          if (
            Array.isArray(qz.questions || qz.items || qz.mcqs) &&
            (qz.questions || qz.items || qz.mcqs).length > 0
          ) {
            (qz.questions || qz.items || qz.mcqs).forEach((q, qi) => {
              out.push(
                formatMcqEntry(
                  q,
                  qi,
                  groupTitle || displayBookTitle,
                  Boolean(groupTitle),
                ),
              );
            });
          } else if (qz.question || qz.q || qz.text) {
            out.push(
              formatMcqEntry(qz, extraCounter, groupTitle, isFirstOfTopic),
            );
            extraCounter++;
          }
        });
      }
    }

    const classLabel = CLASS_TITLES[classKey] || "ACADEMIC";
    return out.map((it, bIdx) => ({ ...it, bookNo: bIdx + 1 }));
  };

  const entries = buildGuideEntries().map((it, bIdx) => ({
    ...it,
    bookNo: bIdx + 1,
  }));

  const sideNavItems = (() => {
    const itemsMap = new Map();

    // 1. Add all Firestore Chapters for this subject in serial order
    subChaps.forEach((ch, idx) => {
      const chapLabel = String(
        ch.title || ch.name || `Chapter ${idx + 1}`,
      ).trim();
      const chapQuizzes = quizzes.filter(
        (qz) =>
          qz.chapterId === ch.id ||
          qz.quizId === ch.id ||
          qz.quizBankId === ch.id,
      );
      let count = 0;
      chapQuizzes.forEach((qz) => {
        if (Array.isArray(qz.questions)) count += qz.questions.length;
        else if (qz.question || qz.q || qz.text) count += 1;
      });
      count +=
        (ch.cqs?.length || 0) +
        (ch.creativeQuestions?.length || 0) +
        (ch.writtenQuestions?.length || 0) +
        (ch.questions?.length || 0) +
        (ch.cq?.length || 0) +
        creativeQs.filter((cq) => cq.chapterId === ch.id).length;

      itemsMap.set(ch.id, {
        id: ch.id,
        label: chapLabel,
        count,
        serial: getChapSerial(ch, idx + 1),
      });
    });

    // 2. Also group any subject quizzes by their explicit chapterTitle / chapterName / topic / part / character (NEVER by MCQ question text!)
    const subjectQuizzes = quizzes.filter(
      (qz) =>
        subIds.has(qz.subjectId) ||
        (displayBookTitle &&
          String(qz.subjectTitle || qz.subjectName || "")
            .toLowerCase()
            .includes(displayBookTitle.toLowerCase()) &&
          matchesActiveClass(qz)),
    );

    subjectQuizzes.forEach((qz) => {
      if (qz.chapterId && itemsMap.has(qz.chapterId)) return;
      const explicitTopic = String(
        qz.chapterTitle ||
          qz.chapterName ||
          qz.chapter ||
          qz.topic ||
          qz.part ||
          qz.character ||
          "",
      ).trim();
      if (!explicitTopic || explicitTopic === displayBookTitle) return;

      const key = "TOPIC::" + explicitTopic;
      const qCount = Array.isArray(qz.questions)
        ? qz.questions.length
        : qz.question || qz.q || qz.text
          ? 1
          : 0;
      const existing = itemsMap.get(key);
      if (existing) {
        existing.count += qCount;
      } else {
        itemsMap.set(key, {
          id: key,
          label: explicitTopic,
          count: qCount,
          serial: getChapSerial({ title: explicitTopic }, 500 + itemsMap.size),
        });
      }
    });

    // 3. For English 1st/2nd Paper JSON sections, include section titles
    if (subKey === "eng1" || subKey === "eng2") {
      entries.forEach((it, idx) => {
        const sec = String(it.chapterBanner || "").trim();
        if (!sec) return;
        const key = "TOPIC::" + sec;
        const existing = itemsMap.get(key);
        if (existing) existing.count += 1;
        else
          itemsMap.set(key, { id: key, label: sec, count: 1, serial: idx + 1 });
      });
    }

    const dedupedNav = [];
    const seenLabels = new Set();
    for (const item of Array.from(itemsMap.values()).sort(
      (a, b) => a.serial - b.serial,
    )) {
      const norm = String(item.label || "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      if (norm && seenLabels.has(norm)) continue;
      if (norm) seenLabels.add(norm);
      dedupedNav.push(item);
    }
    return dedupedNav;
  })();

  const visibleEntries =
    selectedChap === "ALL"
      ? entries
      : selectedChap.startsWith("TOPIC::")
        ? entries.filter((it) => it.topicKey === selectedChap)
        : entries.filter(
            (it) =>
              it.chapId === selectedChap ||
              it.topicKey ===
                "TOPIC::" +
                  (subChaps.find((ch) => ch.id === selectedChap)?.title || ""),
          );

  const ITEMS_PER_SPREAD = 6;
  const totalSpreads = Math.max(
    1,
    Math.ceil(visibleEntries.length / ITEMS_PER_SPREAD),
  );
  const safePage = Math.min(pageIndex, totalSpreads - 1);
  const spreadItems = visibleEntries.slice(
    safePage * ITEMS_PER_SPREAD,
    (safePage + 1) * ITEMS_PER_SPREAD,
  );
  const leftPageNum = safePage * 2 + 1;
  const rightPageNum = safePage * 2 + 2;

  const goToSpread = (nextIdx) => {
    const clamped = Math.max(0, Math.min(totalSpreads - 1, nextIdx));
    if (clamped === safePage) return;
    setPageTurnAnim(true);
    setPageIndex(clamped);
    setTimeout(() => setPageTurnAnim(false), 380);
  };

  const activeBcsTheme = (() => {
    const t = String(displayBookTitle || "").toLowerCase();
    if (t.includes("বাংলা ভাষা") || t.includes("bangla"))
      return BCS_COVER_THEMES.bcs_bangla;
    if (t.includes("english")) return BCS_COVER_THEMES.bcs_english;
    if (t.includes("বাংলাদেশ") || t.includes("bd"))
      return BCS_COVER_THEMES.bcs_bd;
    if (t.includes("আন্তর্জাতিক") || t.includes("intl"))
      return BCS_COVER_THEMES.bcs_intl;
    if (t.includes("গাণিতিক") || t.includes("math"))
      return BCS_COVER_THEMES.bcs_math;
    if (t.includes("মানসিক") || t.includes("mental"))
      return BCS_COVER_THEMES.bcs_mental;
    if (t.includes("বিজ্ঞান") || t.includes("science"))
      return BCS_COVER_THEMES.bcs_science;
    if (t.includes("ict") || t.includes("কম্পিউটার"))
      return BCS_COVER_THEMES.bcs_ict;
    if (t.includes("ভূগোল") || t.includes("geo"))
      return BCS_COVER_THEMES.bcs_geo;
    if (t.includes("নৈতিকতা") || t.includes("ethics"))
      return BCS_COVER_THEMES.bcs_ethics;
    if (
      String(activeClassHeading || "")
        .toLowerCase()
        .includes("bcs")
    )
      return BCS_COVER_THEMES.bcs_english;
    return null;
  })();

  return (
    <div
      style={{
        background: "#faf6ef",
      }}
      className="flex min-h-[calc(100vh-56px)] flex-col items-center justify-center px-2 py-4 sm:px-6"
    >
      <style>{`
        @keyframes mpGuidePageFlip {
          0% { opacity: 0.45; transform: perspective(1400px) rotateY(-8deg) scale(0.99); }
          100% { opacity: 1; transform: perspective(1400px) rotateY(0deg) scale(1); }
        }
        .mp-guide-spread-flip {
          animation: mpGuidePageFlip 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Top Book Navigation & Chapter Filter Bar */}
      <div className="mx-auto mb-3 flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-[#fffef9] px-3.5 py-2 text-xs font-bold shadow-md">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/medhaseris")}
            className="btn btn-xs btn-ghost font-semibold"
          >
            &larr; Bookshelf
          </button>
          <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-700 uppercase">
            {activeClassHeading} &bull; {displayBookTitle}
          </span>
        </div>
        {subChaps.length > 0 && (
          <select
            value={selectedChap}
            onChange={(e) => setSelectedChap(e.target.value)}
            className="select select-bordered select-xs font-semibold"
          >
            <option value="ALL">All Chapters ({subChaps.length})</option>
            {subChaps.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.title}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 lg:flex-row">
        {/* LEFT SIDE NAVIGATION BAR: Chapters / Topics / Parts / Characters (????????) */}
        <aside
          style={{ boxShadow: "0 10px 28px rgba(120, 80, 40, 0.10)" }}
          className="w-full shrink-0 rounded-xl border border-amber-200/80 bg-[#fffef9] p-3 font-sans lg:fixed lg:top-[76px] lg:z-30 lg:w-64"
        >
          <div className="border-b border-amber-200/80 pb-2">
            <div className="text-[13px] font-semibold tracking-tight text-slate-900">
              সূচিপত্র
            </div>
            <p className="mt-0.5 text-[10px] font-semibold text-amber-900/80">
              অধ্যায় / টপিক / পর্ব / চরিত্র
            </p>
          </div>
          <div className="mt-2 max-h-[68vh] space-y-1 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => setSelectedChap("ALL")}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-extrabold transition-all ${selectedChap === "ALL" ? "bg-slate-900 text-amber-300 shadow-xs" : "text-slate-800 hover:bg-amber-50"}`}
            >
              <span>সকল অধ্যায় (All)</span>
              <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] text-amber-950">
                {visibleEntries.length}
              </span>
            </button>
            {sideNavItems.map((navIt, idx) => (
              <button
                key={navIt.id}
                type="button"
                onClick={() => setSelectedChap(navIt.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold transition-all ${selectedChap === navIt.id ? "bg-slate-900 text-amber-300 shadow-xs" : "text-slate-800 hover:bg-amber-50"}`}
              >
                <span className="line-clamp-2">
                  {idx + 1}. {navIt.label}
                </span>
                {navIt.count > 0 && (
                  <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] text-amber-950">
                    {navIt.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </aside>
        <div className="min-w-0 flex-1 lg:pl-72">
          {(() => {
            const PER_PAGE = 6;
            const pages = [];
            let curPage = [];
            for (let i = 0; i < visibleEntries.length; i++) {
              const entry = visibleEntries[i];
              if (entry.chapterBanner && curPage.length > 0) {
                pages.push(curPage);
                curPage = [];
              }
              curPage.push(entry);
              if (curPage.length >= PER_PAGE) {
                pages.push(curPage);
                curPage = [];
              }
            }
            if (curPage.length > 0) pages.push(curPage);
            const activeNav = sideNavItems.find((n) => n.id === selectedChap);
            return (
              <div className="space-y-6">
                <BookReaderFrontCover
                  displayBookTitle={displayBookTitle}
                  activeClassHeading={activeClassHeading}
                  sideNavItems={sideNavItems}
                  totalQuestions={visibleEntries.length}
                />
                {pages.map((pageItems, pIdx) => (
                  <article
                    key={pIdx}
                    style={{
                      boxShadow:
                        "0 12px 32px rgba(120, 80, 40, 0.12), -4px 0 0 #f7f1e5, 4px 0 0 #f7f1e5, -8px 2px 0 #efe6d5, 8px 2px 0 #efe6d5",
                    }}
                    className="relative mx-auto flex w-full max-w-[7.25in] flex-col justify-between border border-amber-200/70 bg-[#fffef9] px-4 py-5 font-serif text-slate-900 sm:px-8 sm:py-6"
                  >
                    <div>
                      <header className="mb-3 border-b-2 border-slate-900 pb-2">
                        <div className="flex items-center justify-between text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                          <span>
                            Medhapulse Guide Series &bull; {activeClassHeading}
                          </span>
                          <span>{displayBookTitle}</span>
                        </div>
                      </header>
                      {pIdx === 0 && activeNav && (
                        <div
                          style={{
                            background:
                              "linear-gradient(110deg, #dc2626 0%, #1d4ed8 52%, #facc15 100%)",
                          }}
                          className="-mx-4 -mt-3 mb-4 flex items-center justify-between border-y-2 border-amber-300 px-4 py-3.5 font-sans shadow-md sm:-mx-8 sm:px-8"
                        >
                          <div className="flex items-center gap-3">
                            <div className="shrink-0">
                              <MedhaPulseLogo size="md" subtitle="" />
                            </div>
                            <span className="text-[15.5px] leading-snug font-semibold tracking-wide text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] sm:text-[17px]">
                              {activeNav.label}
                            </span>
                          </div>
                          {activeNav.count > 0 && (
                            <span className="rounded bg-amber-300/25 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                              {activeNav.count}
                            </span>
                          )}
                        </div>
                      )}
                      {selectedChap === "ALL" &&
                        pageItems[0]?.chapterBanner && (
                          <div
                            style={{
                              background:
                                "linear-gradient(110deg, #dc2626 0%, #1d4ed8 52%, #facc15 100%)",
                            }}
                            className="-mx-4 -mt-3 mb-4 flex items-center justify-between border-y-2 border-amber-300 px-4 py-3 font-sans shadow-md sm:-mx-8 sm:px-8"
                          >
                            <div className="flex items-center gap-3">
                              <div className="shrink-0">
                                <MedhaPulseLogo size="md" subtitle="" />
                              </div>
                              <span className="text-[15px] leading-snug font-semibold tracking-wide text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] sm:text-[17px]">
                                {pageItems[0].chapterBanner}
                              </span>
                            </div>
                          </div>
                        )}
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                        {[pageItems.slice(0, 3), pageItems.slice(3, 6)].map(
                          (colItems, colIdx) => (
                            <div
                              key={colIdx}
                              className={
                                colIdx === 0
                                  ? "md:border-r md:border-slate-300 md:pr-6"
                                  : ""
                              }
                            >
                              {colItems.map((item, idx) => {
                                const globalNo =
                                  pIdx * PER_PAGE + colIdx * 3 + idx + 1;
                                const rawBody = String(item.qBody || "");
                                const nlIdx = rawBody.indexOf("\n");
                                const qLine =
                                  nlIdx !== -1
                                    ? rawBody.slice(0, nlIdx).trim()
                                    : rawBody.trim();
                                const fallbackOpts =
                                  nlIdx !== -1
                                    ? rawBody.slice(nlIdx + 1).trim()
                                    : "";
                                const optsArr =
                                  Array.isArray(item.optionsList) &&
                                  item.optionsList.length > 0
                                    ? item.optionsList
                                    : null;
                                return (
                                  <div
                                    key={globalNo}
                                    className="py-3.5 first:pt-1 last:pb-1"
                                  >
                                    {selectedChap === "ALL" &&
                                      item.chapterBanner &&
                                      item !== pageItems[0] && (
                                        <div
                                          style={{
                                            background:
                                              "linear-gradient(110deg, #dc2626 0%, #1d4ed8 52%, #facc15 100%)",
                                          }}
                                          className="mb-2.5 flex w-full items-center justify-between gap-2.5 rounded-xl border-2 border-amber-300 px-3.5 py-2.5 font-sans text-[14px] font-semibold tracking-wide text-white shadow-md"
                                        >
                                          <div className="shrink-0">
                                            <MedhaPulseLogo
                                              size="md"
                                              subtitle=""
                                            />
                                          </div>
                                          <span>{item.chapterBanner}</span>
                                        </div>
                                      )}
                                    <div className="text-[13.5px] leading-snug font-semibold text-slate-950">
                                      {item.bookNo || globalNo}.{" "}
                                      {renderMathText(qLine || item.qTitle)}
                                    </div>
                                    {optsArr ? (
                                      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px] leading-snug text-slate-800">
                                        {optsArr.map((optStr, oi) => (
                                          <div key={oi} className="pr-1">
                                            {renderMathText(optStr)}
                                          </div>
                                        ))}
                                      </div>
                                    ) : fallbackOpts ? (
                                      <p className="mt-1.5 text-[13px] leading-relaxed whitespace-pre-line text-slate-800">
                                        {renderMathText(fallbackOpts)}
                                      </p>
                                    ) : null}
                                    <div className="mt-2.5 rounded-md border-l-[3px] border-emerald-600 bg-emerald-50/85 px-3 py-1.5 font-sans">
                                      <div className="text-[12px] font-semibold text-emerald-950">
                                        <span className="text-emerald-800">
                                          সঠিক উত্তর:{" "}
                                        </span>
                                        {renderMathText(item.ans || "—")}
                                      </div>
                                      {item.exp && (
                                        <p className="mt-0.5 text-[11px] leading-snug text-slate-700">
                                          <strong className="text-slate-900">
                                            ব্যাখ্যা:
                                          </strong>{" "}
                                          {renderMathText(item.exp)}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                    <footer className="mt-4 flex items-center justify-between border-t border-amber-200/80 pt-2.5 font-sans text-[11px] font-bold text-slate-700">
                      <span className="rounded bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-950">
                        Page {pIdx + 1} of {pages.length} &bull; Total
                        Questions: {visibleEntries.length}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          window.scrollTo({ top: 0, behavior: "smooth" })
                        }
                        className="btn btn-xs border border-amber-300 bg-white font-semibold text-slate-800 hover:bg-amber-50"
                      >
                        &uarr; Back to Top
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            );
          })()}
        </div>
      </div>

      <div className="mt-6 w-full">
        <Footer />
      </div>
    </div>
  );
}
