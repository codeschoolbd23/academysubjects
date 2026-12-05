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
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-center">
        <div className="w-full max-w-md space-y-3 border-2 border-[#000080] bg-white p-6">
          <p className="text-sm font-black text-red-600">
            কোনো বৈধ ওয়েবসাইট লিংক পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="cursor-pointer bg-[#000080] px-4 py-2 text-xs font-black text-yellow-300"
          >
            ← ফিরে যান
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 font-sans">
      {/* টপ কন্ট্রোল বার (Blue - Red - Yellow) */}
      <header className="fixed top-0 right-0 left-0 z-50 w-full border-b-2 border-yellow-400 bg-linear-to-r from-[#000070] via-[#000080] to-red-900 text-white shadow-md">
        <div className="flex h-1 w-full">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="shrink-0 cursor-pointer border-b-2 border-red-600 bg-yellow-400 px-3 py-1.5 text-xs font-black text-[#000080] transition hover:bg-red-600 hover:text-white"
            >
              ← ফিরে যান
            </button>

            <div className="min-w-0 text-left">
              <span className="block truncate text-xs font-black text-yellow-300 sm:text-sm">
                {pageTitle}
              </span>
              <span className="block truncate text-[10px] text-blue-200">
                {targetUrl}
              </span>
            </div>
          </div>

          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-bypass-internal="true"
            className="rounded-lg shrink-0 border border-white/25 bg-white/15 px-3 py-1.5 text-[11px] font-black text-yellow-300 transition hover:bg-yellow-400 hover:text-[#000080]"
          >
            ব্রাউজারে খুলুন ↗
          </a>
        </div>
      </header>

      {/* লোডিং ও নিরাপত্তা বার্তা */}
      <div className="border-b border-amber-200 bg-amber-50 px-3 py-1.5 text-center text-[11px] font-bold text-[#000080]">
        পেজটি লোড হতে সমস্যা হলে ডানপাশের{" "}
        <strong className="text-red-600">"ব্রাউজারে খুলুন ↗"</strong> বাটনে ক্লিক
        করুন।
      </div>

      {/* মূল ওয়েবসাইট ফ্রেম */}
      <div className="relative w-full flex-1 bg-white">
        {iframeLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-50 p-4">
            <div className="mb-2 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#000080] border-r-red-600" />
            <p className="text-xs font-black text-[#000080]">
              ওয়েবসাইট লোড হচ্ছে...
            </p>
          </div>
        )}

        <iframe
          src={targetUrl}
          title={pageTitle}
          onLoad={() => setIframeLoading(false)}
          className="h-[calc(100vh-92px)] w-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>
    </div>
  );
}
