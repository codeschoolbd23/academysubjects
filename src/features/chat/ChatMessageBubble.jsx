import { useState, useRef, useEffect } from "react";

export default function ChatMessageBubble({
  msg,
  isOwnMessage,
  senderLabel,
  canEdit,
  canDelete,
  onUpdate,
  onDelete,
  ownBubbleClass = "  rounded-br-none",
  otherBubbleClass = "  border  rounded-bl-none",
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
      <span className="mb-0.5 px-1 text-[10px] ">
        {senderLabel}
      </span>

      {isEditing ? (
        <div className="w-[82%] space-y-2 rounded-2xl border  p-2.5 shadow-sm bg-transparent">
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full rounded-lg  px-3 py-1.5 text-xs  focus:ring-2  focus:outline-none sm:text-sm"
            autoFocus
          />
          <div className="flex justify-end gap-1.5 bg-transparent">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-lg px-2.5 py-1 text-xs  "
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={handleSave}
              className=" px-3 py-1 font-bold transition-all duration-200 -300 hover: active:scale-[0.99] !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              সেভ
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`group relative flex max-w-[82%] items-center gap-1.5 ${
            isOwnMessage ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {/* মেসেজ বাবল */}
          <div
            className={`rounded-2xl px-3.5 py-2.5 text-left text-xs leading-relaxed shadow-2xs sm:text-sm ${
              isOwnMessage ? ownBubbleClass : otherBubbleClass
            }`}
          >
            <span>{msg.text}</span>
            {msg.isEdited && (
              <span className="mt-0.5 block text-[9px] italic opacity-75">
                (edited)
              </span>
            )}
          </div>

          {/* থ্রি-ডট (⋮) ড্রপডাউন মেনু বাটন */}
          {(canEdit || canDelete) && (
            <div className="relative shrink-0 bg-transparent" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="মেসেজ অপশন"
                title="অপশন"
                className="flex h-6 w-6 items-center justify-center rounded-full  transition  "
              >
                <svg
                  xmlns="http://w3.org"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-3.5 w-3.5"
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
                  } z-30 w-28 overflow-hidden rounded-xl border   py-1 text-left shadow-lg`}
                >
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setEditText(msg.text);
                        setIsEditing(true);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-semibold  "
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
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-semibold   delete-btn-red"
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
