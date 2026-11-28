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

  if (!user) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#000080] to-[#16697a] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-left">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  আপনার প্রিয় মারুফ স্যারের সাপোর্ট চ্যাট
                </h3>
                <p className="text-[10px] text-amber-300">
                  সরাসরি মারুফ স্যারকে প্রশ্ন করুন
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white px-2 py-1 text-sm font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Message List with Three-Dot Edit & Delete */}
          <div className="h-72 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.length === 0 ? (
              <p className="text-center text-xs text-gray-500 py-10">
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
                    otherBubbleClass="bg-amber-100 text-gray-900 border border-amber-300 rounded-bl-none font-medium"
                  />
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-white border-t border-gray-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="আপনার মেসেজ লিখুন..."
              className="flex-1 bg-slate-100 text-gray-900 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
            />
            <button
              type="submit"
              disabled={sending}
              className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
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
        className="relative ml-auto w-13 h-13 rounded-full bg-gradient-to-r from-[#000080] to-[#16697a] hover:scale-105 text-white shadow-xl border-2 border-amber-400/70 flex items-center justify-center transition-all cursor-pointer"
      >
        <svg
          xmlns="http://w3.org"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-6 h-6 text-amber-300"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>

        {unreadAdminCount > 0 && (
          <span className="absolute -top-1.5 -right-1 min-w-[22px] h-[22px] px-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold flex items-center justify-center shadow-md border-2 border-white animate-bounce">
            {unreadAdminCount}
          </span>
        )}
      </button>
    </div>
  );
}
