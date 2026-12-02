import { useState, useEffect } from "react";

export default function OfflinePage() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  const handleRetry = () => {
    setChecking(true);
    setTimeout(() => {
      if (navigator.onLine) {
        setIsOffline(false);
      }
      setChecking(false);
    }, 600);
  };

  if (!isOffline) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-100/95 backdrop-blur-xs flex items-center justify-center p-4 font-sans select-none">
      <div className="max-w-md w-full bg-white border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl overflow-hidden text-center">
        {/* উপরের ত্রি-রঙা অ্যাকসেন্ট বার (Blue - Red - Yellow) */}
        <div className="w-full h-1.5 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
        </div>

        {/* উপরের নেভি ব্লু-রেড ব্যানার */}
        <div className="bg-linear-to-r from-[#000080] via-blue-950 to-red-900 p-6 text-white border-b-2 border-yellow-400">
          <div className="w-14 h-14 mx-auto bg-red-600 border-2 border-yellow-300 flex items-center justify-center mb-3 shadow-md">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              className="w-8 h-8 text-yellow-300"
            >
              <line x1="1" y1="1" x2="23" y2="23" />
              <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
              <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
              <path d="M10.71 5.05A16 16 0 0 1 22.58 9" />
              <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <line x1="12" y1="20" x2="12.01" y2="20" />
            </svg>
          </div>

          <span className="inline-block bg-yellow-400 text-[#000080] text-[10px] font-black px-2.5 py-0.5 uppercase tracking-widest mb-1.5">
            NO INTERNET CONNECTION
          </span>
          <h2 className="text-lg sm:text-xl font-black text-yellow-300">
            ইন্টারনেট সংযোগ বিচ্ছিন্ন হয়েছে
          </h2>
        </div>

        {/* বার্তা ও পুনরায় চেষ্টা বাটন */}
        <div className="p-6 space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 font-semibold leading-relaxed">
            আপনার ডিভাইসে বর্তমানে ইন্টারনেট সংযোগ নেই। অনুগ্রহ করে মোবাইল ডাটা
            বা Wi-Fi চালু করুন। সংযোগ ফিরে এলেই পেজটি স্বয়ংক্রিয়ভাবে চালু হয়ে
            যাবে।
          </p>

          <button
            type="button"
            onClick={handleRetry}
            disabled={checking}
            className="w-full py-2.5 px-5 bg-gradient-to-r from-[#000080] to-red-600 hover:from-red-600 hover:to-[#000080] text-yellow-300 hover:text-white border-b-2 border-yellow-400 text-xs sm:text-sm font-black cursor-pointer transition shadow-md"
          >
            {checking ? "সংযোগ যাচাই করা হচ্ছে..." : "🔄 আবার চেষ্টা করুন"}
          </button>
        </div>
      </div>
    </div>
  );
}
