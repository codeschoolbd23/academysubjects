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
    <div className="fixed right-3 bottom-3 left-3 z-50 border-2 -4  -red-600 text-left shadow-2xl sm:right-5 sm:bottom-5 sm:left-auto sm:max-w-sm bg-transparent">
      {/* উপরের ত্রি-রঙা স্ট্রাইপ (Blue - Red - Yellow) */}
      <div className="flex h-1 w-full bg-transparent">
        <div className="flex-1  bg-transparent" />
        <div className="flex-1  bg-transparent" />
        <div className="flex-1  bg-transparent" />
      </div>

      <div className="flex items-center justify-between gap-1.5 p-3.5 bg-transparent">
        <div className="flex min-w-0 items-center gap-2.5 bg-transparent">
          <img
            src="/icon-192.png?v=2"
            alt="MedhaPulse"
            className="h-10 w-10 shrink-0 border  "
          />
          <div className="min-w-0 bg-transparent">
            <span className="block truncate text-xs font-black  sm:text-sm">
              মেধাপালস (MedhaPulse) অ্যাপ
            </span>
            <span className="mt-0.5 block text-[11px] leading-tight font-semibold ">
              দ্রুত ও সহজ ব্যবহারের জন্য হোম স্ক্রিনে ইনস্টল করুন
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 bg-transparent">
          <button
            type="button"
            onClick={handleInstallClick}
            className="cursor-pointer ] px-3 py-2 text-[11px] font-black whitespace-nowrap transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            📲 ইনস্টল
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="বন্ধ করুন"
            className="flex h-7 w-7 cursor-pointer items-center justify-center font-black transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            ✕
          </button>
        </div>
      </div>

      {/* iPhone / iPad (iOS) ব্যবহারকারীদের জন্য সংক্ষিপ্ত গাইড */}
      {showIosGuide && (
        <div className="px-3.5 py-2.5 text-[11px] font-bold  bg-transparent">
          iPhone/iPad-এ ইনস্টল করতে নিচের <strong>Share (⍐)</strong> বাটনে ট্যাপ
          করে <strong>"Add to Home Screen"</strong> নির্বাচন করুন।
        </div>
      )}
    </div>
  );
}
