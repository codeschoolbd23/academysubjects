import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../../firebase";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";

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

  // বৈধ বা চলমান তারিখের বিজ্ঞপ্তিগুলো ফিল্টার করা (ডান সাইডবারের জন্য)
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
      `/external?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
    );
  };

  const renderTextWithInternalLinks = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = String(text).split(urlRegex);

    return parts.map((part, index) => {
      if (/^https?:\/\//i.test(part)) {
        return (
          <a
            key={index}
            href={part}
            className="font-black break-all text-red-600 underline hover:text-[#000080]"
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  const activeUrl = activeCircular
    ? activeCircular.applyUrl ||
      activeCircular.link ||
      activeCircular.url ||
      activeCircular.website ||
      ""
    : "";

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-left font-sans text-slate-900">
      {/* টপ নেভবার (Blue - Red - Yellow) */}
      <header className="sticky top-0 z-50 w-full border-b-4 border-yellow-400 bg-gradient-to-r from-[#000070] via-[#000080] to-red-900 text-white shadow-lg">
        <div className="flex h-1 w-full">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6">
          <MedhaPulseLogo
            subtitle="JOB CIRCULAR & APPLICATION PORTAL"
            badgeText="JOB"
            onClick={() => navigate("/job")}
          />

          <button
            type="button"
            onClick={() =>
              navigate("/job", { state: { defaultSection: "circulars" } })
            }
            className="shrink-0 cursor-pointer border-b-2 border-red-600 bg-yellow-400 px-3.5 py-2 text-xs font-black text-[#000080] transition hover:bg-red-600 hover:text-white"
          >
            ← সব বিজ্ঞপ্তিতে ফিরুন
          </button>
        </div>
      </header>
      {/* মূল দুই-কলাম লেআউট (বামে বিস্তারিত + ডান সাইডবারে বৈধ তারিখের বিজ্ঞপ্তি) */}
      <main className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-7">
        {loading ? (
          <div className="border-2 border-[#000080]/20 bg-white p-10 text-center text-sm font-black text-[#000080]">
            নিয়োগ বিজ্ঞপ্তি লোড হচ্ছে...
          </div>
        ) : !activeCircular ? (
          <div className="space-y-3 border-2 border-[#000080]/20 bg-white p-10 text-center">
            <p className="text-sm font-black text-red-600">
              বর্তমানে কোনো নিয়োগ বিজ্ঞপ্তি পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="cursor-pointer bg-[#000080] px-4 py-2 text-xs font-black text-yellow-300"
            >
              ← জব পোর্টালে ফিরে যান
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* বাম কলাম: নির্বাচিত বিজ্ঞপ্তির পূর্ণাঙ্গ বিবরণ (৮ কলাম) */}
            <div className="overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-red-600 bg-white shadow-md lg:col-span-8">
              <div className="flex h-1.5 w-full">
                <div className="flex-1 bg-[#000080]" />
                <div className="flex-1 bg-red-600" />
                <div className="flex-1 bg-yellow-400" />
              </div>

              <div className="border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] via-blue-950 to-red-900 p-4 text-white sm:p-5">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="bg-yellow-400 px-2 py-0.5 text-[10px] font-black tracking-wider text-[#000080] uppercase">
                    OFFICIAL JOB CIRCULAR
                  </span>
                  {activeCircular.deadline && (
                    <span className="border border-yellow-300/60 bg-red-600 px-2.5 py-0.5 text-[10px] font-black text-yellow-300">
                      📅 আবেদনের শেষ তারিখ: {activeCircular.deadline}
                    </span>
                  )}
                </div>

                <h2
                  style={{ fontSize: "20px", lineHeight: "1.35", margin: 0 }}
                  className="font-black text-white"
                >
                  {activeCircular.title}
                </h2>
              </div>

              <div className="space-y-5 p-4 sm:p-6">
                <div className="text-xs leading-relaxed whitespace-pre-line text-slate-700 sm:text-sm">
                  {renderTextWithInternalLinks(
                    activeCircular.description ||
                      "এই বিজ্ঞপ্তির জন্য বিস্তারিত বিবরণ যুক্ত করা হয়নি।",
                  )}
                </div>

                {activeUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border border-t-2 border-amber-300 border-slate-100 bg-amber-50/70 p-3.5 pt-4">
                    <div className="min-w-0">
                      <span className="block text-xs font-black text-[#000080]">
                        🌐 অনলাইন আবেদন ও অফিশিয়াল পোর্টাল
                      </span>
                      <span className="block truncate text-[11px] text-slate-600">
                        {activeUrl}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openExternalInsideApp(activeUrl, activeCircular.title)
                      }
                      className="shrink-0 cursor-pointer border-b-2 border-yellow-400 bg-gradient-to-r from-[#000080] to-red-600 px-4 py-2.5 text-xs font-black text-yellow-300 shadow-sm transition hover:from-red-600 hover:to-[#000080] hover:text-white"
                    >
                      অ্যাপের ভেতরে ওপেন করুন →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* ডান সাইডবার: চলমান ও বৈধ তারিখের বিজ্ঞপ্তিসমূহ (৪ কলাম) */}
            <aside className="overflow-hidden border-2 border-t-4 border-[#000080]/20 border-t-yellow-400 bg-white shadow-md lg:col-span-4">
              <div className="flex items-center justify-between border-b-2 border-red-600 bg-[#000080] px-4 py-3 text-white">
                <span className="text-xs font-black text-yellow-300 sm:text-sm">
                  📅 চলমান ও বৈধ তারিখের বিজ্ঞপ্তি
                </span>
                <span className="bg-red-600 px-2 py-0.5 text-[10px] font-black text-white">
                  {validCirculars.length}টি
                </span>
              </div>

              <div className="max-h-[70vh] space-y-2 overflow-y-auto p-3">
                {validCirculars.length === 0 ? (
                  <p className="py-6 text-center text-xs font-bold text-slate-500">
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
                        className={`w-full cursor-pointer border-l-4 p-3 text-left transition ${
                          isSelected
                            ? "border-2 border-[#000080] border-l-red-600 bg-blue-50 shadow-xs"
                            : "border border-slate-200 border-l-yellow-400 bg-slate-50 hover:bg-amber-50/70"
                        }`}
                      >
                        <span className="line-clamp-1 block text-xs font-black text-[#000080]">
                          {item.title}
                        </span>

                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="inline-block border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                            ✓ শেষ তারিখ: {item.deadline || "চলমান"}
                          </span>

                          <span className="text-[10px] font-black text-red-600">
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
    </div>
  );
}
