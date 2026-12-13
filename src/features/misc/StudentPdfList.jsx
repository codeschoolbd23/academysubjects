import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

function extractDriveId(url) {
  if (!url) return null;
  const match =
    url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match && match.at(1) ? match.at(1) : null;
}

function getDownloadLink(url) {
  if (!url) return "#";
  const fileId = extractDriveId(url);
  if (fileId) {
    const driveHost = ["drive", "google", "com"].join(".");
    return `https://${driveHost}/uc?export=download&id=${fileId}`;
  }
  return url;
}

function getMobileFitPreviewLink(url) {
  if (!url) return "";
  const fileId = extractDriveId(url);
  const docsHost = ["docs", "google", "com"].join(".");
  if (fileId) {
    const driveHost = ["drive", "google", "com"].join(".");
    const directPdf = encodeURIComponent(
      `https://${driveHost}/uc?export=view&id=${fileId}`,
    );
    return `https://${docsHost}/gview?embedded=true&url=${directPdf}`;
  }
  return `https://${docsHost}/gview?embedded=true&url=${encodeURIComponent(url)}`;
}

export default function StudentPdfList({ subjectId, subjectPdfs }) {
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    if (activePdf) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activePdf]);

  const filteredPdfs = subjectPdfs.filter((p) => p.subjectId === subjectId);

  if (filteredPdfs.length === 0) return null;

  const isNewItem = (createdAt) => {
    if (!createdAt?.toMillis) return false;
    return Date.now() - createdAt.toMillis() <= 24 * 60 * 60 * 1000;
  };

  return (
    <>
      <div className="relative mb-2 w-full overflow-hidden -[#000080]/20 text-left -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent">
        {/* ওপরে ৪ রঙের (Blue-Violet-Green-Orange) স্মার্ট স্ট্রিপ */}
        <div className="flex h-1.5 w-full rounded-none shadow-none border-0 bg-transparent">
          <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
          <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
          <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
          <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
        </div>

        <div className="space-y-0.5.5.5 p-3.5 sm:space-y-0.5.5 sm:p-2.5 rounded-none shadow-none border-0 bg-transparent">
          {/* সেকশন হেডার */}
          <div className="flex flex-wrap items-center justify-between gap-0.5 pb-3 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
            <div className="flex items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-gradient- ] text-sm font-bold  sm:h-9 sm:w-9 sm:text-base rounded-none shadow-none border-0 bg-transparent">
                📄
              </div>
              <div>
                <h2 className="text-sm leading-tight font-semibold  sm:text-lg">
                  লেকচার শিট ও PDF ডাউনলোড
                </h2>
                <p className="hidden text-[11px] font-semibold  sm:block">
                  চোখ আইকনে ক্লিক করে ওয়েবসাইটের ভেতরেই পড়ুন অথবা ডাউনলোড করুন
                </p>
              </div>
            </div>

            <span className="rounded-none -[1.5px] -[#000080]  px-2.5 py-1 text-[10px] font-medium  sm:text-[11px]">
              মোট {filteredPdfs.length}টি PDF
            </span>
          </div>

          {/* শার্প-এজ PDF তালিকা */}
          <div className="grid gap-0.5.5 sm:gap-0.5.5 rounded-none shadow-none border-0 bg-transparent grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
            {filteredPdfs.map((pdf, idx) => {
              const isEven = idx % 2 === 0;
              const isReading = activePdf?.id === pdf.id;

              return (
                <div
                  key={pdf.id}
                  className={`group flex items-center justify-between gap-0.5.5 rounded-none  px-3 py-2.5 transition-all duration-200 sm:px-3.5 sm:py-1.5 ${
                    isReading
                      ? "-[1.5px] -500 -orange-600  shadow-none"
                      : isEven
                        ? "-[1.5px] -200 -[#000080]  "
                        : "-[1.5px] -200 -emerald-600  "
                  }`}
                >
                  {/* বাম পাশ: PDF ব্যাজ ও পূর্ণ নাম */}
                  <div
                    onClick={() => setActivePdf(pdf)}
                    className="flex min-w-0 flex-1 items-center gap-0.5"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-none text-[8px] font-semibold  sm:h-7 sm:w-7 sm:text-[9px] ${
                        isEven ? "" : ""
                      }`}
                    >
                      PDF
                    </span>

                    <div className="min-w-0 flex-1 rounded-none shadow-none border-0 bg-transparent">
                      <p className="text-xs leading-snug font-medium break-words   sm:text-sm">
                        {pdf.title}
                      </p>
                      {isNewItem(pdf.createdAt) && (
                        <span className="py-0.2 mt-0.5 inline-block animate-pulse rounded-none  px-1.5 text-[8px] font-medium ">
                          NEW
                        </span>
                      )}
                    </div>
                  </div>

                  {/* ডান পাশ: ওয়েবসাইটের ভেতরে পড়ার বাটন ও ডাউনলোড বাটন */}
                  <div className="flex shrink-0 items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                    <button
                      type="button"
                      onClick={() => setActivePdf(pdf)}
                      title="ওয়েবসাইটের ভেতরে পড়ুন"
                      aria-label="ওয়েবসাইটের ভেতরে পড়ুন"
                      className={`inline-flex items-center gap-0.5 rounded-none -2 p-2 transition-colors sm:px-2.5 sm:py-1.5 ${
                        isReading
                          ? "-[#000080]  "
                          : "-400    -200   "
                      }`}
                    >
                      <svg
                        xmlns="http://w3.org"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 shrink-0"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <span className="hidden text-[11px] font-medium sm:inline">
                        পড়ুন
                      </span>
                    </button>

                    <a
                      href={getDownloadLink(pdf.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      title="PDF ডাউনলোড করুন"
                      aria-label="PDF ডাউনলোড করুন"
                      className="inline-flex items-center gap-0.5 rounded-none -2 -[#000080]  p-2  transition-colors  sm:px-2.5 sm:py-1.5"
                    >
                      <svg
                        xmlns="http://w3.org"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 shrink-0"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      <span className="hidden text-[11px] font-medium sm:inline">
                        ডাউনলোড
                      </span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {/* React Portal-এর মাধ্যমে সরাসরি পুরো স্ক্রিনে Fit-to-Width PDF ভিউয়ার */}
      {activePdf &&
        createPortal(
          <div className="fixed inset-0 z-50 m-0 flex h-[100dvh] w-screen flex-col overflow-hidden p-0 rounded-none shadow-none border-0 bg-transparent">
            {/* স্লিম টপ কন্ট্রোল বার */}
            {/* প্রিমিয়াম ও স্লিম টপ কন্ট্রোল বার */}
            <div className="w-full shrink-0 rounded-none shadow-none border-0 bg-transparent">
              {/* ওপরে ৪ রঙের স্মার্ট অ্যাকসেন্ট লাইন */}
              <div className="flex h-1 w-full rounded-none shadow-none border-0 bg-transparent">
                <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
                <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
                <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
                <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
              </div>

              <div className="flex w-full items-center justify-between gap-0.5.5 bg-linear- ] px-3 py-2  sm:px-2.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                {/* বাম পাশ: গ্লাস PDF ব্যাজ ও শিরোনাম */}
                <div className="flex min-w-0 flex-1 items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                  <span className="shrink-0 rounded-none  px-2 py-0.5 text-[10px] font-semibold tracking-wider  uppercase shadow-none">
                    PDF
                  </span>
                  <p className="truncate text-xs font-medium tracking-wide  sm:text-sm">
                    {activePdf.title}
                  </p>
                </div>

                {/* ডান পাশ: স্মার্ট SVG ডাউনলোড ও ক্লোজ বাটন */}
                <div className="flex shrink-0 items-center gap-0.5.5 sm:gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                  <a
                    href={getDownloadLink(activePdf.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    title="PDF ডাউনলোড করুন"
                    className="inline-flex items-center gap-0.5.5 rounded-none  px-2.5 py-1.5 text-xs font-medium  shadow-none transition-all  active:scale-95 sm:px-3.5"
                  >
                    <svg
                      xmlns="http://w3.org"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    <span className="hidden sm:inline">ডাউনলোড</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setActivePdf(null)}
                    title="বন্ধ করুন"
                    className="inline-flex items-center gap-0.5 rounded-none  px-2.5 py-1.5 text-xs font-medium  shadow-none transition-all  active:scale-95 sm:px-3.5"
                  >
                    <svg
                      xmlns="http://w3.org"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                    <span className="hidden sm:inline">বন্ধ করুন</span>
                  </button>
                </div>
              </div>
            </div>

            {/* বাম-ডান স্ক্রল ছাড়া Fit-to-Width PDF কন্টেইনার */}
            <div className="h-full w-full flex-1 overflow-x-hidden overflow-y-auto rounded-none shadow-none border-0 bg-transparent">
              <iframe
                src={getMobileFitPreviewLink(activePdf.url)}
                title={activePdf.title}
                className="block h-full w-full"
              />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
