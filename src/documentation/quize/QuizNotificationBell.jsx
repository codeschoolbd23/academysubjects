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
        className="group relative w-10 h-10 bg-white/15 hover:bg-white/25 text-white !rounded-full border border-white/25 transition flex items-center justify-center cursor-pointer shrink-0"
      >
        <span className="text-base leading-none group-hover:rotate-12 transition-transform">
          🔔
        </span>

        {allNotifications.length > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 !rounded-full bg-red-600 text-yellow-300 text-[10px] font-black border border-yellow-300 flex items-center justify-center leading-none animate-bounce shadow-md">
            {allNotifications.length}
          </span>
        )}
      </button>

      {/* ৩ডি শার্প-এজ নোটিফিকেশন ড্রপডাউন তালিকা (Red-Yellow-Blue-Orange থিম) */}
      {isOpen && (
        <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2.5 sm:w-96 bg-white rounded-none border-2 border-[#000080] border-b-4 border-b-red-600 shadow-[0_22px_50px_-10px_rgba(0,0,128,0.45)] overflow-hidden z-50 text-left">
          {/* একদম ওপরে ৪ রঙের (Red-Yellow-Blue-Orange) স্মার্ট স্ট্রিপ */}
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-red-600" />
            <div className="flex-1 bg-yellow-400" />
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-orange-500" />
          </div>

          {/* হেডার বার */}
          <div className="bg-gradient-to-r from-[#000080] via-blue-900 to-red-800 text-white px-4 py-3 flex items-center justify-between border-b-2 border-yellow-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-5 bg-yellow-400 inline-block" />
              <span className="text-xs sm:text-sm font-black tracking-wide">
                নতুন আপডেট নোটিফিকেশন
              </span>
            </div>
            <span className="text-xs bg-orange-500 text-white font-black px-2.5 py-0.5 rounded-none border-b-2 border-yellow-300 shadow-xs">
              {allNotifications.length}টি নতুন
            </span>
          </div>

          {/* নোটিফিকেশন তালিকা */}
          <div className="max-h-[65vh] overflow-y-auto divide-y divide-blue-100 pb-3">
            {allNotifications.length === 0 ? (
              <p className="text-center text-xs font-bold text-slate-500 py-8">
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
                    className="group p-3.5 sm:p-4 bg-white hover:bg-gradient-to-r hover:from-blue-50/90 hover:via-yellow-50/70 hover:to-orange-50/70 border-l-4 border-l-transparent hover:border-l-red-600 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 text-left"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      {/* ওপরের সারি: বিষয়ের নাম ও নতুন কুইজ/PDF ব্যাজ */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[10px] sm:text-[11px] font-extrabold bg-yellow-100 text-[#000080] border-l-3 border-l-orange-500 px-2 py-0.5 rounded-none truncate">
                          {sub?.title || "বিষয়"}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-none text-white shrink-0 ${
                            isPdf ? "bg-[#000080]" : "bg-red-600"
                          }`}
                        >
                          <span>{isPdf ? "📄" : "📝"}</span>
                          <span>{isPdf ? "নতুন PDF" : "নতুন কুইজ"}</span>
                        </span>
                      </div>

                      {/* শিরোনাম */}
                      <p className="text-sm font-black text-[#000080] group-hover:text-red-600 transition-colors leading-snug truncate">
                        {item.title}
                      </p>

                      {/* নিচের নির্দেশনা */}
                      <p className="text-[11px] font-bold text-orange-600 group-hover:text-[#000080] transition-colors">
                        {isPdf
                          ? "ক্লিক করে লেকচার শিট দেখুন"
                          : "ক্লিক করে এখনই কুইজ শুরু করুন"}
                      </p>
                    </div>

                    {/* ডানপাশের স্মার্ট Chevron SVG আইকন */}
                    <span className="w-7 h-7 rounded-none bg-blue-50 group-hover:bg-red-600 text-[#000080] group-hover:text-yellow-300 flex items-center justify-center shrink-0 transition-all group-hover:scale-110">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4"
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
