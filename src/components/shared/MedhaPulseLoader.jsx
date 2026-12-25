import { useState, useEffect } from "react";

const sanitizeLoaderText = (val) => {
  if (!val || typeof val !== "string") return "তথ্য লোড হচ্ছে...";
  const decoded = val.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) =>
    String.fromCharCode(parseInt(h, 16)),
  );
  if (/\?{2,}|à¦|à§/.test(decoded)) {
    return "তথ্য লোড হচ্ছে...";
  }
  return decoded;
};

export default function MedhaPulseLoader({
  text = "তথ্য লোড হচ্ছে...",
  fullScreen = false,
  onDone,
}) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      if (typeof onDone === "function") onDone();
    }, 500);
    return () => clearTimeout(t);
  }, [onDone]);
  if (!visible) return null;

  return (
    <div
      className={
        fullScreen
          ? "bg-base-100/95 fixed inset-0 z-[9999] flex flex-col items-center justify-center backdrop-blur-md"
          : "flex w-full flex-col items-center justify-center py-6"
      }
    >
      <div className="border-primary/15 bg-base-100 flex flex-col items-center gap-2 rounded-2xl border px-6 py-4 shadow-lg">
        <span className="loading loading-dots loading-md text-primary" />
        <span className="text-primary text-xs font-semibold tracking-wide">
          {sanitizeLoaderText(text)}
        </span>
      </div>
    </div>
  );
}
