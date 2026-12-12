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
        className="pointer-events-none fixed -top-96 -left-96 opacity-0 bg-transparent"
      />

      <div className="notranslate fixed bottom-1.5 left-1.5 z-50 flex items-center gap-1.5 rounded-xl border-2   px-2 sm:px-3 py-0.5 sm:py-1.5  shadow-xl sm:bottom-1 sm:left-1 print:hidden bg-transparent">
        <span className="text-[10px] sm:text-xs font-black ">🌐</span>
        <select
          aria-label="Select Website Language"
          value={selectedLang}
          onChange={(e) => handleLanguageChange(e.target.value)}
          className="cursor-pointer  text-[10px] sm:text-xs font-black  focus:outline-none"
        >
          {LANGUAGES.map((l) => (
            <option
              key={l.code}
              value={l.code}
              className=" border    bg-transparent"
            >
              {l.label}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
