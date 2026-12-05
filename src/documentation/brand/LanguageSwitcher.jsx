import { useEffect, useState } from "react";

const LANGUAGES = [
  { code: "bn", label: "🇧🇩 বাংলা" },
  { code: "en", label: "🇬🇧 English" },
  { code: "ar", label: "🇸🇦 العربية" },
  { code: "hi", label: "🇮🇳 हिन्दी" },
  { code: "ur", label: "🇵🇰 اردو" },
];

export default function LanguageSwitcher() {
  const [selectedLang, setSelectedLang] = useState("bn");

  useEffect(() => {
    const match = document.cookie.match(/googtrans=\/bn\/([a-zA-Z-]+)/);
    if (match && match[1]) {
      setSelectedLang(match[1]);
    }

    window.googleTranslateElementInit = () => {
      if (window.google && window.google.translate) {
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
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src =
        "https://" +
        "translate." +
        "googleapis.com" +
        "/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleLanguageChange = (langCode) => {
    setSelectedLang(langCode);
    const domain = window.location.hostname;

    if (langCode === "bn") {
      document.cookie =
        "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${domain};`;
    } else {
      document.cookie = `googtrans=/bn/${langCode}; path=/;`;
      document.cookie = `googtrans=/bn/${langCode}; path=/; domain=${domain};`;
    }

    const combo = document.querySelector(".goog-te-combo");
    if (combo) {
      combo.value = langCode === "bn" ? "" : langCode;
      combo.dispatchEvent(new Event("change"));
      if (langCode === "bn") {
        window.location.reload();
      }
    } else {
      window.location.reload();
    }
  };

  return (
    <>
      <div
        id="google_translate_hidden_box"
        className="pointer-events-none fixed -top-96 -left-96 opacity-0"
      />

      <div className="notranslate fixed bottom-4 left-4 z-50 flex items-center gap-1.5 rounded-xl border-2 border-yellow-400 bg-[#000080] px-2.5 py-1.5 text-white shadow-xl print:hidden">
        <span className="text-xs font-black text-yellow-300">🌐</span>
        <select
          aria-label="Select Website Language"
          value={selectedLang}
          onChange={(e) => handleLanguageChange(e.target.value)}
          className="cursor-pointer bg-[#000080] text-xs font-black text-white focus:outline-none"
        >
          {LANGUAGES.map((l) => (
            <option
              key={l.code}
              value={l.code}
              className="bg-[#000080] text-white"
            >
              {l.label}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
