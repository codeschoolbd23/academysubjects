import StudentGlobalHeader from "./StudentGlobalHeader.jsx";
import { useNavigate } from "react-router-dom";

export default function NotFoundPage({ isAdmin = false, isLoggedIn = false }) {
  const navigate = useNavigate();
  const goHome = () =>
    navigate(!isLoggedIn ? "/" : isAdmin ? "/admin" : "/home", {
      replace: true,
    });
  return (
    <div className="bg-base-200 flex min-h-screen items-center justify-center p-4 select-none">
      {isLoggedIn && !isAdmin && <StudentGlobalHeader />}
      <div className="card border-primary/20 bg-base-100 w-full max-w-md overflow-hidden rounded-3xl border text-center shadow-2xl">
        <div className="p-6">
          <span className="badge badge-warning badge-sm font-semibold uppercase">
            MEDHAPULSE • ERROR 404
          </span>
          <div className="text-primary mt-3 text-6xl font-semibold">৪০৪</div>
          <p className="text-base-content mt-2 text-sm font-semibold">
            দুঃখিত! আপনি যে পেজটি খুঁজছেন তা পাওয়া যায়নি।
          </p>
        </div>
        <div
          style={{
            background:
              "linear-gradient(90deg, #000080 0%, #4c1d95 55%, #d611d0 100%)",
          }}
          className="space-y-3 p-5 text-white"
        >
          <p className="text-xs font-medium text-slate-100">
            লিংকটি ভুল হতে পারে অথবা পেজটি সরিয়ে ফেলা হয়েছে।
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-sm rounded-full border-white/30 bg-white/15 font-semibold text-white"
            >
              ← আগের পেজ
            </button>
            <button
              type="button"
              onClick={goHome}
              className="btn btn-sm btn-warning text-neutral rounded-full font-semibold"
            >
              🏠 হোম পেজে ফিরুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
