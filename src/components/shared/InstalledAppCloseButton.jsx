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

  return null;
}
