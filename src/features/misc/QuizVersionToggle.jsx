import React from "react";

export function getLocalizedQuestion(q, version = "bn") {
  if (!q) return { questionText: "", optionsList: [], explanationText: "" };
  const isEn = String(version).toLowerCase().startsWith("en");
  const questionText = isEn
    ? q.questionEn || q.question_en || q.englishQuestion || q.question || ""
    : q.question || q.questionBn || "";
  const rawOptionsEn =
    q.optionsEn || q.options_en || q.englishOptions || q.options || [];
  const rawOptionsBn = q.options || q.optionsBn || [];
  const optionsList =
    isEn && Array.isArray(rawOptionsEn) && rawOptionsEn.length > 0
      ? rawOptionsEn
      : rawOptionsBn;
  const explanationText = isEn
    ? q.explanationEn || q.explanation_en || q.explanation || ""
    : q.explanation || q.explanationBn || "";
  return { questionText, optionsList, explanationText };
}

export default function QuizVersionToggle({ version = "bn", setVersion }) {
  return (
    <div className="inline-flex items-center overflow-hidden -[#000080] p-0.5 rounded-none shadow-none border-0 bg-transparent">
      <button
        type="button"
        onClick={() => setVersion && setVersion("bn")}
        className={
          "cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition " +
          (version === "bn"
            ? "   -200   shadow-none"
            : " ")
        }
      >
        🇧🇩 বাংলা
      </button>
      <button
        type="button"
        onClick={() => setVersion && setVersion("en")}
        className={
          "cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition " +
          (version === "en"
            ? "   -200   shadow-none"
            : " ")
        }
      >
        🇬🇧 English
      </button>
    </div>
  );
}
