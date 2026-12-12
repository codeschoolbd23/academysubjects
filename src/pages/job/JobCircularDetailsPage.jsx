import JobNavbar from "../../features/job/JobNavbar";
import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../../firebase";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function JobCircularDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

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
    navigate(`/external?doc=medhapulse-${encodeURIComponent(String(title  || "lecture").trim().replace(/\s+/g, "-"))}`, { state: { url: url, title: title  } });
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
            className="font-semibold break-all  underline "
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
    <div className="min-h-screen  text-left font-sans  rounded-none shadow-none border-0 bg-transparent">
      <main className="max-w-full w-full sm: m-0 p-0.5 bg-transparent">
        {loading ? (
          <div className="-200/20 p-2.5 text-center text-sm font-semibold  -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            নিয়োগ বিজ্ঞপ্তি লোড হচ্ছে...
          </div>
        ) : !activeCircular ? (
          <div className="space-y-0.5.5 -200/20 p-2.5 text-center -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            <p className="text-sm font-semibold ">
              বর্তমানে কোনো নিয়োগ বিজ্ঞপ্তি পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => (window.location.pathname.startsWith("/quiz/subject/") ? null : navigate("/job"))}
              className="cursor-pointer  px-2 py-2 text-xs font-semibold "
            >
              ← জব পোর্টালে ফিরে যান
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-0.5 lg:grid-cols-12 rounded-none shadow-none border-0 bg-transparent">
            <div className="overflow-hidden -4 -[#000080]/20 -red-600 lg:col-span-8 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
              <div className="flex h-1.5 w-full rounded-none shadow-none border-0 bg-transparent">
                <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
                <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
                <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
              </div>

              <div className="bg-linear- ] p-2  sm:p-2 rounded-none shadow-none border-0 bg-transparent">
                <div className="mb-2 flex flex-wrap items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                  <span className="  px-2 py-0.5 text-[10px] font-semibold tracking-wider  uppercase">
                    OFFICIAL JOB CIRCULAR
                  </span>
                  {activeCircular.deadline && (
                    <span className="-300/60  px-2.5 py-0.5 text-[10px] font-semibold ">
                      📅 আবেদনের শেষ তারিখ: {activeCircular.deadline}
                    </span>
                  )}
                </div>

                <h2
                  style={{ fontSize: "20px", lineHeight: "1.35", margin: 0 }}
                  className="font-semibold "
                >
                  {activeCircular.title}
                </h2>
              </div>

              <div className="space-y-0.5 p-2 sm:p-2.5 rounded-none shadow-none border-0 bg-transparent">
                <div className="text-xs leading-relaxed whitespace-pre-line  sm:text-sm rounded-none shadow-none border-0 bg-transparent">
                  {renderTextWithInternalLinks(
                    activeCircular.description ||
                      "এই বিজ্ঞপ্তির জন্য বিস্তারিত বিবরণ যুক্ত করা হয়নি।",
                  )}
                </div>

                {activeUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-0.5.5 -100 p-3.5 pt-0 mt-0 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                    <div className="min-w-0 rounded-none shadow-none border-0 bg-transparent">
                      <span className="block text-xs font-semibold ">
                        🌐 অনলাইন আবেদন ও অফিশিয়াল পোর্টাল
                      </span>
                      <span className="block truncate text-[11px] ">
                        {activeUrl}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openExternalInsideApp(activeUrl, activeCircular.title)
                      }
                      className="shrink-0 cursor-pointer    px-2 py-2.5 text-xs font-semibold  shadow-none transition hover: hover: "
                    >
                      অ্যাপের ভেতরে ওপেন করুন →
                    </button>
                  </div>
                )}
              </div>
            </div>

            <aside className="overflow-hidden -4 -[#000080]/20 -yellow-400  shadow-none lg:col-span-4">
              <div className="flex items-center justify-between  px-2 py-1.5  rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                <span className="text-xs font-semibold  sm:text-sm">
                  📅 চলমান ও বৈধ তারিখের বিজ্ঞপ্তি
                </span>
                <span className=" px-2 py-0.5 text-[10px] font-semibold ">
                  {validCirculars.length}টি
                </span>
              </div>

              <div className="max-h-[70vh] space-y-0.5 overflow-y-auto p-3 rounded-none shadow-none border-0 bg-transparent">
                {validCirculars.length === 0 ? (
                  <p className="py-2 text-center text-xs font-bold ">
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
                        className={`w-full cursor-pointer -[1.5px] p-3 text-left transition ${
                          isSelected
                            ? " -200 -red-600  shadow-none"
                            : " -200 -yellow-400  "
                        }`}
                      >
                        <span className="line-clamp-1 block text-xs font-semibold ">
                          {item.title}
                        </span>

                        <div className="mt-1.5 flex items-center justify-between gap-0.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                          <span className="inline-block -300  px-2 py-0.5 text-[10px] font-semibold ">
                            ✓ শেষ তারিখ: {item.deadline || "চলমান"}
                          </span>

                          <span className="text-[10px] font-semibold ">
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
