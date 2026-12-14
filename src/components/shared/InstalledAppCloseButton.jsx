import { useState, useEffect } from "react";

export default function InstalledAppCloseButton() {
  const [isInstalledApp, setIsInstalledApp] = useState(false);

  useEffect(() => {
    const checkStandalone = () => {
      const standaloneMatch =
        window.matchMedia &&
        (window.matchMedia("(display-mode: standalone)").matches ||
          window.matchMedia("(display-mode: fullscreen)").matches ||
          window.matchMedia("(display-mode: minimal-ui)").matches);
      const iosStandalone = window.navigator.standalone === true;
      const twaStandalone = document.referrer.includes("android-app://");
      setIsInstalledApp(
        Boolean(standaloneMatch || iosStandalone || twaStandalone),
      );
    };

    checkStandalone();
    const mq = window.matchMedia
      ? window.matchMedia("(display-mode: standalone)")
      : null;
    if (mq && mq.addEventListener) {
      mq.addEventListener("change", checkStandalone);
      return () => mq.removeEventListener("change", checkStandalone);
    }
  }, []);

  useEffect(() => {
    if (isInstalledApp) {
      document.documentElement.classList.add("mp-installed-fullscreen");
      document.body.style.width = "100vw";
      document.body.style.minHeight = "100dvh";
      document.body.style.margin = "0";
      document.body.style.padding = "0";
      document.body.style.overflowX = "hidden";
    } else {
      document.documentElement.classList.remove("mp-installed-fullscreen");
    }
  }, [isInstalledApp]);

  if (!isInstalledApp) return null;

  const handleCloseApp = () => {
    try {
      window.close();
    } catch {}
    setTimeout(() => {
      if (!window.closed) {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = "about:blank";
        }
      }
    }, 120);
  };

  return (
    <button
      type="button"
      onClick={handleCloseApp}
      title="অ্যাপ বন্ধ করুন (Close)"
      aria-label="Close App"
      className="btn btn-xs sm:btn-sm btn-circle btn-error fixed top-2.5 right-2.5 z-[99999] border-2 border-amber-300 text-sm font-black text-white shadow-xl transition-transform duration-200 hover:scale-110 active:scale-95"
    >
      ✕
    </button>
  );
}
