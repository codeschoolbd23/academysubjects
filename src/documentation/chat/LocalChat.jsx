import { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "academic_somadhan_local_chat";

export default function LocalChat({ userName = "শিক্ষার্থী" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 1,
              sender: "system",
              text: "স্বাগতম! আপনার পড়ার নোট বা যেকোনো প্রশ্ন এখানে লিখে রাখুন। সব মেসেজ আপনার ব্রাউজারে সেভ থাকবে।",
              time: new Date().toLocaleTimeString("bn-BD", {
                hour: "2-digit",
                minute: "2-digit",
              }),
            },
          ];
    } catch {
      return [];
    }
  });

  const messagesEndRef = useRef(null);

  // মেসেজ পরিবর্তন হলেই LocalStorage-এ সেভ করা
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (err) {
      console.error("LocalStorage save error:", err);
    }
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const nowTime = new Date().toLocaleTimeString("bn-BD", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg = {
      id: Date.now(),
      sender: "user",
      name: userName,
      text: input.trim(),
      time: nowTime,
    };

    // তাৎক্ষণিক অটো-রিপ্লাই (চাইলে এটি বাদ দিতে পারেন)
    const replyMsg = {
      id: Date.now() + 1,
      sender: "system",
      text: "আপনার মেসেজটি লোকাল স্টোরেজে সংরক্ষিত হয়েছে।",
      time: nowTime,
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput("");
  };

  const handleClearChat = () => {
    if (!window.confirm("সব চ্যাট মেসেজ মুছে ফেলতে চান?")) return;
    localStorage.removeItem(STORAGE_KEY);
    setMessages([]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 font-sans">
      {/* চ্যাট উইন্ডো */}
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-white  shadow-2xl border border-gray-200 overflow-hidden flex flex-col">
          {/* হেডার */}
          <div className="bg-gradient-to-r from-[#000080] to-[#16697a] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  স্টাডি চ্যাট ও নোটবক্স
                </h3>
                <p className="text-[10px] text-amber-300">
                  অফলাইন লোকাল স্টোরেজ সক্রিয়
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClearChat}
                title="চ্যাট মুছুন"
                className="text-[11px] bg-white/15 hover:bg-red-500/80 text-white px-2 py-1 rounded-lg transition cursor-pointer"
              >
                ক্লিয়ার
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white px-2 py-1 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          {/* মেসেজ বডি */}
          <div className="h-72 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.length === 0 ? (
              <p className="text-center text-xs text-gray-400 py-12">
                কোনো মেসেজ নেই। নিচে লিখুন...
              </p>
            ) : (
              messages.map((msg) => {
                const isUser = msg.sender === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs ${
                        isUser
                          ? "bg-[#16697a] text-white rounded-br-none"
                          : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 px-1">
                      {msg.time}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* ইনপুট ফর্ম */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-white border-t border-gray-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="মেসেজ বা নোট লিখুন..."
              className="flex-1 bg-slate-100 text-gray-900 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
            >
              পাঠান
            </button>
          </form>
        </div>
      )}

      {/* ফ্লোটিং টগল বাটন */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="চ্যাট খুলুন"
        className="ml-auto w-13 h-13 rounded-full bg-gradient-to-r from-[#000080] to-[#16697a] hover:scale-105 text-white shadow-xl border-2 border-amber-400/70 flex items-center justify-center transition-all cursor-pointer"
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
      </button>
    </div>
  );
}
