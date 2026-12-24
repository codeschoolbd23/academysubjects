import React, { useState, useEffect } from "react";

export default function GrammarQuestionCard({
  question,
  isSubmitted = false,
  onAnswerChange,
}) {
  const isChecked = isSubmitted;
  const [answers, setAnswers] = useState({});
  const initPara =
    question.qNo === 8 || question.qNo === 12 ? question.passage || "" : "";
  const [paragraphText, setParagraphText] = useState(initPara);
  useEffect(() => {
    setAnswers({});
    setParagraphText(
      question.qNo === 8 || question.qNo === 12 ? question.passage || "" : "",
    );
  }, [question]);

  const handleInput = (key, val) => {
    setAnswers((prev) => {
      const next = { ...prev, [key]: val };
      if (onAnswerChange) onAnswerChange(question.qNo, next);
      return next;
    });
  };

  // ইনলাইন প্যাসেজ রেন্ডারার (Q1, Q2, Q4, Q6, Q7 এর জন্য)
  const renderInlinePassage = () => {
    const raw = question.passage || question.passageTemplate || "";
    const parts = raw.split(/(\{\{[a-z](?:\|[^}]*)?\}\})/g);
    return (
      <div className="text-justify font-serif text-[15px] leading-8 text-slate-900">
        {parts.map((part, index) => {
          const match = part.match(/^\{\{([a-z])(?:\|([^}]*))?\}\}$/);
          if (!match) return <span key={index}>{part}</span>;
          const key = match[1];
          const hint = match[2];
          return (
            <span
              key={key + index}
              className="mx-1 inline-block font-mono text-sm font-bold text-slate-800"
            >
              ({key}) ________{" "}
              {hint ? (
                <span className="font-serif text-xs font-normal text-slate-600 italic">
                  ({hint})
                </span>
              ) : null}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-3 pb-4">
      {/* Question Header (হুবহু প্রশ্নপত্রের মতো) */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-2.5 font-serif text-slate-900">
          <span className="text-base font-bold">{question.qNo}.</span>
          <h3 className="text-base leading-snug font-semibold">
            {question.title}
          </h3>
        </div>
        <span className="shrink-0 font-serif text-sm font-bold text-slate-800 italic">
          {question.marksLabel}
        </span>
      </div>

      {/* Word Box (যদি Q2 হয়) */}
      {question.wordBox && (
        <div className="grid grid-cols-2 border border-slate-800 text-center font-serif text-sm sm:grid-cols-5">
          {question.wordBox.map((word, i) => (
            <span
              key={i}
              className="border border-slate-400 px-2 py-1.5 font-medium"
            >
              {word}
            </span>
          ))}
        </div>
      )}

      {/* Body অনুযায়ী রেন্ডারিং */}
      {(question.type === "inline_passage" ||
        question.type === "box_inline_passage") && (
        <div className="space-y-3">
          {renderInlinePassage()}
          <div className="pt-1.5">
            <div className="mb-1.5 font-sans text-xs font-bold text-slate-700">
              Answer to Question No. {question.qNo}:
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"].map((k) => {
                const userVal = answers[k] || "";
                const validList = question.answers?.[k] || [];
                const isCorrect =
                  isChecked &&
                  validList.some(
                    (ans) =>
                      ans.toLowerCase().trim() === userVal.toLowerCase().trim(),
                  );
                return (
                  <div key={k} className="space-y-0.5 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-600">
                        ({k})
                      </span>
                      <input
                        type="text"
                        disabled={isChecked}
                        value={userVal}
                        onChange={(e) => handleInput(k, e.target.value)}
                        placeholder=""
                        className={`w-full border-b px-1.5 py-1 text-xs outline-none ${
                          !isChecked
                            ? "border-slate-400 bg-transparent focus:border-slate-950"
                            : isCorrect
                              ? "border-emerald-600 bg-emerald-50 font-bold text-emerald-900"
                              : "border-rose-500 bg-rose-50 text-rose-900"
                        }`}
                      />
                    </div>
                    {isChecked && !isCorrect && validList[0] && (
                      <div className="pl-6 font-mono text-[11px] font-bold text-emerald-700">
                        Ans: {validList[0]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sentence List (Q3 Completing & Q10 Transformation) */}
      {question.type === "sentence_list" && (
        <div className="space-y-3 font-serif">
          {question.items.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <p className="text-sm text-slate-800">
                <span className="mr-1.5 font-bold">({item.id})</span>
                {item.prompt}
              </p>
              <input
                type="text"
                disabled={isChecked}
                value={answers[item.id] || ""}
                onChange={(e) => handleInput(item.id, e.target.value)}
                placeholder="Write your answer..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-sans text-sm outline-none focus:border-slate-900"
              />
              {isChecked && (
                <p className="border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-sans text-xs text-emerald-800">
                  <strong>
                    {(answers[item.id] || "")
                      .trim()
                      .split(/\s+/)
                      .filter((w) => /[a-zA-Z]{2,}/.test(w)).length >= 2
                      ? "Accepted (Meaningful) &bull; Sample:"
                      : "Sample Ans:"}
                  </strong>{" "}
                  {item.sampleAnswer}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Synonym & Antonym (Q8) */}
      {question.type === "synonym_antonym" && (
        <div className="space-y-4">
          <p className="text-justify font-serif text-[15px] leading-relaxed text-slate-800">
            {question.passage}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {question.items.map((item) => {
              const val = answers[item.id] || "";
              const isCorrect =
                isChecked &&
                item.answers.some(
                  (a) => a.toLowerCase() === val.toLowerCase().trim(),
                );

              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-2 text-sm"
                >
                  <span className="w-6 font-mono text-xs font-bold">
                    ({item.id})
                  </span>
                  <span className="w-28 truncate font-serif font-medium">
                    {item.word}{" "}
                    <span className="text-xs text-slate-500">
                      ({item.direction})
                    </span>
                  </span>
                  <input
                    type="text"
                    disabled={isChecked}
                    value={val}
                    onChange={(e) => handleInput(item.id, e.target.value)}
                    className={`flex-1 rounded-md border px-2.5 py-1 outline-none ${
                      !isChecked
                        ? "border-slate-300"
                        : isCorrect
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-rose-500 bg-rose-50"
                    }`}
                  />
                  {isChecked && !isCorrect && item.answers?.[0] && (
                    <span className="font-mono text-xs font-bold text-emerald-700">
                      Ans: {item.answers[0]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Paragraph Rewrite (Q5 Narration & Q9 Punctuation) */}
      {question.type === "paragraph_rewrite" && (
        <div className="space-y-3">
          <p className="text-justify font-serif text-[15px] leading-relaxed text-slate-800">
            {question.passage}
          </p>
          <textarea
            rows={4}
            disabled={isChecked}
            value={paragraphText}
            onChange={(e) => {
              setParagraphText(e.target.value);
              if (onAnswerChange) onAnswerChange(question.qNo, e.target.value);
            }}
            placeholder="Rewrite the passage here..."
            className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-slate-900"
          />
          {isChecked && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <strong className="mb-1 block">Correct Answer:</strong>
              {question.sampleAnswer}
            </div>
          )}
        </div>
      )}

      {![
        "inline_passage",
        "box_inline_passage",
        "sentence_list",
        "synonym_antonym",
        "paragraph_rewrite",
      ].includes(question.type) && (
        <div className="space-y-2.5">
          {question.passage && (
            <p className="text-justify font-serif text-[15px] leading-relaxed text-slate-800">
              {question.passage}
            </p>
          )}
          <div className="font-sans text-xs font-bold text-slate-700">
            Answer to Question No. {question.qNo}:
          </div>
          <textarea
            rows={4}
            disabled={isChecked}
            value={paragraphText}
            onChange={(e) => {
              setParagraphText(e.target.value);
              if (onAnswerChange) onAnswerChange(question.qNo, e.target.value);
            }}
            placeholder={
              "Write your answer for Question No. " + question.qNo + " here..."
            }
            className="w-full border border-slate-300 bg-transparent p-2.5 text-sm outline-none focus:border-slate-950"
          />
          {isChecked && question.sampleAnswer && (
            <div className="border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <strong className="mb-1 block">Correct Answer:</strong>
              {question.sampleAnswer}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
