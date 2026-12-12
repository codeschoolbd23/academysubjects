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
    <div className="fixed inset-0 z-[9999] backdrop-blur-xs flex items-center justify-center p-2 font-sans select-none bg-transparent">
      <div className="max-w-md w-full border-2  -4 -red-600 shadow-2xl overflow-hidden text-center bg-transparent">
        <div className="w-full h-1.5 flex bg-transparent">
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
        </div>
        <div className="bg-linear- ] p-2.5  bg-transparent">
          <span className="inline-block   text-[10px] font-black px-2.5 py-0.5 uppercase tracking-widest mb-1.5">
            NO INTERNET CONNECTION
          </span>
          <h2 className="text-lg sm:text-xl font-black ">
            ইন্টারনেট সংযোগ বিচ্ছিন্ন হয়েছে
          </h2>
        </div>
        <div className="p-2.5 space-y-1.5 bg-transparent">
          <p className="text-xs sm:text-sm  font-semibold leading-relaxed">
            আপনার ডিভাইসে বর্তমানে ইন্টারনেট সংযোগ নেই। অনুগ্রহ করে মোবাইল ডাটা বা Wi-Fi চালু করুন। সংযোগ ফিরে এলেই পেজটি স্বয়ংক্রিয়ভাবে চালু হয়ে যাবে।
          </p>
          <button
            type="button"
            onClick={handleRetry}
            disabled={checking}
            className="w-full py-2.5 px-2.5 ] sm: font-black cursor-pointer transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            {checking ? "সংযোগ যাচাই করা হচ্ছে..." : "🔄 আবার চেষ্টা করুন"}
          </button>
        </div>
      </div>
    </div>
  );
}
