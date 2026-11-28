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
      {/* বেল আইকন বাটন */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="নতুন কুইজ ও PDF নোটিফিকেশন"
        className="relative bg-white/15 hover:bg-white/25 text-white p-2 rounded-lg transition cursor-pointer flex items-center justify-center"
      >
        <span className="text-base leading-none">🔔</span>
        {allNotifications.length > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow-xs">
            {allNotifications.length}
          </span>
        )}
      </button>
      {/* নোটিফিকেশন ড্রপডাউন তালিকা (মোবাইল ও ডেস্কটপ রেসপন্সিভ) */}
      {isOpen && (
        <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2.5 sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50">
          <div className="bg-[#000080] text-white px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide">
              নতুন আপডেট নোটিফিকেশন
            </span>
            <span className="text-[11px] bg-amber-400 text-gray-900 font-bold px-2 py-0.5 rounded-full">
              {allNotifications.length}টি নতুন
            </span>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-gray-100">
            {allNotifications.length === 0 ? (
              <p className="text-center text-xs text-gray-500 py-8">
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
                    className="p-3.5 hover:bg-amber-50/70 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded">
                        {sub?.title || "বিষয়"}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          isPdf ? "text-blue-600" : "text-emerald-600"
                        }`}
                      >
                        {isPdf ? "📄 নতুন PDF" : "📝 নতুন কুইজ"}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-gray-900">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {isPdf
                        ? "ক্লিক করে লেকচার শিট দেখুন →"
                        : "ক্লিক করে এখনই কুইজ শুরু করুন →"}
                    </p>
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
