import { useState, useEffect } from "react";

export default function OfflinePage() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const off = () => setIsOffline(true);
    const on = () => setIsOffline(false);
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => {
      window.removeEventListener("offline", off);
      window.removeEventListener("online", on);
    };
  }, []);

  if (!isOffline) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs select-none">
      <div className="card border-error bg-base-100 w-full max-w-md overflow-hidden rounded-3xl border-2 p-6 text-center shadow-2xl">
        <span className="badge badge-error badge-sm mx-auto font-semibold text-white uppercase">
          NO INTERNET CONNECTION
        </span>
        <h2 className="text-primary mt-3 text-lg font-semibold sm:text-xl">
          ইন্টারনেট সংযোগ বিচ্ছিন্ন হয়েছে
        </h2>
        <p className="text-base-content/80 mt-2 text-xs font-semibold sm:text-sm">
          অনুগ্রহ করে মোবাইল ডাটা বা Wi-Fi চালু করুন।
        </p>
        <button
          type="button"
          disabled={checking}
          onClick={() => {
            setChecking(true);
            setTimeout(() => {
              if (navigator.onLine) setIsOffline(false);
              setChecking(false);
            }, 600);
          }}
          className="btn btn-primary btn-sm sm:btn-md mt-4 w-full rounded-full font-semibold"
        >
          {checking ? "সংযোগ যাচাই করা হচ্ছে..." : "🔄 আবার চেষ্টা করুন"}
        </button>
      </div>
    </div>
  );
}
