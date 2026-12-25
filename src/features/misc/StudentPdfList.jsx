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
    document.body.style.overflow = activePdf ? "hidden" : "";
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
      <div className="card border-primary/20 bg-base-100 mb-4 w-full overflow-hidden rounded-3xl border text-left shadow-xl">
        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-amber-400/80 px-4 py-3 text-white sm:px-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-300/60 bg-white/15 text-lg text-amber-300 shadow-xs">
              📄
            </div>
            <div>
              <h2 className="text-sm leading-tight font-semibold text-white sm:text-lg">
                লেকচার শিট ও PDF ডাউনলোড
              </h2>
              <p className="hidden text-[11px] font-semibold text-amber-200/90 sm:block">
                পড়ুন বাটনে ক্লিক করে ওয়েবসাইটের ভেতরেই পড়ুন অথবা ডাউনলোড করুন
              </p>
            </div>
          </div>
          <span className="badge badge-warning badge-md text-neutral font-semibold shadow-xs">
            📚 মোট {filteredPdfs.length}টি PDF
          </span>
        </div>

        <div className="p-3.5 sm:p-5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPdfs.map((pdf, idx) => {
              const isEven = idx % 2 === 0;
              const isReading = activePdf?.id === pdf.id;

              return (
                <div
                  key={pdf.id}
                  className={`card group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl active:scale-[0.99] ${
                    isReading
                      ? "border-2 border-amber-400 bg-amber-50/50 shadow-lg"
                      : "border-primary/15 bg-base-100 hover:border-secondary shadow-sm"
                  }`}
                >
                  {/* সেকশন ও কম্পোনেন্ট অংশ */}
                  <div
                    style={{
                      background: isEven
                        ? "linear-gradient(90deg, #090d3a 0%, #3b0764 100%)"
                        : "linear-gradient(90deg, #065f46 0%, #0d9488 100%)",
                    }}
                    className="absolute top-0 right-0 left-0 h-1 transition-all duration-300 group-hover:h-1.5"
                  />

                  {/* সেকশন ও কম্পোনেন্ট অংশ */}
                  <div className="via-primary/5 pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

                  {/* সেকশন ও কম্পোনেন্ট অংশ */}
                  <div
                    onClick={() => setActivePdf(pdf)}
                    className="relative z-10 flex cursor-pointer items-start gap-3 pt-1"
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-2xl font-semibold text-white shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${
                        isEven
                          ? "from-primary to-secondary bg-gradient-to-br"
                          : "bg-gradient-to-br from-emerald-700 to-teal-500"
                      }`}
                    >
                      <span className="text-[10px] tracking-wider">PDF</span>
                      <span className="text-xs leading-none">📑</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="badge badge-ghost border-base-300 text-primary text-[10px] font-semibold">
                          SHEET #{String(idx + 1).padStart(2, "0")}
                        </span>
                        {isNewItem(pdf.createdAt) && (
                          <span className="badge badge-warning badge-xs text-neutral animate-pulse font-semibold">
                            NEW
                          </span>
                        )}
                      </div>
                      <p className="text-primary group-hover:text-secondary mt-1 line-clamp-2 text-xs leading-snug font-semibold break-words transition-colors duration-200 sm:text-sm">
                        {pdf.title}
                      </p>
                    </div>
                  </div>

                  {/* সেকশন ও কম্পোনেন্ট অংশ */}
                  <div className="border-base-200 relative z-10 mt-3.5 flex items-center justify-between gap-2 border-t pt-2.5">
                    <button
                      type="button"
                      onClick={() => setActivePdf(pdf)}
                      title="ওয়েবসাইটের ভেতরে পড়ুন"
                      style={
                        isReading
                          ? undefined
                          : {
                              background:
                                "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                            }
                      }
                      className={`btn btn-xs sm:btn-sm flex-1 rounded-full font-semibold shadow-xs transition-all duration-300 group-hover:scale-[1.02] ${
                        isReading
                          ? "btn-warning text-neutral"
                          : "border-amber-400/60 text-white"
                      }`}
                    >
                      <svg
                        xmlns="http://w3.org"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        className="h-3.5 w-3.5"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <span>পড়ুন</span>
                    </button>

                    <a
                      href={getDownloadLink(pdf.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      title="PDF ডাউনলোড করুন"
                      className="btn btn-xs sm:btn-sm btn-outline btn-primary rounded-full px-3 font-semibold transition-transform duration-200 hover:scale-105"
                    >
                      <svg
                        xmlns="http://w3.org"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        className="h-3.5 w-3.5"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      <span className="hidden sm:inline">PDF</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {activePdf &&
        createPortal(
          <div className="bg-base-100 fixed inset-0 z-[9999] flex h-[100dvh] w-screen flex-col overflow-hidden">
            <div
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="flex w-full shrink-0 items-center justify-between gap-2 border-b-2 border-amber-400 px-3 py-2 text-white shadow-md sm:px-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="badge badge-warning badge-sm text-neutral shrink-0 font-semibold">
                  PDF
                </span>
                <p className="truncate text-xs font-semibold tracking-wide sm:text-sm">
                  {activePdf.title}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={getDownloadLink(activePdf.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full font-semibold"
                >
                  ⬇ ডাউনলোড
                </a>
                <button
                  type="button"
                  onClick={() => setActivePdf(null)}
                  className="btn btn-xs sm:btn-sm btn-error rounded-full font-semibold text-white"
                >
                  ✕ বন্ধ করুন
                </button>
              </div>
            </div>
            <div className="bg-base-200 h-full w-full flex-1 overflow-y-auto">
              <iframe
                src={getMobileFitPreviewLink(activePdf.url)}
                title={activePdf.title}
                className="block h-full w-full border-0"
              />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
