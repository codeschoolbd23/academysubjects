import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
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
            className="text-red-600 underline font-black hover:text-[#000080] break-all"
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
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 font-sans text-left">
      {/* টপ নেভবার (Blue - Red - Yellow) */}
      <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-red-900 border-b-4 border-yellow-400 shadow-lg text-white">
        <div className="w-full h-1 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
        </div>

        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-3">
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
            className="px-3.5 py-2 bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-white border-b-2 border-red-600 text-xs font-black cursor-pointer transition shrink-0"
          >
            ← সব বিজ্ঞপ্তিতে ফিরুন
          </button>
        </div>
      </header>
      {/* মূল দুই-কলাম লেআউট (বামে বিস্তারিত + ডান সাইডবারে বৈধ তারিখের বিজ্ঞপ্তি) */}
      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 py-5 sm:py-7">
        {loading ? (
          <div className="bg-white border-2 border-[#000080]/20 p-10 text-center text-sm font-black text-[#000080]">
            নিয়োগ বিজ্ঞপ্তি লোড হচ্ছে...
          </div>
        ) : !activeCircular ? (
          <div className="bg-white border-2 border-[#000080]/20 p-10 text-center space-y-3">
            <p className="text-sm font-black text-red-600">
              বর্তমানে কোনো নিয়োগ বিজ্ঞপ্তি পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="px-4 py-2 bg-[#000080] text-yellow-300 text-xs font-black cursor-pointer"
            >
              ← জব পোর্টালে ফিরে যান
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* বাম কলাম: নির্বাচিত বিজ্ঞপ্তির পূর্ণাঙ্গ বিবরণ (৮ কলাম) */}
            <div className="lg:col-span-8 bg-white border-2 border-[#000080]/20 border-b-4 border-b-red-600 shadow-md overflow-hidden">
              <div className="w-full h-1.5 flex">
                <div className="flex-1 bg-[#000080]" />
                <div className="flex-1 bg-red-600" />
                <div className="flex-1 bg-yellow-400" />
              </div>

              <div className="bg-linear-to-r from-[#000080] via-blue-950 to-red-900 p-4 sm:p-5 text-white border-b-2 border-yellow-400">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="bg-yellow-400 text-[#000080] text-[10px] font-black px-2 py-0.5 uppercase tracking-wider">
                    OFFICIAL JOB CIRCULAR
                  </span>
                  {activeCircular.deadline && (
                    <span className="bg-red-600 text-yellow-300 border border-yellow-300/60 text-[10px] font-black px-2.5 py-0.5">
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

              <div className="p-4 sm:p-6 space-y-5">
                <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {renderTextWithInternalLinks(
                    activeCircular.description ||
                      "এই বিজ্ঞপ্তির জন্য বিস্তারিত বিবরণ যুক্ত করা হয়নি।",
                  )}
                </div>

                {activeUrl && (
                  <div className="pt-4 border-t-2 border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-amber-50/70 p-3.5 border border-amber-300">
                    <div className="min-w-0">
                      <span className="block text-xs font-black text-[#000080]">
                        🌐 অনলাইন আবেদন ও অফিশিয়াল পোর্টাল
                      </span>
                      <span className="block text-[11px] text-slate-600 truncate">
                        {activeUrl}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openExternalInsideApp(activeUrl, activeCircular.title)
                      }
                      className="px-4 py-2.5 bg-gradient-to-r from-[#000080] to-red-600 hover:from-red-600 hover:to-[#000080] text-yellow-300 hover:text-white border-b-2 border-yellow-400 text-xs font-black cursor-pointer transition shrink-0 shadow-sm"
                    >
                      অ্যাপের ভেতরে ওপেন করুন →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* ডান সাইডবার: চলমান ও বৈধ তারিখের বিজ্ঞপ্তিসমূহ (৪ কলাম) */}
            <aside className="lg:col-span-4 bg-white border-2 border-[#000080]/20 border-t-4 border-t-yellow-400 shadow-md overflow-hidden">
              <div className="bg-[#000080] px-4 py-3 text-white flex items-center justify-between border-b-2 border-red-600">
                <span className="text-xs sm:text-sm font-black text-yellow-300">
                  📅 চলমান ও বৈধ তারিখের বিজ্ঞপ্তি
                </span>
                <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5">
                  {validCirculars.length}টি
                </span>
              </div>

              <div className="p-3 space-y-2 max-h-[70vh] overflow-y-auto">
                {validCirculars.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6 font-bold">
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
                        className={`w-full text-left p-3 border-l-4 transition cursor-pointer ${
                          isSelected
                            ? "bg-blue-50 border-2 border-[#000080] border-l-red-600 shadow-xs"
                            : "bg-slate-50 hover:bg-amber-50/70 border border-slate-200 border-l-yellow-400"
                        }`}
                      >
                        <span className="block text-xs font-black text-[#000080] line-clamp-1">
                          {item.title}
                        </span>

                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="inline-block bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black px-2 py-0.5">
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
