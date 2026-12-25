import { useEffect, useState, useRef } from "react";

const LANGS = [
  { code: "bn", short: "BD", label: "বাংলা", sub: "Bangla (BD)", isBd: true },
  {
    code: "en",
    short: "EN",
    label: "English",
    sub: "International",
    isBd: false,
  },
  { code: "ar", short: "AR", label: "العربية", sub: "Arabic", isBd: false },
  { code: "hi", short: "HI", label: "हिन्दी", sub: "Hindi", isBd: false },
  { code: "ur", short: "UR", label: "اردو", sub: "Urdu", isBd: false },
];

function BdFlagBadge({ code = "bn" }) {
  if (code === "bn") {
    return (
      <span className="mp-bd-flag-motion inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-[#006a4e] px-1.5 py-0.5 shadow-xs">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 14"
          className="h-2.5 w-3.5 shrink-0 rounded-[2px]"
        >
          <rect width="20" height="14" fill="#006a4e" />
          <circle cx="9" cy="7" r="4.2" fill="#f42a41" />
        </svg>
        <span className="text-[9.5px] leading-none font-semibold tracking-wider text-amber-300">
          BD
        </span>
      </span>
    );
  }
  const found = LANGS.find((l) => l.code === code) || LANGS[0];
  return (
    <span className="inline-flex items-center justify-center rounded-full border border-amber-300/80 bg-amber-400 px-1.5 py-0.5 text-[9.5px] leading-none font-semibold tracking-wider text-[#090d3a]">
      {found.short}
    </span>
  );
}

export default function LanguageSwitcher() {
  const [lang, setLang] = useState("bn");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const m = document.cookie.match(/googtrans=\/bn\/([a-zA-Z-]+)/);
    const savedLang = m?.[1] || "bn";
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

    if (
      savedLang !== "bn" &&
      !document.getElementById("google-translate-script")
    ) {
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

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const onChange = (code) => {
    setLang(code);
    setOpen(false);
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
    } else {
      window.location.reload();
    }
  };

  const currentLang = LANGS.find((l) => l.code === lang) || LANGS[0];

  return (
    <>
      <div
        id="google_translate_hidden_box"
        className="pointer-events-none fixed -top-96 -left-96 opacity-0"
      />

      <div
        ref={wrapRef}
        className="notranslate fixed bottom-2.5 left-2.5 z-[960] print:hidden"
      >
        {open && (
          <div className="card bg-base-100 text-primary mb-2 w-48 overflow-hidden rounded-2xl border border-amber-400/80 shadow-2xl">
            <div
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="flex items-center justify-between border-b border-amber-400/75 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-white uppercase"
            >
              <span>🌐 LANGUAGE</span>
              <span className="badge badge-warning badge-xs text-neutral font-semibold">
                BD
              </span>
            </div>

            <ul className="menu space-y-1 p-1.5">
              {LANGS.map((item) => {
                const isActive = item.code === lang;
                return (
                  <li key={item.code}>
                    <button
                      type="button"
                      onClick={() => onChange(item.code)}
                      className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all ${
                        isActive
                          ? "text-neutral bg-amber-400 shadow-2xs"
                          : "text-primary hover:bg-primary hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <BdFlagBadge code={item.code} />
                        <span>{item.label}</span>
                      </span>
                      {isActive && <span>✓</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="mp-lang-pill-motion btn btn-xs h-8 min-h-8 rounded-full border border-amber-400/85 px-2.5 text-white transition-transform duration-150 hover:scale-105"
        >
          <BdFlagBadge code={lang} />
          <span className="text-xs font-semibold tracking-wide text-white">
            {currentLang.label}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2.8"
            stroke="currentColor"
            className={`h-3 w-3 text-amber-300 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m19.5 8.25-7.5 7.5-7.5-7.5"
            />
          </svg>
        </button>
      </div>
    </>
  );
}
