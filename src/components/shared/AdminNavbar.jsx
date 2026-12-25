import ThemeModeToggle from "./ThemeModeToggle.jsx";
import HeaderHomeButton from "./HeaderHomeButton";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, onSnapshot } from "firebase/firestore";
import { db, auth } from "../../firebase";
import {
  DEFAULT_HUMAN_AVATAR,
  OFFLINE_HUMAN_AVATAR,
} from "../../utils/avatarHelper";
import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import MedhaPulseLogo from "./MedhaPulseLogo";
import { BsFillCassetteFill } from "react-icons/bs";

export default function AdminNavbar({
  adminSector = "academic",
  setAdminSector,
  adminClassFilter,
  setAdminClassFilter,
  CLASS_OPTIONS = [],
  pendingCount = 0,
  tabs = [],
  counts = {},
  onTabSelect,
  onOpenProfile,
  onGoStudentView,
  onLogout,
}) {
  const [avatar, setAvatar] = useState(
    auth?.currentUser?.photoURL || DEFAULT_HUMAN_AVATAR,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [classMenuOpen, setClassMenuOpen] = useState(false);
  const [paymentMenuOpen, setPaymentMenuOpen] = useState(false);
  const [pendingPayments, setPendingPayments] = useState([]);

  const moreRef = useRef(null);
  const classMenuRef = useRef(null);
  const paymentMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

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

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "paymentRequests"),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter(
            (p) =>
              !p.status ||
              String(p.status).toLowerCase() === "pending" ||
              String(p.status).toLowerCase() === "submitted",
          )
          .sort(
            (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
          );
        setPendingPayments(items);
      },
      () => {},
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const fn = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target))
        setMoreOpen(false);
      if (classMenuRef.current && !classMenuRef.current.contains(e.target))
        setClassMenuOpen(false);
      if (paymentMenuRef.current && !paymentMenuRef.current.contains(e.target))
        setPaymentMenuOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const sectorDropdownOptions = (() => {
    if (adminSector === "admission") {
      return [
        "Admission — মেডিকেল (Medical)",
        "Admission — ইঞ্জিনিয়ারিং (BUET/CKRUET)",
        "Admission — বিশ্ববিদ্যালয় (ক ইউনিট / বিজ্ঞান)",
        "Admission — বিশ্ববিদ্যালয় (খ ইউনিট / মানবিক)",
        "Admission — বিশ্ববিদ্যালয় (গ ইউনিট / ব্যবসায়)",
      ];
    }
    if (adminSector === "job") {
      return [
        "Job — বিসিএস (BCS)",
        "Job — ব্যাংক জব (Bank)",
        "Job — NTRCA নিবন্ধন",
        "Job — প্রাইমারি শিক্ষক (Primary)",
        "Job — অন্যান্য জব (Other Job)",
      ];
    }
    return CLASS_OPTIONS;
  })();

  const goPaymentReview = () => {
    setPaymentMenuOpen(false);
    setMobileOpen(false);
    navigate("/admin/payments");
  };

  return (
    <header
      style={{
        background:
          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
      }}
      className="navbar fixed top-0 right-0 left-0 z-50 min-h-[52px] w-full justify-between gap-1 border-b border-amber-400/50 px-2 py-1 text-white shadow-md sm:px-3"
    >
      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div
        onClick={() => navigate("/admin")}
        className="mr-auto flex min-w-0 shrink cursor-pointer items-center gap-1.5 text-left"
      >
        <MedhaPulseLogo size="sm" />
        <span className="text-neutral hidden shrink-0 items-center justify-center rounded-full border border-amber-200/80 bg-amber-400 px-2 py-0.5 text-[10px] leading-none font-semibold tracking-widest uppercase shadow-2xs lg:inline-flex">
          ADMIN
        </span>
        <div className="hidden sm:block">
          <HeaderHomeButton targetPath="/home" />
        </div>
      </div>

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div className="hidden shrink-0 items-center gap-2 lg:flex">
        <button
          type="button"
          onClick={() => navigate("/admin/medhaseris")}
          className="btn btn-xs rounded-full border border-emerald-400 bg-emerald-400/20 px-2.5 text-xs font-semibold text-emerald-200 hover:bg-orange-500"
        >
          মেধাসিরিজ
        </button>
        <button
          type="button"
          onClick={() => navigate("/admin/course-switches")}
          className="btn btn-xs rounded-full border border-emerald-400 bg-emerald-400/20 px-2.5 text-xs font-semibold text-emerald-200 hover:bg-orange-500"
        >
          🎛️কোর্স সুইচ
        </button>
        <button
          type="button"
          onClick={() => navigate("/admin/approval")}
          className="btn btn-xs rounded-full border border-emerald-400 bg-emerald-400/20 px-2.5 text-xs font-semibold text-emerald-200 hover:bg-orange-500"
        >
          <span>🛡️অনুমোদন</span>
          {pendingCount > 0 && (
            <span className="badge badge-error badge-xs animate-pulse font-semibold text-white">
              {pendingCount}
            </span>
          )}
        </button>

        {setAdminSector && (
          <>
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
                className="btn btn-xs rounded-full border border-emerald-400 bg-emerald-400/20 px-2.5 text-xs font-semibold text-emerald-200 hover:bg-orange-500"
              >
                {s.label}
              </button>
            ))}
          </>
        )}

        {setAdminClassFilter && (
          <div className="relative" ref={classMenuRef}>
            <button
              type="button"
              onClick={() => setClassMenuOpen((p) => !p)}

              className={`btn btn-xs rounded-full border border-emerald-400 bg-emerald-400/20 px-2.5 text-xs font-semibold text-emerald-200 transition-all duration-200 hover:bg-orange-500 ${
                adminClassFilter && adminClassFilter !== "all"
                  ? "text-neutral border-amber-300 bg-amber-400 shadow-xs hover:bg-amber-300"
                  : "border-amber-400/70 bg-white/15 text-white hover:border-amber-300 hover:bg-white/25"
              }`}
            >
              <span className="truncate">
                {adminClassFilter && adminClassFilter !== "all"
                  ? adminClassFilter
                  : "শ্রেণি ক্যাটাগরি"}
              </span>
              <span className="text-[10px] opacity-85">▾</span>
            </button>

            {classMenuOpen && (
              <div className="card bg-base-100 text-primary absolute top-10 right-0 z-[996] w-64 overflow-hidden rounded-2xl border border-amber-400/70 shadow-2xl">
                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex items-center justify-between border-b border-amber-400/70 px-3.5 py-2 text-[11px] font-semibold tracking-wide text-white uppercase"
                >
                  <span>🎓 শ্রেণি / ক্যাটাগরি</span>
                  <span className="badge badge-warning badge-xs text-neutral font-semibold">
                    FILTER
                  </span>
                </div>

                <ul className="menu max-h-72 flex-nowrap space-y-1 overflow-y-auto p-1.5">
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setAdminClassFilter("all");
                        setClassMenuOpen(false);
                      }}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                        !adminClassFilter || adminClassFilter === "all"
                          ? "text-neutral bg-amber-400 shadow-2xs"
                          : "text-primary hover:bg-primary hover:text-white"
                      }`}
                    >
                      <span>শ্রেণি / ক্যাটাগরি</span>
                      {(!adminClassFilter || adminClassFilter === "all") && (
                        <span>✓</span>
                      )}
                    </button>
                  </li>

                  {sectorDropdownOptions.map((cls) => {
                    const isSel = adminClassFilter === cls;
                    return (
                      <li key={cls}>
                        <button
                          type="button"
                          onClick={() => {
                            setAdminClassFilter(cls);
                            setClassMenuOpen(false);
                          }}
                          className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                            isSel
                              ? "text-neutral bg-amber-400 shadow-2xs"
                              : "text-primary hover:bg-primary hover:text-white"
                          }`}
                        >
                          <span className="truncate">{cls}</span>
                          {isSel && <span>✓</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <ThemeModeToggle />

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div className="relative" ref={paymentMenuRef}>
          <button
            type="button"
            onClick={() => setPaymentMenuOpen((p) => !p)}
            title="পেমেন্ট নোটিফিকেশন"
            className="btn btn-xs btn-circle relative h-8 w-8 border border-amber-400/60 bg-white/15 text-white transition-transform hover:scale-105 hover:border-amber-300 hover:bg-white/25"
          >
            <span className="text-sm">🔔</span>
            {pendingPayments.length > 0 && (
              <span className="badge badge-error badge-xs absolute -top-1 -right-1 animate-pulse font-semibold text-white">
                {pendingPayments.length}
              </span>
            )}
          </button>

          {paymentMenuOpen && (
            <div className="card bg-base-100 text-primary absolute top-10 right-0 z-[997] w-72 overflow-hidden rounded-2xl border border-amber-400/70 shadow-2xl sm:w-80">
              <div
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="flex items-center justify-between border-b-2 border-amber-400/80 px-3.5 py-2.5 text-white"
              >
                <span className="text-xs font-semibold">
                  💳 পেমেন্ট নোটিফিকেশন
                </span>
                <span className="badge badge-warning badge-xs text-neutral font-semibold">
                  {pendingPayments.length} PENDING
                </span>
              </div>

              <div className="divide-base-200 max-h-64 divide-y overflow-y-auto p-1.5">
                {pendingPayments.length === 0 ? (
                  <p className="text-base-content/65 p-4 text-center text-xs font-bold">
                    বর্তমানে কোনো পেন্ডিং পেমেন্ট রিকোয়েস্ট নেই।
                  </p>
                ) : (
                  pendingPayments.slice(0, 10).map((pay) => (
                    <button
                      key={pay.id}
                      type="button"
                      onClick={goPaymentReview}
                      className="hover:bg-base-200/80 flex w-full flex-col gap-0.5 rounded-xl p-2.5 text-left transition-all"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-primary truncate text-xs font-semibold">
                          {pay.studentName ||
                            pay.userName ||
                            pay.email ||
                            "Student"}
                        </span>
                        <span className="badge badge-success badge-xs shrink-0 font-semibold text-white">
                          ৳{pay.amount || pay.price || "0"}
                        </span>
                      </div>
                      <div className="text-base-content/70 flex items-center justify-between text-[10px] font-bold">
                        <span className="truncate">
                          {pay.courseName ||
                            pay.item ||
                            pay.method ||
                            "Course Payment"}
                        </span>
                        <span className="text-secondary shrink-0">
                          Trx: {pay.trxId || pay.transactionId || "N/A"}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="border-base-200 border-t p-2">
                <button
                  type="button"
                  onClick={goPaymentReview}
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="btn btn-xs sm:btn-sm w-full rounded-xl border-amber-400/60 font-semibold text-white"
                >
                  সব পেমেন্ট পর্যালোচনা করুন →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div className="relative" ref={moreRef}>
          <button
            type="button"
            onClick={() => setMoreOpen((p) => !p)}
            className="btn btn-circle btn-xs sm:btn-sm aspect-square h-8 w-8 shrink-0 overflow-hidden border-2 border-amber-400 p-0"
          >
            <img
              src={avatar}
              alt="Admin"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
              }}
              className="aspect-square h-full w-full shrink-0 rounded-full object-cover"
            />
          </button>
          {moreOpen && (
            <ul className="menu rounded-box bg-base-100 text-primary absolute right-0 z-[995] mt-2 w-52 border border-amber-400/60 p-1.5 shadow-2xl">
              {onOpenProfile && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenProfile();
                    }}
                    className="text-xs font-semibold"
                  >
                    👤 অ্যাডমিন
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
                    className="text-xs font-semibold"
                  >
                    স্টুডেন্ট👁️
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
                    className="text-error text-xs font-semibold"
                  >
                    ⏻
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Admin Mobile Menu"
          className={`btn btn-xs btn-circle aspect-square h-8 w-8 shrink-0 border transition-all lg:hidden ${
            mobileOpen
              ? "btn-warning text-neutral border-amber-300"
              : "border-amber-400/75 bg-white/15 text-amber-300 hover:bg-white/25"
          }`}
        >
          {mobileOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          )}
        </button>
      </div>

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      {mobileOpen && (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 top-[52px] z-[994] bg-[#06092b]/65 lg:hidden"
          />
          <div className="card bg-base-100 text-primary fixed top-[58px] right-2.5 left-2.5 z-[995] mx-auto max-h-[84dvh] max-w-md overflow-hidden rounded-3xl border border-amber-400/70 text-left shadow-2xl lg:hidden">
            <div className="flex h-1 w-full">
              <div className="bg-primary flex-1" />
              <div className="bg-secondary flex-1" />
              <div className="flex-1 bg-amber-400" />
            </div>

            <div
              style={{
                background:
                  "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="flex items-center justify-between border-b-2 border-amber-400/80 px-4 py-2.5 text-white"
            >
              <span className="text-xs font-semibold tracking-wider uppercase">
                ADMIN CONTROL MENU
              </span>
              <span className="badge badge-warning badge-xs text-neutral font-semibold">
                ALL TOOLS
              </span>
            </div>

            <div className="space-y-3 overflow-y-auto p-3.5 pb-14">
              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              {tabs.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-primary flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase">
                    <span>🗂️ অ্যাডমিন সেকশনসমূহ</span>
                    <span className="badge badge-primary badge-xs font-semibold text-white">
                      {tabs.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {tabs.map((t) => {
                      const isAct =
                        location.pathname === t.path ||
                        (t.id === "quizzes" &&
                          (location.pathname === "/admin" ||
                            location.pathname === "/admin/quizzes"));
                      const cnt = counts[t.id];
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            if (onTabSelect) onTabSelect(t.id);
                            setMobileOpen(false);
                            navigate(t.path);
                          }}
                          style={
                            isAct
                              ? {
                                  background:
                                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                }
                              : undefined
                          }
                          className={`flex items-center justify-between gap-1.5 rounded-2xl border px-2.5 py-2 text-left text-[11px] font-semibold transition-all last:odd:col-span-2 ${
                            isAct
                              ? "border-amber-400 text-white shadow-sm"
                              : "border-primary/15 bg-base-200/60 text-primary hover:border-amber-400"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-1.5">
                            <span className="shrink-0">{t.icon}</span>
                            <span className="truncate">{t.label}</span>
                          </span>
                          {typeof cnt === "number" && (
                            <span
                              className={`badge badge-xs shrink-0 font-semibold ${
                                isAct
                                  ? "badge-warning text-neutral"
                                  : "badge-primary text-white"
                              }`}
                            >
                              {cnt}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              {setAdminSector && (
                <div className="space-y-1.5">
                  <div className="text-secondary text-[10px] font-semibold tracking-wider uppercase">
                    🎯 সেক্টর নির্বাচন করুন
                  </div>
                  <>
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
                          setMobileOpen(false);
                        }}
                        className={`btn btn-xs h-9 rounded-xl text-[11px] font-semibold ${
                          adminSector === s.id
                            ? "btn-warning text-neutral shadow-xs"
                            : "btn-outline border-primary/25 text-primary"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </>
                </div>
              )}

              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              {setAdminClassFilter && (
                <div className="space-y-1.5">
                  <div className="text-primary text-[10px] font-semibold tracking-wider uppercase">
                    <BsFillCassetteFill /> শ্রেণি ফিল্টার
                  </div>
                  <select
                    value={adminClassFilter || "all"}
                    onChange={(e) => {
                      setAdminClassFilter(e.target.value);
                      setMobileOpen(false);
                    }}
                    className="select select-bordered select-sm border-primary/25 text-primary w-full rounded-xl border-2 font-semibold"
                  >
                    <option value="all">শ্রেণি / ক্যাটাগরি</option>
                    {sectorDropdownOptions.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              <div className="border-base-200 grid grid-cols-2 gap-2 border-t pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate("/admin/approval");
                  }}
                  style={{
                    background:
                      "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="btn btn-sm col-span-2 justify-between rounded-2xl border-amber-400/70 text-xs font-semibold text-white shadow-sm"
                >
                  <span>🛡️অনুমোদন</span>
                  <span className="badge badge-warning badge-xs text-neutral font-semibold">
                    {pendingCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={goPaymentReview}
                  className="btn btn-sm btn-outline btn-primary justify-between rounded-2xl text-xs font-semibold"
                >
                  <span>💳 পেমেন্ট</span>
                  <span className="badge badge-error badge-xs font-semibold text-white">
                    {pendingPayments.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate("/home");
                  }}
                  className="btn btn-sm btn-outline btn-primary rounded-2xl text-xs font-semibold"
                >
                  <span>🏠 হোম</span>
                </button>

                {onOpenProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenProfile();
                    }}
                    className="btn btn-sm btn-outline btn-primary rounded-2xl text-xs font-semibold"
                  >
                    <span>👤 প্রোফাইল</span>
                  </button>
                )}

                {onGoStudentView && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onGoStudentView();
                    }}
                    className="btn btn-sm btn-outline btn-primary rounded-2xl text-xs font-semibold"
                  >
                    <span>স্টুডেন্ট👁️</span>
                  </button>
                )}

                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    className="btn btn-sm btn-error col-span-2 rounded-2xl text-xs font-semibold text-white"
                  >
                    <span>⏻</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
