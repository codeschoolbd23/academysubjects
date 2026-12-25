import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import Footer from "../../components/shared/Footer";

const isGovtJob = (item) => {
  const raw = String(
    item.jobType || item.category || item.type || "",
  ).toLowerCase();
  if (raw.includes("private") || raw.includes("বেসরকারি")) return false;
  if (raw.includes("gov") || raw.includes("সরকারি")) return true;
  const txt =
    `${item.title || ""} ${item.organization || ""} ${item.description || ""} ${item.link || ""}`.toLowerCase();
  return /govt|government|bangladesh bank|bb\.org\.bd|ministry|bpsc|bcs|ntrca|primary|সরকারি|মন্ত্রণালয়|অধিদপ্তর|বাংলাদেশ ব্যাংক/.test(
    txt,
  );
};

function GovtLogo() {
  return (
    <div
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
      style={{ backgroundColor: "#006a4e" }}
      title="সরকারি চাকরি"
    >
      <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none">
        <circle cx="18" cy="18" r="15" stroke="#facc15" strokeWidth="2" />
        <circle cx="18" cy="18" r="8.5" fill="#f42a41" />
        <path
          d="M18 11.5L19.5 16H24.2L20.4 18.8L21.9 23.3L18 20.5L14.1 23.3L15.6 18.8L11.8 16H16.5L18 11.5Z"
          fill="#facc15"
        />
      </svg>
    </div>
  );
}

const resolveCircularApplyUrl = (it) => {
  const direct = String(
    it?.link || it?.applyLink || it?.url || it?.website || "",
  ).trim();
  if (direct) return direct.startsWith("http") ? direct : "https://" + direct;
  const blob =
    String(it?.description || "") +
    " " +
    String(it?.details || "") +
    " " +
    String(it?.body || "");
  const rx = new RegExp("https?://[^\\s\"'<>)]+", "i");
  const m = blob.match(rx);
  return m ? m[0].replace(/[.,;]+$/, "") : "";
};

