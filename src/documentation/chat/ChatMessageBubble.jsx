import { useState, useRef, useEffect } from "react";

export default function ChatMessageBubble({
  msg,
  isOwnMessage,
  senderLabel,
  canEdit,
  canDelete,
  onUpdate,
  onDelete,
  ownBubbleClass = "bg-[#16697a] text-white rounded-br-none",
  otherBubbleClass = "bg-white text-gray-900 border border-gray-200 rounded-bl-none",
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(msg.text);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // ড্রপডাউনের বাইরে ক্লিক করলে মেনু বন্ধ করা
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  const handleSave = () => {
    if (!editText.trim()) return;
    onUpdate(msg.id, editText.trim());
    setIsEditing(false);
  };

  return (
    <div
      className={`flex flex-col ${isOwnMessage ? "items-end" : "items-start"}`}
    >
      {/* প্রেরকের নাম */}
      <span className="text-[10px] text-gray-400 mb-0.5 px-1">
        {senderLabel}
      </span>

      {isEditing ? (
        <div className="w-[82%] bg-white border border-[#16697a] rounded-2xl p-2.5 shadow-sm space-y-2">
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full bg-slate-100 text-gray-900 rounded-lg px-3 py-1.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
            autoFocus
          />
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-xs text-gray-500 hover:bg-gray-100 px-2.5 py-1 rounded-lg cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="text-xs bg-[#16697a] text-white font-bold px-3 py-1 rounded-lg cursor-pointer"
            >
              সেভ
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`group relative flex items-center gap-1.5 max-w-[82%] ${
            isOwnMessage ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {/* মেসেজ বাবল */}
          <div
            className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs text-left ${
              isOwnMessage ? ownBubbleClass : otherBubbleClass
            }`}
          >
            <span>{msg.text}</span>
            {msg.isEdited && (
              <span className="block text-[9px] mt-0.5 italic opacity-75">
                (edited)
              </span>
            )}
          </div>

          {/* থ্রি-ডট (⋮) ড্রপডাউন মেনু বাটন */}
          {(canEdit || canDelete) && (
            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="মেসেজ অপশন"
                title="অপশন"
                className="w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 transition cursor-pointer"
              >
                <svg
                  xmlns="http://w3.org"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-3.5 h-3.5"
                >
                  <circle cx="12" cy="5" r="2" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="12" cy="19" r="2" />
                </svg>
              </button>

              {/* ড্রপডাউন মেনু বক্স */}
              {menuOpen && (
                <div
                  className={`absolute top-7 ${
                    isOwnMessage ? "right-0" : "left-0"
                  } w-28 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-30 text-left overflow-hidden`}
                >
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setEditText(msg.text);
                        setIsEditing(true);
                      }}
                      className="w-full px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                    >
                      <span>✏️</span>
                      <span>এডিট</span>
                    </button>
                  )}

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete(msg.id);
                      }}
                      className="w-full px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                    >
                      <span>🗑️</span>
                      <span>ডিলিট</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
