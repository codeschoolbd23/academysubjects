import { useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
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
import { auth, db } from "../../firebase";
import ChatMessageBubble from "./ChatMessageBubble";

export default function StudentSupportChat() {
  const _chatLoc = useLocation();
  const _p = _chatLoc.pathname.toLowerCase();
  if (_p.includes("/") || _p.includes("/practice") || _p.includes("/exam") || _p.includes("/model-test")) return null;
  const _loc = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const user = auth.currentUser;
  const storageKey = user ? `chat_cache_${user.uid}` : "chat_cache_guest";
  const readKey = user ? `chat_last_read_${user.uid}` : "chat_last_read_guest";

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [lastReadTime, setLastReadTime] = useState(() => {
    return Number(localStorage.getItem(readKey) || 0);
  });

  const messagesEndRef = useRef(null);

  // Sync messages in real-time from Firestore & cache in localStorage
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "supportMessages"),
      where("studentId", "==", user.uid),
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
      localStorage.setItem(storageKey, JSON.stringify(list));
    });

    return () => unsubscribe();
  }, [user, storageKey]);

  // চ্যাট বক্স খোলা থাকলে পঠিত সময় আপডেট করা
  useEffect(() => {
    if (isOpen && messages.length > 0) {
      const latestTime = Math.max(
        Date.now(),
        ...messages.map((m) => m.timeMs || 0),
      );
      setLastReadTime(latestTime);
      localStorage.setItem(readKey, String(latestTime));
    }
  }, [isOpen, messages, readKey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  // মারুফ স্যারের (Admin) পাঠানো অপঠিত মেসেজ গণনা
  const unreadAdminCount = isOpen
    ? 0
    : messages.filter(
        (m) => m.senderRole === "admin" && (m.timeMs || 0) > lastReadTime,
      ).length;

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    setSending(true);
    try {
      let studentName = user.displayName || "";
      let studentRoll = "";

      const userSnap = await getDoc(doc(db, "users", user.uid));
      if (userSnap.exists()) {
        const uData = userSnap.data();
        studentName = uData.name || uData.fullName || studentName;
        studentRoll = uData.rollNumber || uData.roll || "";
      }

      await addDoc(collection(db, "supportMessages"), {
        studentId: user.uid,
        studentName: studentName || "শিক্ষার্থী",
        studentRoll: studentRoll,
        studentContact: user.email || user.phoneNumber || "",
        senderRole: "student",
        text: input.trim(),
        createdAt: serverTimestamp(),
      });

      setInput("");
    } catch (err) {
      alert("মেসেজ পাঠাতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSending(false);
    }
  };

  // মেসেজ আপডেট সেভ করা
  const handleUpdateMsg = async (msgId, newText) => {
    try {
      await updateDoc(doc(db, "supportMessages", msgId), {
        text: newText,
        isEdited: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      alert("আপডেট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // মেসেজ ডেটাবেজ ও ক্যাশ থেকে স্থায়ীভাবে ডিলিট করা
  const handleDeleteMsg = async (msgId) => {
    if (
      !window.confirm(
        "আপনি কি এই মেসেজটি ডেটাবেজ থেকে স্থায়ীভাবে মুছে ফেলতে চান?",
      )
    ) {
      return;
    }
    try {
      await deleteDoc(doc(db, "supportMessages", msgId));
      const updatedList = messages.filter((m) => m.id !== msgId);
      setMessages(updatedList);
      localStorage.setItem(storageKey, JSON.stringify(updatedList));
    } catch (err) {
      alert("ডেটাবেজ থেকে মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  

  return (
    <div style={{ background: "transparent", backgroundColor: "transparent", boxShadow: "none", border: "none", padding: 0 }} className="mp-live-chat-widget fixed right-2.5 bottom-2.5 z-[975] font-sans !bg-transparent">
      {isOpen && (
        <div className="mb-1.5 flex w-80 flex-col overflow-hidden rounded-2xl border  shadow-2xl sm:w-96 bg-transparent">
          {/* Header */}
          <div className="flex items-center justify-between bg-linear- ] px-2 py-2  bg-transparent">
            <div className="flex items-center gap-2.5 text-left bg-transparent">
              <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full " />
              <div>
                <h3 className="text-sm leading-tight font-bold">
                  আপনার প্রিয় মারুফ স্যারের সাপোর্ট চ্যাট
                </h3>
                <p className="text-[10px] ">
                  সরাসরি মারুফ স্যারকে প্রশ্ন করুন
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-2 py-1 text-sm font-bold  "
            >
              ✕
            </button>
          </div>

          {/* Message List with Three-Dot Edit & Delete */}
          <div className="h-72 space-y-1.5 overflow-y-auto p-2 bg-transparent">
            {messages.length === 0 ? (
              <p className="py-10 text-center text-xs ">
                আপনার যেকোনো সমস্যা বা প্রশ্ন লিখে পাঠান। মারুফ স্যার এখান থেকেই উত্তর
                দেবেন।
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
                    otherBubbleClass="  border  rounded-bl-none font-medium"
                  />
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSendMessage}
            className="flex items-center gap-2  p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="আপনার মেসেজ লিখুন..."
              className="flex-1 rounded-xl  px-3.5 py-2 text-xs  focus:ring-2  focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              disabled={sending}
              className="shrink-0 bg-linear- px-2 py-2.5 font-bold transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              {sending ? "..." : "পাঠান"}
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button with Unread Notification Badge */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="চ্যাট খুলুন"
        className="relative ml-auto flex h-10 w-10 items-center justify-center rounded-full border-2  bg-linear-to-r    shadow-xl transition-all hover:scale-105 sm:h-11 sm:w-11"
      >
        <svg
          xmlns="http://w3.org"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 "
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>

        {unreadAdminCount > 0 && (
          <span className="absolute -top-1.5 -right-1 flex h-[22px] min-w-[22px] animate-bounce items-center justify-center rounded-full border-2   px-1 text-[11px] font-extrabold  shadow-md pointer-events-none">
            {unreadAdminCount}
          </span>
        )}
      </button>
    </div>
  );
}
