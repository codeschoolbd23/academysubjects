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
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans select-none">
      <div className="max-w-md w-full bg-white border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl overflow-hidden text-center">
        {/* উপরের ত্রি-রঙা অ্যাকসেন্ট বার (Blue - Red - Yellow) */}
        <div className="w-full h-1.5 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
        </div>

        {/* উপরের নেভি ব্লু-রেড ব্যানার */}
        <div className="bg-linear-to-r from-[#000080] via-blue-950 to-red-900 p-6 text-white border-b-2 border-yellow-400">
          <span className="inline-block bg-yellow-400 text-[#000080] text-[10px] font-black px-2.5 py-0.5 uppercase tracking-widest mb-2">
            MEDHAPULSE • ERROR 404
          </span>
          <div className="text-5xl sm:text-6xl font-black text-yellow-300 tracking-wider leading-none">
            ৪০৪
          </div>
          <p className="text-xs sm:text-sm font-bold text-blue-100 mt-2">
            দুঃখিত! আপনি যে পেজটি খুঁজছেন তা পাওয়া যায়নি।
          </p>
        </div>

        {/* বিস্তারিত বার্তা ও অ্যাকশন বাটন */}
        <div className="p-6 space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
            লিংকটি ভুল হতে পারে অথবা পেজটি সরিয়ে ফেলা হয়েছে। নিচের বাটনে ক্লিক
            করে আপনার মূল পোর্টালে ফিরে যান।
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-[#000080] border border-slate-300 text-xs font-black cursor-pointer transition"
            >
              ← আগের পেজ
            </button>

            <button
              type="button"
              onClick={handleGoHome}
              className="px-5 py-2.5 bg-gradient-to-r from-[#000080] to-red-600 hover:from-red-600 hover:to-[#000080] text-yellow-300 hover:text-white border-b-2 border-yellow-400 text-xs font-black cursor-pointer transition shadow-md"
            >
              🏠 হোম পেজে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
