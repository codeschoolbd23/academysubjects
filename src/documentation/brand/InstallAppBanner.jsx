import { useState, useEffect } from "react";

export default function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    // অ্যাপটি আগে থেকেই ইনস্টল করা থাকলে ব্যানার দেখাবে না
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    if (isStandalone) return;

    // ইউজার ২৪ ঘণ্টার মধ্যে ব্যানারটি বন্ধ করে থাকলে দেখাবে না
    const dismissedAt = Number(
      localStorage.getItem("mp_install_dismissed") || 0,
    );
    if (Date.now() - dismissedAt < 24 * 60 * 60 * 1000) return;

    // iOS ডিভাইস ডিটেকশন
    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDevice);

    if (iosDevice) {
      setShowBanner(true);
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    const handleAppInstalled = () => {
      setShowBanner(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIos) {
      setShowIosGuide((prev) => !prev);
      return;
    }
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    localStorage.setItem("mp_install_dismissed", String(Date.now()));
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed right-3 bottom-3 left-3 z-50 border-2 border-b-4 border-[#000080] border-b-red-600 bg-white text-left shadow-2xl sm:right-5 sm:bottom-5 sm:left-auto sm:max-w-sm">
      {/* উপরের ত্রি-রঙা স্ট্রাইপ (Blue - Red - Yellow) */}
      <div className="flex h-1 w-full">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-red-600" />
        <div className="flex-1 bg-yellow-400" />
      </div>

      <div className="flex items-center justify-between gap-3 p-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/icon-192.png?v=2"
            alt="MedhaPulse"
            className="h-10 w-10 shrink-0 border border-yellow-400 bg-[#000080]"
          />
          <div className="min-w-0">
            <span className="block truncate text-xs font-black text-[#000080] sm:text-sm">
              মেধাপালস (MedhaPulse) অ্যাপ
            </span>
            <span className="mt-0.5 block text-[11px] leading-tight font-semibold text-slate-600">
              দ্রুত ও সহজ ব্যবহারের জন্য হোম স্ক্রিনে ইনস্টল করুন
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleInstallClick}
            className="cursor-pointer border-b-2 border-yellow-400 bg-gradient-to-r from-[#000080] to-red-600 px-3 py-2 text-[11px] font-black whitespace-nowrap text-yellow-300 transition hover:from-red-600 hover:to-[#000080] hover:text-white"
          >
            📲 ইনস্টল
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="বন্ধ করুন"
            className="flex h-7 w-7 cursor-pointer items-center justify-center bg-slate-100 text-xs font-black text-slate-600 transition hover:bg-red-600 hover:text-white"
          >
            ✕
          </button>
        </div>
      </div>

      {/* iPhone / iPad (iOS) ব্যবহারকারীদের জন্য সংক্ষিপ্ত গাইড */}
      {showIosGuide && (
        <div className="border-t border-amber-300 bg-amber-50 px-3.5 py-2.5 text-[11px] font-bold text-[#000080]">
          iPhone/iPad-এ ইনস্টল করতে নিচের <strong>Share (⍐)</strong> বাটনে ট্যাপ
          করে <strong>"Add to Home Screen"</strong> নির্বাচন করুন।
        </div>
      )}
    </div>
  );
}
