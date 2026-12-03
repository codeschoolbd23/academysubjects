import { useState, useRef, useEffect } from "react";

export default function QuizNotificationBell({
  validQuizBanks,
  subjectPdfs = [],
  subjects,
  onSelectQuiz,
  onSelectPdfSubject,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // গত ২৪ ঘণ্টার (১ দিন) মধ্যে যোগ করা কুইজ ও PDF-গুলোকে "নতুন" হিসেবে ধরা হবে
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const now = Date.now();

  const newQuizzes = validQuizBanks
    .filter((qb) => {
      if (!qb.createdAt?.toMillis) return false;
      return now - qb.createdAt.toMillis() <= ONE_DAY_MS;
    })
    .map((qb) => ({
      ...qb,
      notifType: "quiz",
      timestamp: qb.createdAt.toMillis(),
    }));

  const newPdfs = subjectPdfs
    .filter((pdf) => {
      if (!pdf.createdAt?.toMillis) return false;
      return now - pdf.createdAt.toMillis() <= ONE_DAY_MS;
    })
    .map((pdf) => ({
      ...pdf,
      notifType: "pdf",
      timestamp: pdf.createdAt.toMillis(),
    }));

  // নতুন কুইজ ও নতুন PDF একসাথে করে সময় অনুযায়ী সাজানো
  const allNotifications = [...newQuizzes, ...newPdfs].sort(
    (a, b) => b.timestamp - a.timestamp,
  );

  // বাইরে ক্লিক করলে ড্রপডাউন বন্ধ করা
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* গোল ও অ্যানিমেটেড বেল আইকন বাটন */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="নতুন কুইজ ও PDF নোটিফিকেশন"
        className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white transition hover:bg-white/25"
      >
        <span className="text-base leading-none transition-transform group-hover:rotate-12">
          🔔
        </span>

        {allNotifications.length > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 animate-bounce items-center justify-center rounded-full border border-yellow-300 bg-red-600 text-[10px] leading-none font-black text-yellow-300 shadow-md">
            {allNotifications.length}
          </span>
        )}
      </button>

      {/* ৩ডি শার্প-এজ নোটিফিকেশন ড্রপডাউন তালিকা (Red-Yellow-Blue-Orange থিম) */}
      {isOpen && (
        <div className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-none border-2 border-b-4 border-[#000080] border-b-red-600 bg-white text-left shadow-[0_22px_50px_-10px_rgba(0,0,128,0.45)] sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2.5 sm:w-96">
          {/* একদম ওপরে ৪ রঙের (Red-Yellow-Blue-Orange) স্মার্ট স্ট্রিপ */}
          <div className="flex h-1.5 w-full">
            <div className="flex-1 bg-red-600" />
            <div className="flex-1 bg-yellow-400" />
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-orange-500" />
          </div>

          {/* হেডার বার */}
          <div className="flex items-center justify-between border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] via-blue-900 to-red-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="inline-block h-5 w-2 bg-yellow-400" />
              <span className="text-xs font-black tracking-wide sm:text-sm">
                নতুন আপডেট নোটিফিকেশন
              </span>
            </div>
            <span className="rounded-none border-b-2 border-yellow-300 bg-orange-500 px-2.5 py-0.5 text-xs font-black text-white shadow-xs">
              {allNotifications.length}টি নতুন
            </span>
          </div>

          {/* নোটিফিকেশন তালিকা */}
          <div className="max-h-[65vh] divide-y divide-blue-100 overflow-y-auto pb-3">
            {allNotifications.length === 0 ? (
              <p className="py-8 text-center text-xs font-bold text-slate-500">
                গত ২৪ ঘণ্টায় কোনো নতুন কুইজ বা PDF যুক্ত হয়নি।
              </p>
            ) : (
              allNotifications.map((item) => {
                const sub = subjects.find((s) => s.id === item.subjectId);
                const isPdf = item.notifType === "pdf";

                return (
                  <div
                    key={`${item.notifType}-${item.id}`}
                    onClick={() => {
                      setIsOpen(false);
                      if (isPdf) {
                        if (onSelectPdfSubject && sub) onSelectPdfSubject(sub);
                      } else {
                        onSelectQuiz(sub, item);
                      }
                    }}
                    className="group flex items-center justify-between gap-3 border-l-4 border-l-transparent bg-white p-3.5 text-left transition-all duration-200 hover:border-l-red-600 hover:bg-linear-to-r hover:from-blue-50/90 hover:via-yellow-50/70 hover:to-orange-50/70 sm:p-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      {/* ওপরের সারি: বিষয়ের নাম ও নতুন কুইজ/PDF ব্যাজ */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="truncate rounded-none border-l-3 border-l-orange-500 bg-yellow-100 px-2 py-0.5 text-[10px] font-extrabold text-[#000080] sm:text-[11px]">
                          {sub?.title || "বিষয়"}
                        </span>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-none px-2 py-0.5 text-[10px] font-extrabold text-white ${
                            isPdf ? "bg-[#000080]" : "bg-red-600"
                          }`}
                        >
                          <span>{isPdf ? "📄" : "📝"}</span>
                          <span>{isPdf ? "নতুন PDF" : "নতুন কুইজ"}</span>
                        </span>
                      </div>

                      {/* শিরোনাম */}
                      <p className="truncate text-sm leading-snug font-black text-[#000080] transition-colors group-hover:text-red-600">
                        {item.title}
                      </p>

                      {/* নিচের নির্দেশনা */}
                      <p className="text-[11px] font-bold text-orange-600 transition-colors group-hover:text-[#000080]">
                        {isPdf
                          ? "ক্লিক করে লেকচার শিট দেখুন"
                          : "ক্লিক করে এখনই কুইজ শুরু করুন"}
                      </p>
                    </div>

                    {/* ডানপাশের স্মার্ট Chevron SVG আইকন */}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-none bg-blue-50 text-[#000080] transition-all group-hover:scale-110 group-hover:bg-red-600 group-hover:text-yellow-300">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
