import HeaderHomeButton from "./HeaderHomeButton";
import ThemeModeToggle from "./ThemeModeToggle.jsx";
import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { auth, db } from "../../firebase";
import MedhaPulseLogo from "./MedhaPulseLogo";
import {
  DEFAULT_HUMAN_AVATAR,
  OFFLINE_HUMAN_AVATAR,
} from "../../utils/avatarHelper";
import { fetchUserNotifications } from "../../utils/notificationHelper";
import {
  getUserAccessState,
  isSubjectPermitted,
} from "../../utils/permissionHelper";

export default function StudentGlobalHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [hasJobAccess, setHasJobAccess] = useState(false);
  const [hasAdmissionAccess, setHasAdmissionAccess] = useState(false);
  const [avatar, setAvatar] = useState(DEFAULT_HUMAN_AVATAR);
  const [subjects, setSubjects] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [seenIds, setSeenIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mp_seen_notifs") || "[]");
    } catch {
      return [];
    }
  });
  const navRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (navRef.current && !navRef.current.contains(e.target))
        setOpenMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (uState) => {
        if (!uState) {
          setHasAccess(false);
          setHasJobAccess(false);
          setHasAdmissionAccess(false);
          setAvatar(DEFAULT_HUMAN_AVATAR);
          setSubjects([]);
          setNotifs([]);
          return;
        }
        if (uState.photoURL) setAvatar(uState.photoURL);
        const snap = await getDoc(doc(db, "users", uState.uid)).catch(
          () => null,
        );
        const d = snap?.exists() ? snap.data() : {};
        const uCls = String(
          d.studentClass || d.class || d.selectedClass || "",
        ).trim();
        const low = uCls.normalize("NFC").toLowerCase();
        const isAdmProfile =
          /medical|engineer|university|admission|মেডিকেল|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়|ভর্তি/.test(
            low,
          );
        setHasAdmissionAccess(isAdmProfile);
        if (d.photoURL || d.avatar || d.profileImage)
          setAvatar(d.photoURL || d.avatar || d.profileImage);

        const isPaidOrPermitted = Boolean(
          d.isPremium ||
          d.premiumMember ||
          d.isApproved ||
          (Array.isArray(d.allowedSubjects) && d.allowedSubjects.length > 0),
        );
        const access = getUserAccessState(
          isPaidOrPermitted ? { ...d, isApproved: true } : d,
        );
        setHasAccess(Boolean(access.hasAccess || isPaidOrPermitted));

        if (access.hasAccess || isPaidOrPermitted) {
          const sSnap = await getDocs(collection(db, "subjects")).catch(
            () => null,
          );
          const permittedList = sSnap
            ? sSnap.docs
                .map((x) => ({ id: x.id, ...x.data() }))
                .filter((x) => isSubjectPermitted(x, access))
            : [];
          setSubjects(permittedList);

          const mpJob =
            Boolean(d?.sectionPermissions?.job) ||
            (Array.isArray(d?.sectionPermissions?.allowedJobSectors) &&
              d.sectionPermissions.allowedJobSectors.length > 0);
          const hasJobSub = permittedList.some((sub) =>
            /bcs|bank|ntrca|primary|job|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি|চাকরি/.test(
              (Array.isArray(sub.targetClasses)
                ? sub.targetClasses.join(" ")
                : String(sub.targetClass || "")
              ).toLowerCase(),
            ),
          );
          const finalJob = Boolean(mpJob || hasJobSub);
          setHasJobAccess(finalJob);

          const mpAdm =
            Boolean(d?.sectionPermissions?.admission) ||
            (Array.isArray(d?.sectionPermissions?.allowedAdmissionTracks) &&
              d.sectionPermissions.allowedAdmissionTracks.length > 0);
          const hasAdmSub = permittedList.some((sub) =>
            /medical|engineer|university|admission|মেডিকেল|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়|ভর্তি/.test(
              (Array.isArray(sub.targetClasses)
                ? sub.targetClasses.join(" ")
                : String(sub.targetClass || "")
              ).toLowerCase(),
            ),
          );
          setHasAdmissionAccess(Boolean(isAdmProfile || mpAdm || hasAdmSub));

          fetchUserNotifications(uCls, finalJob, access.allowedSet)
            .then(setNotifs)
            .catch(() => {});
        } else {
          setSubjects([]);
          setNotifs([]);
        }
      }),
    [],
  );

  const go = (p) => {
    setOpenMenu(null);
    navigate(p);
  };
  const act = (p) => location.pathname === p;
  const pill = (active) =>
    `btn btn-xs h-7 rounded-full px-2.5 text-[11px] font-black whitespace-nowrap transition ${active ? "btn-warning text-neutral shadow-xs" : "border-white/25 bg-white/15 text-white hover:border-amber-400 hover:bg-white/25"}`;
  const unreadCount = notifs.filter((n) => !seenIds.includes(n.id)).length;

  const handleOpenNotif = () => {
    const next = openMenu === "notif" ? null : "notif";
    setOpenMenu(next);
    if (next === "notif" && notifs.length > 0) {
      const merged = Array.from(
        new Set([...seenIds, ...notifs.map((n) => n.id)]),
      );
      setSeenIds(merged);
      try {
        localStorage.setItem("mp_seen_notifs", JSON.stringify(merged));
      } catch {}
    }
  };

  return (
    <>
      <header
        ref={navRef}
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="navbar fixed top-0 right-0 left-0 z-[999] h-[52px] min-h-[52px] w-full justify-between border-none px-2.5 py-1 text-white shadow-lg"
      >
        <div
          onClick={() => go("/home")}
          className="mr-auto flex shrink-0 cursor-pointer items-center transition-transform duration-200 hover:scale-[1.02]"
        >
          <MedhaPulseLogo size="sm" />
        </div>

        <div className="flex min-w-0 items-center justify-end gap-1.5">
          <HeaderHomeButton targetPath="/home" />
          {/* ??????? ?????????? ???????? */}
          <div className="hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={() => go("/profile/payment")}
              className={pill(act("/profile/payment"))}
            >
              <span>◆</span>
              <span>প্রিমিয়াম কোর্স</span>
            </button>

            {hasAdmissionAccess && (
              <button
                type="button"
                onClick={() => go("/admission")}
                className={pill(act("/admission"))}
              >
                <span>◎</span>
                <span>ভর্তি পরীক্ষা</span>
              </button>
            )}

            {hasAccess && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu(openMenu === "quiz" ? null : "quiz")
                  }
                  className={pill(location.pathname.startsWith("/quiz"))}
                >
                  <span>◈</span>
                  <span>বিষয়ভিত্তিক কুইজ ▾</span>
                </button>
                {openMenu === "quiz" && (
                  <div className="card border-primary/20 bg-base-100 text-primary absolute top-10 right-0 z-[999] w-64 overflow-hidden rounded-2xl border shadow-2xl transition-all duration-200">
                    <div
                      style={{
                        background:
                          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }}
                      className="flex items-center justify-between border-b border-amber-400/70 px-3.5 py-2 text-white"
                    >
                      <span className="text-[11px] font-black tracking-wide uppercase">
                        📘 বিষয় নির্বাচন
                      </span>
                      <span className="badge badge-warning badge-xs text-neutral font-black">
                        {subjects.length}
                      </span>
                    </div>
                    <ul className="menu max-h-72 overflow-y-auto p-1.5">
                      {subjects.map((s) => (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => go(`/quiz/subject/${s.id}`)}
                            className="group text-primary hover:bg-primary flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-extrabold transition-all duration-200 hover:translate-x-1 hover:text-white"
                          >
                            <span className="truncate">
                              {s.name || s.title}
                            </span>
                            <span className="opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:opacity-100">
                              →
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {hasAccess && (
              <button
                type="button"
                onClick={() => go("/books")}
                className={pill(act("/books"))}
              >
                <span>▣</span>
                <span>পাঠ্যবই ও গাইড</span>
              </button>
            )}

            {hasJobAccess && (
              <button
                type="button"
                onClick={() => go("/job/model-test")}
                className={pill(act("/job/model-test"))}
              >
                <span>🎯</span>
                <span>মডেল টেস্ট</span>
              </button>
            )}

            {hasJobAccess && (
              <button
                type="button"
                onClick={() => go("/job/circulars")}
                className={pill(act("/job/circulars") || act("/job"))}
              >
                <span>📢</span>
                <span>নিয়োগ বিজ্ঞপ্তি</span>
              </button>
            )}

            {hasAccess && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu(openMenu === "lecture" ? null : "lecture")
                  }
                  className={pill(
                    act("/videos") ||
                      act("/lecture-pdfs") ||
                      act("/animated-lectures"),
                  )}
                >
                  <span>▶</span>
                  <span>লেকচার ▾</span>
                </button>
                {openMenu === "lecture" && (
                  <div className="card border-primary/20 bg-base-100 text-primary absolute top-10 right-0 z-[999] w-56 overflow-hidden rounded-2xl border shadow-2xl">
                    <div
                      style={{
                        background:
                          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }}
                      className="border-b border-amber-400/70 px-3.5 py-2 text-[11px] font-black tracking-wide text-white uppercase"
                    >
                      🎓 লেকচার ও নোটস
                    </div>
                    <ul className="menu space-y-1 p-1.5">
                      <li>
                        <button
                          type="button"
                          onClick={() => go("/videos")}
                          className="group text-primary hover:bg-primary flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-black transition-all duration-200 hover:translate-x-1 hover:text-white"
                        >
                          <span className="bg-error/15 text-error flex h-6 w-6 items-center justify-center rounded-lg group-hover:bg-white/20 group-hover:text-white">
                            ▶
                          </span>
                          <span>ভিডিও লেকচার</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => go("/lecture-pdfs")}
                          className="group text-primary hover:bg-primary flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-black transition-all duration-200 hover:translate-x-1 hover:text-white"
                        >
                          <span className="bg-secondary/15 text-secondary flex h-6 w-6 items-center justify-center rounded-lg group-hover:bg-white/20 group-hover:text-white">
                            📄
                          </span>
                          <span>লেকচার শিট PDF</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => go("/animated-lectures")}
                          className="group text-primary hover:bg-primary flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-black transition-all duration-200 hover:translate-x-1 hover:text-white"
                        >
                          <span className="bg-warning/25 flex h-6 w-6 items-center justify-center rounded-lg text-amber-700 group-hover:bg-white/20 group-hover:text-white">
                            ✨
                          </span>
                          <span>অ্যানিমেটেড ক্লাস</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ??? ??? ???? */}
          <ThemeModeToggle />

          {/* ?????????? ??? ? ????????? ???????? */}
          <div className="relative">
            <button
              type="button"
              onClick={handleOpenNotif}
              className="btn btn-xs btn-circle h-8 w-8 border-white/25 bg-white/15 text-white transition-transform duration-200 hover:scale-105 hover:border-amber-400 hover:bg-white/25"
              title="নোটিফিকেশন"
            >
              <span className="text-sm">🔔</span>
              {unreadCount > 0 && (
                <span className="badge badge-error badge-xs absolute -top-1 -right-1 animate-pulse font-black text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {openMenu === "notif" && (
              <div className="card border-primary/20 bg-base-100 text-primary absolute top-10 right-0 z-[999] w-72 overflow-hidden rounded-2xl border shadow-2xl sm:w-80">
                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex items-center justify-between border-b-2 border-amber-400/80 px-3.5 py-2.5 text-white"
                >
                  <span className="text-xs font-black">
                    🔔 সাম্প্রতিক নোটিফিকেশন
                  </span>
                  <span className="badge badge-warning badge-xs text-neutral font-black">
                    {notifs.length}
                  </span>
                </div>
                <div className="divide-base-200 max-h-72 divide-y overflow-y-auto p-1.5">
                  {notifs.length === 0 ? (
                    <p className="text-base-content/60 p-4 text-center text-xs font-bold">
                      এখনো কোনো নতুন নোটিফিকেশন নেই।
                    </p>
                  ) : (
                    notifs.slice(0, 12).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => go(n.path || "/home")}
                        className="group hover:bg-base-200/80 flex w-full flex-col gap-1 rounded-xl p-2.5 text-left transition-all duration-200 hover:translate-x-1"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`badge badge-xs font-black ${n.badgeColor || "badge-primary text-white"}`}
                          >
                            {n.type || "NEW"}
                          </span>
                          <span className="text-base-content/60 text-[10px] font-bold">
                            {n.timeLabel || ""}
                          </span>
                        </div>
                        <p className="text-primary group-hover:text-secondary line-clamp-2 text-xs font-extrabold">
                          {n.title}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ???????-????????? ???????? ????????? ? ??????????? ???????? ???? */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu(openMenu === "profile" ? null : "profile")
              }
              className="group flex cursor-pointer items-center gap-1 rounded-full border-2 border-amber-400/80 p-0.5 shadow-sm transition-all duration-200 hover:scale-105 hover:border-amber-300"
              title="প্রোফাইল মেনু"
            >
              <img
                src={avatar}
                alt="Profile"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                }}
                className="h-7 w-7 rounded-full object-cover"
              />
            </button>

            {openMenu === "profile" && (
              <div className="card border-primary/20 bg-base-100 text-primary absolute top-11 right-0 z-[999] w-64 overflow-hidden rounded-3xl border text-left shadow-2xl transition-all duration-200">
                {/* ????????? ?????? ????? ??????? */}
                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex items-center justify-between gap-2 border-b-2 border-amber-400 px-3.5 py-2.5 text-white"
                >
                  <div className="flex items-center gap-2">
                    <img
                      src={avatar}
                      alt="Avatar"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                      }}
                      className="h-8 w-8 rounded-full border border-amber-300 object-cover"
                    />
                    <div>
                      <span className="block text-[11px] font-black tracking-wide text-white uppercase">
                        SMART PORTAL
                      </span>
                      <span className="text-[10px] font-bold text-amber-200">
                        {hasAccess ? "✨ Active Member" : "Student Account"}
                      </span>
                    </div>
                  </div>
                  {hasAccess && (
                    <span className="badge badge-warning badge-xs text-neutral font-black">
                      👑 PRO
                    </span>
                  )}
                </div>

                {/* ??????????? ???? ????????? */}
                <ul className="menu space-y-1 p-2">
                  {[
                    {
                      label: "প্রোফাইল",
                      icon: "👤",
                      path: "/profile",
                      iconBg: "bg-primary/10 text-primary",
                    },
                    {
                      label: "ফলাফল",
                      icon: "📊",
                      path: "/results",
                      iconBg: "bg-success/15 text-emerald-700",
                    },
                    {
                      label: "লিডারবোর্ড",
                      icon: "🏆",
                      path: "/leaderboard",
                      iconBg: "bg-warning/20 text-amber-700",
                    },
                    {
                      label: "স্টাডি লকার",
                      icon: "🗄️",
                      path: "/locker",
                      iconBg: "bg-secondary/15 text-secondary",
                    },
                  ].map((item) => {
                    const active = act(item.path);
                    return (
                      <li key={item.path}>
                        <button
                          type="button"
                          onClick={() => go(item.path)}
                          className={`group flex items-center justify-between rounded-2xl px-3 py-2 text-xs font-black transition-all duration-200 ease-out hover:translate-x-1 sm:text-sm ${
                            active
                              ? "bg-primary text-white shadow-sm"
                              : "text-primary hover:bg-base-200/80"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-sm transition-transform duration-200 group-hover:scale-110 ${
                                active
                                  ? "bg-white/20 text-amber-300"
                                  : item.iconBg
                              }`}
                            >
                              {item.icon}
                            </span>
                            <span>{item.label}</span>
                          </div>
                          <span
                            className={`text-xs transition-transform duration-200 group-hover:translate-x-1 ${
                              active
                                ? "text-amber-300"
                                : "text-primary/40 group-hover:text-secondary"
                            }`}
                          >
                            →
                          </span>
                        </button>
                      </li>
                    );
                  })}

                  <div className="divider my-0.5" />

                  <li>
                    <button
                      type="button"
                      onClick={async () => {
                        setOpenMenu(null);
                        await signOut(auth);
                        navigate("/");
                      }}
                      className="group text-error hover:bg-error flex items-center justify-between rounded-2xl px-3 py-2 text-xs font-black transition-all duration-200 ease-out hover:translate-x-1 hover:text-white sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="bg-error/10 text-error flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-sm transition-transform duration-200 group-hover:scale-110 group-hover:bg-white/20 group-hover:text-white">
                          ⏻
                        </span>
                        <span>লগআউট</span>
                      </div>
                      <span className="text-xs opacity-60 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100">
                        →
                      </span>
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </header>
      <div
        aria-hidden="true"
        className="mp-fixed-header-spacer h-[52px] w-full shrink-0"
      />
    </>
  );
}
