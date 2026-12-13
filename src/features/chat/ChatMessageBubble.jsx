import { useState, useRef, useEffect } from "react";

export default function ChatMessageBubble({
  msg,
  isOwnMessage,
  senderLabel,
  canEdit,
  canDelete,
  onUpdate,
  onDelete,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(msg.text);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  const handleSave = () => {
    if (!editText.trim()) return;
    onUpdate(msg.id, editText.trim());
    setIsEditing(false);
  };

  return (
    <div className={`chat ${isOwnMessage ? "chat-end" : "chat-start"} px-1`}>
      <div className="chat-header text-base-content/70 mb-0.5 text-[10px] font-bold">
        {senderLabel}
      </div>

      {isEditing ? (
        <div className="border-primary/25 bg-base-100 w-full max-w-xs space-y-2 rounded-2xl border p-2.5 shadow-md">
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="input input-bordered input-xs sm:input-sm w-full rounded-xl font-semibold"
            autoFocus
          />
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="btn btn-xs btn-ghost rounded-lg font-bold"
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="btn btn-xs btn-primary rounded-lg font-black text-white"
            >
              সেভ
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`group flex max-w-[85%] items-center gap-1 ${isOwnMessage ? "flex-row-reverse" : "flex-row"}`}
        >
          <div
            className={`chat-bubble text-left text-xs leading-relaxed shadow-sm sm:text-sm ${
              isOwnMessage
                ? "chat-bubble-primary font-semibold text-white"
                : "border-base-300 bg-base-100 text-base-content border font-semibold"
            }`}
          >
            <span>{msg.text}</span>
            {msg.isEdited && (
              <span className="mt-0.5 block text-[9px] italic opacity-75">
                (edited)
              </span>
            )}
          </div>

          {(canEdit || canDelete) && (
            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((p) => !p)}
                aria-label="Message Options"
                className="btn btn-ghost btn-xs btn-circle opacity-75 hover:opacity-100"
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

              {menuOpen && (
                <ul
                  className={`menu rounded-box border-base-300 bg-base-100 absolute top-7 z-30 w-28 border p-1 shadow-xl ${
                    isOwnMessage ? "right-0" : "left-0"
                  }`}
                >
                  {canEdit && (
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setEditText(msg.text);
                          setIsEditing(true);
                        }}
                        className="text-primary text-xs font-extrabold"
                      >
                        <span>✏️</span>
                        <span>এডিট</span>
                      </button>
                    </li>
                  )}
                  {canDelete && (
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onDelete(msg.id);
                        }}
                        className="text-error text-xs font-extrabold"
                      >
                        <span>🗑️</span>
                        <span>ডিলিট</span>
                      </button>
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
