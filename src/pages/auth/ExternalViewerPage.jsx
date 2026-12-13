import StudentGlobalHeader from "../../components/shared/StudentGlobalHeader.jsx";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";

export default function ExternalViewerPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const rawUrl = (() => {
    if (location.state?.url) {
      try {
        sessionStorage.setItem("mp_active_doc_url", location.state.url);
      } catch {}
      return location.state.url;
    }
    const queryUrl = searchParams.get("url");
    if (queryUrl) return queryUrl;
    try {
      return sessionStorage.getItem("mp_active_doc_url") || "";
    } catch {
      return "";
    }
  })();

  const pageTitle = (() => {
    if (location.state?.title) {
      try {
        sessionStorage.setItem("mp_active_doc_title", location.state.title);
      } catch {}
      return location.state.title;
    }
    const queryTitle = searchParams.get("title");
    if (queryTitle) return queryTitle;
    try {
      return sessionStorage.getItem("mp_active_doc_title") || "মেধাপালস রিডার";
    } catch {
      return "মেধাপালস রিডার";
    }
  })();

  const targetUrl = (() => {
    const driveMatch = rawUrl.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
    if (driveMatch && driveMatch[1]) {
      const driveHost = ["drive", "google", "com"].join(".");
      return `https://${driveHost}/file/d/${driveMatch[1]}/preview`;
    }
    return rawUrl;
  })();

  const [iframeLoading, setIframeLoading] = useState(true);
  useEffect(() => {
    setIframeLoading(true);
  }, [targetUrl]);

  if (!targetUrl) {
    return (
      <div className="bg-base-200 flex min-h-screen flex-col items-center justify-center p-4 text-center">
        <StudentGlobalHeader />
        <div className="card border-primary/20 bg-base-100 w-full max-w-md space-y-3 rounded-3xl border p-6 shadow-xl">
          <p className="text-primary text-sm font-black">
            কোনো বৈধ ওয়েবসাইট লিংক পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-sm btn-primary rounded-full font-black text-white"
          >
            ← ফিরে যান
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-base-200 flex min-h-screen flex-col font-sans">
      <header
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="navbar sticky top-0 z-50 min-h-[54px] w-full justify-between border-b-2 border-amber-400 px-3 py-1.5 text-white shadow-md sm:px-5"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-xs sm:btn-sm btn-warning text-neutral shrink-0 rounded-full font-black"
          >
            ← ফিরে যান
          </button>
          <span className="truncate text-xs font-black tracking-wide sm:text-sm">
            {pageTitle}
          </span>
        </div>
        <a
          href={rawUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-xs rounded-full border-white/30 bg-white/15 font-black text-white hover:bg-white/25"
        >
          ↗ Open
        </a>
      </header>

      <div className="relative w-full flex-1">
        {iframeLoading && (
          <div className="bg-base-100/80 pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 p-4 backdrop-blur-xs">
            <span className="loading loading-spinner loading-md text-primary" />
            <p className="text-primary text-xs font-black">লোড হচ্ছে...</p>
          </div>
        )}
        <iframe
          src={targetUrl}
          title={pageTitle}
          onLoad={() => setIframeLoading(false)}
          className="h-[calc(100vh-56px)] w-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>
    </div>
  );
}
