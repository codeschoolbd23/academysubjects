import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function ExternalLinkInterceptor() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleDocumentClick = (e) => {
      const anchor = e.target.closest("a");
      if (!anchor) return;
      if (
        /^(mailto:|tel:)|wa\.me|api\.whatsapp\.com/i.test(
          String(anchor.getAttribute("href") || anchor.href || ""),
        )
      )
        return;
      if (anchor.dataset.bypassInternal === "true") return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      if (/^https?:\/\//i.test(href)) {
        try {
          const urlObj = new URL(href);
          if (urlObj.origin !== window.location.origin) {
            e.preventDefault();
            const title =
              anchor.textContent?.trim().slice(0, 60) || urlObj.hostname;
            navigate(
              `/external?doc=medhapulse-${encodeURIComponent(
                String(title || "lecture")
                  .trim()
                  .replace(/\s+/g, "-"),
              )}`,
              { state: { url: href, title: title } },
            );
          }
        } catch {}
      }
    };

    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [navigate]);

  return null;
}
