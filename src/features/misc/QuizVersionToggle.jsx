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
    <div className="join border-primary/25 bg-base-100 rounded-full border p-0.5 shadow-xs">
      <button
        type="button"
        onClick={() => setVersion && setVersion("bn")}
        className={`btn btn-xs join-item rounded-full border-0 px-3 font-semibold ${
          version === "bn" ? "btn-primary text-white" : "btn-ghost text-primary"
        }`}
      >
        🇧🇩 বাংলা
      </button>
      <button
        type="button"
        onClick={() => setVersion && setVersion("en")}
        className={`btn btn-xs join-item rounded-full border-0 px-3 font-semibold ${
          version === "en" ? "btn-primary text-white" : "btn-ghost text-primary"
        }`}
      >
        🇬🇧 English
      </button>
    </div>
  );
}
