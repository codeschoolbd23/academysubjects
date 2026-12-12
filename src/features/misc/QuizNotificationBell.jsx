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
    <div className="relative rounded-none shadow-none border-0 bg-transparent" ref={dropdownRef}>
      {/* গোল ও অ্যানিমেটেড বেল আইকন বাটন */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="নতুন কুইজ ও PDF নোটিফিকেশন"
        className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full   transition "
      >
        <span className="text-base leading-none transition-transform group-hover:rotate-12">
          🔔
        </span>

        {allNotifications.length > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 animate-bounce items-center justify-center rounded-full -300  text-[10px] leading-none font-semibold  shadow-none pointer-events-none">
            {allNotifications.length}
          </span>
        )}
      </button>

      {/* ৩ডি শার্প-এজ নোটিফিকেশন ড্রপডাউন তালিকা (Red-Yellow-Blue-Orange থিম) */}
      {isOpen && (
        <div className="fixed inset-x-3 top-16 z-50 overflow-hidden -4 -[#000080] -red-600 text-left -10px_transparent] sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2.5 sm:w-96 -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent pointer-events-none">
          {/* একদম ওপরে ৪ রঙের (Red-Yellow-Blue-Orange) স্মার্ট স্ট্রিপ */}
          <div className="flex h-1.5 w-full rounded-none shadow-none border-0 bg-transparent">
            <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
            <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
            <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
            <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
          </div>

          {/* হেডার বার */}
          <div className="flex items-center justify-between bg-linear- ] px-2 py-1.5  rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
            <div className="flex items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
              <span className="inline-block h-5 w-2  " />
              <span className="text-xs font-semibold tracking-wide sm:text-sm">
                নতুন আপডেট নোটিফিকেশন
              </span>
            </div>
            <span className="rounded-lg  px-2.5 py-0.5 text-xs font-semibold  shadow-none">
              {allNotifications.length}টি নতুন
            </span>
          </div>

          {/* নোটিফিকেশন তালিকা */}
          <div className="max-h-[65vh] -100 overflow-y-auto pb-3 rounded-none shadow-none border-0 bg-transparent">
            {allNotifications.length === 0 ? (
              <p className="py-2 text-center text-xs font-bold ">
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
                    className="group flex items-center justify-between gap-0.5.5 -[1.5px] -transparent  p-3.5 text-left transition-all duration-200 -red-600 hover:bg-linear-to-r hover: hover: hover: sm:p-2"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                      {/* ওপরের সারি: বিষয়ের নাম ও নতুন কুইজ/PDF ব্যাজ */}
                      <div className="flex flex-wrap items-center justify-between gap-0.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                        <span className="truncate rounded-lg -3 -orange-500  px-2 py-0.5 text-[10px] font-medium  sm:text-[11px]">
                          {sub?.title || "বিষয়"}
                        </span>

                        <span
                          className={`inline-flex shrink-0 items-center gap-0.5 rounded-lg px-2 py-0.5 text-[10px] font-medium  ${
                            isPdf ? "" : ""
                          }`}
                        >
                          <span>{isPdf ? "📄" : "📝"}</span>
                          <span>{isPdf ? "নতুন PDF" : "নতুন কুইজ"}</span>
                        </span>
                      </div>

                      {/* শিরোনাম */}
                      <p className="truncate text-sm leading-snug font-semibold  transition-colors ">
                        {item.title}
                      </p>

                      {/* নিচের নির্দেশনা */}
                      <p className="text-[11px] font-bold  transition-colors ">
                        {isPdf
                          ? "ক্লিক করে লেকচার শিট দেখুন"
                          : "ক্লিক করে এখনই কুইজ শুরু করুন"}
                      </p>
                    </div>

                    {/* ডানপাশের স্মার্ট Chevron SVG আইকন */}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg   transition-all group-hover:scale-110 group- ">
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
