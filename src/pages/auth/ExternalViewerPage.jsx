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
      return (
        sessionStorage.getItem("mp_active_doc_title") ||
        "মেধাপালস রিডার"
      );
    } catch {
      return "মেধাপালস রিডার";
    }
  })();

  const targetUrl = (() => {
    const driveMatch = rawUrl.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
    if (driveMatch && driveMatch[1]) {
      return "https://" + ["drive", "google", "com/file/d/"].join(".") + driveMatch[1] + "/preview";
    }
    return rawUrl;
  })();

  const [iframeLoading, setIframeLoading] = useState(true);

  useEffect(() => {
    setIframeLoading(true);
  }, [targetUrl]);

  if (!targetUrl) {
    return (
      <div className="min-h-screen flex items-center justify-center p-2 text-center bg-transparent">
      <StudentGlobalHeader />
<div className="border-2  p-2.5 max-w-md w-full space-y-1.5 bg-transparent">
          <p className="text-sm font-black ">
            কোনো বৈধ ওয়েবসাইট লিংক পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-2 py-2   border    text-xs font-black cursor-pointer"
          >
            ← ফিরে যান
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans bg-transparent">
      <header className="sticky top-0 z-50 w-full bg-linear- ]  shadow-md ">
        <div className="w-full h-1 flex px-1.5 sm:px-2 bg-transparent">
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
        </div>
        <div className="max-w-full w-full mx-auto px-3 sm:px-2.5 py-2.5 flex items-center justify-between gap-2 bg-transparent">
          <div style={{ background: "linear-gradient(90deg, #000080 0%, #4c1d95 55%, #d611d0 100%)", color: "#ffffff" }} className="mp-reader-topbar flex items-center gap-2.5 min-w-0 bg-transparent flex items-center justify-between px-3 py-2 shadow-md">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-3 py-1.5     text-xs font-black cursor-pointer shrink-0 transition"
            >
              ← ফিরে যান
            </button>
            <div className="min-w-0 text-left bg-transparent">
              <span className="block text-xs sm:text-sm font-black  truncate">
                {pageTitle}
              </span>
            </div>
          </div>
</div>
        <div className="flex shrink-0 items-center pr-1.5">
</div>
    </header>
      <div className="relative flex-1 w-full bg-transparent">
        {iframeLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-2 bg-transparent pointer-events-none">
            <div className="w-10 h-10 border-4 -[#000080] border-r-red-600 rounded-full animate-spin mb-2 bg-transparent" />
            <p className="text-xs font-black ">লোড হচ্ছে...</p>
          </div>
        )}
        <iframe
          src={targetUrl}
          title={pageTitle}
          onLoad={() => setIframeLoading(false)}
          className="w-full h-[calc(100vh-56px)] border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>
    </div>
  );
}
