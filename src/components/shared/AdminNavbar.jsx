import HeaderHomeButton from "./HeaderHomeButton";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db, auth } from "../../firebase";
import {
  DEFAULT_HUMAN_AVATAR,
  OFFLINE_HUMAN_AVATAR,
} from "../../utils/avatarHelper";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  const [avatar, setAvatar] = useState(
    auth?.currentUser?.photoURL || DEFAULT_HUMAN_AVATAR,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const navigate = useNavigate();

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        if (!user) return;
        if (user.photoURL) setAvatar(user.photoURL);
        try {
          const snap = await getDoc(doc(db, "users", user.uid));
          if (snap.exists()) {
            const d = snap.data();
            if (d.photoURL || d.avatar) setAvatar(d.photoURL || d.avatar);
          }
        } catch {}
      }),
    [],
  );

  useEffect(() => {
    const fn = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target))
        setMoreOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  return (
    <header
      style={{
        background:
          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
      }}
      className="navbar fixed top-0 right-0 left-0 z-50 min-h-[52px] w-full justify-between border-b border-amber-400/50 px-3 py-1 text-white shadow-md"
    >
      <div
        onClick={() => navigate("/admin")}
        className="mr-auto flex shrink-0 cursor-pointer items-center gap-2 text-left"
      >
        <MedhaPulseLogo size="sm" />
        <HeaderHomeButton targetPath="/home" />
        <span className="badge badge-warning badge-xs font-black tracking-widest uppercase">
          ADMIN
        </span>
      </div>

      <div className="hidden shrink-0 items-center gap-2 lg:flex">
        <button
          type="button"
          onClick={() => navigate("/admin/approval")}
          className="btn btn-xs h-8 rounded-full border-sky-400/60 bg-white/15 px-3 text-xs font-extrabold text-white hover:bg-white/25"
        >
          <span>🛡️ অনুমোদন</span>
          {pendingCount > 0 && (
            <span className="badge badge-error badge-xs animate-pulse font-black text-white">
              {pendingCount}
            </span>
          )}
        </button>

        {setAdminSector && (
          <div className="join rounded-full border border-white/25 bg-white/10 p-0.5">
            {[
              { id: "academic", label: "🎓 একাডেমিক" },
              { id: "admission", label: "🎯 অ্যাডমিশন" },
              { id: "job", label: "💼 জব" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setAdminSector(s.id);
                  if (setAdminClassFilter) setAdminClassFilter("all");
                }}
                className={`btn btn-xs join-item rounded-full border-0 px-2.5 text-xs font-black ${adminSector === s.id ? "text-neutral bg-amber-400" : "bg-transparent text-white hover:bg-white/15"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        {setAdminClassFilter && (
          <select
            value={adminClassFilter || "all"}
            onChange={(e) => setAdminClassFilter(e.target.value)}
            className="select select-xs text-primary h-8 max-w-[160px] rounded-full border-amber-400/70 bg-white font-extrabold"
          >
            <option value="all">সকল শ্রেণি / ক্যাটাগরি</option>
            {CLASS_OPTIONS.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        )}

        <div className="relative" ref={moreRef}>
          <button
            type="button"
            onClick={() => setMoreOpen((p) => !p)}
            className="btn btn-circle btn-sm overflow-hidden border-2 border-amber-400 p-0"
          >
            <img
              src={avatar}
              alt=""
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
              }}
              className="h-full w-full object-cover"
            />
          </button>
          {moreOpen && (
            <ul className="menu rounded-box border-base-300 bg-base-100 text-primary absolute right-0 z-[995] mt-2 w-48 border p-1.5 shadow-2xl">
              {onOpenProfile && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenProfile();
                    }}
                    className="text-xs font-black"
                  >
                    👤 অ্যাডমিন প্রোফাইল
                  </button>
                </li>
              )}
              {onGoStudentView && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onGoStudentView();
                    }}
                    className="text-xs font-black"
                  >
                    👁️ স্টুডেন্ট ভিউ
                  </button>
                </li>
              )}
              {onLogout && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onLogout();
                    }}
                    className="text-error text-xs font-black"
                  >
                    ⏻ লগআউট
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setMobileOpen((p) => !p)}
        className="btn btn-sm btn-circle border-amber-400/70 bg-white/15 text-white lg:hidden"
      >
        {mobileOpen ? "✕" : "☰"}
      </button>

      {mobileOpen && (
        <div className="bg-base-100 text-primary border-base-300 absolute top-full right-0 left-0 z-50 space-y-2 border-b p-3 shadow-2xl lg:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate("/admin/approval");
            }}
            className="btn btn-sm btn-primary w-full rounded-xl font-black"
          >
            🛡️ শিক্ষার্থী অনুমোদন ({pendingCount})
          </button>
          {onGoStudentView && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onGoStudentView();
              }}
              className="btn btn-sm btn-outline btn-primary w-full rounded-xl font-black"
            >
              👁️ স্টুডেন্ট ভিউ
            </button>
          )}
          {onLogout && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLogout();
              }}
              className="btn btn-sm btn-error w-full rounded-xl font-black text-white"
            >
              ⏻ লগআউট
            </button>
          )}
        </div>
      )}
    </header>
  );
}
