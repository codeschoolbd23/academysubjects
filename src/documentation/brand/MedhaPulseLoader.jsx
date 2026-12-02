export default function MedhaPulseLoader({
  text = "তথ্য লোড হচ্ছে...",
  subtext = "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন",
  fullScreen = true,
}) {
  return (
    <div
      className={`${
        fullScreen ? "min-h-screen bg-slate-100" : "py-14 bg-white"
      } w-full flex flex-col items-center justify-center p-4 text-center select-none`}
    >
      <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-red-600 shadow-xl p-6 sm:p-8 max-w-xs w-full space-y-4">
        {/* উপরের ত্রি-রঙা বার (Blue - Red - Orange) */}
        <div className="w-full h-1 flex -mt-6 sm:-mt-8 -mx-6 sm:-mx-8 mb-5">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-orange-500" />
        </div>

        {/* অ্যানিমেটেড পালস ওয়েভ স্পিনার */}
        <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
          {/* ঘূর্ণায়মান আউটার রিং */}
          <div className="absolute inset-0 border-4 border-slate-200 border-t-[#000080] border-r-red-600 border-b-orange-500 rounded-full animate-spin" />

          {/* ভেতরের MedhaPulse আইকন */}
          <div className="w-11 h-11 bg-[#000080] rounded-full flex items-center justify-center shadow-inner">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="w-6 h-6 text-yellow-300 animate-pulse"
            >
              <path
                d="M3 12h4l2.5-6 4 12 2.5-6H21"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* ব্র্যান্ড নাম ও লোডিং টেক্সট */}
        <div className="space-y-1">
          <span className="inline-block bg-orange-500 text-white text-[9px] font-black px-2 py-0.5 uppercase tracking-widest">
            MEDHAPULSE
          </span>
          <h3 className="text-sm sm:text-base font-black text-[#000080]">
            {text}
          </h3>
          <p className="text-[11px] font-semibold text-slate-500">{subtext}</p>
        </div>

        {/* অ্যানিমেটেড প্রোগ্রেস বার */}
        <div className="w-full h-1.5 bg-slate-100 overflow-hidden">
          <div className="h-full w-1/2 bg-gradient-to-r from-[#000080] via-red-600 to-orange-500 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
