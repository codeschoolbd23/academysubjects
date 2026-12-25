import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../../firebase";
import Footer from "../../components/shared/Footer";

export default function JobCircularDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "jobCirculars"),
      orderBy("createdAt", "desc"),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setCirculars(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false),
    );
    return () => unsub();
  }, []);

  const validCirculars = circulars.filter((c) => {
    if (!c.deadline) return true;
    const parsed = Date.parse(c.deadline);
    if (!Number.isNaN(parsed)) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return parsed >= today.getTime();
    }
    return true;
  });

  const activeCircular =
    circulars.find((c) => c.id === id) ||
    validCirculars[0] ||
    circulars[0] ||
    null;

  const openExternalInsideApp = (url, title) => {
    if (!url) return;
    navigate(
      `/external?doc=medhapulse-${encodeURIComponent(
        String(title || "circular")
          .trim()
          .replace(/\s+/g, "-"),
      )}`,
      { state: { url, title } },
    );
  };

  const renderTextWithInternalLinks = (text) => {
    if (!text) return null;
    return String(text)
      .split(/(https?:\/\/[^\s]+)/g)
      .map((part, index) =>
        /^https?:\/\//i.test(part) ? (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="link link-primary font-bold break-all"
          >
            {part}
          </a>
        ) : (
          part
        ),
      );
  };

  const activeUrl = activeCircular
    ? activeCircular.applyUrl ||
      activeCircular.link ||
      activeCircular.url ||
      activeCircular.website ||
      ""
    : "";

  return (
    <div className="bg-base-200/60 flex min-h-screen flex-col text-left font-sans">
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-5">
        {loading ? (
          <div className="card border-primary/15 bg-base-100 text-primary rounded-3xl border p-8 text-center text-sm font-semibold shadow-sm">
            <span className="loading loading-spinner loading-sm mr-2" /> নিয়োগ
            বিজ্ঞপ্তি লোড হচ্ছে...
          </div>
        ) : !activeCircular ? (
          <div className="card border-primary/15 bg-base-100 space-y-3 rounded-3xl border p-8 text-center shadow-sm">
            <p className="text-primary text-sm font-semibold">
              বর্তমানে কোনো নিয়োগ বিজ্ঞপ্তি পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="btn btn-sm btn-primary mx-auto rounded-full font-semibold text-white"
            >
              ← জব পোর্টালে ফিরে যান
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            <div className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-lg lg:col-span-8">
              <div className="flex h-1.5 w-full">
                <div className="bg-primary flex-1" />
                <div className="bg-secondary flex-1" />
                <div className="bg-accent flex-1" />
              </div>

              <div
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="p-4 text-white sm:p-6"
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold uppercase">
                    OFFICIAL JOB CIRCULAR
                  </span>
                  {activeCircular.deadline && (
                    <span className="badge badge-error badge-xs sm:badge-sm font-semibold text-white">
                      📅 আবেদনের শেষ তারিখ: {activeCircular.deadline}
                    </span>
                  )}
                </div>
                <h2 className="text-lg leading-snug font-semibold sm:text-2xl">
                  {activeCircular.title}
                </h2>
              </div>

              <div className="space-y-4 p-4 sm:p-6">
                <div className="text-base-content text-xs leading-relaxed font-medium whitespace-pre-line sm:text-sm">
                  {renderTextWithInternalLinks(
                    activeCircular.description ||
                      "এই বিজ্ঞপ্তির জন্য বিস্তারিত বিবরণ যুক্ত করা হয়নি।",
                  )}
                </div>

                {activeUrl && (
                  <div className="border-primary/15 bg-base-200/80 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4">
                    <div className="min-w-0 flex-1">
                      <span className="text-primary block text-xs font-semibold">
                        🌐 অনলাইন আবেদন ও অফিশিয়াল পোর্টাল
                      </span>
                      <span className="text-base-content/70 block truncate text-[11px] font-semibold">
                        {activeUrl}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openExternalInsideApp(activeUrl, activeCircular.title)
                      }
                      className="btn btn-sm btn-primary shrink-0 rounded-full font-semibold text-white"
                    >
                      অ্যাপের ভেতরে ওপেন করুন →
                    </button>
                  </div>
                )}
              </div>
            </div>

            <aside className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-lg lg:col-span-4">
              <div className="border-base-300 bg-base-200/80 flex items-center justify-between border-b px-4 py-3">
                <span className="text-primary text-xs font-semibold sm:text-sm">
                  📅 চলমান ও বৈধ বিজ্ঞপ্তি
                </span>
                <span className="badge badge-primary badge-sm font-semibold text-white">
                  {validCirculars.length}টি
                </span>
              </div>

              <div className="max-h-[70vh] space-y-2 overflow-y-auto p-3">
                {validCirculars.length === 0 ? (
                  <p className="text-base-content/60 py-4 text-center text-xs font-bold">
                    বর্তমানে কোনো চলমান বিজ্ঞপ্তি নেই।
                  </p>
                ) : (
                  validCirculars.map((item) => {
                    const isSelected = item.id === activeCircular.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(`/job/circular/${item.id}`)}
                        className={`w-full cursor-pointer rounded-2xl border p-3 text-left transition ${isSelected ? "border-secondary bg-primary text-white shadow-sm" : "border-base-300 bg-base-100 text-primary hover:bg-base-200"}`}
                      >
                        <span className="line-clamp-1 block text-xs font-semibold">
                          {item.title}
                        </span>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span
                            className={`badge badge-xs font-bold ${isSelected ? "badge-warning text-neutral" : "badge-ghost"}`}
                          >
                            ✓ শেষ তারিখ: {item.deadline || "চলমান"}
                          </span>
                          <span className="text-[10px] font-semibold">
                            {isSelected ? "পড়ছেন ●" : "দেখুন →"}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
