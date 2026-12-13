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

  const [lastReadTime, setLastReadTime] = useState(() =>
    Number(localStorage.getItem(readKey) || 0),
  );
  const messagesEndRef = useRef(null);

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

  const _p = (_loc?.pathname || "").toLowerCase();
  if (
    _p.includes("/practice") ||
    _p.includes("/exam") ||
    _p.includes("/model-test")
  )
    return null;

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
        studentRoll,
        studentContact: user.email || user.phoneNumber || "",
        senderRole: "student",
        text: input.trim(),
        createdAt: serverTimestamp(),
      });
      setInput("");
    } catch (err) {
      alert("মেসেজ পাঠাতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSending(false);
    }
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
    if (
      !window.confirm(
        "আপনি কি এই মেসেজটি ডেটাবেজ থেকে স্থায়ীভাবে মুছে ফেলতে চান?",
      )
    )
      return;
    try {
      await deleteDoc(doc(db, "supportMessages", msgId));
      const updatedList = messages.filter((m) => m.id !== msgId);
      setMessages(updatedList);
      localStorage.setItem(storageKey, JSON.stringify(updatedList));
    } catch (err) {
      alert("ডেটাবেজ থেকে মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  return (
    <div className="mp-live-chat-widget fixed right-3 bottom-3 z-[975]">
      {isOpen && (
        <div className="card border-primary/25 bg-base-100 mb-2 flex w-80 flex-col overflow-hidden rounded-3xl border-2 shadow-2xl sm:w-96">
          <div
            style={{
              background:
                "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="flex items-center justify-between px-4 py-3 text-white"
          >
            <div className="flex items-center gap-2.5 text-left">
              <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-emerald-400" />
              <div>
                <h3 className="text-xs leading-tight font-black sm:text-sm">
                  আপনার প্রিয় মারুফ স্যারের সাপোর্ট চ্যাট
                </h3>
                <p className="text-[10px] text-amber-200">
                  সরাসরি মারুফ স্যারকে প্রশ্ন করুন
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="btn btn-xs btn-circle btn-ghost text-white"
            >
              ✕
            </button>
          </div>

          <div className="bg-base-200/40 h-72 space-y-2 overflow-y-auto p-3">
            {messages.length === 0 ? (
              <p className="text-base-content/65 py-12 text-center text-xs font-semibold">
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
                  />
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSendMessage}
            className="border-base-300 bg-base-100 flex items-center gap-2 border-t p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="আপনার মেসেজ লিখুন..."
              className="input input-bordered input-sm border-primary/25 focus:border-primary flex-1 rounded-xl font-bold"
            />
            <button
              type="submit"
              disabled={sending}
              className="btn btn-sm btn-primary rounded-xl px-4 font-black text-white"
            >
              {sending ? "..." : "পাঠান"}
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open Chat"
        className="btn btn-circle btn-primary relative ml-auto h-12 w-12 border-2 border-amber-400 text-white shadow-xl transition-transform hover:scale-105"
      >
        <svg
          xmlns="http://w3.org"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>

        {unreadAdminCount > 0 && (
          <span className="badge badge-error badge-sm absolute -top-1.5 -right-1.5 animate-bounce font-black text-white shadow-md">
            {unreadAdminCount}
          </span>
        )}
      </button>
    </div>
  );
}
