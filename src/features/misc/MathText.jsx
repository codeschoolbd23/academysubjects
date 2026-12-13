import { memo } from "react";
import katex from "katex";

function MathTextBase({ text }) {
  if (!text) return null;
  const content = String(text);

  // $$...$$, $...$, \[...\], এবং \(...\) প্যাটার্ন আলাদা করা
  const parts = content.split(
    /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\))/g,
  );

  return (
    <span className="math-text-wrapper leading-relaxed">
      {parts.map((part, index) => {
        let math = null;
        let isBlock = false;

        if (part.startsWith("$$") && part.endsWith("$$")) {
          math = part.slice(2, -2).trim();
          isBlock = true;
        } else if (part.startsWith("\\[") && part.endsWith("\\]")) {
          math = part.slice(2, -2).trim();
          isBlock = true;
        } else if (part.startsWith("$") && part.endsWith("$")) {
          math = part.slice(1, -1).trim();
        } else if (part.startsWith("\\(") && part.endsWith("\\)")) {
          math = part.slice(2, -2).trim();
        }

        if (math !== null) {
          try {
            const html = katex.renderToString(math, {
              displayMode: isBlock,
              throwOnError: false,
            });
            return (
              <span
                key={index}
                className={
                  isBlock ? "my-2 block overflow-x-auto" : "mx-0.5 inline-block"
                }
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <span key={index}>{part}</span>;
          }
        }

        return <span key={index}>{part}</span>;
      })}
    </span>
  );
}

const MathText = memo(MathTextBase);
export default MathText;
