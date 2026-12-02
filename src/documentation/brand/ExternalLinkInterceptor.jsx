import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function ExternalLinkInterceptor() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleDocumentClick = (e) => {
      const anchor = e.target.closest("a");
      if (!anchor) return;

      // ম্যানুয়ালি ব্রাউজারে খোলার বাটন হলে স্কিপ করবে
      if (anchor.dataset.bypassInternal === "true") return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      // শুধুমাত্র http বা https দিয়ে শুরু হওয়া বাইরের লিংক ধরবে (tel:, mailto: বাদে)
      if (/^https?:\/\//i.test(href)) {
        try {
          const urlObj = new URL(href);
          if (urlObj.origin !== window.location.origin) {
            e.preventDefault();
            const title =
              anchor.textContent?.trim().slice(0, 60) || urlObj.hostname;
            navigate(
              `/external?url=${encodeURIComponent(href)}&title=${encodeURIComponent(title)}`,
            );
          }
        } catch {
          // অবৈধ URL হলে স্বাভাবিক আচরণ করবে
        }
      }
    };

    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [navigate]);

  return null;
}
