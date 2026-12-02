import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function ExternalViewerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const targetUrl = searchParams.get("url") || "";
  const pageTitle = searchParams.get("title") || "এক্সটার্নাল ওয়েবসাইট ভিউয়ার";

  const [iframeLoading, setIframeLoading] = useState(true);

  useEffect(() => {
    setIframeLoading(true);
  }, [targetUrl]);

  if (!targetUrl) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 text-center">
        <div className="bg-white border-2 border-[#000080] p-6 max-w-md w-full space-y-3">
          <p className="text-sm font-black text-red-600">
            কোনো বৈধ ওয়েবসাইট লিংক পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-[#000080] text-yellow-300 text-xs font-black cursor-pointer"
          >
            ← ফিরে যান
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 font-sans">
      {/* টপ কন্ট্রোল বার (Blue - Red - Yellow) */}
      <header className="sticky top-0 z-50 w-full bg-linear-to-r from-[#000070] via-[#000080] to-red-900 border-b-2 border-yellow-400 text-white shadow-md">
        <div className="w-full h-1 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
        </div>

        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-3 py-1.5 bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-white border-b-2 border-red-600 text-xs font-black cursor-pointer shrink-0 transition"
            >
              ← ফিরে যান
            </button>

            <div className="min-w-0 text-left">
              <span className="block text-xs sm:text-sm font-black text-yellow-300 truncate">
                {pageTitle}
              </span>
              <span className="block text-[10px] text-blue-200 truncate">
                {targetUrl}
              </span>
            </div>
          </div>

          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-bypass-internal="true"
            className="px-3 py-1.5 bg-white/15 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border border-white/25 text-[11px] font-black shrink-0 transition"
          >
            ব্রাউজারে খুলুন ↗
          </a>
        </div>
      </header>

      {/* লোডিং ও নিরাপত্তা বার্তা */}
      <div className="bg-amber-50 border-b border-amber-200 px-3 py-1.5 text-center text-[11px] font-bold text-[#000080]">
        পেজটি লোড হতে সমস্যা হলে ডানপাশের{" "}
        <strong className="text-red-600">"ব্রাউজারে খুলুন ↗"</strong> বাটনে
        ক্লিক করুন।
      </div>

      {/* মূল ওয়েবসাইট ফ্রেম */}
      <div className="relative flex-1 w-full bg-white">
        {iframeLoading && (
          <div className="absolute inset-0 bg-slate-50 flex flex-col items-center justify-center z-10 p-4">
            <div className="w-10 h-10 border-4 border-slate-200 border-t-[#000080] border-r-red-600 rounded-full animate-spin mb-2" />
            <p className="text-xs font-black text-[#000080]">
              ওয়েবসাইট লোড হচ্ছে...
            </p>
          </div>
        )}

        <iframe
          src={targetUrl}
          title={pageTitle}
          onLoad={() => setIframeLoading(false)}
          className="w-full h-[calc(100vh-92px)] border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>
    </div>
  );
}
