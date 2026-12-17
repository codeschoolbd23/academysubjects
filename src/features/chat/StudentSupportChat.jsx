import { resolveCourseRouteAndPermissions } from "../../utils/courseAccessHelper";
import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import ChatMessageBubble from "./ChatMessageBubble";

function formatMessengerTime(ms) {
  if (!ms) return "";
  const diff = Math.max(0, Date.now() - ms);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d`;
  try {
    return new Date(ms).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  } catch {
    return "";
  }
}

function playSoftMsgChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.28);
  } catch {}
}

export default function StudentSupportChat() {
  const [bubblePos, setBubblePos] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("mp_chat_icon_pos_v2") || "null",
      );
      if (saved && typeof saved.y === "number") return saved;
    } catch {}
    return { side: "right", y: 62 };
  });

  const dragInfo = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const vw = window.innerWidth;
    const curX =
      bubblePos.side === "free" && typeof bubblePos.x === "number"
        ? bubblePos.x
        : bubblePos.side === "left"
          ? 0
          : vw - 32;
    dragInfo.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: curX,
      origY: bubblePos.y,
    };
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e) => {
    if (!dragInfo.current.dragging) return;
    const dx = e.clientX - dragInfo.current.startX;
    const dy = e.clientY - dragInfo.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragInfo.current.moved = true;
    }
    if (!dragInfo.current.moved) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const nextX = Math.max(0, Math.min(vw - 32, dragInfo.current.origX + dx));
    const nextY = Math.max(54, Math.min(vh - 44, dragInfo.current.origY + dy));
    setBubblePos({ side: "free", x: nextX, y: nextY });
  };

  const handlePointerUp = (e) => {
    if (!dragInfo.current.dragging) return;
    dragInfo.current.dragging = false;
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {}
    if (dragInfo.current.moved) {
      setBubblePos((prev) => {
        try {
          localStorage.setItem("mp_chat_icon_pos_v2", JSON.stringify(prev));
        } catch {}
        return prev;
      });
    }
  };

  const _loc = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => auth.currentUser);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [isAdminOnline, setIsAdminOnline] = useState(false);

  const [allSupportMsgs, setAllSupportMsgs] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [adminSearch, setAdminSearch] = useState("");
  const [messengerFilter, setMessengerFilter] = useState("all");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [liveToastMsg, setLiveToastMsg] = useState(null);
  const [adminSeenMap, setAdminSeenMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mp_admin_seen_threads") || "{}");
    } catch {
      return {};
    }
  });
  const adminInitLoadedRef = useRef(false);
  const seenAdminMsgIdsRef = useRef(new Set());
  const studentInitLoadedRef = useRef(false);
  const seenStudentMsgIdsRef = useRef(new Set());
  const toastTimerRef = useRef(null);
  const [mobileSideDrawer, setMobileSideDrawer] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (uObj) => setCurrentUser(uObj));
    return () => unsub();
  }, []);

  const isAdminUser = Boolean(
    currentUser?.email &&
    ADMIN_EMAIL &&
    currentUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  );

  useEffect(() => {
    const unsubPresence = onSnapshot(
      doc(db, "siteConfig", "adminPresence"),
      (snap) => {
        if (!snap.exists()) {
          setIsAdminOnline(false);
          return;
        }
        const d = snap.data();
        const fresh = Date.now() - (Number(d.lastSeenMs) || 0) < 65000;
        setIsAdminOnline(Boolean(d.isOnline && fresh));
      },
      () => setIsAdminOnline(false),
    );
    return () => unsubPresence();
  }, []);

  const storageKey = currentUser
    ? `chat_cache_${currentUser.uid}`
    : "chat_cache_guest";
  const readKey = currentUser
    ? `chat_last_read_${currentUser.uid}`
    : "chat_last_read_guest";

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [lastReadTime, setLastReadTime] = useState(() =>
    Number(localStorage.getItem(readKey) || 0),
  );
  const messagesEndRef = useRef(null);
  const storyScrollRef = useRef(null);
  const [storyArrows, setStoryArrows] = useState({ left: false, right: true });

  const updateStoryArrows = () => {
    const el = storyScrollRef.current;
    if (!el) return;
    setStoryArrows({
      left: el.scrollLeft > 6,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 6,
    });
  };

  useEffect(() => {
    if (!currentUser || isAdminUser) return;
    const q = query(
      collection(db, "supportMessages"),
      where("studentId", "==", currentUser.uid),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          timeMs: data.createdAt?.toMillis
            ? data.createdAt.toMillis()
            : Date.now(),
        };
      });
      list.sort((a, b) => a.timeMs - b.timeMs);
      setMessages(list);
      try {
        localStorage.setItem(storageKey, JSON.stringify(list));
      } catch {}
    });
    return () => unsubscribe();
  }, [currentUser, isAdminUser, storageKey]);

  useEffect(() => {
    if (!isAdminUser) return;
    const unsubscribe = onSnapshot(
      collection(db, "supportMessages"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            timeMs: data.createdAt?.toMillis
              ? data.createdAt.toMillis()
              : Date.now(),
          };
        });
        list.sort((a, b) => a.timeMs - b.timeMs);
        setAllSupportMsgs(list);
      },
    );
    return () => unsubscribe();
  }, [isAdminUser]);

  const adminThreads = useMemo(() => {
    const map = new Map();
    allSupportMsgs.forEach((m) => {
      const sid = m.studentId || "unknown";
      if (!map.has(sid)) {
        map.set(sid, {
          studentId: sid,
          studentName: m.studentName || "শিক্ষার্থী",
          studentRoll: m.studentRoll || "",
          studentContact: m.studentContact || "",
          messages: [],
          lastMsg: null,
          lastTimeMs: 0,
        });
      }
      const entry = map.get(sid);
      if (m.studentName) entry.studentName = m.studentName;
      if (m.studentRoll) entry.studentRoll = m.studentRoll;
      entry.messages.push(m);
      if ((m.timeMs || 0) >= entry.lastTimeMs) {
        entry.lastTimeMs = m.timeMs || 0;
        entry.lastMsg = m;
      }
    });

    const qStr = adminSearch.trim().toLowerCase();
    return Array.from(map.values())
      .filter((t) => {
        if (
          messengerFilter === "unread" &&
          t.lastMsg?.senderRole !== "student"
        ) {
          return false;
        }
        if (!qStr) return true;
        return (
          (t.studentName || "").toLowerCase().includes(qStr) ||
          (t.studentRoll || "").toLowerCase().includes(qStr) ||
          (t.lastMsg?.text || "").toLowerCase().includes(qStr)
        );
      })
      .sort((a, b) => b.lastTimeMs - a.lastTimeMs);
  }, [allSupportMsgs, adminSearch, messengerFilter]);

  const activeAdminThread = useMemo(
    () => adminThreads.find((t) => t.studentId === selectedStudentId) || null,
    [adminThreads, selectedStudentId],
  );

  useEffect(() => {
    if (isOpen) {
      const pool = isAdminUser ? allSupportMsgs : messages;
      if (pool.length > 0) {
        const latestTime = Math.max(
          Date.now(),
          ...pool.map((m) => m.timeMs || 0),
        );
        setLastReadTime(latestTime);
        try {
          localStorage.setItem(readKey, String(latestTime));
        } catch {}
      }
    }
  }, [isOpen, messages, allSupportMsgs, isAdminUser, readKey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeAdminThread?.messages?.length, isOpen]);

  const unseenCount = useMemo(() => {
    if (isAdminUser) {
      return allSupportMsgs.filter((m) => {
        if (m.senderRole !== "student") return false;
        const sid = m.studentId || "unknown";
        if (isOpen && selectedStudentId === sid) return false;
        const seenAt =
          (typeof adminSeenMap !== "undefined" ? adminSeenMap[sid] : 0) || 0;
        return (m.timeMs || 0) > seenAt;
      }).length;
    }
    if (isOpen) return 0;
    return messages.filter(
      (m) => m.senderRole === "admin" && (m.timeMs || 0) > lastReadTime,
    ).length;
  }, [
    isAdminUser,
    allSupportMsgs,
    isOpen,
    selectedStudentId,
    adminSeenMap,
    messages,
    lastReadTime,
  ]);

  const _p = (_loc?.pathname || "").toLowerCase();
  if (
    _p.includes("/practice") ||
    _p.includes("/exam") ||
    _p.includes("/model-test")
  )
    return null;

  const unreadCount = isOpen
    ? 0
    : isAdminUser
      ? allSupportMsgs.filter(
          (m) => m.senderRole === "student" && (m.timeMs || 0) > lastReadTime,
        ).length
      : messages.filter(
          (m) => m.senderRole === "admin" && (m.timeMs || 0) > lastReadTime,
        ).length;

  const sendDirectText = async (msgText) => {
    if (!msgText.trim() || !currentUser) return;
    setSending(true);
    try {
      if (isAdminUser) {
        if (!activeAdminThread) return;
        await addDoc(collection(db, "supportMessages"), {
          studentId: activeAdminThread.studentId,
          studentName: activeAdminThread.studentName,
          studentRoll: activeAdminThread.studentRoll || "",
          studentContact: activeAdminThread.studentContact || "",
          senderRole: "admin",
          text: msgText.trim(),
          createdAt: serverTimestamp(),
        });
        setInput("");
      } else {
        let studentName = currentUser.displayName || "";
        let studentRoll = "";
        const userSnap = await getDoc(doc(db, "users", currentUser.uid));
        if (userSnap.exists()) {
          const uData = userSnap.data();
          studentName = uData.name || uData.fullName || studentName;
          studentRoll = uData.rollNumber || uData.roll || "";
        }
        await addDoc(collection(db, "supportMessages"), {
          studentId: currentUser.uid,
          studentName: studentName || "শিক্ষার্থী",
          studentRoll,
          studentContact: currentUser.email || currentUser.phoneNumber || "",
          senderRole: "student",
          text: msgText.trim(),
          createdAt: serverTimestamp(),
        });
        setInput("");
      }
    } catch (err) {
      alert("মেসেজ পাঠাতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    await sendDirectText(input);
  };

  const handleUpdateMsg = async (msgId, newText) => {
    try {
      await updateDoc(doc(db, "supportMessages", msgId), {
        text: newText,
        isEdited: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      alert("আপডেট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const handleDeleteMsg = async (msgId) => {
    if (!window.confirm("আপনি কি এই মেসেজটি স্থায়ীভাবে মুছে ফেলতে চান?")) return;
    try {
      await deleteDoc(doc(db, "supportMessages", msgId));
    } catch (err) {
      alert("মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const QUICK_ADMIN_REPLIES = [
    "ধন্যবাদ! আপনার মেসেজ পেয়েছি।",
    "আপনার অ্যাকাউন্ট অনুমোদন দেওয়া হয়েছে ✅",
    "কোনো সমস্যা হলে এখানে জানাবেন।",
  ];

  return (
    <div
      style={
        bubblePos.side === "free"
          ? {
              top: `${bubblePos.y}px`,
              left: `${bubblePos.x}px`,
              touchAction: "none",
            }
          : bubblePos.side === "left"
            ? { top: `${bubblePos.y}px`, left: "4px", touchAction: "none" }
            : { top: `${bubblePos.y}px`, right: "4px", touchAction: "none" }
      }
      className={`mp-live-chat-widget fixed z-[10020] flex flex-col ${bubblePos.side === "left" ? "items-start" : "items-end"} print:hidden`}
    >
      {/* ???? ????? ?????????? ????? ???? */}
      {liveToastMsg && (
        <div
          style={{ touchAction: "auto" }}
          className="fixed top-14 right-2.5 left-2.5 z-[10060] mx-auto max-w-sm sm:right-4 sm:left-auto sm:w-88 print:hidden"
        >
          <div
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="card border-2 border-amber-400 p-3 text-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="text-neutral flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-300 bg-amber-400 text-xs font-black shadow-xs">
                  {(liveToastMsg.senderName || "M").slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-black text-amber-300">
                      {liveToastMsg.senderName}
                    </span>
                    <span className="badge badge-success badge-xs font-black text-white">
                      NEW
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] font-bold text-white/95">
                    {liveToastMsg.text}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setLiveToastMsg(null)}
                className="btn btn-xs btn-circle hover:bg-error border-white/20 bg-white/10 text-white"
              >
                ✕
              </button>
            </div>

            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (isAdminUser && liveToastMsg.studentId) {
                    setSelectedStudentId(liveToastMsg.studentId);
                    setMobileSideDrawer(false);
                  }
                  setIsOpen(true);
                  setLiveToastMsg(null);
                }}
                className="btn btn-xs btn-warning text-neutral rounded-full px-3 font-black shadow-xs"
              >
                💬 উত্তর দিন →
              </button>
            </div>
          </div>
        </div>
      )}

      {isOpen && (
        <div
          style={{ touchAction: "auto" }}
          className="bg-base-100 fixed inset-0 z-[10050] flex h-[100dvh] w-screen flex-col overflow-hidden rounded-none border-0 shadow-2xl"
        >
          {/* ?-??? ?????? ????????? ?? ?????????? ??????? */}
          <div className="flex h-1 w-full shrink-0">
            <div className="bg-primary flex-1" />
            <div className="bg-secondary flex-1" />
            <div className="flex-1 bg-amber-400" />
          </div>

          {/* ?????? ????????? ????? */}
          <div
            style={{
              background:
                "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="flex shrink-0 items-center justify-between border-b-2 border-amber-400/80 px-3.5 py-2.5 text-white"
          >
            <div className="flex min-w-0 items-center gap-2 text-left">
              {isAdminUser && activeAdminThread && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStudentId(null);
                      setMobileSideDrawer(false);
                      setDrawerOpen(true);
                    }}
                    title="Back to Chats"
                    className="btn btn-xs btn-circle btn-warning text-neutral shrink-0 border border-amber-200 shadow-sm sm:hidden"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="2.8"
                      stroke="currentColor"
                      className="h-3.5 w-3.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                      />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMobileSideDrawer((p) => !p)}
                    title="Open Side Drawer"
                    className={`btn btn-xs btn-circle shrink-0 border transition-all sm:hidden ${
                      mobileSideDrawer
                        ? "btn-warning text-neutral border-amber-200"
                        : "border-amber-400/75 bg-white/15 text-amber-300 hover:bg-white/25"
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="2.4"
                      stroke="currentColor"
                      className="h-3.5 w-3.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12"
                      />
                    </svg>
                  </button>
                </>
              )}

              {isAdminUser && (
                <button
                  type="button"
                  onClick={() => setDrawerOpen((p) => !p)}
                  title="Toggle Chats Drawer"
                  className={`btn btn-xs btn-circle hidden shrink-0 border transition-all sm:inline-flex ${
                    drawerOpen
                      ? "btn-warning text-neutral border-amber-300"
                      : "border-amber-400/70 bg-white/15 text-amber-300 hover:bg-white/25"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2.4"
                    stroke="currentColor"
                    className="h-3.5 w-3.5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12"
                    />
                  </svg>
                </button>
              )}

              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-amber-400/85 bg-white/15 text-sm font-black shadow-sm">
                {isAdminUser
                  ? activeAdminThread
                    ? (activeAdminThread.studentName || "S")
                        .slice(0, 1)
                        .toUpperCase()
                    : "💬"
                  : "👨‍🏫"}
                <span
                  className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#090d3a] ${
                    isAdminUser || isAdminOnline
                      ? "bg-emerald-400"
                      : "bg-slate-400"
                  }`}
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="truncate text-xs leading-tight font-black sm:text-sm">
                    {isAdminUser
                      ? activeAdminThread
                        ? activeAdminThread.studentName
                        : "Chats"
                      : "আপনার প্রিয় মারুফ স্যারের সাপোর্ট চ্যাট"}
                  </h3>
                  <span
                    className={`badge badge-xs font-black ${
                      isAdminUser || isAdminOnline
                        ? "badge-success text-white"
                        : "border-white/25 bg-white/15 text-slate-200"
                    }`}
                  >
                    {isAdminUser
                      ? `${adminThreads.length} ACTIVE`
                      : isAdminOnline
                        ? "● ONLINE"
                        : "○ OFFLINE"}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[10px] font-bold text-amber-200">
                  {isAdminUser
                    ? activeAdminThread
                      ? `Active now • ${activeAdminThread.studentRoll ? "Roll: " + activeAdminThread.studentRoll : "MedhaPulse Student"}`
                      : "MedhaPulse Messenger • Live Inbox"
                    : isAdminOnline
                      ? "🟢 অ্যাডমিন এখন অনলাইনে আছেন • সরাসরি কথা বলুন"
                      : "⚪ অ্যাডমিন অফলাইনে আছেন • মেসেজ রেখে দিন"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="btn btn-xs btn-circle hover:bg-error border-white/25 bg-white/15 font-black text-white"
            >
              ✕
            </button>
          </div>

          {isAdminUser ? (
            <div className="relative flex min-h-0 flex-1 overflow-hidden">
              {activeAdminThread && mobileSideDrawer && (
                <div
                  onClick={() => setMobileSideDrawer(false)}
                  className="fixed inset-0 z-20 bg-[#090d3a]/55 backdrop-blur-[1px] sm:hidden"
                />
              )}

              <aside
                className={`border-base-300 bg-base-100 z-30 flex flex-col border-r transition-all duration-300 ease-out ${
                  activeAdminThread
                    ? mobileSideDrawer
                      ? "fixed inset-y-0 left-0 flex w-[82vw] max-w-[310px] translate-x-0 shadow-2xl sm:static sm:max-w-none sm:shadow-none"
                      : "hidden sm:flex"
                    : "flex w-full"
                } ${
                  drawerOpen
                    ? "opacity-100 sm:w-80 sm:shrink-0 lg:w-96"
                    : "sm:pointer-events-none sm:w-0 sm:overflow-hidden sm:border-r-0 sm:opacity-0"
                }`}
              >
                <div className="border-base-200 bg-base-200/50 flex flex-wrap items-center gap-1.5 border-b px-2.5 py-2">
                  <label className="input input-bordered input-xs border-primary/25 bg-base-100 flex h-7 min-h-7 min-w-0 flex-1 items-center gap-1 rounded-full px-2 shadow-2xs focus-within:border-amber-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="2.5"
                      stroke="currentColor"
                      className="text-secondary h-3 w-3 shrink-0"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                      />
                    </svg>
                    <input
                      type="text"
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      placeholder="Search..."
                      className="text-primary min-w-0 flex-1 bg-transparent text-[10.5px] font-bold focus:outline-none"
                    />
                    {adminSearch && (
                      <button
                        type="button"
                        onClick={() => setAdminSearch("")}
                        className="text-error text-[9.5px] font-black"
                      >
                        ✕
                      </button>
                    )}
                  </label>

                  <div className="join border-primary/15 bg-base-200 shrink-0 rounded-full border p-0.5">
                    <button
                      type="button"
                      onClick={() => setMessengerFilter("all")}
                      className={`btn btn-xs join-item h-6 min-h-6 rounded-full border-0 px-2 text-[9.5px] font-black whitespace-nowrap transition-all ${
                        messengerFilter === "all"
                          ? "btn-primary text-white shadow-2xs"
                          : "btn-ghost text-primary"
                      }`}
                    >
                      All ({adminThreads.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setMessengerFilter("unread")}
                      className={`btn btn-xs join-item h-6 min-h-6 rounded-full border-0 px-2 text-[9.5px] font-black whitespace-nowrap transition-all ${
                        messengerFilter === "unread"
                          ? "btn-warning text-neutral shadow-2xs"
                          : "btn-ghost text-primary"
                      }`}
                    >
                      Needs Reply
                    </button>
                  </div>
                </div>

                {adminThreads.length > 0 && (
                  <div className="border-base-200 bg-base-100 relative border-b py-2">
                    {/* ??? ?????? ??????? ?????? (???? ?????? ???? ??????) */}
                    {storyArrows.left && (
                      <button
                        type="button"
                        title="Previous"
                        onClick={() => {
                          storyScrollRef.current?.scrollBy({
                            left: -150,
                            behavior: "smooth",
                          });
                          setTimeout(updateStoryArrows, 320);
                        }}
                        className="btn btn-xs btn-circle bg-base-100/95 text-primary hover:bg-primary absolute top-1/2 left-1.5 z-10 h-6 min-h-6 w-6 -translate-y-1/2 border border-amber-400/80 p-0 shadow-md hover:text-white"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="2.8"
                          stroke="currentColor"
                          className="h-3 w-3"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.75 19.5 8.25 12l7.5-7.5"
                          />
                        </svg>
                      </button>
                    )}

                    {/* Meta Messenger Active Stories Strip */}
                    <div
                      ref={storyScrollRef}
                      onScroll={updateStoryArrows}
                      className="mp-no-scrollbar flex items-center gap-2.5 overflow-x-auto px-3"
                    >
                      {adminThreads.map((st) => {
                        const isSel = st.studentId === selectedStudentId;
                        const firstName = (st.studentName || "User").split(
                          " ",
                        )[0];
                        return (
                          <button
                            key={st.studentId}
                            type="button"
                            onClick={() => {
                              setSelectedStudentId(st.studentId);
                              setMobileSideDrawer(false);
                            }}
                            className="group flex w-11 shrink-0 flex-col items-center gap-1 text-center"
                          >
                            <div className="relative p-[2px]">
                              <div
                                style={{
                                  background: isSel
                                    ? "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)"
                                    : "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                }}
                                className={`flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] text-xs font-black shadow-xs transition-transform duration-150 group-hover:scale-105 ${
                                  isSel
                                    ? "text-neutral border-white ring-2 ring-amber-400"
                                    : "border-amber-400/85 text-amber-300"
                                }`}
                              >
                                {(st.studentName || "S")
                                  .slice(0, 1)
                                  .toUpperCase()}
                              </div>
                              <span className="border-base-100 absolute right-0.5 bottom-0.5 h-2.5 w-2.5 rounded-full border-2 bg-emerald-500" />
                            </div>
                            <span className="text-primary w-full truncate text-[9.5px] leading-tight font-extrabold">
                              {firstName}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* ??? ?????? ??????? ?????? (????? ???????? ????? ????) */}
                    {storyArrows.right && adminThreads.length > 4 && (
                      <button
                        type="button"
                        title="Next"
                        onClick={() => {
                          storyScrollRef.current?.scrollBy({
                            left: 150,
                            behavior: "smooth",
                          });
                          setTimeout(updateStoryArrows, 320);
                        }}
                        className="btn btn-xs btn-circle bg-base-100/95 text-primary hover:bg-primary absolute top-1/2 right-1.5 z-10 h-6 min-h-6 w-6 -translate-y-1/2 border border-amber-400/80 p-0 shadow-md hover:text-white"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="2.8"
                          stroke="currentColor"
                          className="h-3 w-3"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m8.25 4.5 7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                )}

                <div className="mp-sleek-scroll divide-base-200 flex-1 divide-y overflow-y-auto">
                  {adminThreads.length === 0 ? (
                    <div className="text-base-content/60 p-8 text-center text-xs font-bold">
                      কোনো চ্যাট পাওয়া যায়নি।
                    </div>
                  ) : (
                    adminThreads.map((t) => {
                      const isSel = t.studentId === selectedStudentId;
                      const isLastFromStudent =
                        t.lastMsg?.senderRole === "student";
                      const threadUnseen = t.messages.filter(
                        (m) =>
                          m.senderRole === "student" &&
                          (m.timeMs || 0) > (adminSeenMap[t.studentId] || 0),
                      ).length;
                      return (
                        <button
                          key={t.studentId}
                          type="button"
                          onClick={() => {
                            setSelectedStudentId(t.studentId);
                            setMobileSideDrawer(false);
                          }}
                          style={
                            isSel
                              ? {
                                  background:
                                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                }
                              : undefined
                          }
                          className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-all ${
                            isSel
                              ? "text-white"
                              : "hover:bg-base-200/75 text-primary"
                          }`}
                        >
                          <div className="relative shrink-0">
                            <div
                              style={
                                !isSel
                                  ? {
                                      background:
                                        "linear-gradient(135deg, #090d3a 0%, #4c1d95 100%)",
                                    }
                                  : undefined
                              }
                              className={`flex h-11 w-11 items-center justify-center rounded-full border text-sm font-black shadow-2xs ${
                                isSel
                                  ? "text-neutral border-white bg-amber-400"
                                  : "border-amber-400/65 text-amber-300"
                              }`}
                            >
                              {(t.studentName || "S").slice(0, 1).toUpperCase()}
                            </div>
                            <span className="border-base-100 absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 bg-emerald-500" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate text-xs font-black">
                                {t.studentName}
                              </span>
                              <span
                                className={`shrink-0 text-[10px] font-bold ${
                                  isSel
                                    ? "text-amber-200"
                                    : "text-base-content/55"
                                }`}
                              >
                                {formatMessengerTime(t.lastTimeMs)}
                              </span>
                            </div>

                            <div className="mt-0.5 flex items-center justify-between gap-1.5">
                              <p
                                className={`truncate text-[11px] ${
                                  isSel
                                    ? "font-semibold text-amber-100"
                                    : isLastFromStudent
                                      ? "text-primary font-black"
                                      : "text-base-content/65 font-medium"
                                }`}
                              >
                                {t.lastMsg?.senderRole === "admin"
                                  ? "You: "
                                  : ""}
                                {t.lastMsg?.text || ""}
                              </p>
                              {threadUnseen > 0 ? (
                                <span className="badge badge-error badge-xs shrink-0 font-black text-white">
                                  {threadUnseen}
                                </span>
                              ) : isLastFromStudent ? (
                                <span
                                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${isSel ? "bg-amber-300" : "bg-sky-500"}`}
                                />
                              ) : (
                                <span
                                  className={`text-[10px] font-black ${isSel ? "text-amber-300" : "text-primary/45"}`}
                                >
                                  ✓
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
                {/* Meta Messenger Bottom Bar */}
                <div className="border-base-200 bg-base-100 grid shrink-0 grid-cols-2 border-t px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setMessengerFilter("all")}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-black transition-all ${
                      messengerFilter === "all"
                        ? "bg-primary/10 text-primary"
                        : "text-base-content/55 hover:text-primary"
                    }`}
                  >
                    <span className="text-sm leading-none">💬</span>
                    <span>Chats ({adminThreads.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessengerFilter("unread")}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-black transition-all ${
                      messengerFilter === "unread"
                        ? "text-primary bg-amber-400/20"
                        : "text-base-content/55 hover:text-primary"
                    }`}
                  >
                    <span className="text-sm leading-none">🟢</span>
                    <span>Needs Reply</span>
                  </button>
                </div>
              </aside>

              <div
                className={`bg-base-200/40 min-h-0 flex-1 flex-col ${!activeAdminThread ? "hidden sm:flex" : "flex w-full"}`}
              >
                {!activeAdminThread ? (
                  <div
                    style={{
                      backgroundImage:
                        "radial-gradient(rgba(99, 102, 241, 0.14) 1px, transparent 1px)",
                      backgroundSize: "16px 16px",
                    }}
                    className="flex flex-1 flex-col items-center justify-center p-6 text-center"
                  >
                    <div className="card bg-base-100/95 max-w-xs items-center rounded-3xl border border-amber-400/60 p-6 shadow-xl backdrop-blur-xs">
                      <div
                        style={{
                          background:
                            "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }}
                        className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-400 text-3xl shadow-lg"
                      >
                        💬
                      </div>
                      <span className="badge badge-warning badge-xs text-neutral mt-3 font-black tracking-wider">
                        SMART LIVE INBOX
                      </span>
                      <h4 className="text-primary mt-1.5 text-base font-black">
                        MedhaPulse Messenger
                      </h4>
                      <p className="text-base-content/70 mt-1 text-xs leading-relaxed font-semibold">
                        বামপাশের তালিকা থেকে যেকোনো শিক্ষার্থীর নামে ক্লিক করে
                        সরাসরি উত্তর দিন।
                      </p>
                      {adminThreads.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStudentId(adminThreads[0].studentId);
                            setMobileSideDrawer(false);
                          }}
                          style={{
                            background:
                              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                          }}
                          className="btn btn-xs sm:btn-sm mt-4 w-full rounded-full border border-amber-400/80 font-black text-white shadow-md transition-transform hover:scale-105"
                        >
                          ⚡ সর্বশেষ মেসেজ খুলুন →
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      style={{
                        backgroundImage:
                          "radial-gradient(rgba(99, 102, 241, 0.12) 1px, transparent 1px)",
                        backgroundSize: "14px 14px",
                      }}
                      className="mp-sleek-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-2.5"
                    >
                      {activeAdminThread.messages.map((msg) => {
                        const isAdm = msg.senderRole === "admin";
                        return (
                          <ChatMessageBubble
                            key={msg.id}
                            msg={msg}
                            isOwnMessage={isAdm}
                            senderLabel={
                              isAdm
                                ? "আপনি (Admin)"
                                : activeAdminThread.studentName
                            }
                            canEdit={isAdm}
                            canDelete={true}
                            onUpdate={handleUpdateMsg}
                            onDelete={handleDeleteMsg}
                          />
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>

                    <div className="border-base-200 bg-base-100/80 flex flex-wrap items-center gap-1.5 border-t px-3 py-1.5">
                      {QUICK_ADMIN_REPLIES.map((qr, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={sending}
                          onClick={() => sendDirectText(qr)}
                          className="btn btn-xs border-primary/20 bg-base-200 text-primary hover:bg-primary h-auto min-h-6 rounded-full px-2.5 py-1 text-[10.5px] font-black hover:border-amber-400 hover:text-white"
                        >
                          {qr}
                        </button>
                      ))}
                    </div>

                    <form
                      onSubmit={handleSendMessage}
                      className="border-base-300 bg-base-100 flex shrink-0 items-center gap-2 border-t px-3 py-2"
                    >
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Aa"
                        className="input input-bordered input-sm border-primary/25 bg-base-200/60 text-primary focus:bg-base-100 h-10 min-h-10 flex-1 rounded-full border-2 px-4 text-xs font-bold focus:border-amber-400 focus:outline-none"
                      />
                      {input.trim() ? (
                        <button
                          type="submit"
                          disabled={sending}
                          style={{
                            background:
                              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                          }}
                          className="btn btn-sm group h-10 min-h-10 shrink-0 rounded-full border-2 border-amber-400/85 px-4 text-xs font-black text-white shadow-md"
                        >
                          <span>পাঠান</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="h-4 w-4 text-amber-300"
                          >
                            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
                          </svg>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={sending}
                          onClick={() => sendDirectText("👍")}
                          title="Send Thumbs Up"
                          style={{
                            background:
                              "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                          }}
                          className="btn btn-sm btn-circle h-10 min-h-10 w-10 shrink-0 border-2 border-amber-400/85 text-lg text-amber-300 shadow-md transition-transform hover:scale-110"
                        >
                          👍
                        </button>
                      )}
                    </form>
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              <div
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(99, 102, 241, 0.12) 1px, transparent 1px)",
                  backgroundSize: "14px 14px",
                }}
                className="mp-sleek-scroll bg-base-200/40 min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3 sm:h-72"
              >
                {messages.length === 0 ? (
                  <p className="text-base-content/65 py-12 text-center text-xs font-semibold">
                    আপনার যেকোনো সমস্যা বা প্রশ্ন লিখে পাঠান। মারুফ স্যার এখান থেকেই
                    উত্তর দেবেন।
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isStudent = msg.senderRole === "student";
                    return (
                      <ChatMessageBubble
                        key={msg.id}
                        msg={msg}
                        isOwnMessage={isStudent}
                        senderLabel={isStudent ? "আপনি" : "মারুফ স্যার (Admin)"}
                        canEdit={isStudent}
                        canDelete={isStudent}
                        onUpdate={handleUpdateMsg}
                        onDelete={handleDeleteMsg}
                      />
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                className="border-base-300 bg-base-100 flex shrink-0 items-center gap-2 border-t px-3 py-2.5 shadow-inner"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="আপনার মেসেজ লিখুন..."
                  className="input input-bordered input-sm sm:input-md border-primary/25 bg-base-200/50 text-primary focus:bg-base-100 h-10 min-h-10 flex-1 rounded-full border-2 px-4 text-xs font-bold focus:border-amber-400 focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  style={{
                    background:
                      "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="btn btn-sm sm:btn-md group h-10 min-h-10 shrink-0 rounded-full border-2 border-amber-400/85 px-4 text-xs font-black text-white shadow-md transition-all duration-200 hover:scale-105 hover:border-amber-300 disabled:opacity-50"
                >
                  {sending ? (
                    <span className="loading loading-spinner loading-xs text-amber-300" />
                  ) : (
                    <>
                      <span>পাঠান</span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-4 w-4 text-amber-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
                      </svg>
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={() => {
          if (dragInfo.current.moved) {
            dragInfo.current.moved = false;
            return;
          }
          setIsOpen((prev) => !prev);
        }}
        style={{ touchAction: "none", userSelect: "none" }}
        aria-label="Open Chat"
        title={isAdminUser ? "MedhaPulse Messenger" : "Live Support Message"}
        className={`mp-msg-motion relative ml-auto h-8 w-8 cursor-grab items-center justify-center bg-transparent p-0 active:cursor-grabbing ${
          isOpen ? "hidden" : "flex"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 32 32"
          fill="none"
          className="pointer-events-none h-8 w-8 shrink-0"
        >
          <defs>
            <linearGradient
              id="mpChatBackGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#090d3a" />
              <stop offset="55%" stopColor="#4c1d95" />
              <stop offset="100%" stopColor="#a21caf" />
            </linearGradient>
            <linearGradient
              id="mpChatFrontGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>

          <path
            d="M6 5.5C4.067 5.5 2.5 7.067 2.5 9V17.5C2.5 19.433 4.067 21 6 21H7.5V24.8C7.5 25.35 8.15 25.65 8.55 25.28L13.2 21H18.5C20.433 21 22 19.433 22 17.5V9C22 7.067 20.433 5.5 18.5 5.5H6Z"
            fill="url(#mpChatBackGrad)"
            stroke="#fde047"
            strokeWidth="1.2"
          />
          <path
            d="M14.5 11.5C12.843 11.5 11.5 12.843 11.5 14.5V20.5C11.5 22.157 12.843 23.5 14.5 23.5H19.5L23.2 26.8C23.58 27.14 24.2 26.87 24.2 26.35V23.5H25.5C27.157 23.5 28.5 22.157 28.5 20.5V14.5C28.5 12.843 27.157 11.5 25.5 11.5H14.5Z"
            fill="url(#mpChatFrontGrad)"
            stroke="#090d3a"
            strokeWidth="1.1"
          />
          <circle cx="16.5" cy="17.5" r="1.2" fill="#090d3a" />
          <circle cx="20" cy="17.5" r="1.2" fill="#090d3a" />
          <circle cx="23.5" cy="17.5" r="1.2" fill="#090d3a" />
          <path
            d="M27.5 2.5L28.3 4.7L30.5 5.5L28.3 6.3L27.5 8.5L26.7 6.3L24.5 5.5L26.7 4.7L27.5 2.5Z"
            fill="#fde047"
          />
        </svg>

        {unseenCount > 0 && (
          <span
            style={{
              background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
            }}
            className="badge badge-error badge-xs absolute -top-1.5 -left-1.5 z-20 flex h-4 min-w-4 items-center justify-center rounded-full border border-amber-300 px-1 text-[9.5px] leading-none font-black text-white shadow-md"
          >
            {unseenCount > 99 ? "99+" : unseenCount}
          </span>
        )}
      </button>
    </div>
  );
}
