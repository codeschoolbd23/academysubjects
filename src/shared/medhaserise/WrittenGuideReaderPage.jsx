import BookReaderFrontCover from "../bookCovers/BookReaderFrontCover";
import { BCS_COVER_THEMES } from "../bookCovers/BcsBookCover";
import { subjectMatchesSection } from "../../constants/portalSections";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db, auth } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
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
  6: "ষষ্ঠ শ্রেণি (CLASS 6)",
  7: "সপ্তম শ্রেণি (CLASS 7)",
  8: "অষ্টম শ্রেণি (CLASS 8)",
  ALL: "ACADEMIC & GUIDE",
  "9-10": "নবম-দশম শ্রেণি (SSC)",
  "11-12": "একাদশ-দ্বাদশ শ্রেণি (HSC)",
};

export default function WrittenGuideReaderPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const subKey = searchParams.get("subject") || "";
  const subjectIdParam = searchParams.get("subjectId") || "";
  const customTitleParam = searchParams.get("title") || "";
  const classKey = searchParams.get("class") || "ALL";
  const qtype = searchParams.get("qtype") || "ALL";
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [engPartADocs, setEngPartADocs] = useState([]);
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
    const uEng = onSnapshot(
      collection(db, "englishPartAExams"),
      (s) => setEngPartADocs(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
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
      uEng();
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

  const paramSubForClass = subjectIdParam
    ? subjects.find((s) => s.id === subjectIdParam)
    : null;
  const activeClassHeading =
    classKey === "ALL" && paramSubForClass
      ? String(
          paramSubForClass.className ||
            paramSubForClass.targetClass ||
            paramSubForClass.class ||
            "ACADEMIC",
        )
      : CLASS_TITLES[classKey] || decodeURIComponent(classKey || "ALL CLASSES");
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
  const subIds = hasValidSubId
    ? new Set([subjectIdParam])
    : new Set(finalSubs.map((s) => s.id));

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
    if (
      (subKey === "eng1" || /english\s*first/i.test(displayBookTitle)) &&
      (!hasValidSubId || subChaps.length === 0)
    ) {
      const formatBoardYearTag = (obj) => {
        if (!obj || typeof obj !== "object") return "";
        const rawAll = [
          obj.board,
          obj.examBoard,
          obj.boardYear,
          obj.source,
          obj.lessonTitle,
          obj.title,
        ]
          .filter(Boolean)
          .join(" ");
        const yrMatch = String(
          obj.year || obj.examYear || obj.session || rawAll,
        ).match(/\b(19|20)\d{2}\b/);
        const yr = yrMatch ? yrMatch[0] : "";
        let bName = String(
          obj.board || obj.examBoard || obj.boardYear || obj.source || "",
        )
          .replace(/\s*\(?Model\s*Set[^)]*\)?/gi, "")
          .replace(/\s*-\s*$/, "")
          .trim();
        if (!bName && /board/i.test(rawAll)) {
          const bm = rawAll.match(/([A-Za-z]+\s+Board)/i);
          if (bm) bName = bm[1];
        }
        if (bName && yr && !bName.includes(yr)) return `${bName} - ${yr}`;
        return bName || yr || "";
      };
      const ENG1_SECTIONS = [
        { mode: "1", label: "Q. 1: Seen Passage (MCQ & Q&A)" },
        { mode: "2", label: "Q. 2: Information Transfer / Flow Chart" },
        { mode: "3", label: "Q. 3: Summarizing" },
        { mode: "4", label: "Q. 4: Cloze Test with Clues" },
        { mode: "5", label: "Q. 5: Cloze Test without Clues" },
        { mode: "6", label: "Q. 6: Rearranging Sentences" },
      ];
      const pOne = eng1Data.seenPassage1 || {};
      const allOut = [];
      ENG1_SECTIONS.forEach((sec) => {
        const topicKey = "TOPIC::" + sec.label;
        let added = 0;
        const add = (qTitle, qBody, ans) => {
          allOut.push({
            chapterBanner: added === 0 ? sec.label : null,
            topicKey,
            qTitle,
            qBody,
            ans,
            exp: "পাঠ্যবইয়ের মূল ধারণা ও বোর্ড মানদণ্ড অনুযায়ী সমাধান ও ব্যাখ্যা।",
          });
          added += 1;
        };
        if (sec.mode === "1") {
          const letters = "abcdefghijklmnopqrstuvwxyz".split("");
          const romans = ["i", "ii", "iii", "iv"];
          const allP1 = [
            pOne,
            ...engPartADocs
              .filter((d) => {
                const it = String(d.itemType || d.mode || "FULL").toUpperCase();
                return (
                  ["1", "SEEN", "SEEN1", "SEEN_1", "SEEN_ALL", "FULL"].includes(
                    it,
                  ) || Boolean(d.seenPassage1 || d.passageOne || d.seen1)
                );
              })
              .map(
                (d) =>
                  d.seenPassage1 ||
                  d.passageOne ||
                  d.seen1 ||
                  (d.text || d.passage ? d : null),
              )
              .filter(Boolean),
          ];
          const getUnitLessonKey = (obj) => {
            const raw = [obj.unit, obj.lesson, obj.unitLesson, obj.title]
              .filter(Boolean)
              .join(" ");
            const uM = raw.match(/unit\s*[-:]?\s*(\d+)/i);
            const lM = raw.match(/lesson\s*[-:]?\s*(\d+)/i);
            return [uM ? Number(uM[1]) : 9999, lM ? Number(lM[1]) : 9999];
          };
          allP1.sort((a, b) => {
            const [uA, lA] = getUnitLessonKey(a);
            const [uB, lB] = getUnitLessonKey(b);
            return uA - uB || lA - lB;
          });
          allP1.forEach((pObj, pIdx) => {
            const pTag =
              [pObj.unit, pObj.lesson, pObj.unitLesson, pObj.title]
                .filter(Boolean)
                .join(", ") || `Seen Passage ${pIdx + 1}`;
            const rawMcqs =
              pObj.item1_mcq?.questions ||
              pObj.mcqQuestions ||
              pObj.questions ||
              [];
            const rawQas =
              pObj.item1_comprehension?.questions ||
              pObj.comprehensionQuestions ||
              [];
            allOut.push({
              chapterBanner: added === 0 ? sec.label : null,
              topicKey,
              isBoardEng1: true,
              passageHeading: `${pIdx + 1}. Read the passage and answer the questions A and B:`,
              passageMarks: "20",
              passageSubTitle: pTag,
              passageText: pObj.text || pObj.passage || "",
              boardMcqs: rawMcqs.map((q, qi) => ({
                letter: letters[qi] || String(qi + 1),
                question: q.question || q.q || "",
                options: (q.options || []).map(
                  (o, oi) => `(${romans[oi] || oi + 1}) ${o}`,
                ),
                ans:
                  q.correctAnswer ||
                  (Array.isArray(q.options) && q.correctIndex !== undefined
                    ? `(${romans[q.correctIndex]}) ${q.options[q.correctIndex]}`
                    : ""),
              })),
              boardQas: rawQas.map((q, qi) => ({
                letter: letters[qi] || String(qi + 1),
                question: q.question || q.q || "",
                ans: q.sampleAnswer || q.answer || "",
              })),
              qTitle: pTag,
              qBody: pObj.text || "",
              ans: "See Answers A & B below",
              exp: "",
            });
            added += 1;
          });
        } else if (sec.mode === "2") {
          const allP2 = [
            eng1Data.seenPassage2,
            ...engPartADocs
              .filter((d) => {
                const it = String(d.itemType || d.mode || "FULL").toUpperCase();
                return (
                  ["2", "FLOW", "FLOWCHART", "SEEN_ALL", "FULL"].includes(it) ||
                  Boolean(d.seenPassage2 || d.passageTwo || d.item2_flowChart)
                );
              })
              .map(
                (d) =>
                  d.seenPassage2 ||
                  d.passageTwo ||
                  (String(d.itemType) === "2" || d.item2_flowChart ? d : null),
              ),
          ].filter(Boolean);
          allP2.forEach((pObj, idx) => {
            const fc = pObj.item2_flowChart || pObj.flowChart || {};
            const ansArr = Array.isArray(fc.modelAnswers)
              ? fc.modelAnswers
              : Array.isArray(fc.answers)
                ? fc.answers
                : [];
            const box1 = String(
              fc.givenBox ||
                fc.box1 ||
                ansArr[0] ||
                "1. Consuming excessive fast food and sugary drinks",
            ).replace(/^1\.\s*/, "");
            allOut.push({
              chapterBanner: added === 0 ? sec.label : null,
              topicKey,
              isBoardEng1: true,
              isBoardFlowChart: true,
              passageSubTitle: [
                pObj.unit,
                pObj.lesson,
                pObj.unitLesson,
                pObj.title,
              ]
                .filter(Boolean)
                .join(", "),
              passageHeading: `${idx + 1}. Read the following text and make a flow chart:`,
              passageMarks: "1 x 5 = 5",
              passageText: pObj.text || pObj.passage || pObj.prompt || "",
              flowBox1: box1,
              flowAnswers: ansArr,
              qTitle: pObj.title || `Flow Chart ${idx + 1}`,
              qBody: pObj.text || "",
              ans: ansArr.join(" -> "),
              exp: "",
            });
            added += 1;
          });
        } else if (sec.mode === "3") {
          [
            eng1Data.seenPassage3,
            ...engPartADocs
              .filter(
                (d) =>
                  ["3", "SUMMARY", "SEEN_ALL", "FULL"].includes(
                    String(d.itemType || "FULL").toUpperCase(),
                  ) ||
                  d.seenPassage3 ||
                  d.passageThree,
              )
              .map(
                (d) =>
                  d.seenPassage3 ||
                  d.passageThree ||
                  (String(d.itemType) === "3" ? d : null),
              ),
          ]
            .filter(Boolean)
            .forEach((pObj, idx) => {
              allOut.push({
                chapterBanner: added === 0 ? sec.label : null,
                topicKey,
                isBoardEng1: true,
                isBoardSummary: true,
                passageSubTitle: [
                  pObj.unit,
                  pObj.lesson,
                  pObj.unitLesson,
                  pObj.title,
                ]
                  .filter(Boolean)
                  .join(", "),
                passageHeading: `${idx + 1}. Summarize the following text:`,
                passageMarks: "10",
                passageText: pObj.text || pObj.passage || "",
                ans:
                  pObj.item3_summary?.sampleSummary ||
                  pObj.sampleSummary ||
                  pObj.summary ||
                  pObj.sampleAnswer ||
                  pObj.answer ||
                  "Model Summary",
                qTitle: `Summary ${idx + 1}`,
                qBody: "",
                exp: "",
              });
              added += 1;
            });
        } else if (sec.mode === "4") {
          [
            eng1Data.item4_clozeWithClues,
            ...engPartADocs
              .filter(
                (d) =>
                  ["4", "FULL"].includes(
                    String(d.itemType || "FULL").toUpperCase(),
                  ) ||
                  d.item4_clozeWithClues ||
                  d.wordBox ||
                  d.clues,
              )
              .map((d) => {
                const s =
                  d.item4_clozeWithClues ||
                  d.clozeWithClues ||
                  (String(d.itemType) === "4" || d.wordBox || d.clues
                    ? d
                    : null);
                return s ? { ...d, ...s } : null;
              }),
          ]
            .filter(Boolean)
            .forEach((it, idx) => {
              const rawClues =
                it.wordBox ||
                it.word_box ||
                it.clues ||
                it.clueBox ||
                it.cluesList ||
                it.clueWords ||
                it.box ||
                it.wordBank ||
                it.givenWords ||
                it.boxWords ||
                it.words ||
                it.wordList ||
                it.options ||
                d?.wordBox ||
                d?.clues ||
                d?.words ||
                Object.values(it).find(
                  (v) =>
                    Array.isArray(v) &&
                    v.length >= 6 &&
                    v.length <= 16 &&
                    typeof v[0] === "string",
                ) ||
                "";
              const rc = Array.isArray(rawClues)
                ? rawClues
                : typeof rawClues === "string" && rawClues.trim()
                  ? rawClues
                      .split(/[,|\n\t]+/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                  : [];
              const ansPairs =
                it.answers && typeof it.answers === "object"
                  ? Object.entries(it.answers).map(([k, v]) => ({
                      k,
                      v: Array.isArray(v) ? v[0] : String(v),
                    }))
                  : [];
              let cluesArr = Array.isArray(rc)
                ? rc
                : typeof rc === "string"
                  ? rc
                      .split(/[,|\n]+/)
                      .map((w) => w.trim())
                      .filter(Boolean)
                  : [];
              if (!cluesArr.length && ansPairs.length)
                cluesArr = [...ansPairs.map((x) => x.v)].sort();
              allOut.push({
                chapterBanner: added === 0 ? sec.label : null,
                topicKey,
                isBoardEng1: true,
                isBoardCloze: true,
                passageSubTitle: [
                  it.board,
                  it.examBoard,
                  it.boardYear,
                  it.source,
                  it.year,
                  it.title,
                  it.lessonTitle &&
                  !/^lesson\s*1$/i.test(String(it.lessonTitle))
                    ? it.lessonTitle
                    : "",
                ]
                  .filter(Boolean)
                  .join(" • "),
                passageHeading: `${idx + 1}. Fill in the blanks with suitable words from the box:`,
                passageMarks: "0.5 x 10 = 5",
                wordBox: cluesArr,
                passageText: String(
                  it.passageTemplate || it.passage || it.text || "",
                ).replace(/\{\{([a-z])\}\}/gi, "($1) ________"),
                ansPairs,
                ans:
                  ansPairs.map((x) => `(${x.k}) ${x.v}`).join(" • ") ||
                  it.answer ||
                  "",
                qTitle: `Cloze ${idx + 1}`,
                qBody: "",
                exp: "",
              });
              added += 1;
            });
        } else if (sec.mode === "5") {
          [
            eng1Data.item5_clozeWithoutClues,
            ...engPartADocs
              .filter(
                (d) =>
                  ["5", "FULL"].includes(
                    String(d.itemType || "FULL").toUpperCase(),
                  ) || d.item5_clozeWithoutClues,
              )
              .map((d) => {
                const s =
                  d.item5_clozeWithoutClues ||
                  d.clozeWithoutClues ||
                  (String(d.itemType) === "5" ||
                  (d.passageTemplate && !d.wordBox)
                    ? d
                    : null);
                return s ? { ...d, ...s } : null;
              }),
          ]
            .filter(Boolean)
            .forEach((it, idx) => {
              const ansPairs =
                it.answers && typeof it.answers === "object"
                  ? Object.entries(it.answers).map(([k, v]) => ({
                      k,
                      v: Array.isArray(v) ? v[0] : String(v),
                    }))
                  : [];
              allOut.push({
                chapterBanner: added === 0 ? sec.label : null,
                topicKey,
                isBoardEng1: true,
                isBoardCloze: true,
                passageSubTitle: [
                  it.board,
                  it.examBoard,
                  it.boardYear,
                  it.source,
                  it.year,
                  it.title,
                  it.lessonTitle &&
                  !/^lesson\s*1$/i.test(String(it.lessonTitle))
                    ? it.lessonTitle
                    : "",
                ]
                  .filter(Boolean)
                  .join(" • "),
                passageHeading: `${idx + 1}. Fill in the blanks with appropriate word in each gap:`,
                passageMarks: "1 x 10 = 10",
                wordBox: [],
                passageText: String(
                  it.passageTemplate || it.passage || it.text || "",
                ).replace(/\{\{([a-z])\}\}/gi, "($1) ________"),
                ansPairs,
                ans:
                  ansPairs.map((x) => `(${x.k}) ${x.v}`).join(" • ") ||
                  it.answer ||
                  "",
                qTitle: `Cloze ${idx + 1}`,
                qBody: "",
                exp: "",
              });
              added += 1;
            });
        } else if (sec.mode === "6") {
          [
            eng1Data.item6_rearrange,
            ...engPartADocs
              .filter(
                (d) =>
                  ["6", "FULL"].includes(
                    String(d.itemType || "FULL").toUpperCase(),
                  ) ||
                  d.item6_rearrange ||
                  d.sentences,
              )
              .map((d) => {
                const s =
                  d.item6_rearrange ||
                  d.rearrange ||
                  (String(d.itemType) === "6" || d.sentences ? d : null);
                return s ? { ...d, ...s } : null;
              }),
          ]
            .filter(Boolean)
            .forEach((it, idx) => {
              const sents = Array.isArray(it.sentences)
                ? it.sentences.map((s, si) =>
                    typeof s === "string"
                      ? {
                          id:
                            ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"][
                              si
                            ] || String(si + 1),
                          text: s,
                        }
                      : s,
                  )
                : [];
              const ord = Array.isArray(it.correctOrder) ? it.correctOrder : [];
              allOut.push({
                chapterBanner: added === 0 ? sec.label : null,
                topicKey,
                isBoardEng1: true,
                isBoardRearrange: true,
                passageSubTitle: [
                  it.board,
                  it.examBoard,
                  it.boardYear,
                  it.source,
                  it.year,
                  it.title,
                  it.lessonTitle &&
                  !/^lesson\s*1$/i.test(String(it.lessonTitle))
                    ? it.lessonTitle
                    : "",
                ]
                  .filter(Boolean)
                  .join(" • "),
                passageHeading: `${idx + 1}. Rearrange the following sentences to make a coherent order:`,
                passageMarks: "10",
                sentences: sents,
                correctOrder: ord,
                ans: ord.map((x) => `(${x})`).join(" -> ") || it.answer || "",
                qTitle: `Rearrange ${idx + 1}`,
                qBody: "",
                exp: "",
              });
              added += 1;
            });
        }
        if (added === 0)
          add(
            `${sec.label} (Model Practice)`,
            "Practice exercise & model solution based on NCTB syllabus.",
            "Model Answer",
          );
      });
      return allOut;
    }
    if (
      (subKey === "eng2" ||
        /english\s*2nd|english\s*second/i.test(displayBookTitle)) &&
      (!hasValidSubId || subChaps.length === 0)
    ) {
      return (eng2Data.questions || []).map((q) => {
        const secLabel = `Q. ${q.qNo}: ${q.title}`;
        return {
          chapterBanner: secLabel,
          topicKey: "TOPIC::" + secLabel,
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
          exp: "পাঠ্যবইয়ের মূল ধারণা ও বোর্ড মানদণ্ড অনুযায়ী সমাধান ও ব্যাখ্যা।",
        };
      });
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
            "পাঠ্যবইয়ের মূল ধারণা ও বোর্ড মানদণ্ড অনুযায়ী সমাধান ও ব্যাখ্যা।";

        out.push({
          chapterBanner: isFirst ? chapName : null,
          topicKey: "TOPIC::" + String(chapName || "").trim(),
          qTitle: `${chapName} - CQ ${idx + 1}`,
          qBody: fullBody,
          ans: fullAns,
          exp:
            q.explanation ||
            "পাঠ্যবইয়ের মূল ধারণা ও বোর্ড মানদণ্ড অনুযায়ী সমাধান ও ব্যাখ্যা।",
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

  const topicCountsMap = new Map();
  entries.forEach((e) => {
    if (e.topicKey)
      topicCountsMap.set(e.topicKey, (topicCountsMap.get(e.topicKey) || 0) + 1);
  });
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
    const subjectQuizzes = quizzes.filter((qz) => subIds.has(qz.subjectId));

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
    if (
      subKey === "eng1" ||
      subKey === "eng2" ||
      /english/i.test(displayBookTitle)
    ) {
      entries.forEach((it, idx) => {
        const sec = String(it.chapterBanner || "").trim();
        if (!sec) return;
        const key = "TOPIC::" + sec;
        const existing = itemsMap.get(key);
        if (existing) existing.count += 1;
        else
          itemsMap.set(key, {
            id: key,
            label: sec,
            count:
              topicCountsMap.get(key) || topicCountsMap.get(it.topicKey) || 1,
            serial: idx + 1,
          });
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

  const numberedVisibleEntries = visibleEntries.map((it, idx) => ({
    ...it,
    bookNo: idx + 1,
  }));
  const ITEMS_PER_SPREAD = 6;
  const totalSpreads = Math.max(
    1,
    Math.ceil(numberedVisibleEntries.length / ITEMS_PER_SPREAD),
  );
  const safePage = Math.min(pageIndex, totalSpreads - 1);
  const spreadItems = numberedVisibleEntries.slice(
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

  const isAdminViewer = Boolean(
    (auth?.currentUser?.email &&
      String(auth.currentUser.email).toLowerCase() ===
        String(ADMIN_EMAIL || "").toLowerCase()) ||
    (typeof window !== "undefined" &&
      window.location.search.includes("adminPreview=1")),
  );

  const handleAdminDownloadPdf = async (mode) => {
    if (mode === "full" && selectedChap !== "ALL") {
      setSelectedChap("ALL");
      await new Promise((r) => setTimeout(r, 400));
    }
    const chapObj = sideNavItems.find((n) => n.id === selectedChap);
    const fileName =
      (mode === "full"
        ? displayBookTitle + " - Full Book (" + activeClassHeading + ")"
        : displayBookTitle + " - " + (chapObj ? chapObj.label : "Chapter")
      )
        .replace(/[\\/:*?"<>|]+/g, "-")
        .trim() + ".pdf";

    const toast = document.createElement("div");
    toast.style.cssText =
      "position:fixed;bottom:20px;right:20px;z-index:99999;background:#0f172a;color:#fff;padding:12px 18px;border-radius:12px;font-family:sans-serif;font-size:13px;font-weight:700;box-shadow:0 10px 25px rgba(0,0,0,0.3);border:1px solid #f59e0b;";
    toast.textContent = "PDF তৈরি হচ্ছে: 0%...";
    document.body.appendChild(toast);

    try {
      const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas-pro"),
      ]);
      const coverEl = document.querySelector(".mp-shelf-book");
      const pagesEl = Array.from(
        document.querySelectorAll(
          "main article, .space-y-2.5 sm:space-y-4 > article",
        ),
      );
      const rawTargets =
        pagesEl.length > 0
          ? pagesEl
          : Array.from(document.querySelectorAll("article"));
      const targets = coverEl ? [coverEl, ...rawTargets] : rawTargets;
      if (!targets.length) return;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "in",
        format: [8.25, 10.85],
        compress: true,
      });

      const BATCH = 4;
      for (let i = 0; i < targets.length; i += BATCH) {
        const end = Math.min(i + BATCH, targets.length);
        const pct = Math.min(100, Math.round((end / targets.length) * 100));
        toast.textContent = `PDF ডাউনলোড হচ্ছে: ${pct}% (${end} / ${targets.length} পাতা)`;
        const slice = targets.slice(i, end);
        const imgs = await Promise.all(
          slice.map((el) =>
            html2canvas(el, {
              scale: 1.35,
              useCORS: true,
              backgroundColor: "#fffef9",
              logging: false,
            }).then((cv) => cv.toDataURL("image/jpeg", 0.85)),
          ),
        );
        imgs.forEach((imgData, idx) => {
          if (i + idx > 0) pdf.addPage([8.25, 10.85], "portrait");
          pdf.addImage(imgData, "JPEG", 0, 0, 8.25, 10.85);
        });
      }

      toast.textContent = "PDF ডাউনলোড সম্পন্ন: 100%";
      pdf.save(fileName);
    } catch (err) {
      console.error("Direct PDF error:", err);
      alert("PDF তৈরি করতে সমস্যা হয়েছে: " + (err?.message || err));
    } finally {
      setTimeout(() => toast.remove(), 900);
    }
  };

  useEffect(() => {
    const ap = searchParams.get("autoPrint");
    if (!ap || !subChaps.length) return;
    const t = setTimeout(
      () => handleAdminDownloadPdf(ap === "full" ? "full" : "chapter"),
      700,
    );
    return () => clearTimeout(t);
  }, [subChaps.length]);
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
        @page { size: A4 portrait; margin: 10mm; } @media print { header, nav, aside, .no-print, footer { display: none !important; } body, div { background: #ffffff !important; padding-left: 0 !important; } article { break-after: page; box-shadow: none !important; border: 1px solid #cbd5e1 !important; max-width: 100% !important; } }
        .mp-guide-spread-flip {
          animation: mpGuidePageFlip 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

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
                {numberedVisibleEntries.length}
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
            const PER_PAGE = 14;
            const getItemWeight = (it) => {
              const qLen = String(it.qBody || it.qTitle || "").length;
              const expLen = String(it.exp || "").length;
              const ansLen = String(it.ans || "").length;
              return (
                3.4 +
                Math.ceil(qLen / 46) * 0.9 +
                Math.ceil((expLen + ansLen) / 54) * 0.85
              );
            };
            const pages = [];
            let curPage = [];
            let curWeight = 0;
            for (let i = 0; i < numberedVisibleEntries.length; i++) {
              const entry = numberedVisibleEntries[i];
              const w = getItemWeight(entry);
              const isEng1 = Boolean(entry.isBoardEng1);
              if (
                curPage.length > 0 &&
                (isEng1 !== Boolean(curPage[0]?.isBoardEng1) ||
                  (!isEng1 && (curWeight + w > 128 || curPage.length >= 22)))
              ) {
                pages.push(curPage);
                curPage = [];
                curWeight = 0;
              }
              curPage.push(entry);
              curWeight += w;
              if (isEng1) {
                const engCap = curPage[0]?.boardMcqs?.length
                  ? 1
                  : curPage[0]?.isBoardCloze || curPage[0]?.isBoardRearrange
                    ? 3
                    : 2;
                if (curPage.length >= engCap) {
                  pages.push(curPage);
                  curPage = [];
                  curWeight = 0;
                }
              }
            }
            if (curPage.length > 0) pages.push(curPage);
            const activeNav = sideNavItems.find((n) => n.id === selectedChap);
            const hasIndexPg =
              selectedChap === "ALL" &&
              pages.length > 0 &&
              sideNavItems.length > 0;
            const pgOffset = hasIndexPg ? 2 : 0;
            const totalBookPages = pages.length + pgOffset;
            return (
              <div className="space-y-2.5 sm:space-y-4">
                <BookReaderFrontCover
                  displayBookTitle={displayBookTitle}
                  activeClassHeading={
                    /english|bangla|ict/i.test(displayBookTitle) ||
                    subKey === "eng1" ||
                    subKey === "eng2"
                      ? String(activeClassHeading)
                          .replace(/\s*\([^)]*\)/g, " শ্রেণি")
                          .trim()
                      : activeClassHeading
                  }
                  sideNavItems={sideNavItems}
                  totalQuestions={
                    sideNavItems.length || numberedVisibleEntries.length
                  }
                />
                {hasIndexPg && (
                  <article
                    style={{
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.08)",
                    }}
                    className="relative mx-auto flex min-h-0 w-full max-w-[8.25in] flex-col justify-between overflow-x-hidden border border-stone-300 bg-[#fffef9] px-3.5 py-4 font-serif break-words text-slate-900 sm:min-h-[10.85in] sm:px-11 sm:py-9"
                  >
                    <div className="my-auto px-4 py-10 text-center sm:px-8">
                      <div className="mb-5 inline-flex items-center justify-center rounded-2xl bg-slate-900 px-6 py-3 shadow-md">
                        <MedhaPulseLogo size="lg" subtitle="" />
                      </div>
                      <div>
                        <span className="inline-block rounded-full border border-amber-400 bg-amber-100/90 px-4 py-1 font-sans text-[11px] font-extrabold tracking-[0.22em] text-amber-950 uppercase">
                          {/english/i.test(displayBookTitle) ||
                          subKey === "eng1" ||
                          subKey === "eng2"
                            ? "HSC (CLASS 11–12)"
                            : activeClassHeading}
                        </span>
                      </div>
                      <h1 className="mt-4 text-[28px] leading-tight font-bold tracking-tight text-slate-950 sm:text-[34px]">
                        {displayBookTitle}
                      </h1>
                      <p className="mx-auto mt-2 max-w-md font-sans text-[12.5px] font-semibold text-slate-600">
                        Board Standard Complete Guide Book
                      </p>
                      <div className="mx-auto my-8 h-[1.5px] w-40 bg-slate-800/40" />
                      <div className="mx-auto inline-block rounded-xl border border-slate-300 bg-white px-8 py-5 shadow-xs">
                        <div className="font-sans text-[11px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                          Written &amp; Edited By
                        </div>
                        <div className="mt-1 text-[24px] font-bold tracking-wide text-indigo-950 sm:text-[28px]">
                          Medha Sir
                        </div>
                        <div className="mt-1 font-sans text-[12px] font-semibold text-slate-600">
                          Senior Academic Author &amp; Mentor, Medhapulse
                        </div>
                      </div>
                      <div className="mt-10 space-y-1 font-sans text-[12px] text-slate-700">
                        <div className="font-extrabold tracking-wider text-slate-950 uppercase">
                          Medhapulse Press
                        </div>
                        <div>Dhaka, Bangladesh</div>
                      </div>
                    </div>
                    <footer className="flex items-center justify-between border-t border-stone-300 pt-2.5 font-sans text-[10.5px] font-semibold text-slate-500">
                      <span>
                        &copy; Medhapulse Press &bull; All Rights Reserved
                      </span>
                      <span className="rounded bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-950">
                        Page 1 of {totalBookPages} &bull; Title &amp; Author
                      </span>
                    </footer>
                  </article>
                )}

                {selectedChap === "ALL" &&
                  pages.length > 0 &&
                  sideNavItems.length > 0 && (
                    <article
                      style={{
                        boxShadow: "0 4px 16px rgba(15, 23, 42, 0.08)",
                      }}
                      className="relative mx-auto flex min-h-0 w-full max-w-[8.25in] flex-col justify-between overflow-x-hidden border border-stone-300 bg-[#fffef9] px-3.5 py-4 font-serif break-words text-slate-900 sm:min-h-[10.85in] sm:px-11 sm:py-9"
                    >
                      <div>
                        <header className="mb-2.5 border-b-2 border-slate-900 pb-1.5 sm:mb-4 sm:pb-2">
                          <div className="flex items-center justify-between text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                            <span>
                              Medhapulse Guide Series &bull;{" "}
                              {/english|bangla|ict/i.test(displayBookTitle) ||
                              subKey === "eng1" ||
                              subKey === "eng2"
                                ? String(activeClassHeading)
                                    .replace(/\s*\([^)]*\)/g, " শ্রেণি")
                                    .trim()
                                : activeClassHeading}
                            </span>
                            <span>{displayBookTitle}</span>
                          </div>
                        </header>
                        <div className="mb-5 border-y-2 border-slate-900 bg-amber-50/70 py-3 text-center">
                          <div className="font-sans text-[11px] font-extrabold tracking-[0.2em] text-amber-900 uppercase">
                            Table of Contents
                          </div>
                          <h2 className="mt-0.5 text-[22px] font-bold tracking-wide text-slate-950">
                            {/english/i.test(displayBookTitle) ||
                            subKey === "eng1" ||
                            subKey === "eng2"
                              ? "INDEX"
                              : "সূচিপত্র (INDEX)"}
                          </h2>
                        </div>
                        <table className="w-full border-collapse border border-slate-800 text-[13.5px]">
                          <thead>
                            <tr className="bg-slate-900 font-sans text-[11.5px] font-bold tracking-wider text-white uppercase">
                              <th className="w-14 border border-slate-700 px-2.5 py-2.5 text-center">
                                ক্রমিক
                              </th>
                              <th className="border border-slate-700 px-3.5 py-2.5 text-left">
                                অধ্যায় / টপিকের নাম (Chapter / Topic)
                              </th>
                              <th className="w-24 border border-slate-700 px-2.5 py-2.5 text-center">
                                প্রশ্ন
                              </th>
                              <th className="w-28 border border-slate-700 px-2.5 py-2.5 text-center">
                                পৃষ্ঠা নং
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {sideNavItems.map((nav, ni) => {
                              const startIdx = pages.findIndex((pg) =>
                                pg.some(
                                  (x) =>
                                    x.topicKey === nav.id ||
                                    x.chapId === nav.id,
                                ),
                              );
                              let endIdx = -1;
                              for (let k = pages.length - 1; k >= 0; k--) {
                                if (
                                  pages[k].some(
                                    (x) =>
                                      x.topicKey === nav.id ||
                                      x.chapId === nav.id,
                                  )
                                ) {
                                  endIdx = k;
                                  break;
                                }
                              }
                              const startPg =
                                startIdx >= 0
                                  ? startIdx + 1 + pgOffset
                                  : 1 + pgOffset;
                              const endPg =
                                endIdx >= 0 ? endIdx + 1 + pgOffset : startPg;
                              const pgRange =
                                startPg === endPg
                                  ? String(startPg).padStart(2, "0")
                                  : `${String(startPg).padStart(2, "0")} – ${String(endPg).padStart(2, "0")}`;
                              return (
                                <tr
                                  key={nav.key}
                                  onClick={() =>
                                    document
                                      .getElementById(`book-page-${startPg}`)
                                      ?.scrollIntoView({ behavior: "smooth" })
                                  }
                                  className="cursor-pointer transition-colors odd:bg-white even:bg-amber-50/35 hover:bg-amber-100/70"
                                >
                                  <td className="border border-slate-300 px-2.5 py-2.5 text-center font-mono font-bold text-slate-700">
                                    {String(ni + 1).padStart(2, "0")}
                                  </td>
                                  <td className="border border-slate-300 px-3.5 py-2.5 font-semibold text-slate-950">
                                    {nav.label.replace(/^\d+\.\s*/, "")}
                                  </td>
                                  <td className="border border-slate-300 px-2.5 py-2.5 text-center font-mono text-[12.5px] font-semibold text-slate-700">
                                    {nav.count}
                                  </td>
                                  <td className="border border-slate-300 px-2.5 py-2.5 text-center font-mono font-bold text-indigo-900">
                                    {pgRange}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      <footer className="mt-3 flex items-center justify-between border-t border-stone-300 pt-2 font-sans text-[10.5px] font-semibold text-slate-500 sm:mt-5">
                        <span>Medhapulse Press &bull; Dhaka, Bangladesh</span>
                        <span className="rounded bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-950">
                          Page 2 of {totalBookPages} &bull;{" "}
                          {/english/i.test(displayBookTitle) ||
                          subKey === "eng1" ||
                          subKey === "eng2"
                            ? "Index"
                            : "সূচিপত্র (Index)"}
                        </span>
                      </footer>
                    </article>
                  )}
                {pages.map((pageItems, pIdx) => (
                  <article
                    id={`book-page-${pIdx + 1 + pgOffset}`}
                    key={pIdx}
                    style={{
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.08)",
                    }}
                    className="relative mx-auto flex min-h-0 w-full max-w-[8.25in] flex-col justify-between overflow-x-hidden border border-stone-300 bg-[#fffef9] px-3.5 py-4 font-serif break-words text-slate-900 sm:min-h-[10.85in] sm:px-11 sm:py-9"
                  >
                    <div>
                      <header className="mb-3 border-b-2 border-slate-900 pb-2">
                        <div className="flex items-center justify-between text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                          <span>
                            Medhapulse Guide Series &bull;{" "}
                            {/english|bangla|ict/i.test(displayBookTitle) ||
                            subKey === "eng1" ||
                            subKey === "eng2"
                              ? String(activeClassHeading)
                                  .replace(/\s*\([^)]*\)/g, " শ্রেণি")
                                  .trim()
                              : activeClassHeading}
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
                      <div
                        className={
                          pageItems.some((it) => it.isBoardEng1)
                            ? "block"
                            : "block"
                        }
                      >
                        {pageItems.some((it) => it.isBoardEng1) ? (
                          <div className="space-y-2.5 divide-y divide-stone-300/80 font-serif text-slate-950 sm:space-y-4">
                            {pageItems.map((item, bIdx) => (
                              <div
                                key={bIdx}
                                className={
                                  bIdx > 0 ? "space-y-3.5 pt-5" : "space-y-3.5"
                                }
                              >
                                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[14.5px] font-bold">
                                  <span>{item.passageHeading}</span>
                                  <span className="flex shrink-0 items-center gap-2 font-serif whitespace-nowrap italic">
                                    {item.passageSubTitle && (
                                      <span className="rounded bg-amber-100 px-2 py-0.5 font-sans text-[11px] font-bold text-amber-950 not-italic">
                                        [
                                        {String(item.passageSubTitle)
                                          .replace(
                                            /\s*\(?Model\s*Set[^)]*\)?/gi,
                                            "",
                                          )
                                          .trim()}
                                        ]
                                      </span>
                                    )}
                                    <span className="shrink-0 whitespace-nowrap">
                                      {item.passageMarks}
                                    </span>
                                  </span>
                                </div>
                                {item.passageText && !item.isBoardCloze && (
                                  <p className="text-justify text-[14.25px] leading-[1.82] tracking-[0.004em] text-slate-900">
                                    {renderMathText(item.passageText)}
                                  </p>
                                )}
                                {Array.isArray(item.boardMcqs) &&
                                  item.boardMcqs.length > 0 && (
                                    <div className="space-y-2.5 pt-1">
                                      <div className="flex items-baseline justify-between gap-2 text-[14px] font-bold">
                                        <span>
                                          A. Choose the correct answer from the
                                          alternatives:
                                        </span>
                                        <span className="font-serif italic">
                                          0.5 x {item.boardMcqs.length} ={" "}
                                          {(
                                            0.5 * item.boardMcqs.length
                                          ).toFixed(
                                            item.boardMcqs.length % 2 === 0
                                              ? 0
                                              : 1,
                                          )}
                                        </span>
                                      </div>
                                      <div className="space-y-2.5 pl-1">
                                        {item.boardMcqs.map((mq, mi) => (
                                          <div key={mi} className="space-y-1">
                                            <div className="text-[13.5px] font-bold">
                                              ({mq.letter}){" "}
                                              {renderMathText(mq.question)}
                                            </div>
                                            <div className="grid grid-cols-1 gap-x-6 gap-y-1 pl-4 text-[13px] sm:grid-cols-2">
                                              {mq.options.map((op, oi) => (
                                                <div
                                                  key={oi}
                                                  className="flex items-center gap-1.5"
                                                >
                                                  <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-slate-500" />
                                                  <span>
                                                    {renderMathText(op)}
                                                  </span>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                      <div className="rounded-md bg-emerald-50/85 px-3 py-2 font-sans text-[12px] text-emerald-950">
                                        <strong className="text-emerald-800">
                                          Answer (A):{" "}
                                        </strong>
                                        {item.boardMcqs
                                          .map(
                                            (mq) => `(${mq.letter}) ${mq.ans}`,
                                          )
                                          .join("  •  ")}
                                      </div>
                                    </div>
                                  )}
                                {Array.isArray(item.boardQas) &&
                                  item.boardQas.length > 0 && (
                                    <div className="space-y-2.5 pt-2">
                                      <div className="flex items-baseline justify-between gap-2 text-[14px] font-bold">
                                        <span>
                                          B. Answer the following questions:
                                        </span>
                                        <span className="font-serif italic">
                                          3 x {item.boardQas.length} ={" "}
                                          {3 * item.boardQas.length}
                                        </span>
                                      </div>
                                      <div className="space-y-2 pl-1">
                                        {item.boardQas.map((qa, qi) => (
                                          <div key={qi} className="space-y-1">
                                            <div className="text-[13.5px] font-bold">
                                              ({qa.letter}){" "}
                                              {renderMathText(qa.question)}
                                            </div>
                                            {qa.ans && (
                                              <div className="rounded-md bg-emerald-50/85 px-3 py-1.5 font-sans text-[12px] text-emerald-950">
                                                <strong className="text-emerald-800">
                                                  Sample Answer:{" "}
                                                </strong>
                                                {renderMathText(qa.ans)}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                {item.isBoardFlowChart && (
                                  <div className="space-y-4 pt-1">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                      <div className="flex min-h-[60px] items-center rounded-[2px] border-[1.5px] border-slate-900 bg-white px-3.5 py-2.5 text-[13px] font-bold text-slate-950">
                                        1. {renderMathText(item.flowBox1)}
                                      </div>
                                      {[2, 3, 4, 5, 6].map((n) => (
                                        <div
                                          key={n}
                                          className="flex min-h-[60px] items-center rounded-[2px] border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] text-slate-400"
                                        >
                                          {n}.
                                        </div>
                                      ))}
                                    </div>
                                    <div className="rounded-xl border border-slate-300 bg-slate-50/80 p-3.5 text-[13px]">
                                      <div className="mb-1.5 font-sans text-[11px] font-extrabold text-emerald-800 uppercase">
                                        &#10003; Answer:
                                      </div>
                                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                        {[0, 1, 2, 3, 4, 5].map((fi) => {
                                          const txt =
                                            fi === 0
                                              ? item.flowBox1
                                              : item.flowAnswers?.[fi] ||
                                                item.flowAnswers?.[fi - 1] ||
                                                "";
                                          if (!txt) return null;
                                          return (
                                            <div
                                              key={fi}
                                              className="rounded border border-emerald-200 bg-white px-2.5 py-1.5 text-[12.5px]"
                                            >
                                              <strong>{fi + 1}.</strong>{" "}
                                              {renderMathText(
                                                String(txt).replace(
                                                  /^[1-6]\.\s*/,
                                                  "",
                                                ),
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {item.isBoardSummary && (
                                  <div className="space-y-4 pt-1">
                                    <div className="rounded-xl border border-slate-300 bg-slate-50/80 p-3.5 text-[13.5px] leading-[1.75]">
                                      <div className="mb-1.5 font-sans text-[11px] font-extrabold text-emerald-800 uppercase">
                                        &#10003; Answer:
                                      </div>
                                      <p className="text-justify">
                                        {renderMathText(item.ans)}
                                      </p>
                                    </div>
                                  </div>
                                )}
                                {item.isBoardCloze && (
                                  <div className="space-y-4 pt-1">
                                    {Array.isArray(item.wordBox) &&
                                      item.wordBox.length > 0 && (
                                        <table className="w-full table-fixed border-collapse border-[1.5px] border-slate-900 bg-white text-center font-serif text-[13px] font-bold text-slate-950">
                                          <tbody>
                                            {[
                                              item.wordBox.slice(
                                                0,
                                                Math.ceil(
                                                  item.wordBox.length / 2,
                                                ),
                                              ),
                                              item.wordBox.slice(
                                                Math.ceil(
                                                  item.wordBox.length / 2,
                                                ),
                                              ),
                                            ]
                                              .filter((r) => r.length > 0)
                                              .map((rowWords, rIdx) => (
                                                <tr key={rIdx}>
                                                  {rowWords.map((w, wi) => (
                                                    <td
                                                      key={wi}
                                                      className="border border-slate-700 px-2 py-2 break-words"
                                                    >
                                                      {renderMathText(
                                                        String(w),
                                                      )}
                                                    </td>
                                                  ))}
                                                </tr>
                                              ))}
                                          </tbody>
                                        </table>
                                      )}
                                    {item.passageText && (
                                      <p className="text-justify text-[14.25px] leading-[1.95] text-slate-900">
                                        {renderMathText(item.passageText)}
                                      </p>
                                    )}
                                    {item.ans && (
                                      <div className="rounded-xl border border-slate-300 bg-slate-50/80 p-3.5 text-[13px]">
                                        <span className="mr-2 font-sans text-[11px] font-extrabold text-emerald-800 uppercase">
                                          &#10003; Answer:
                                        </span>
                                        {[...(item.ansPairs || [])]
                                          .sort((x, y) =>
                                            String(x.k).localeCompare(
                                              String(y.k),
                                            ),
                                          )
                                          .map((ap, ai) => (
                                            <span
                                              key={ai}
                                              className="mr-3 inline-block"
                                            >
                                              <strong>({ap.k})</strong>{" "}
                                              {renderMathText(ap.v)}
                                            </span>
                                          ))}
                                      </div>
                                    )}
                                  </div>
                                )}
                                {item.isBoardRearrange && (
                                  <div className="space-y-4 pt-1">
                                    <div className="space-y-1.5 text-justify text-[13.75px] leading-[1.7]">
                                      {(item.sentences || []).map((st, si) => (
                                        <div key={si}>
                                          <strong>({st.id})</strong>{" "}
                                          {renderMathText(st.text)}
                                        </div>
                                      ))}
                                    </div>
                                    <div className="overflow-hidden rounded-[2px] border border-slate-800 bg-white font-mono text-[13px]">
                                      <div className="grid grid-cols-10 divide-x divide-slate-500 border-b border-slate-500 bg-slate-50 text-center font-bold">
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
                                          (n) => (
                                            <div key={n} className="py-1.5">
                                              {n}
                                            </div>
                                          ),
                                        )}
                                      </div>
                                      <div className="grid grid-cols-10 divide-x divide-slate-500">
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
                                          (n) => (
                                            <div
                                              key={n}
                                              className="h-8 bg-white"
                                            />
                                          ),
                                        )}
                                      </div>
                                    </div>
                                    {item.ans && (
                                      <div className="rounded-xl border border-slate-300 bg-slate-50/80 p-3.5 text-[13px]">
                                        &#10003; Answer:{" "}
                                        <strong>{item.ans}</strong>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {(() => {
                              const bands = [];
                              let curBand = { banner: null, items: [] };
                              pageItems.forEach((it, idx) => {
                                if (
                                  selectedChap === "ALL" &&
                                  it.chapterBanner &&
                                  idx > 0
                                ) {
                                  if (curBand.items.length > 0)
                                    bands.push(curBand);
                                  curBand = {
                                    banner: it.chapterBanner,
                                    items: [it],
                                  };
                                } else {
                                  curBand.items.push(it);
                                }
                              });
                              if (curBand.items.length > 0) bands.push(curBand);
                              return bands.map((band, bndIdx) => {
                                const mid = Math.ceil(band.items.length / 2);
                                const cols = [
                                  band.items.slice(0, mid),
                                  band.items.slice(mid),
                                ];
                                return (
                                  <div key={bndIdx} className="space-y-3">
                                    {band.banner && (
                                      <div
                                        style={{
                                          background:
                                            "linear-gradient(110deg, #dc2626 0%, #1d4ed8 52%, #facc15 100%)",
                                        }}
                                        className="-mx-4 my-2 flex items-center justify-between border-y-2 border-amber-300 px-4 py-3 font-sans shadow-md sm:-mx-8 sm:px-8"
                                      >
                                        <div className="flex items-center gap-3">
                                          <div className="shrink-0">
                                            <MedhaPulseLogo
                                              size="md"
                                              subtitle=""
                                            />
                                          </div>
                                          <span className="text-[15px] leading-snug font-semibold tracking-wide text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] sm:text-[17px]">
                                            {band.banner}
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                                      {cols.map((colItems, colIdx) => (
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
                                              item.bookNo ||
                                              pIdx * PER_PAGE + idx + 1;
                                            const rawBody = String(
                                              item.qBody || "",
                                            );
                                            const nlIdx = rawBody.indexOf("\n");
                                            const qLine =
                                              nlIdx !== -1
                                                ? rawBody.slice(0, nlIdx).trim()
                                                : rawBody.trim();
                                            const fallbackOpts =
                                              nlIdx !== -1
                                                ? rawBody
                                                    .slice(nlIdx + 1)
                                                    .trim()
                                                : "";
                                            const optsArr =
                                              Array.isArray(item.optionsList) &&
                                              item.optionsList.length > 0
                                                ? item.optionsList
                                                : null;
                                            return (
                                              <div
                                                key={globalNo}
                                                className="py-1.5 first:pt-0.5 last:pb-0.5"
                                              >
                                                <div className="text-[14px] leading-snug font-semibold break-words text-slate-950 sm:text-[13.5px]">
                                                  {globalNo}.{" "}
                                                  {renderMathText(
                                                    qLine || item.qTitle,
                                                  )}
                                                </div>
                                                {optsArr ? (
                                                  <div className="mt-1.5 grid grid-cols-2 gap-x-2.5 gap-y-1 text-[12.5px] leading-snug break-words text-slate-800 sm:gap-x-3 sm:gap-y-0.5 sm:leading-tight">
                                                    {optsArr.map(
                                                      (optStr, oi) => (
                                                        <div
                                                          key={oi}
                                                          className="pr-1"
                                                        >
                                                          {renderMathText(
                                                            optStr,
                                                          )}
                                                        </div>
                                                      ),
                                                    )}
                                                  </div>
                                                ) : fallbackOpts ? (
                                                  <p className="mt-1.5 text-[13px] leading-relaxed whitespace-pre-line text-slate-800">
                                                    {renderMathText(
                                                      fallbackOpts,
                                                    )}
                                                  </p>
                                                ) : null}
                                                <div className="mt-1.5 rounded-md bg-emerald-50/85 px-2.5 py-1 font-sans">
                                                  <div className="text-[12px] font-semibold text-emerald-950">
                                                    <span className="text-emerald-800">
                                                      সঠিক উত্তর:{" "}
                                                    </span>
                                                    {renderMathText(
                                                      item.ans || "—",
                                                    )}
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
                                      ))}
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        )}
                      </div>
                    </div>
                    <footer className="mt-4 flex items-center justify-between border-t border-amber-200/80 pt-2.5 font-sans text-[11px] font-bold text-slate-700">
                      <span className="rounded bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-950">
                        Page {pIdx + 1 + pgOffset} of {totalBookPages} &bull;
                        Total Questions: {numberedVisibleEntries.length}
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
