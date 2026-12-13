import StudentGlobalHeader from "./StudentGlobalHeader.jsx";
﻿import { useNavigate, useLocation } from "react-router-dom";

export default function NotFoundPage({ isAdmin = false, isLoggedIn = false }) {
  const navigate = useNavigate();
  const location = useLocation();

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
    <div className="min-h-screen flex items-center justify-center p-2 font-sans select-none bg-transparent">
      <StudentGlobalHeader />
      <div className="max-w-md w-full border-2  -4 -red-600 shadow-2xl overflow-hidden text-center bg-transparent">
        <div className="w-full h-1.5 flex bg-transparent">
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
        </div>
        <div className="bg-linear- ] p-2.5  bg-transparent">
          <span className="inline-block   text-[10px] font-black px-2.5 py-0.5 uppercase tracking-widest mb-2">
            MEDHAPULSE • ERROR 404
          </span>
          <div className="text-5xl sm:text-6xl font-black  tracking-wider leading-none bg-transparent">
            ৪০৪
          </div>
          <p className="text-xs sm:text-sm font-bold  mt-2">
            দুঃখিত! আপনি যে পেজটি খুঁজছেন তা পাওয়া যায়নি।
          </p>
        </div>
        <div style={{ background: "linear-gradient(90deg, #000080 0%, #4c1d95 55%, #d611d0 100%)", color: "#ffffff" }} className="mp-reader-topbar p-2.5 space-y-1.5 bg-transparent flex items-center justify-between px-3 py-2 shadow-md">
          <p className="text-xs sm:text-sm  font-medium leading-relaxed">
            লিংকটি ভুল হতে পারে অথবা পেজটি সরিয়ে ফেলা হয়েছে। নিচের বাটনে ক্লিক করে আপনার মূল পোর্টালে ফিরে যান।
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 bg-transparent">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-2 py-2.5    border  text-xs font-black cursor-pointer transition"
            >
              ← আগের পেজ
            </button>
            <button
              type="button"
              onClick={handleGoHome}
              className="px-2.5 py-2.5 ] font-black cursor-pointer transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              🏠 হোম পেজে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
