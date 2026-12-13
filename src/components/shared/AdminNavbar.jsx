import ThemeModeToggle from "./ThemeModeToggle.jsx";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { auth } from "../../firebase";
import { DEFAULT_HUMAN_AVATAR, OFFLINE_HUMAN_AVATAR } from "../../utils/avatarHelper";
import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import MedhaPulseLogo from "./MedhaPulseLogo";

export default function AdminNavbar({
  adminSector = "academic",
  setAdminSector,
  adminClassFilter,
  setAdminClassFilter,
  CLASS_OPTIONS = [],
  pendingCount = 0,
  onOpenProfile,
  onGoStudentView,
  onLogout,
}) {
  const [adminAvatarUrl, setAdminAvatarUrl] = useState(auth?.currentUser?.photoURL || DEFAULT_HUMAN_AVATAR);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) return;
      if (u.photoURL) setAdminAvatarUrl(u.photoURL);
      try {
        const snap = await getDoc(doc(db, "users", u.uid));
        if (snap.exists()) {
          const d = snap.data();
          const dbPhoto = d.photoURL || d.avatar || d.profileImage;
          if (dbPhoto) setAdminAvatarUrl(dbPhoto);
        }
      } catch (err) {}
    });
    return () => unsub();
  }, []);

  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopMoreOpen, setDesktopMoreOpen] = useState(false);
  const moreMenuRef = useRef(null);

  // বাইরে ক্লিক করলে ডেস্কটপ থ্রি-ডট মেনু বন্ধ হবে
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setDesktopMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMobileAction = (callback) => {
    setMobileMenuOpen(false);
    if (typeof callback === "function") callback();
  };

  return (
    <header style={{ backfaceVisibility: "hidden" }} className="fixed top-0 left-0 right-0 z-50 flex w-full max-w-none mx-0 flex-col  border    shadow-md transform-gpu ">
      {/* ওপরে ৩ রঙের স্মার্ট স্ট্রিপ */}
      <div className="flex h-0.5 w-full max-w-none mx-0 left-0 right-0">
        <div className="flex-1 " />
        <div className="flex-1 " />
        <div className="flex-1 " />
      </div>

      <div className="w-full max-w-none mx-0 left-0 right-0 flex max-w-full items-center justify-between gap-1.5 px-0.5 py-1 px-0">
        {/* ১. বামপাশে লোগো ও টাইটেল */}
        <div
          onClick={() => navigate("/admin")}
          className="flex shrink-0 items-center gap-2.5 text-left"
        >
          <div>
            <div className="flex items-center gap-1.5">
              <MedhaPulseLogo subtitle="অ্যাডমিন কন্ট্রোল ড্যাশবোর্ড" />
              <span className="shrink-0 rounded-full border   px-0 py-0.5 text-[8px] leading-none font-black tracking-widest  uppercase">
                ADMIN
              </span>
            </div>
          </div>
        </div>
        {/* ২. ডেস্কটপ ভিউ কন্ট্রোল বার: প্রথমে অনুমোদন, এরপর সেক্টর বাটন ও ড্রপডাউন */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {/* ১ম: অনুমোদন বাটন */}
          <button
            type="button"
            onClick={() => navigate("/admin/approval")}
            className="group relative inline-flex items-center gap-1.5 border -2  -sky-400  px-0 py-1 text-xs font-extrabold whitespace-nowrap  transition-all duration-200 hover:-translate-y-0.5   "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              className="h-3.5 w-3.5  "
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>অনুমোদন</span>
            {pendingCount > 0 && (
              <span className="py-0.2 animate-pulse rounded-full  px-0.5 text-[10px] font-black ">
                {pendingCount}
              </span>
            )}
          </button>

          {/* ২য়: ৩টি সেক্টর বাটন */}
          {setAdminSector && (
            <div className="flex items-center border   p-1">
              {[
                { id: "academic", label: "🎓 একাডেমিক" },
                { id: "admission", label: "🎯 অ্যাডমিশন" },
                { id: "job", label: "💼 জব" },
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setAdminSector(sec.id);
                    if (setAdminClassFilter) setAdminClassFilter("all");
                  }}
                  className={`px-0.5 py-1 text-xs font-black whitespace-nowrap transition ${
                    adminSector === sec.id
                      ? "   shadow-xs"
                      : " "
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          )}

          {/* ৩য়: শ্রেণি / ক্যাটাগরি ফিল্টার ড্রপডাউন */}
          {setAdminClassFilter && (
            <select
              value={adminClassFilter || "all"}
              onChange={(e) => setAdminClassFilter(e.target.value)}
              className="max-w-[160px] truncate border -2  -yellow-400  px-0.5 py-1 text-xs font-extrabold  transition  focus:outline-none"
            >
              <option value="all" className=" ">
                {adminSector === "job"
                  ? "💼 সকল জব ক্যাটাগরি"
                  : adminSector === "admission"
                    ? "🎯 সকল ভর্তি পরীক্ষা"
                    : "🎓 সকল শ্রেণি"}
              </option>
              {CLASS_OPTIONS.map((cls) => (
                <option
                  key={cls}
                  value={cls}
                  className=" "
                >
                  {cls}
                </option>
              ))}
            </select>
          )}

          {/* ৪র্থ: ডেস্কটপ থ্রি-ডট (⋮) মেনু */}
          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setDesktopMoreOpen((prev) => !prev)}
              title="আরও অপশন (প্রোফাইল, স্টুডেন্ট ভিউ, লগআউট)"
              aria-label="আরও অপশন"
              className="flex h-9 w-9 items-center justify-center overflow-hidden p-0 rounded-full border-2    shadow-md transition-all duration-200 hover:scale-105  "
            >
              <img
                src={adminAvatarUrl || DEFAULT_HUMAN_AVATAR}
                alt=""
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                }}
                className="h-full w-full max-w-none mx-0 left-0 right-0 rounded-full object-cover"
              />
            </button>

            {desktopMoreOpen && (
              <div className="absolute right-0 z-50 mt-2.5 w-52 overflow-hidden border-2 -4  -red-600  text-left shadow-2xl pointer-events-none">
                <div className="flex h-0.5 w-full max-w-none mx-0 left-0 right-0">
                  <div className="flex-1 " />
                  <div className="flex-1 " />
                  <div className="flex-1 " />
                </div>

                <div className="space-y-1 p-1.5">
                  {onOpenProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setDesktopMoreOpen(false);
                        onOpenProfile();
                      }}
                      className="flex w-full max-w-none mx-0 left-0 right-0 items-center gap-2.5 px-0 py-1.5 text-xs font-black  transition-colors  "
                    >
                      <span>👤</span>
                      <span>অ্যাডমিন প্রোফাইল</span>
                    </button>
                  )}

                  {onGoStudentView && (
                    <button
                      type="button"
                      onClick={() => {
                        setDesktopMoreOpen(false);
                        onGoStudentView();
                      }}
                      className="flex w-full max-w-none mx-0 left-0 right-0 items-center gap-2.5 px-0 py-1.5 text-xs font-black  transition-colors  "
                    >
                      <span>👁️</span>
                      <span>স্টুডেন্ট ভিউ</span>
                    </button>
                  )}

                  {onLogout && (
                    <button
                      type="button"
                      onClick={() => {
                        setDesktopMoreOpen(false);
                        onLogout();
                      }}
                      className="flex w-full max-w-none mx-0 left-0 right-0 items-center gap-2.5 px-0 py-1.5 text-xs font-black  transition-colors  "
                    >
                      <span>⏻</span>
                      <span>লগআউট</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ৩. মোবাইল ও ট্যাবলেট থ্রি-লাইন মেনু বাটন */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="মেনু খুলুন"
            className="relative flex h-10 w-10 items-center justify-center border-2    transition-colors  "
          >
            {pendingCount > 0 && !mobileMenuOpen && (
              <span className="py-0.2 absolute -top-1.5 -right-1.5 animate-pulse rounded-full border   px-0.5 text-[9px] font-black  pointer-events-none">
                {pendingCount}
              </span>
            )}

            {mobileMenuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                className="h-5 w-5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                className="h-5 w-5"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* ৪. মোবাইল ও ট্যাবলেট ড্রপডাউন মেনু */}
      {mobileMenuOpen && (
        <div className="space-y-1.5  px-0 py-1 text-left shadow-2xl lg:hidden">
          {/* ৩টি সেক্টর বাটন */}
          {setAdminSector && (
            <div className="grid grid-cols-3 gap-1.5 border   p-1">
              {[
                { id: "academic", label: "🎓 একাডেমিক" },
                { id: "admission", label: "🎯 অ্যাডমিশন" },
                { id: "job", label: "💼 জব" },
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setAdminSector(sec.id);
                    if (setAdminClassFilter) setAdminClassFilter("all");
                  }}
                  className={`py-1 text-xs font-black transition ${
                    adminSector === sec.id
                      ? "  "
                      : " "
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          )}

          {/* শ্রেণি বা ক্যাটাগরি ফিল্টার */}
          {setAdminClassFilter && (
            <select
              value={adminClassFilter || "all"}
              onChange={(e) => {
                setAdminClassFilter(e.target.value);
                setMobileMenuOpen(false);
              }}
              className="w-full max-w-none mx-0 left-0 right-0 border-2   px-0 py-1.5 text-xs font-extrabold  focus:outline-none"
            >
              <option value="all" className=" ">
                {adminSector === "job"
                  ? "💼 সকল জব ক্যাটাগরি"
                  : adminSector === "admission"
                    ? "🎯 সকল ভর্তি পরীক্ষা"
                    : "🎓 সকল শ্রেণি"}
              </option>
              {CLASS_OPTIONS.map((cls) => (
                <option
                  key={cls}
                  value={cls}
                  className=" "
                >
                  {cls}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() =>
              handleMobileAction(() => navigate("/admin/approval"))
            }
            className="flex w-full max-w-none mx-0 left-0 right-0 items-center justify-between border-l-4 border-l-sky-400  px-0.5 py-1.5 text-xs font-black  transition-colors  "
          >
            <span className="flex items-center gap-2">
              <span>🛡️</span>
              <span>শিক্ষার্থী অনুমোদন</span>
            </span>
            {pendingCount > 0 && (
              <span className="rounded-full  px-0 py-0.5 text-[10px] font-black ">
                {pendingCount} জন অপেক্ষমাণ
              </span>
            )}
          </button>

          {onOpenProfile && (
            <button
              type="button"
              onClick={() => handleMobileAction(onOpenProfile)}
              className="flex w-full max-w-none mx-0 left-0 right-0 items-center gap-2 border-l-4 border-l-yellow-400  px-0.5 py-1.5 text-xs font-black  transition-colors  "
            >
              <span>👤</span>
              <span>অ্যাডমিন প্রোফাইল</span>
            </button>
          )}

          {onGoStudentView && (
            <button
              type="button"
              onClick={() => handleMobileAction(onGoStudentView)}
              className="flex w-full max-w-none mx-0 left-0 right-0 items-center gap-2 border-l-4 border-l-emerald-400  px-0.5 py-1.5 text-xs font-black  transition-colors "
            >
              <span>👁️</span>
              <span>স্টুডেন্ট ভিউ</span>
            </button>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={() => handleMobileAction(onLogout)}
              className="flex w-full max-w-none mx-0 left-0 right-0 items-center justify-center gap-2 bg-linear-to-r   px-0.5 py-1.5 text-xs font-black  shadow-md"
            >
              <span>⏻</span>
              <span>লগআউট</span>
            </button>
          )}
</div>
      )}
    </header>
  );
}
