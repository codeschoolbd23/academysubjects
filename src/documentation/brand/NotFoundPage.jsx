import { useNavigate } from "react-router-dom";

export default function NotFoundPage({ isAdmin = false, isLoggedIn = false }) {
  const navigate = useNavigate();

  const handleGoHome = () => {
    if (!isLoggedIn) {
      navigate("/", { replace: true });
    } else if (isAdmin) {
      navigate("/admin", { replace: true });
    } else {
      navigate("/home", { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 font-sans select-none">
      <div className="w-full max-w-md overflow-hidden border-2 border-b-4 border-[#000080] border-b-red-600 bg-white text-center shadow-2xl">
        {/* উপরের ত্রি-রঙা অ্যাকসেন্ট বার (Blue - Red - Yellow) */}
        <div className="flex h-1.5 w-full">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
        </div>

        {/* উপরের নেভি ব্লু-রেড ব্যানার */}
        <div className="border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] via-blue-950 to-red-900 p-6 text-white">
          <span className="mb-2 inline-block bg-yellow-400 px-2.5 py-0.5 text-[10px] font-black tracking-widest text-[#000080] uppercase">
            MEDHAPULSE • ERROR 404
          </span>
          <div className="text-5xl leading-none font-black tracking-wider text-yellow-300 sm:text-6xl">
            ৪০৪
          </div>
          <p className="mt-2 text-xs font-bold text-blue-100 sm:text-sm">
            দুঃখিত! আপনি যে পেজটি খুঁজছেন তা পাওয়া যায়নি।
          </p>
        </div>

        {/* বিস্তারিত বার্তা ও অ্যাকশন বাটন */}
        <div className="space-y-4 p-6">
          <p className="text-xs leading-relaxed font-medium text-slate-600 sm:text-sm">
            লিংকটি ভুল হতে পারে অথবা পেজটি সরিয়ে ফেলা হয়েছে। নিচের বাটনে ক্লিক করে
            আপনার মূল পোর্টালে ফিরে যান।
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="cursor-pointer border border-slate-300 bg-slate-100 px-4 py-2.5 text-xs font-black text-[#000080] transition hover:bg-slate-200"
            >
              ← আগের পেজ
            </button>

            <button
              type="button"
              onClick={handleGoHome}
              className="cursor-pointer border-b-2 border-yellow-400 bg-gradient-to-r from-[#000080] to-red-600 px-5 py-2.5 text-xs font-black text-yellow-300 shadow-md transition hover:from-red-600 hover:to-[#000080] hover:text-white"
            >
              🏠 হোম পেজে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
