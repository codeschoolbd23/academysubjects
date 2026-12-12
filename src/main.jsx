import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import "katex/dist/katex.min.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js?v=2")
      .then((reg) => reg.update())
      .catch(() => {});
  });
}

// AUTO_RELOAD_CHECKER
(async function checkUpdate() {
  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const r of regs) await r.unregister();
    }
    const res = await fetch("/index.html?v=" + Date.now(), {
      cache: "no-store",
    });
    const html = await res.text();
    const match = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
    const currentScript = Array.from(document.scripts).find((s) =>
      s.src.includes("/assets/index-"),
    );
    if (match && currentScript && !currentScript.src.endsWith(match[1])) {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      window.location.reload(true);
    }
  } catch (e) {}
})();
