import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import Footer from "../../components/shared/Footer";

export default function JobCircularsPage() {
  const navigate = useNavigate();
  const [circulars, setCirculars] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubCirc = onSnapshot(
      collection(db, "jobCirculars"),
      (snap) => {
        setCirculars(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false),
    );
    return () => unsubCirc();
  }, []);

  const filteredCirculars = circulars.filter((c) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return [c.title, c.organization, c.description, c.postName].some((v) =>
      String(v || "")
        .toLowerCase()
        .includes(q),
    );
  });

  const openApplyLink = (circ) => {
    const url = circ.applyUrl || circ.link || circ.url || "";
    if (!url) return;
    navigate(
      `/external?doc=medhapulse-${encodeURIComponent(
        String(circ.title || "circular")
          .trim()
          .replace(/\s+/g, "-"),
      )}`,
      { state: { url, title: circ.title } },
    );
  };

  return (
    <div className="bg-base-200/60 flex min-h-[100dvh] w-full flex-col text-left font-sans">
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-5">
        <div className="card border-primary/15 bg-base-100 space-y-4 rounded-3xl border p-4 shadow-lg sm:p-6">
          <div className="border-base-200 flex flex-col justify-between gap-3 border-b pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <h1 className="text-primary text-base font-semibold sm:text-xl">
                📢 সাম্প্রতিক চাকরির সার্কুলার
              </h1>
              <span className="badge badge-primary badge-md font-semibold text-white">
                {filteredCirculars.length}টি
              </span>
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="প্রতিষ্ঠান বা পদের নাম লিখে খুঁজুন..."
              className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold sm:w-72"
            />
          </div>

          {loading ? (
            <div className="text-primary py-10 text-center text-xs font-semibold">
              <span className="loading loading-spinner loading-sm mr-2" />{" "}
              সার্কুলার লোড হচ্ছে...
            </div>
          ) : filteredCirculars.length === 0 ? (
            <p className="text-base-content/60 py-8 text-center text-xs font-bold">
              এখনো কোনো সার্কুলার যুক্ত করা হয়নি।
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredCirculars.map((circ) => {
                const applyUrl = circ.applyUrl || circ.link || circ.url || "";
                return (
                  <div
                    key={circ.id}
                    className="card border-primary/15 border-l-secondary bg-base-100 flex flex-col justify-between gap-3 rounded-2xl border border-l-4 p-4 shadow-sm transition-all hover:shadow-md"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-primary text-sm font-semibold sm:text-base">
                          {circ.title}
                        </h3>
                        {circ.deadline && (
                          <span className="badge badge-error badge-sm shrink-0 font-semibold text-white">
                            শেষ: {circ.deadline}
                          </span>
                        )}
                      </div>
                      {circ.organization && (
                        <span className="badge badge-secondary badge-outline badge-xs font-extrabold">
                          {circ.organization}
                        </span>
                      )}
                      {circ.description && (
                        <p className="text-base-content/80 line-clamp-3 text-xs leading-relaxed font-medium">
                          {circ.description}
                        </p>
                      )}
                    </div>

                    <div className="border-base-200 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/job/circular/${circ.id}`)}
                        className="btn btn-xs sm:btn-sm btn-outline btn-primary rounded-full font-semibold"
                      >
                        • বিস্তারিত পড়ুন
                      </button>
                      {applyUrl && (
                        <button
                          type="button"
                          onClick={() => openApplyLink(circ)}
                          className="btn btn-xs sm:btn-sm btn-success rounded-full font-semibold text-white"
                        >
                          🌐 আবেদন / লিংক →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
