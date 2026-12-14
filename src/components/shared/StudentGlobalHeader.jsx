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
  const [quizMenuSearch, setQuizMenuSearch] = useState("");
  const [hasAccess, setHasAccess] = useState(false);
  const [hasJobAccess, setHasJobAccess] = useState(false);
  const [hasAdmissionAccess, setHasAdmissionAccess] = useState(false);
  const [avatar, setAvatar] = useState(DEFAULT_HUMAN_AVATAR);
  const [userName, setUserName] = useState("");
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
        if (uState.displayName) setUserName(uState.displayName);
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
        if (d.name || d.fullName || d.displayName)
          setUserName(d.name || d.fullName || d.displayName);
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

        <div className="flex min-w-0 items-center justify-end gap-1 sm:gap-1.5">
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
                {openMenu === "quiz" &&
                  (() => {
                    const filteredSubs = subjects.filter((sub) =>
                      String(sub.name || sub.title || "")
                        .toLowerCase()
                        .includes(quizMenuSearch.trim().toLowerCase()),
                    );

                    const iconThemes = [
                      {
                        bg: "bg-indigo-100 text-indigo-800 border-indigo-200",
                        d: "M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25",
                      },
                      {
                        bg: "bg-emerald-100 text-emerald-800 border-emerald-200",
                        d: "M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23-.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5",
                      },
                      {
                        bg: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
                        d: "M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V13.5Zm0 2.25h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V18Zm2.498-6.75h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V13.5Zm0 2.25h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V18Zm2.504-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5Zm0 2.25h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V18Zm2.498-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5ZM8.25 6h7.5v2.25h-7.5V6ZM12 2.25c-1.892 0-3.758.11-5.593.322C5.307 2.7 4.5 3.65 4.5 4.757V19.5a2.25 2.25 0 0 0 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25V4.757c0-1.108-.806-2.057-1.907-2.185A48.507 48.507 0 0 0 12 2.25Z",
                      },
                      {
                        bg: "bg-sky-100 text-sky-800 border-sky-200",
                        d: "M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 0 0 2.25-2.25V6.75a2.25 2.25 0 0 0-2.25-2.25H6.75A2.25 2.25 0 0 0 4.5 6.75v10.5a2.25 2.25 0 0 0 2.25 2.25Zm.75-12h9v9h-9v-9Z",
                      },
                      {
                        bg: "bg-amber-100 text-amber-800 border-amber-200",
                        d: "M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5",
                      },
                      {
                        bg: "bg-rose-100 text-rose-800 border-rose-200",
                        d: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z",
                      },
                    ];

                    return (
                      <div className="card bg-base-100 text-primary absolute top-11 right-0 z-[999] w-80 max-w-[94vw] overflow-hidden rounded-3xl border border-amber-400/60 text-left shadow-2xl transition-all duration-200 md:-right-28 md:w-[680px] lg:w-[760px]">
                        {/* ?? ???? ?????? ??????? */}
                        <div className="flex h-1 w-full">
                          <div className="bg-primary flex-1" />
                          <div className="bg-secondary flex-1" />
                          <div className="flex-1 bg-amber-400" />
                        </div>

                        {/* ???????? ?????? ????? + ??????????? ????? ??? */}
                        <div
                          style={{
                            background:
                              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                          }}
                          className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-amber-400/80 px-4 py-3 text-white"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-300/60 bg-white/15 text-amber-300 shadow-xs">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="2.2"
                                stroke="currentColor"
                                className="h-4 w-4"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342"
                                />
                              </svg>
                            </div>
                            <div>
                              <span className="block text-xs font-black tracking-wide text-white uppercase">
                                বিষয় নির্বাচন (SUBJECT DIRECTORY)
                              </span>
                              <span className="text-[10px] font-bold text-amber-200/90">
                                যেকোনো বিষয়ে ক্লিক করে অধ্যায়ভিত্তিক কুইজ শুরু করুন
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={quizMenuSearch}
                              onChange={(e) =>
                                setQuizMenuSearch(e.target.value)
                              }
                              placeholder="🔍 বিষয় খুঁজুন..."
                              className="input input-xs h-7 w-36 rounded-full border-amber-300/50 bg-white/15 px-3 text-[11px] font-bold text-white placeholder:text-white/70 focus:border-amber-300 focus:outline-none sm:w-44"
                            />
                            <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-black shadow-2xs">
                              {subjects.length} টি
                            </span>
                          </div>
                        </div>

                        {/* ? ?????? ????????? ???? ????? */}
                        <div className="bg-base-200/35 grid max-h-[340px] grid-cols-1 gap-2.5 overflow-y-auto p-3.5 sm:grid-cols-2 md:grid-cols-3">
                          {filteredSubs.length === 0 ? (
                            <div className="text-primary/70 col-span-full py-6 text-center text-xs font-black">
                              কোনো বিষয় খুঁজে পাওয়া যায়নি।
                            </div>
                          ) : (
                            filteredSubs.map((s, idx) => {
                              const theme = iconThemes[idx % iconThemes.length];
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    setQuizMenuSearch("");
                                    go(`/quiz/subject/${s.id}`);
                                  }}
                                  className="group border-primary/15 bg-base-100 relative flex h-full w-full cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-2xl border p-3 text-left shadow-2xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-amber-400 hover:bg-gradient-to-r hover:from-[#090d3a] hover:to-[#3b0764] hover:text-white hover:shadow-lg"
                                >
                                  <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

                                  <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                                    <span
                                      className={`group-hover:text-neutral flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 group-hover:scale-110 group-hover:border-amber-300 group-hover:bg-amber-400 ${theme.bg}`}
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="2"
                                        stroke="currentColor"
                                        className="h-4 w-4"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d={theme.d}
                                        />
                                      </svg>
                                    </span>

                                    <div className="min-w-0">
                                      <div className="line-clamp-1 text-xs leading-snug font-black">
                                        {s.name || s.title}
                                      </div>
                                      <div className="text-base-content/55 mt-0.5 truncate text-[10px] font-bold transition-colors group-hover:text-amber-200">
                                        অধ্যায়ভিত্তিক কুইজ
                                      </div>
                                    </div>
                                  </div>

                                  <span className="bg-primary/5 text-primary relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-white/15 group-hover:text-amber-300">
                                    →
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>

                        {/* ????? ????-??????? ????? ??? */}
                        <div className="border-base-200 bg-base-100 flex items-center justify-between border-t px-4 py-2 text-[11px]">
                          <span className="text-base-content/65 font-bold">
                            ✨ MedhaPulse Smart Quiz Bank
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setQuizMenuSearch("");
                              go("/quiz");
                            }}
                            className="text-secondary font-black hover:underline"
                          >
                            সব বিষয় দেখুন →
                          </button>
                        </div>
                      </div>
                    );
                  })()}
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
              <div className="card bg-base-100 text-primary absolute top-11 right-0 z-[999] w-72 overflow-hidden rounded-3xl border border-amber-400/50 text-left shadow-2xl transition-all duration-300">
                {/* ?? ???? ??????? */}
                <div className="flex h-1 w-full">
                  <div className="bg-primary flex-1" />
                  <div className="bg-secondary flex-1" />
                  <div className="flex-1 bg-amber-400" />
                </div>

                {/* ?????? ???????? ????? ????? */}
                <div
                  style={{
                    background:
                      "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="relative overflow-hidden border-b-2 border-amber-400/80 p-3.5 text-white"
                >
                  <div className="pointer-events-none absolute -top-6 -right-6 h-20 w-20 rounded-full bg-amber-400/20 blur-xl" />
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="relative shrink-0">
                        <img
                          src={avatar}
                          alt="Avatar"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                          }}
                          className="h-10 w-10 rounded-full border-2 border-amber-300 object-cover shadow-md"
                        />
                        <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#090d3a] bg-emerald-400" />
                      </div>
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-black tracking-wide text-white">
                          {userName || "SMART PORTAL"}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-amber-200">
                          <span>
                            {hasAccess
                              ? "✨ Active Member"
                              : "🎓 Student Account"}
                          </span>
                        </span>
                      </div>
                    </div>

                    {hasAccess && (
                      <span className="badge badge-warning badge-xs sm:badge-sm text-neutral shrink-0 font-black shadow-xs">
                        👑 PRO
                      </span>
                    )}
                  </div>
                </div>

                {/* ???????-??????? ???? ????????? */}
                <div className="space-y-1.5 p-2.5">
                  {[
                    {
                      label: "প্রোফাইল",
                      sub: "My Account & Info",
                      path: "/profile",
                      iconBg: "bg-indigo-100 text-indigo-800",
                      svgPath:
                        "M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z",
                    },
                    {
                      label: "ফলাফল",
                      sub: "Results & Certificates",
                      path: "/results",
                      iconBg: "bg-emerald-100 text-emerald-700",
                      svgPath:
                        "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z",
                    },
                    {
                      label: "লিডারবোর্ড",
                      sub: "Class Merit Ranking",
                      path: "/leaderboard",
                      iconBg: "bg-amber-100 text-amber-700",
                      svgPath:
                        "M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0",
                    },
                    {
                      label: "স্টাডি লকার",
                      sub: "Saved Notes & Vault",
                      path: "/locker",
                      iconBg: "bg-fuchsia-100 text-fuchsia-700",
                      svgPath:
                        "M20.25 7.5l-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z",
                    },
                  ].map((item) => {
                    const active = act(item.path);
                    return (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => go(item.path)}
                        style={
                          active
                            ? {
                                background:
                                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                              }
                            : undefined
                        }
                        className={`group relative flex w-full cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-2xl px-3 py-2 text-left transition-all duration-200 ease-out ${
                          active
                            ? "border border-amber-400/70 text-white shadow-md"
                            : "bg-base-200/50 text-primary hover:bg-primary hover:translate-x-1 hover:text-white hover:shadow-sm"
                        }`}
                      >
                        <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

                        <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${
                              active
                                ? "text-neutral bg-amber-400"
                                : `${item.iconBg} group-hover:bg-white/20 group-hover:text-white`
                            }`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth="2.1"
                              stroke="currentColor"
                              className="h-4 w-4"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d={item.svgPath}
                              />
                            </svg>
                          </span>

                          <div className="min-w-0">
                            <div className="truncate text-xs font-black">
                              {item.label}
                            </div>
                            <div
                              className={`truncate text-[9px] font-bold ${
                                active
                                  ? "text-amber-200"
                                  : "text-base-content/55 group-hover:text-amber-200"
                              }`}
                            >
                              {item.sub}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`relative z-10 text-xs font-black transition-transform duration-200 group-hover:translate-x-0.5 ${
                            active
                              ? "text-amber-300"
                              : "opacity-60 group-hover:opacity-100"
                          }`}
                        >
                          →
                        </span>
                      </button>
                    );
                  })}

                  <div className="border-base-200 border-t pt-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        setOpenMenu(null);
                        await signOut(auth);
                        navigate("/");
                      }}
                      className="group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl border border-rose-200/80 bg-rose-50/70 px-3 py-2 text-left text-rose-600 transition-all duration-200 hover:translate-x-1 hover:bg-rose-600 hover:text-white hover:shadow-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 transition-colors group-hover:bg-white/20 group-hover:text-white">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2.2"
                            stroke="currentColor"
                            className="h-4 w-4"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                            />
                          </svg>
                        </span>
                        <div>
                          <div className="text-xs font-black">লগআউট</div>
                          <div className="text-[9px] font-bold opacity-75">
                            Sign Out Safely
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-black">→</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ?????? ???: ???????-??????? ?-???? ???????? ???? */}
          <div className="relative md:hidden">
            <button
              type="button"
              onClick={() =>
                setOpenMenu(openMenu === "mobileNav" ? null : "mobileNav")
              }
              aria-label="Mobile Menu"
              className={`btn btn-xs btn-circle h-8 w-8 border transition-all duration-200 ${
                openMenu === "mobileNav"
                  ? "btn-warning text-neutral border-amber-300 shadow-md"
                  : "border-amber-400/75 bg-white/15 text-amber-300 hover:bg-white/25"
              }`}
            >
              {openMenu === "mobileNav" ? (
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

            {openMenu === "mobileNav" && (
              <>
                {/* ????? ????? ????????? */}
                <div
                  onClick={() => setOpenMenu(null)}
                  className="fixed inset-0 top-[52px] z-[998] bg-[#06092b]/60 backdrop-blur-xs"
                />

                <div className="card bg-base-100 text-primary fixed top-[58px] right-2.5 left-2.5 z-[999] mx-auto flex max-h-[82dvh] max-w-md flex-col overflow-hidden rounded-3xl border border-amber-400/70 text-left shadow-2xl">
                  {/* ?? ?-??? ?????????? ??????? */}
                  <div className="flex h-1 w-full shrink-0">
                    <div className="bg-primary flex-1" />
                    <div className="bg-secondary flex-1" />
                    <div className="flex-1 bg-amber-400" />
                  </div>

                  {/* ?????? ???? ????? */}
                  <div
                    style={{
                      background:
                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="flex shrink-0 items-center justify-between border-b-2 border-amber-400/80 px-4 py-2.5 text-white"
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 animate-ping rounded-full bg-amber-300" />
                      <span className="text-xs font-black tracking-wider uppercase">
                        MEDHAPULSE NAVIGATION
                      </span>
                    </div>
                    <span className="badge badge-warning badge-xs text-neutral font-black">
                      SMART MENU
                    </span>
                  </div>

                  {/* ??????????? ???????? ????? (???? ??? ?????????) */}
                  <div className="space-y-3.5 overflow-y-auto p-3.5 pb-14">
                    {/* ?. ?????? ??????? ????????? (???? ???? ?? ???? ????? ???) */}
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {
                          label: "প্রিমিয়াম কোর্স",
                          sub: "Course Access",
                          path: "/profile/payment",
                          show: true,
                          badge: "PRO",
                          iconBg: "bg-amber-100 text-amber-800",
                          d: "M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z",
                        },
                        {
                          label: "ভর্তি পরীক্ষা",
                          sub: "Admission Prep",
                          path: "/admission",
                          show: hasAdmissionAccess,
                          badge: "ADM",
                          iconBg: "bg-fuchsia-100 text-fuchsia-800",
                          d: "M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342",
                        },
                        {
                          label: "বিষয়ভিত্তিক কুইজ",
                          sub: "Live MCQ Exam",
                          path: "/quiz",
                          show: hasAccess,
                          badge: "MCQ",
                          iconBg: "bg-indigo-100 text-indigo-800",
                          d: "M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
                        },
                        {
                          label: "পাঠ্যবই ও গাইড",
                          sub: "NCTB & Guide",
                          path: "/books",
                          show: hasAccess,
                          badge: "NCTB",
                          iconBg: "bg-emerald-100 text-emerald-800",
                          d: "M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25",
                        },
                        {
                          label: "মডেল টেস্ট",
                          sub: "Job Model Exam",
                          path: "/job/model-test",
                          show: hasJobAccess,
                          badge: "JOB",
                          iconBg: "bg-sky-100 text-sky-800",
                          d: "M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V13.5Zm0 2.25h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V18ZM12 2.25c-1.892 0-3.758.11-5.593.322C5.307 2.7 4.5 3.65 4.5 4.757V19.5a2.25 2.25 0 0 0 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25V4.757c0-1.108-.806-2.057-1.907-2.185A48.507 48.507 0 0 0 12 2.25Z",
                        },
                        {
                          label: "নিয়োগ বিজ্ঞপ্তি",
                          sub: "Govt & Bank Jobs",
                          path: "/job/circulars",
                          show: hasJobAccess,
                          badge: "NEW",
                          iconBg: "bg-rose-100 text-rose-800",
                          d: "M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 1 1 0-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 0 1-1.44-4.282m3.102.069a18.03 18.03 0 0 1-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 0 1 8.835 2.535M10.34 6.66a23.847 23.847 0 0 0 8.835-2.535",
                        },
                      ]
                        .filter((x) => x.show)
                        .map((nav) => {
                          const isAct = location.pathname.startsWith(nav.path);
                          return (
                            <button
                              key={nav.path}
                              type="button"
                              onClick={() => go(nav.path)}
                              style={
                                isAct
                                  ? {
                                      background:
                                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                    }
                                  : undefined
                              }
                              className={`group flex flex-col justify-between gap-2 rounded-2xl border p-3 text-left transition-all duration-200 last:odd:col-span-2 ${
                                isAct
                                  ? "border-amber-400 text-white shadow-md"
                                  : "border-primary/15 bg-base-200/50 text-primary hover:bg-base-200 shadow-2xs hover:border-amber-400"
                              }`}
                            >
                              <div className="flex w-full items-center justify-between gap-2">
                                <span
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                    isAct
                                      ? "text-neutral bg-amber-400"
                                      : nav.iconBg
                                  }`}
                                >
                                  <svg
                                    xmlns="http://w3.org"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="2.1"
                                    stroke="currentColor"
                                    className="h-4 w-4"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d={nav.d}
                                    />
                                  </svg>
                                </span>
                                <span className="badge badge-warning badge-xs text-neutral shrink-0 text-[9px] font-black">
                                  {nav.badge}
                                </span>
                              </div>

                              <div className="w-full">
                                <div className="text-xs leading-snug font-black">
                                  {nav.label}
                                </div>
                                <div
                                  className={`mt-0.5 text-[10px] font-bold ${
                                    isAct
                                      ? "text-amber-200"
                                      : "text-base-content/60"
                                  }`}
                                >
                                  {nav.sub}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                    </div>

                    {/* ?. ?????? ? ??????? ????? (?????? SVG ??????) */}
                    {hasAccess && (
                      <div className="border-base-200 space-y-2 border-t pt-2.5">
                        <div className="text-secondary flex items-center gap-1.5 px-1 text-[10px] font-black tracking-wider uppercase">
                          <span className="bg-secondary h-1.5 w-1.5 rounded-full" />
                          <span>লেকচার ও ডিজিটাল ক্লাস</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => go("/videos")}
                            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-gradient-to-b from-rose-50 to-white p-2.5 text-center text-[11px] font-black text-rose-700 shadow-2xs transition-transform active:scale-95"
                          >
                            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="h-3.5 w-3.5"
                              >
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </span>
                            <span>ভিডিও ক্লাস</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => go("/lecture-pdfs")}
                            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-indigo-200 bg-gradient-to-b from-indigo-50 to-white p-2.5 text-center text-[11px] font-black text-indigo-800 shadow-2xs transition-transform active:scale-95"
                          >
                            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-700 text-white shadow-xs">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="2.2"
                                stroke="currentColor"
                                className="h-3.5 w-3.5"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                                />
                              </svg>
                            </span>
                            <span>লেকচার PDF</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => go("/animated-lectures")}
                            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-amber-300 bg-gradient-to-b from-amber-50 to-white p-2.5 text-center text-[11px] font-black text-amber-800 shadow-2xs transition-transform active:scale-95"
                          >
                            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="2.2"
                                stroke="currentColor"
                                className="h-3.5 w-3.5"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z"
                                />
                              </svg>
                            </span>
                            <span>অ্যানিমেটেড</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ?. ??????????? ???? ?????? (???????? ????? ????? ?-???? ?????) */}
                    {hasAccess && subjects.length > 0 && (
                      <div className="border-base-200 space-y-2 border-t pt-2.5">
                        <div className="flex items-center justify-between px-1">
                          <span className="text-primary flex items-center gap-1.5 text-[10px] font-black tracking-wider uppercase">
                            <span className="bg-primary h-1.5 w-1.5 rounded-full" />
                            <span>বিষয়ভিত্তিক কুইজ ({subjects.length})</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => go("/quiz")}
                            className="badge badge-secondary badge-xs font-black text-white"
                          >
                            সব দেখুন →
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {subjects.map((s, idx) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => go(`/quiz/subject/${s.id}`)}
                              className="group border-primary/15 bg-base-200/45 hover:bg-primary flex w-full items-center justify-between gap-2.5 rounded-2xl border px-3 py-2 text-left transition-all duration-200 hover:border-amber-400 hover:text-white"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span className="bg-primary/10 text-primary group-hover:text-neutral flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-black group-hover:bg-amber-400">
                                  {idx + 1}
                                </span>
                                <span className="text-xs leading-snug font-extrabold">
                                  {s.name || s.title}
                                </span>
                              </div>
                              <span className="shrink-0 text-xs font-black opacity-60 group-hover:translate-x-0.5 group-hover:text-amber-300 group-hover:opacity-100">
                                →
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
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
