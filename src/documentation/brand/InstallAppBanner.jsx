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
    <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-sm z-50 bg-white border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl text-left">
      {/* উপরের ত্রি-রঙা স্ট্রাইপ (Blue - Red - Yellow) */}
      <div className="w-full h-1 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-red-600" />
        <div className="flex-1 bg-yellow-400" />
      </div>

      <div className="p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/icon-192.png?v=2"
            alt="MedhaPulse"
            className="w-10 h-10 border border-yellow-400 shrink-0 bg-[#000080]"
          />
          <div className="min-w-0">
            <span className="block text-xs sm:text-sm font-black text-[#000080] truncate">
              মেধাপালস (MedhaPulse) অ্যাপ
            </span>
            <span className="block text-[11px] font-semibold text-slate-600 leading-tight mt-0.5">
              দ্রুত ও সহজ ব্যবহারের জন্য হোম স্ক্রিনে ইনস্টল করুন
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3 py-2 bg-gradient-to-r from-[#000080] to-red-600 hover:from-red-600 hover:to-[#000080] text-yellow-300 hover:text-white border-b-2 border-yellow-400 text-[11px] font-black cursor-pointer transition whitespace-nowrap"
          >
            📲 ইনস্টল
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="বন্ধ করুন"
            className="w-7 h-7 bg-slate-100 hover:bg-red-600 text-slate-600 hover:text-white text-xs font-black flex items-center justify-center cursor-pointer transition"
          >
            ✕
          </button>
        </div>
      </div>

      {/* iPhone / iPad (iOS) ব্যবহারকারীদের জন্য সংক্ষিপ্ত গাইড */}
      {showIosGuide && (
        <div className="bg-amber-50 border-t border-amber-300 px-3.5 py-2.5 text-[11px] font-bold text-[#000080]">
          iPhone/iPad-এ ইনস্টল করতে নিচের <strong>Share (⍐)</strong> বাটনে ট্যাপ
          করে <strong>"Add to Home Screen"</strong> নির্বাচন করুন।
        </div>
      )}
    </div>
  );
}
