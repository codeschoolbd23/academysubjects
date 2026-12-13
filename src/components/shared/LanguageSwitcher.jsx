import { useEffect, useState } from "react";
const LANGS = [
  { code: "bn", label: "🇧🇩 বাংলা" },
  { code: "en", label: "🇬🇧 English" },
  { code: "ar", label: "🇸🇦 العربية" },
  { code: "hi", label: "🇮🇳 हिन्दी" },
  { code: "ur", label: "🇵🇰 اردو" },
];

export default function LanguageSwitcher() {
  const [lang, setLang] = useState("bn");
  useEffect(() => {
    const m = document.cookie.match(/googtrans=\/bn\/([a-zA-Z-]+)/);
    if (m?.[1]) setLang(m[1]);
    window.googleTranslateElementInit = () => {
      if (window.google?.translate) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "bn",
            includedLanguages: "bn,en,ar,hi,ur,es,fr,de,ja,ko",
            autoDisplay: false,
          },
          "google_translate_hidden_box",
        );
      }
    };
    if (!document.getElementById("google-translate-script")) {
      const s = document.createElement("script");
      s.id = "google-translate-script";
      s.src = [
        "https://",
        "translate.",
        "googleapis.com",
        "/translate_a/element.js?cb=googleTranslateElementInit",
      ].join("");
      s.async = true;
      document.body.appendChild(s);
    }
  }, []);

  const onChange = (code) => {
    setLang(code);
    const d = window.location.hostname;
    if (code === "bn") {
      document.cookie =
        "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${d};`;
    } else {
      document.cookie = `googtrans=/bn/${code}; path=/;`;
      document.cookie = `googtrans=/bn/${code}; path=/; domain=${d};`;
    }
    const combo = document.querySelector(".goog-te-combo");
    if (combo) {
      combo.value = code === "bn" ? "" : code;
      combo.dispatchEvent(new Event("change"));
      if (code === "bn") window.location.reload();
    } else window.location.reload();
  };

  return (
    <>
      <div
        id="google_translate_hidden_box"
        className="pointer-events-none fixed -top-96 -left-96 opacity-0"
      />
      <div className="notranslate badge badge-lg border-primary/30 bg-base-100/95 fixed bottom-2 left-2 z-50 gap-1 px-2.5 py-3 shadow-lg backdrop-blur-md print:hidden">
        <span className="text-xs">🌐</span>
        <select
          aria-label="Language"
          value={lang}
          onChange={(e) => onChange(e.target.value)}
          className="text-primary cursor-pointer bg-transparent text-xs font-black focus:outline-none"
        >
          {LANGS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
