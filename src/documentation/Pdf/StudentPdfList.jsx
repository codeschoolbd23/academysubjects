import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

function extractDriveId(url) {
  if (!url) return null;
  const match =
    url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match && match.at(1) ? match.at(1) : null;
}

function getDownloadLink(url) {
  if (!url) return '#';
  const fileId = extractDriveId(url);
  if (fileId) {
    const driveHost = ['drive', 'google', 'com'].join('.');
    return `https://${driveHost}/uc?export=download&id=${fileId}`;
  }
  return url;
}

function getMobileFitPreviewLink(url) {
  if (!url) return '';
  const fileId = extractDriveId(url);
  const docsHost = ['docs', 'google', 'com'].join('.');
  if (fileId) {
    const driveHost = ['drive', 'google', 'com'].join('.');
    const directPdf = encodeURIComponent(
      `https://${driveHost}/uc?export=view&id=${fileId}`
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
      <div className="relative w-full bg-white rounded-none border-2 border-[#000080]/20 shadow-md overflow-hidden mb-6 text-left">
        {/* ওপরে ৪ রঙের (Blue-Violet-Green-Orange) স্মার্ট স্ট্রিপ */}
        <div className="w-full h-1.5 flex">
          <div className="flex-1 bg-blue-600" />
          <div className="flex-1 bg-violet-600" />
          <div className="flex-1 bg-emerald-500" />
          <div className="flex-1 bg-orange-500" />
        </div>

        <div className="p-3.5 sm:p-6 space-y-3.5 sm:space-y-4">
          {/* সেকশন হেডার */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-none bg-gradient-to-br from-[#000080] to-violet-700 text-amber-300 flex items-center justify-center text-sm sm:text-base font-bold shadow-xs shrink-0">
                📄
              </div>
              <div>
                <h2 className="text-sm sm:text-lg font-black text-[#000080] leading-tight">
                  লেকচার শিট ও PDF ডাউনলোড
                </h2>
                <p className="hidden sm:block text-[11px] font-semibold text-slate-500">
                  চোখ আইকনে ক্লিক করে ওয়েবসাইটের ভেতরেই পড়ুন অথবা ডাউনলোড করুন
                </p>
              </div>
            </div>

            <span className="bg-orange-500 text-white text-[10px] sm:text-[11px] font-extrabold px-2.5 py-1 rounded-none border-l-4 border-[#000080]">
              মোট {filteredPdfs.length}টি PDF
            </span>
          </div>

          {/* শার্প-এজ PDF তালিকা */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
            {filteredPdfs.map((pdf, idx) => {
              const isEven = idx % 2 === 0;
              const isReading = activePdf?.id === pdf.id;

              return (
                <div
                  key={pdf.id}
                  className={`group flex items-center justify-between gap-2.5 rounded-none border px-3 py-2.5 sm:px-3.5 sm:py-3 transition-all duration-200 ${
                    isReading
                      ? "bg-amber-50 border-orange-500 border-l-4 border-l-orange-600 shadow-xs"
                      : isEven
                        ? "bg-blue-50/70 hover:bg-blue-100/80 border-blue-200 border-l-4 border-l-[#000080]"
                        : "bg-emerald-50/70 hover:bg-emerald-100/80 border-emerald-200 border-l-4 border-l-emerald-600"
                  }`}
                >
                  {/* বাম পাশ: PDF ব্যাজ ও পূর্ণ নাম */}
                  <div
                    onClick={() => setActivePdf(pdf)}
                    className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                  >
                    <span
                      className={`w-6 h-6 sm:w-7 sm:h-7 rounded-none text-white text-[8px] sm:text-[9px] font-black flex items-center justify-center shrink-0 ${
                        isEven ? "bg-violet-700" : "bg-orange-500"
                      }`}
                    >
                      PDF
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-extrabold text-[#000080] group-hover:text-violet-800 leading-snug break-words">
                        {pdf.title}
                      </p>
                      {isNewItem(pdf.createdAt) && (
                        <span className="inline-block mt-0.5 bg-red-600 text-white text-[8px] font-extrabold px-1.5 py-0.2 rounded-none animate-pulse">
                          NEW
                        </span>
                      )}
                    </div>
                  </div>

                  {/* ডান পাশ: ওয়েবসাইটের ভেতরে পড়ার বাটন ও ডাউনলোড বাটন */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActivePdf(pdf)}
                      title="ওয়েবসাইটের ভেতরে পড়ুন"
                      aria-label="ওয়েবসাইটের ভেতরে পড়ুন"
                      className={`inline-flex items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-none border-b-2 transition-colors cursor-pointer ${
                        isReading
                          ? "bg-orange-500 text-white border-[#000080]"
                          : "bg-[#000080] hover:bg-violet-700 text-white border-orange-400"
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
                        className="w-4 h-4 shrink-0"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <span className="hidden sm:inline text-[11px] font-extrabold">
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
                      className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-orange-500 text-white p-2 sm:px-2.5 sm:py-1.5 rounded-none border-b-2 border-[#000080] transition-colors cursor-pointer"
                    >
                      <svg
                        xmlns="http://w3.org"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4 shrink-0"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      <span className="hidden sm:inline text-[11px] font-extrabold">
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
          <div className="fixed inset-0 z-50 w-screen h-[100dvh] bg-slate-900 flex flex-col overflow-hidden m-0 p-0">
            {/* স্লিম টপ কন্ট্রোল বার */}
            {/* প্রিমিয়াম ও স্লিম টপ কন্ট্রোল বার */}
            <div className="w-full shrink-0 shadow-md">
              {/* ওপরে ৪ রঙের স্মার্ট অ্যাকসেন্ট লাইন */}
              <div className="w-full h-1 flex">
                <div className="flex-1 bg-blue-500" />
                <div className="flex-1 bg-violet-500" />
                <div className="flex-1 bg-emerald-400" />
                <div className="flex-1 bg-orange-500" />
              </div>

              <div className="w-full bg-gradient-to-r from-[#000080] via-violet-900 to-emerald-900 text-white px-3 sm:px-5 py-2 flex items-center justify-between gap-2.5 border-b border-white/15">
                {/* বাম পাশ: গ্লাস PDF ব্যাজ ও শিরোনাম */}
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="px-2 py-0.5 bg-orange-500 text-white text-[10px] font-black tracking-wider uppercase rounded-none border-b-2 border-amber-200 shrink-0 shadow-2xs">
                    PDF
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold truncate text-amber-200 tracking-wide">
                    {activePdf.title}
                  </p>
                </div>

                {/* ডান পাশ: স্মার্ট SVG ডাউনলোড ও ক্লোজ বাটন */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <a
                    href={getDownloadLink(activePdf.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    title="PDF ডাউনলোড করুন"
                    className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-extrabold px-2.5 py-1.5 sm:px-3.5 rounded-none border-b-2 border-amber-300 shadow-xs transition-all cursor-pointer"
                  >
                    <svg
                      xmlns="http://w3.org"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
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
                    className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-500 active:scale-95 text-white text-xs font-extrabold px-2.5 py-1.5 sm:px-3.5 rounded-none border-b-2 border-amber-300 shadow-xs transition-all cursor-pointer"
                  >
                    <svg
                      xmlns="http://w3.org"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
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
            <div className="flex-1 w-full h-full overflow-x-hidden overflow-y-auto bg-slate-100">
              <iframe
                src={getMobileFitPreviewLink(activePdf.url)}
                title={activePdf.title}
                className="w-full h-full border-0 block"
              />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
