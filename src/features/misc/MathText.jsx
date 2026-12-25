import katex from "katex";

const HTML_ENTITIES = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

function decodeHtmlAndEscapes(str) {
  let out = str.replace(
    /&(amp|lt|gt|quot|#39|apos|nbsp);/gi,
    (m) => HTML_ENTITIES[m.toLowerCase()] || m,
  );
  out = out.replace(/&#(\d+);/g, (_, dec) => {
    const code = Number(dec);
    return Number.isFinite(code) ? String.fromCodePoint(code) : _;
  });
  out = out.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
  if (/%[0-9A-Fa-f]{2}/.test(out)) {
    try {
      out = decodeURIComponent(out);
    } catch {}
  }
  return out;
}

function normalizeInputToText(raw) {
  if (raw === null || raw === undefined) return "";
  let val = raw;

  if (typeof val === "object") {
    val =
      val.text ??
      val.question ??
      val.q ??
      val.answer ??
      val.ans ??
      val.explanation ??
      val.exp ??
      val.label ??
      JSON.stringify(val);
  }

  let str = String(val);
  const trimmed = str.trim();

  if (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === "string") {
        str = parsed;
      } else if (parsed && typeof parsed === "object") {
        str = String(
          parsed.text ??
            parsed.question ??
            parsed.q ??
            parsed.answer ??
            parsed.ans ??
            parsed.explanation ??
            parsed.label ??
            str,
        );
      }
    } catch {}
  }

  str = decodeHtmlAndEscapes(str);
  str = str.replace(/\\\\(?=[a-zA-Z()\[\]{}$])/g, "\\");
  return str;
}

function renderLatexPiece(expr, displayMode) {
  try {
    return katex.renderToString(expr.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return expr;
  }
}

export default function MathText({ text, className = "" }) {
  const normalized = normalizeInputToText(text);
  if (!normalized) return null;

  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\$(?!\s)(?:\\.|[^$\\])+?\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/g;

  const parts = normalized.split(tokenRegex);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
          return (
            <span
              key={idx}
              className="my-1 block overflow-x-auto"
              dangerouslySetInnerHTML={{
                __html: renderLatexPiece(part.slice(2, -2), true),
              }}
            />
          );
        }
        if (part.startsWith("\\[") && part.endsWith("\\]") && part.length > 4) {
          return (
            <span
              key={idx}
              className="my-1 block overflow-x-auto"
              dangerouslySetInnerHTML={{
                __html: renderLatexPiece(part.slice(2, -2), true),
              }}
            />
          );
        }
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          return (
            <span
              key={idx}
              dangerouslySetInnerHTML={{
                __html: renderLatexPiece(part.slice(1, -1), false),
              }}
            />
          );
        }
        if (part.startsWith("\\(") && part.endsWith("\\)") && part.length > 4) {
          return (
            <span
              key={idx}
              dangerouslySetInnerHTML={{
                __html: renderLatexPiece(part.slice(2, -2), false),
              }}
            />
          );
        }

        // Support bare LaTeX commands in normal text (e.g. \frac{a}{b}, \sqrt{x})
        const bareLatexRx =
          /(\\(?:frac|dfrac|tfrac|sqrt|sum|int|lim|sin|cos|tan|log|ln|theta|alpha|beta|gamma|pi|infty|leq|geq|neq|approx|times|div|pm)\b(?:\{[^{}]*\})*)/g;
        if (bareLatexRx.test(part)) {
          const subParts = part.split(bareLatexRx);
          return (
            <span key={idx}>
              {subParts.map((sp, sIdx) =>
                sp && sp.startsWith("\\") ? (
                  <span
                    key={sIdx}
                    dangerouslySetInnerHTML={{
                      __html: renderLatexPiece(sp, false),
                    }}
                  />
                ) : (
                  <span key={sIdx}>{sp}</span>
                ),
              )}
            </span>
          );
        }

        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}
