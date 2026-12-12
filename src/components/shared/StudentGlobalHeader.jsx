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
  const [isHsc, setIsHsc] = useState(false);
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
    if (!u) { setIsHsc(false); setHasAccess(false); setHasJobAccess(false); setHasAdmissionAccess(false); setAvatar(DEFAULT_HUMAN_AVATAR); setSubjects([]); setNotifs([]); return; }
    if (u.photoURL) setAvatar(u.photoURL);
    const snap = await getDoc(doc(db, "users", u.uid)).catch(() => null);
    const d = snap?.exists() ? snap.data() : {};
    const uCls = String(d.studentClass || d.class || d.selectedClass || "").trim();
    const low = uCls.toLowerCase();
    setIsHsc(low.includes("একাদশ") || low.includes("দ্বাদশ") || low.includes("11") || low.includes("12") || low.includes("hsc"));
    if (d.photoURL || d.avatar || d.profileImage) setAvatar(d.photoURL || d.avatar || d.profileImage);

    const access = getUserAccessState(d);
    setHasAccess(access.hasAccess);

    if (access.hasAccess) {
      const sSnap = await getDocs(collection(db, "subjects")).catch(() => null);
      if (sSnap) {
        setSubjects(sSnap.docs.map((x) => ({ id: x.id, ...x.data() })).filter((x) => isSubjectPermitted(x, access)));
      }
      
      const mpJob = Boolean(d?.sectionPermissions?.job) || (Array.isArray(d?.sectionPermissions?.allowedJobSectors) && d.sectionPermissions.allowedJobSectors.length > 0);
      const permittedList = sSnap ? sSnap.docs.map((x) => ({ id: x.id, ...x.data() })).filter((x) => isSubjectPermitted(x, access)) : [];
      const hasPermittedJobSub = permittedList.some((sub) => {
        const tc = (Array.isArray(sub.targetClasses) ? sub.targetClasses.join(" ") : String(sub.targetClass || "")).toLowerCase();
        return tc.includes("bcs") || tc.includes("bank") || tc.includes("ntrca") || tc.includes("primary") || tc.includes("job") || tc.includes("বিসিএস") || tc.includes("ব্যাংক") || tc.includes("নিবন্ধন") || tc.includes("প্রাইমারি") || tc.includes("চাকরি");
      });
      const finalJobAccess = Boolean(mpJob || hasPermittedJobSub);
      setHasJobAccess(finalJobAccess);

      const mpAdm = Boolean(d?.sectionPermissions?.admission) || (Array.isArray(d?.sectionPermissions?.allowedAdmissionTracks) && d.sectionPermissions.allowedAdmissionTracks.length > 0);
      const hasAdmClass = /medical|engineer|university|admission|মেডিকেল|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়|ভর্তি/.test(low);
      const hasPermittedAdmSub = permittedList.some((sub) => {
        const tc = (Array.isArray(sub.targetClasses) ? sub.targetClasses.join(" ") : String(sub.targetClass || "")).toLowerCase();
        return /medical|engineer|university|admission|মেডিকেল|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়|ভর্তি/.test(tc);
      });
      setHasAdmissionAccess(Boolean(mpAdm || hasAdmClass || hasPermittedAdmSub));

      fetchUserNotifications(uCls, finalJobAccess, access.allowedSet).then(setNotifs).catch(() => {});
    } else {
      setSubjects([]);
      setNotifs([]);
    }
  }), []);

  const go = (p) => { setOpenMenu(null); navigate(p); };
  const act = (p) => location.pathname === p;
  const pill = (active) => `flex cursor-pointer items-center gap-1 rounded-full border px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold whitespace-nowrap shrink-0 transition ${active ? "   shadow-xs" : "   "}`;

  return (
    <header ref={navRef} className="sticky top-0 z-[950] flex h-11 w-full max-w-none mx-0 left-0 right-0 items-center justify-between border-b-2  ] px-0  shadow-sm ">
      <div onClick={() => go("/home")} className="cursor-pointer shrink-0 flex items-center pl-1">
        <MedhaPulseLogo size="sm" />
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-end gap-1 sm:gap-1.5 overflow-visible pr-1">
        <div className="hidden md:flex items-center gap-1.5">
          <button type="button" onClick={() => go("/profile/payment")} className="flex cursor-pointer items-center gap-1 rounded-full border   px-2.5 py-0.5 text-[11px] font-black  whitespace-nowrap shrink-0 shadow-2xs "><span className="">◆</span><span>প্রিমিয়াম কোর্স</span></button>
          {hasAccess && hasAdmissionAccess && <button type="button" onClick={() => go("/admission")} className={pill(act("/admission"))}><span className="">◎</span><span>ভর্তি পরীক্ষা</span></button>}
          {hasAccess && (
            <div className="relative">
              <button type="button" onClick={() => setOpenMenu(openMenu === "quiz" ? null : "quiz")} className={pill(act("/quiz"))}><span className=" !text-[#000080]">◈</span><span>একাডেমিক কুইজ ▾</span></button>
              {openMenu === "quiz" && (
                <div className="absolute right-0 mt-1.5 w-64 overflow-hidden rounded-2xl border  shadow-md     shadow-2xl ring-1  z-[990] pointer-events-auto !text-[#000080]">
                  <div className="    px-3.5 py-2  !text-[#000080]"><div className="text-[11px] font-black tracking-wide uppercase !text-[#000080]">অনুমোদিত বিষয়সমূহ</div></div>
                  <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5 !text-[#000080]">
                    <button type="button" onClick={() => go("/quiz")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-black !text-[#000080]"><span>সকল বিষয় তালিকা</span></button>
                    {subjects.map((s, idx) => (
                      <button key={s.id} type="button" onClick={() => go(`/quiz/subject/${s.id}`)} className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-bold    !text-[#000080]">
                        <span className="subject-rgb-badge flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-black">{s.badge || "◈"}</span>
                        <span style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="truncate !text-[#000080]">{s.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {hasAccess && <button type="button" onClick={() => go("/books")} className={pill(act("/books"))}><span className=" !text-[#000080]">▣</span><span>পাঠ্যবই ও গাইড</span></button>}
          {hasJobAccess && <button type="button" onClick={() => go("/job")} className={pill(act("/job"))}><span>🎯</span><span>মডেল টেস্ট</span></button>}
          {hasJobAccess && <button type="button" onClick={() => go("/job/circulars")} className={pill(act("/job/circulars"))}><span>📢</span><span>নিয়োগ</span></button>}
          {hasAccess && (
            <div className="relative !text-[#000080]">
              <button type="button" onClick={() => setOpenMenu(openMenu === "sub" ? null : "sub")} className={pill(false)}><span className=" !text-[#000080]">▶</span><span>লেকচার ▾</span></button>
              {openMenu === "sub" && (
                <div className="absolute right-0 mt-1.5 w-52 overflow-hidden rounded-2xl border  shadow-md     shadow-2xl ring-1  z-[990] pointer-events-auto !text-[#000080]">
                  <div className="    px-3.5 py-2  !text-[#000080]"><div className="text-[11px] font-black tracking-wide uppercase !text-[#000080]">লেকচার ও স্টাডি মেটেরিয়াল</div></div>
                  <div className="p-1.5 space-y-0.5 !text-[#000080]">
                    <button type="button" onClick={() => go("/videos")} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold    !text-[#000080]">ভিডিও লেকচার</button>
                    <button type="button" onClick={() => go("/animated-lectures")} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold    !text-[#000080]">অ্যানিমেটেড ক্লাস</button>
                    <button type="button" onClick={() => go("/lecture-pdfs")} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold    !text-[#000080]">লেকচার শিট</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <button type="button" onClick={() => setOpenMenu(openMenu === "mobile" ? null : "mobile")} className="flex md:hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border   text-base font-black   !text-[#000080]">{openMenu === "mobile" ? "✕" : "☰"}</button>

        <div className="relative !text-[#000080]">
          <button type="button" onClick={() => { const next = openMenu === "notif" ? null : "notif"; setOpenMenu(next); if (next === "notif" && notifs.length > 0) { const m = Array.from(new Set([...seenIds, ...notifs.map((n) => n.id)])); setSeenIds(m); try { localStorage.setItem("mp_seen_notifs", JSON.stringify(m)); } catch {} } }} className="relative flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border   text-xs   !text-[#000080]">
            🔔
            {notifs.filter((n) => !seenIds.includes(n.id)).length > 0 && <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full  px-1 text-[9px] font-black  pointer-events-auto !text-[#000080]">{notifs.filter((n) => !seenIds.includes(n.id)).length}</span>}
          </button>
          {openMenu === "notif" && (
            <div className="fixed top-11 right-2 max-h-80 w-72 overflow-y-auto rounded-2xl border  shadow-md     shadow-2xl z-[990] !text-[#000080]">
              <div className="sticky top-0 flex items-center justify-between     px-3 py-2  !text-[#000080]"><span className="text-xs font-black !text-[#000080]">নোটিফিকেশন</span><span className="rounded  px-1.5 py-0.5 text-[9px] font-black  !text-[#000080]">{notifs.length}টি</span></div>
              {notifs.length === 0 ? <div className="p-4 text-center text-xs font-semibold  !text-[#000080]">কোনো নোটিফিকেশন নেই।</div> : notifs.map((n) => (<button key={n.id} type="button" onClick={() => go(n.path)} className="block w-full cursor-pointer border-b  px-3 py-2 text-left  !text-[#000080]"><span className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-black ${n.badgeColor}`}>{n.type}</span><div className="mt-0.5 line-clamp-2 text-xs font-bold  !text-[#000080]">{n.title}</div></button>))}
            </div>
          )}
        </div>

        <div className="relative !text-[#000080]">
          <button type="button" onClick={() => setOpenMenu(openMenu === "dots" ? null : "dots")} className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2   !text-[#000080]">
            <img src={avatar || DEFAULT_HUMAN_AVATAR} alt="" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = OFFLINE_HUMAN_AVATAR; }} className="h-full w-full rounded-full object-cover !text-[#000080]" />
          </button>
          {openMenu === "dots" && (
            <div className="fixed top-11 right-2 w-56 overflow-hidden rounded-2xl border  shadow-md     shadow-2xl ring-1  z-[990] !text-[#000080]">
              <div className="    px-3.5 py-2.5  !text-[#000080]">
                <div className="truncate text-xs font-black !text-[#000080]">{auth?.currentUser?.displayName || "শিক্ষার্থী প্রোফাইল"}</div>
                <div className="truncate text-[10px]  !text-[#000080]">{auth?.currentUser?.email || "MedhaPulse"}</div>
              </div>
              <div className="p-1.5 space-y-0.5 !text-[#000080]">
                <button type="button" onClick={() => go("/profile")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-bold !text-[#000080]">আমার প্রোফাইল</button>
                <button type="button" onClick={() => go("/results")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-bold !text-[#000080]">ফলাফল ও সনদ</button>
                <button style={{ color: "#000080", WebkitTextFillColor: "#000080" }} type="button" onClick={() => go("/leaderboard")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-bold !text-[#000080]">লিডারবোর্ড</button>
                <button type="button" onClick={() => go("/locker")} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-bold !text-[#000080]">স্টাডি লকার</button>
              </div>
              <div className="border-t   p-1.5 !text-[#000080]">
                <button style={{ color: "#000080", WebkitTextFillColor: "#000080" }} type="button" onClick={async () => { await signOut(auth); go("/"); }} style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-black !text-[#000080]">লগআউট</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {openMenu === "mobile" && (
        <div className="fixed top-11 left-0 right-0 z-[985] max-h-[82vh] overflow-y-auto border-b-2  p-2.5 shadow-2xl md:hidden !text-[#000080]">
          <div className="grid grid-cols-1 gap-1.5 !text-[#000080]">
            <button type="button" onClick={() => go("/profile/payment")} className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-black !text-[#000080]"><span>◆ প্রিমিয়াম কোর্স</span><span>→</span></button>
            {hasAccess && isHsc && <button type="button" onClick={() => go("/admission")} className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-black !text-[#000080]"><span>◎ ভর্তি পরীক্ষা</span><span>→</span></button>}
            {hasAccess && <button style={{ color: "#000080", WebkitTextFillColor: "#000080" }} type="button" onClick={() => go("/quiz")} className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-black !text-[#000080]"><span>◈ একাডেমিক কুইজ</span><span>→</span></button>}
            {hasAccess && <button type="button" onClick={() => go("/books")} className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-black !text-[#000080]"><span>▣ পাঠ্যবই ও গাইড</span><span>→</span></button>}
            {hasJobAccess && <button type="button" onClick={() => go("/job")} className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-black !text-[#000080]"><span>🎯 মডেল টেস্ট</span><span>→</span></button>}
            {hasJobAccess && <button type="button" onClick={() => go("/job/circulars")} className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-black !text-[#000080]"><span>📢 নিয়োগ বিজ্ঞপ্তি</span><span>→</span></button>}
            {hasAccess && <button type="button" onClick={() => go("/videos")} className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-black !text-[#000080]"><span>▶ লেকচার ও ভিডিও</span><span>→</span></button>}
          </div>
        </div>
      )}
    </header>
  );
}