export default function JobCircularsPage() {
  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [selectedCircular, setSelectedCircular] = useState(null);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "jobCirculars"),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort(
          (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
        );
        setCirculars(list);
        setLoading(false);
      },
      () => setLoading(false),
    );
    return () => unsub();
  }, []);

  const filtered = circulars.filter((c) => {
    const gov = isGovtJob(c);
    if (filterType === "gov" && !gov) return false;
    if (filterType === "private" && gov) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return `${c.title || ""} ${c.organization || ""} ${c.description || ""}`
      .toLowerCase()
      .includes(q);
  });

  const focusCard = (item) => {
    setActiveId(item.id);
    const el = document.getElementById(`job-card-${item.id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    else setSelectedCircular(item);
  };

  return (
    <div className="flex min-h-screen flex-col bg-transparent">
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 pt-5 pb-20 text-left sm:px-4">
        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-3 p-4"
          style={{ background: "rgba(255,255,255,0.92)" }}
        >
          <div className="flex items-center gap-2">
            <span className="text-2xl">📢</span>
            <div
              className="text-lg font-semibold uppercase sm:text-xl"
              style={{ color: "#000080", WebkitTextFillColor: "#000080" }}
            >
              সাম্প্রতিক চাকরির সার্কুলার ({filtered.length}টি)
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="প্রতিষ্ঠান বা পদের নাম খুঁজুন..."
              className="h-9 px-3 text-xs font-bold"
            />
            <button
              type="button"
              onClick={() => setFilterType("all")}
              className="h-8 !rounded-full px-3.5 text-xs font-semibold uppercase"
            >
              সব ({circulars.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType("gov")}
              className="h-8 !rounded-full px-3.5 text-xs font-semibold uppercase"
            >
              সরকারি (GOV)
            </button>
            <button
              type="button"
              onClick={() => setFilterType("private")}
              className="h-8 !rounded-full px-3.5 text-xs font-semibold uppercase"
            >
              PRIVATE
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {loading ? (
              <div
                className="p-8 text-center text-sm font-semibold"
                style={{
                  background: "rgba(255,255,255,0.92)",
                  color: "#000080",
                }}
              >
                সার্কুলার লোড হচ্ছে...
              </div>
            ) : filtered.length === 0 ? (
              <div
                className="p-8 text-center text-sm font-bold"
                style={{
                  background: "rgba(255,255,255,0.92)",
                  color: "#475569",
                }}
              >
                কোনো চাকরির সার্কুলার পাওয়া যায়নি।
              </div>
            ) : (
              filtered.map((item) => {
                const gov = isGovtJob(item);
                const isSel = activeId === item.id;
                return (
                  <div
                    key={item.id}
                    id={`job-card-${item.id}`}
                    className="p-5"
                    style={{
                      background: isSel
                        ? "rgba(238,242,255,0.96)"
                        : "rgba(255,255,255,0.94)",
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {gov ? (
                          <GovtLogo />
                        ) : (
                          <div
                            className="flex h-11 shrink-0 items-center justify-center px-3 text-[11px] font-semibold uppercase"
                            style={{
                              backgroundColor: "#fce7f3",
                              color: "#9d174d",
                              WebkitTextFillColor: "#9d174d",
                            }}
                          >
                            PRIVATE
                          </div>
                        )}
                        <div className="min-w-0">
                          <span
                            className="inline-block px-2.5 py-0.5 text-[10px] font-semibold uppercase"
                            style={{
                              backgroundColor: gov ? "#dcfce7" : "#fce7f3",
                              color: gov ? "#166534" : "#9d174d",
                              WebkitTextFillColor: gov ? "#166534" : "#9d174d",
                            }}
                          >
                            {gov ? "সরকারি চাকরি (GOVT)" : "PRIVATE JOB"}
                          </span>
                          <div
                            className="mt-1 text-base font-semibold sm:text-lg"
                            style={{ color: "#000080" }}
                          >
                            {item.title || "নিয়োগ বিজ্ঞপ্তি"}
                          </div>
                        </div>
                      </div>
                      {(item.deadline || item.lastDate) && (
                        <span
                          className="shrink-0 px-2.5 py-1 text-xs font-semibold"
                          style={{
                            backgroundColor: "#fee2e2",
                            color: "#991b1b",
                            WebkitTextFillColor: "#991b1b",
                          }}
                        >
                          শেষ: {item.deadline || item.lastDate}
                        </span>
                      )}
                    </div>

                    {item.description && (
                      <p
                        className="mt-3 line-clamp-3 text-xs leading-relaxed font-medium sm:text-sm"
                        style={{ color: "#334155" }}
                      >
                        {item.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCircular(item)}
                        className="h-9 !rounded-full px-4 text-xs font-semibold uppercase"
                      >
                        • বিস্তারিত পড়ুন
                      </button>
                      {(() => {
                        const applyHref = resolveCircularApplyUrl(item);
                        if (!applyHref) return null;
                        return (
                          <a
                            href={applyHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            role="button"
                            style={{
                              background:
                                "linear-gradient(135deg, #059669 0%, #047857 100%)",
                              color: "#ffffff",
                              WebkitTextFillColor: "#ffffff",
                              border: "1.5px solid #fde047",
                              boxShadow:
                                "0 6px 16px -4px rgba(5, 150, 105, 0.45)",
                            }}
                            className="inline-flex h-9 items-center gap-1.5 !rounded-full px-5 text-xs font-semibold uppercase transition hover:scale-[1.03]"
                          >
                            <span>🌐</span>
                            <span>আবেদন করুন →</span>
                          </a>
                        );
                      })()}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <aside className="lg:sticky lg:top-14 lg:col-span-4">
            <div
              className="p-4"
              style={{ background: "rgba(255,255,255,0.94)" }}
            >
              <div className="mb-3 flex items-center justify-between">
                <div
                  className="text-xs font-semibold uppercase sm:text-sm"
                  style={{ color: "#000080" }}
                >
                  🕒 MOST RECENT JOBS ({circulars.length})
                </div>
                <span
                  className="text-[10px] font-semibold uppercase"
                  style={{ color: "#d611d0" }}
                >
                  সাম্প্রতিক
                </span>
              </div>
              <div className="max-h-[70vh] space-y-2 overflow-y-auto pr-1">
                {circulars.map((cItem) => {
                  const gov = isGovtJob(cItem);
                  return (
                    <div
                      key={cItem.id}
                      onClick={() => focusCard(cItem)}
                      className="flex cursor-pointer items-center justify-between gap-2 p-2.5"
                      style={{
                        background:
                          activeId === cItem.id
                            ? "rgba(214,17,208,0.12)"
                            : "#f8fafc",
                      }}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {gov ? (
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold"
                            style={{
                              backgroundColor: "#006a4e",
                              color: "#facc15",
                              WebkitTextFillColor: "#facc15",
                            }}
                          >
                            GOV
                          </span>
                        ) : (
                          <span
                            className="shrink-0 px-1.5 py-0.5 text-[9px] font-semibold uppercase"
                            style={{
                              backgroundColor: "#fce7f3",
                              color: "#9d174d",
                              WebkitTextFillColor: "#9d174d",
                            }}
                          >
                            PRIVATE
                          </span>
                        )}
                        <div className="min-w-0">
                          <div
                            className="truncate text-xs font-semibold"
                            style={{ color: "#000080" }}
                          >
                            {cItem.title || "নিয়োগ বিজ্ঞপ্তি"}
                          </div>
                          {(cItem.deadline || cItem.lastDate) && (
                            <div
                              className="text-[10px] font-bold"
                              style={{ color: "#64748b" }}
                            >
                              শেষ: {cItem.deadline || cItem.lastDate}
                            </div>
                          )}
                        </div>
                      </div>
                      <span
                        className="shrink-0 text-xs font-semibold"
                        style={{ color: "#d611d0" }}
                      >
                        →
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {selectedCircular && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6 text-left"
            style={{ background: "#ffffff" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {isGovtJob(selectedCircular) ? (
                  <GovtLogo />
                ) : (
                  <span
                    className="px-2.5 py-1 text-xs font-semibold uppercase"
                    style={{
                      backgroundColor: "#fce7f3",
                      color: "#9d174d",
                      WebkitTextFillColor: "#9d174d",
                    }}
                  >
                    PRIVATE JOB
                  </span>
                )}
                <div>
                  <div
                    className="text-lg font-semibold"
                    style={{ color: "#000080" }}
                  >
                    {selectedCircular.title}
                  </div>
                  {(selectedCircular.deadline || selectedCircular.lastDate) && (
                    <div
                      className="text-xs font-bold"
                      style={{ color: "#dc2626" }}
                    >
                      শেষ:{" "}
                      {selectedCircular.deadline || selectedCircular.lastDate}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCircular(null)}
                className="h-8 w-8 !rounded-full !p-0 text-xs font-semibold"
              >
                ✕
              </button>
            </div>
            <div
              className="mt-4 text-xs leading-relaxed font-medium whitespace-pre-line sm:text-sm"
              style={{ color: "#1e293b" }}
            >
              {selectedCircular.description}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedCircular(null)}
                className="h-9 !rounded-full px-4 text-xs font-semibold uppercase"
              >
                বন্ধ করুন
              </button>
              {(selectedCircular.link ||
                selectedCircular.applyLink ||
                selectedCircular.url) && (
                <a
                  href={
                    selectedCircular.link ||
                    selectedCircular.applyLink ||
                    selectedCircular.url
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  role="button"
                  className="inline-flex h-9 items-center gap-1.5 !rounded-full px-5 text-xs font-semibold uppercase"
                >
                  🌐 আবেদন / লিংক →
                </a>
              )}
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}
