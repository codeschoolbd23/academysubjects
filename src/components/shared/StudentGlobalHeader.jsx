import ThemeModeToggle from "./ThemeModeToggle.jsx";
import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { auth, db } from "../../firebase";
import MedhaPulseLogo from "./MedhaPulseLogo";
import { DEFAULT_HUMAN_AVATAR, OFFLINE_HUMAN_AVATAR } from "../../utils/avatarHelper";
import { fetchUserNotifications } from "../../utils/notificationHelper";
import { getUserAccessState, isSubjectPermitted } from "../../utils/permissionHelper";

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
    try { return JSON.parse(localStorage.getItem("mp_seen_notifs") || "[]"); } catch { return []; }
  });
  const navRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (navRef.current && !navRef.current.contains(e.target)) setOpenMenu(null); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    if (!u) {
      setHasAccess(false);
      setHasJobAccess(false);
      setHasAdmissionAccess(false);
      setAvatar(DEFAULT_HUMAN_AVATAR);
      setSubjects([]);
      setNotifs([]);
      return;
    }
    if (u.photoURL) setAvatar(u.photoURL);
    const snap = await getDoc(doc(db, "users", u.uid)).catch(() => null);
    const d = snap?.exists() ? snap.data() : {};
    const uCls = String(d.studentClass || d.class || d.selectedClass || "").trim();
    const low = uCls.normalize("NFC").toLowerCase();

    const isAdmProfile = /medical|engineer|university|admission|মেডিকেল|ইঞ্জিনিয়ারিং|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়|বিশ্ববিদ্যালয়|ভর্তি/.test(low);
    setHasAdmissionAccess(isAdmProfile);

    if (d.photoURL || d.avatar || d.profileImage) setAvatar(d.photoURL || d.avatar || d.profileImage);

    const access = getUserAccessState(d);
    setHasAccess(access.hasAccess);

    if (access.hasAccess) {
      const sSnap = await getDocs(collection(db, "subjects")).catch(() => null);
      const permittedList = sSnap
        ? sSnap.docs.map((x) => ({ id: x.id, ...x.data() })).filter((x) => isSubjectPermitted(x, access))
        : [];
      setSubjects(permittedList);

      const mpJob = Boolean(d?.sectionPermissions?.job) || (Array.isArray(d?.sectionPermissions?.allowedJobSectors) && d.sectionPermissions.allowedJobSectors.length > 0);
      const hasPermittedJobSub = permittedList.some((sub) => {
        const tc = (Array.isArray(sub.targetClasses) ? sub.targetClasses.join(" ") : String(sub.targetClass || "")).toLowerCase();
        return /bcs|bank|ntrca|primary|job|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি|চাকরি/.test(tc);
      });
      const finalJobAccess = Boolean(mpJob || hasPermittedJobSub);
      setHasJobAccess(finalJobAccess);

      const mpAdm = Boolean(d?.sectionPermissions?.admission) || (Array.isArray(d?.sectionPermissions?.allowedAdmissionTracks) && d.sectionPermissions.allowedAdmissionTracks.length > 0);
      const hasPermittedAdmSub = permittedList.some((sub) => {
        const tc = (Array.isArray(sub.targetClasses) ? sub.targetClasses.join(" ") : String(sub.targetClass || "")).toLowerCase();
        return /medical|engineer|university|admission|মেডিকেল|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়|ভর্তি/.test(tc);
      });
      setHasAdmissionAccess(Boolean(isAdmProfile || mpAdm || hasPermittedAdmSub));

      fetchUserNotifications(uCls, finalJobAccess, access.allowedSet).then(setNotifs).catch(() => {});
    } else {
      setSubjects([]);
      setNotifs([]);
    }
  }), []);

  const go = (p) => { setOpenMenu(null); navigate(p); };
  const act = (p) => location.pathname === p;
  const pill = (active) => `flex cursor-pointer items-center gap-1 rounded-full border px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold whitespace-nowrap shrink-0 transition ${active ? "shadow-xs" : ""}`;
  const unreadCount = notifs.filter((n) => !seenIds.includes(n.id)).length;

  const handleOpenNotif = () => {
    const next = openMenu === "notif" ? null : "notif";
    setOpenMenu(next);
    if (next === "notif" && notifs.length > 0) {
      const merged = Array.from(new Set([...seenIds, ...notifs.map((n) => n.id)]));
      setSeenIds(merged);
      try { localStorage.setItem("mp_seen_notifs", JSON.stringify(merged)); } catch {}
    }
  };

  return (
    <header ref={navRef} className="sticky top-0 z-[950] flex h-11 w-full max-w-none mx-0 left-0 right-0 items-center justify-between border-b-2 px-0 shadow-sm">
      <div onClick={() => go("/home")} className="cursor-pointer shrink-0 flex items-center pl-1">
        <MedhaPulseLogo size="sm" />
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-end gap-1 sm:gap-1.5 overflow-visible pr-1">
        <div className="hidden md:flex items-center gap-1.5">
          <button type="button" onClick={() => go("/profile/payment")} className={pill(act("/profile/payment"))}>
            <span>◆</span><span>প্রিমিয়াম কোর্স</span>
          </button>

          {hasAdmissionAccess && (
            <button type="button" onClick={() => go("/admission")} className={pill(act("/admission"))}>
              <span>◎</span><span>ভর্তি পরীক্ষা</span>
            </button>
          )}

          {hasAccess && (
            <div className="relative">
              <button type="button" onClick={() => setOpenMenu(openMenu === "quiz" ? null : "quiz")} className={pill(location.pathname.startsWith("/quiz"))}>
                <span>◈</span><span>বিষয়ভিত্তিক কুইজ ▾</span>
              </button>
              {openMenu === "quiz" && (
                <div style={{ backgroundColor: "#ffffff", color: "#000080" }} className="absolute right-0 top-9 z-[990] w-56 rounded-2xl border border-indigo-900/15 bg-white p-1.5 shadow-xl">
                  {subjects.slice(0, 8).map((s) => (
                    <button key={s.id} type="button" onClick={() => go(`/quiz/subject/${s.id}`)} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer truncate rounded-xl px-3 py-1.5 text-left text-xs font-bold hover:bg-indigo-50">
                      {s.name || s.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {hasAccess && (
            <button type="button" onClick={() => go("/books")} className={pill(act("/books"))}>
              <span>▣</span><span>পাঠ্যবই ও গাইড</span>
            </button>
          )}

          {hasJobAccess && (
            <button type="button" onClick={() => go("/job/model-test")} className={pill(act("/job/model-test"))}>
              <span>🎯</span><span>মডেল টেস্ট</span>
            </button>
          )}

          {hasJobAccess && (
            <button type="button" onClick={() => go("/job/circulars")} className={pill(act("/job/circulars") || act("/job"))}>
              <span>📢</span><span>নিয়োগ বিজ্ঞপ্তি</span>
            </button>
          )}

          {hasAccess && (
            <div className="relative">
              <button type="button" onClick={() => setOpenMenu(openMenu === "lecture" ? null : "lecture")} className={pill(act("/videos") || act("/lecture-pdfs"))}>
                <span>▶</span><span>লেকচার ▾</span>
              </button>
              {openMenu === "lecture" && (
                <div style={{ backgroundColor: "#ffffff", color: "#000080" }} className="absolute right-0 top-9 z-[990] w-48 rounded-2xl border border-indigo-900/15 bg-white p-1.5 shadow-xl">
                  <button type="button" onClick={() => go("/videos")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-xl px-3 py-2 text-left text-xs font-black hover:bg-indigo-50">▶ ভিডিও লেকচার</button>
                  <button type="button" onClick={() => go("/lecture-pdfs")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-xl px-3 py-2 text-left text-xs font-black hover:bg-indigo-50">📄 লেকচার শিট PDF</button>
                  <button type="button" onClick={() => go("/animated-lectures")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-xl px-3 py-2 text-left text-xs font-black hover:bg-indigo-50">🎬 অ্যানিমেটেড ক্লাস</button>
                </div>
              )}
            </div>
          )}
        </div>

        <ThemeModeToggle />

        <div className="relative">
          <button
            type="button"
            onClick={handleOpenNotif}
            aria-label="Notifications"
            className="relative flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/50 bg-white/15 text-xs font-black"
          >
            <span>🔔</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-black text-white">
                {unreadCount}
              </span>
            )}
          </button>
          {openMenu === "notif" && (
            <div style={{ backgroundColor: "#ffffff", color: "#000080" }} className="absolute right-0 top-9 z-[990] max-h-72 w-72 overflow-y-auto rounded-2xl border border-indigo-900/15 bg-white p-2 shadow-xl">
              <div className="border-b border-slate-100 px-2 py-1 text-xs font-black">নোটিফিকেশন</div>
              {notifs.length === 0 ? (
                <p className="p-3 text-center text-xs font-semibold text-slate-500">নতুন কোনো নোটিফিকেশন নেই</p>
              ) : (
                notifs.slice(0, 10).map((n) => (
                  <div key={n.id} onClick={() => go(n.path || "/home")} className="cursor-pointer rounded-xl px-2.5 py-2 text-xs hover:bg-indigo-50">
                    <div className="font-black">{n.title}</div>
                    {n.body && <div className="text-[11px] text-slate-600">{n.body}</div>}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="relative !text-[#000080]">
          <button type="button" onClick={() => setOpenMenu(openMenu === "dots" ? null : "dots")} className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white/60">
            <img
              src={avatar}
              alt="Profile"
              referrerPolicy="no-referrer"
              onError={(e) => { e.currentTarget.src = OFFLINE_HUMAN_AVATAR; }}
              className="h-full w-full object-cover"
            />
          </button>
          {openMenu === "dots" && (
            <div style={{ backgroundColor: "#ffffff", color: "#000080" }} className="absolute right-0 top-9 z-[990] w-44 rounded-2xl border border-indigo-900/15 bg-white shadow-xl">
              <div className="p-1.5 !text-[#000080]">
                <button type="button" onClick={() => go("/profile")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-bold !text-[#000080]">প্রোফাইল</button>
                <button type="button" onClick={() => go("/results")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-bold !text-[#000080]">ফলাফল</button>
                <button type="button" onClick={() => go("/leaderboard")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-bold !text-[#000080]">লিডারবোর্ড</button>
                <button type="button" onClick={() => go("/locker")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-bold !text-[#000080]">স্টাডি লকার</button>
              </div>
              <div className="border-t p-1.5 !text-[#000080]">
                <button type="button" onClick={async () => { await signOut(auth); go("/"); }} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-black !text-[#000080]">লগআউট</button>
              </div>
            </div>
          )}
        </div>

        <button type="button" onClick={() => setOpenMenu(openMenu === "mobile" ? null : "mobile")} className="flex md:hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border text-base font-black !text-[#000080]">{openMenu === "mobile" ? "✕" : "☰"}</button>
      </div>

      {openMenu === "mobile" && (
        <div style={{ backgroundColor: "#ffffff", color: "#000080" }} className="mp-mobile-menu fixed top-11 left-0 right-0 z-[985] max-h-[82vh] overflow-y-auto border-b-2 border-indigo-900/20 bg-white p-2.5 shadow-2xl md:hidden">
          <div className="grid grid-cols-1 gap-1.5 !text-[#000080]">
            <button type="button" onClick={() => go("/profile/payment")} style={{ backgroundColor: "#f1f5f9", color: "#000080", WebkitTextFillColor: "#000080" }} className="mp-mobile-menu-btn flex w-full cursor-pointer items-center justify-between rounded-xl border border-indigo-900/15 px-3 py-2.5 text-left text-xs font-black"><span>◆ প্রিমিয়াম কোর্স</span><span>→</span></button>
            {hasAdmissionAccess && <button type="button" onClick={() => go("/admission")} style={{ backgroundColor: "#f1f5f9", color: "#000080", WebkitTextFillColor: "#000080" }} className="mp-mobile-menu-btn flex w-full cursor-pointer items-center justify-between rounded-xl border border-indigo-900/15 px-3 py-2.5 text-left text-xs font-black"><span>◎ ভর্তি পরীক্ষা</span><span>→</span></button>}
            {hasAccess && <button type="button" onClick={() => go("/quiz")} style={{ backgroundColor: "#f1f5f9", color: "#000080", WebkitTextFillColor: "#000080" }} className="mp-mobile-menu-btn flex w-full cursor-pointer items-center justify-between rounded-xl border border-indigo-900/15 px-3 py-2.5 text-left text-xs font-black"><span>◈ বিষয়ভিত্তিক কুইজ</span><span>→</span></button>}
            {hasAccess && <button type="button" onClick={() => go("/books")} style={{ backgroundColor: "#f1f5f9", color: "#000080", WebkitTextFillColor: "#000080" }} className="mp-mobile-menu-btn flex w-full cursor-pointer items-center justify-between rounded-xl border border-indigo-900/15 px-3 py-2.5 text-left text-xs font-black"><span>▣ পাঠ্যবই ও গাইড</span><span>→</span></button>}
            {hasJobAccess && <button type="button" onClick={() => go("/job/model-test")} style={{ backgroundColor: "#f1f5f9", color: "#000080", WebkitTextFillColor: "#000080" }} className="mp-mobile-menu-btn flex w-full cursor-pointer items-center justify-between rounded-xl border border-indigo-900/15 px-3 py-2.5 text-left text-xs font-black"><span>🎯 মডেল টেস্ট</span><span>→</span></button>}
            {hasJobAccess && <button type="button" onClick={() => go("/job/circulars")} style={{ backgroundColor: "#f1f5f9", color: "#000080", WebkitTextFillColor: "#000080" }} className="mp-mobile-menu-btn flex w-full cursor-pointer items-center justify-between rounded-xl border border-indigo-900/15 px-3 py-2.5 text-left text-xs font-black"><span>📢 নিয়োগ বিজ্ঞপ্তি</span><span>→</span></button>}
            {hasAccess && <button type="button" onClick={() => go("/videos")} style={{ backgroundColor: "#f1f5f9", color: "#000080", WebkitTextFillColor: "#000080" }} className="mp-mobile-menu-btn flex w-full cursor-pointer items-center justify-between rounded-xl border border-indigo-900/15 px-3 py-2.5 text-left text-xs font-black"><span>▶ লেকচার ও ভিডিও</span><span>→</span></button>}
          </div>
        </div>
      )}
    </header>
  );
}
