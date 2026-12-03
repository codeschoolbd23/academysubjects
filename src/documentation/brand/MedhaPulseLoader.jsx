export default function MedhaPulseLoader({
  text = "তথ্য লোড হচ্ছে...",
  subtext = "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন",
  fullScreen = true,
}) {
  return (
    <div
      className={`${
        fullScreen ? "min-h-screen bg-slate-100" : "bg-white py-14"
      } flex w-full flex-col items-center justify-center p-4 text-center select-none`}
    >
      <div className="w-full max-w-xs space-y-4 border-2 border-b-4 border-[#000080]/20 border-b-red-600 bg-white p-6 shadow-xl sm:p-8">
        {/* উপরের ত্রি-রঙা বার (Blue - Red - Orange) */}
        <div className="-mx-6 -mt-6 mb-5 flex h-1 w-full sm:-mx-8 sm:-mt-8">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-orange-500" />
        </div>

        {/* অ্যানিমেটেড পালস ওয়েভ স্পিনার */}
        <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
          {/* ঘূর্ণায়মান আউটার রিং */}
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-slate-200 border-t-[#000080] border-r-red-600 border-b-orange-500" />

          {/* ভেতরের MedhaPulse আইকন */}
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#000080] shadow-inner">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="h-6 w-6 animate-pulse text-yellow-300"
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
          <span className="inline-block bg-orange-500 px-2 py-0.5 text-[9px] font-black tracking-widest text-white uppercase">
            MEDHAPULSE
          </span>
          <h3 className="text-sm font-black text-[#000080] sm:text-base">
            {text}
          </h3>
          <p className="text-[11px] font-semibold text-slate-500">{subtext}</p>
        </div>

        {/* অ্যানিমেটেড প্রোগ্রেস বার */}
        <div className="h-1.5 w-full overflow-hidden bg-slate-100">
          <div className="h-full w-1/2 animate-pulse bg-gradient-to-r from-[#000080] via-red-600 to-orange-500" />
        </div>
      </div>
    </div>
  );
}
