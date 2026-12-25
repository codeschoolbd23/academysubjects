import { useState, useEffect } from "react";

export default function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    if (isStandalone) return;
    const dismissedAt = Number(
      localStorage.getItem("mp_install_dismissed") || 0,
    );
    if (Date.now() - dismissedAt < 24 * 60 * 60 * 1000) return;

    const iosDevice = /iphone|ipad|ipod/.test(
      window.navigator.userAgent.toLowerCase(),
    );
    setIsIos(iosDevice);
    if (iosDevice) setShowBanner(true);

    const onBefore = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };
    const onInstalled = () => {
      setShowBanner(false);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBefore);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBefore);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (isIos) {
      setShowIosGuide((p) => !p);
      return;
    }
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setShowBanner(false);
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    localStorage.setItem("mp_install_dismissed", String(Date.now()));
    setShowBanner(false);
  };
  if (!showBanner) return null;

  return (
    <div className="card border-primary bg-base-100 fixed right-3 bottom-3 left-3 z-50 overflow-hidden rounded-2xl border-2 text-left shadow-2xl sm:right-5 sm:bottom-5 sm:left-auto sm:max-w-sm">
      <div className="flex h-1 w-full">
        <div className="bg-primary flex-1" />
        <div className="bg-secondary flex-1" />
        <div className="bg-accent flex-1" />
      </div>
      <div className="flex items-center justify-between gap-2 p-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/icon-192.png?v=2"
            alt="MedhaPulse"
            className="border-base-300 h-10 w-10 shrink-0 rounded-xl border"
          />
          <div className="min-w-0">
            <span className="text-primary block truncate text-xs font-semibold sm:text-sm">
              মেধাপালস (MedhaPulse) অ্যাপ
            </span>
            <span className="text-base-content/75 mt-0.5 block text-[11px] font-semibold">
              দ্রুত ব্যবহারের জন্য হোম স্ক্রিনে ইনস্টল করুন
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleInstall}
            className="btn btn-xs sm:btn-sm btn-primary rounded-full font-semibold"
          >
            📲 ইনস্টল
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close"
            className="btn btn-xs btn-circle btn-ghost font-semibold"
          >
            ✕
          </button>
        </div>
      </div>
      {showIosGuide && (
        <div className="bg-base-200 text-primary px-3.5 py-2 text-[11px] font-bold">
          iPhone/iPad-এ ইনস্টল করতে <strong>Share (⎐)</strong> ট্যাপ করে{" "}
          <strong>"Add to Home Screen"</strong> নির্বাচন করুন।
        </div>
      )}
    </div>
  );
}
