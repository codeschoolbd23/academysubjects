import { useState, useRef, useEffect } from "react";

function formatBubbleTime(msg) {
  try {
    const ms =
      msg?.timeMs || (msg?.createdAt?.toMillis ? msg.createdAt.toMillis() : 0);
    if (!ms) return "";
    return new Date(ms).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function ChatMessageBubble({
  msg,
  isOwnMessage,
  senderLabel,
  canEdit,
  canDelete,
  onUpdate,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(msg?.text || "");
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editText.trim()) return;
    await onUpdate?.(msg.id, editText.trim());
    setIsEditing(false);
  };

  const initial = (senderLabel || (isOwnMessage ? "A" : "S"))
    .slice(0, 1)
    .toUpperCase();
  const timeLabel = formatBubbleTime(msg);

  return (
    <div
      className={`chat ${isOwnMessage ? "chat-end" : "chat-start"} group py-1`}
    >
      {/* DaisyUI Avatar */}
      <div className="chat-image avatar">
        <div
          style={
            isOwnMessage
              ? {
                  background:
                    "linear-gradient(135deg, #090d3a 0%, #581c87 100%)",
                }
              : {
                  background:
                    "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)",
                }
          }
          className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/80 text-xs font-black text-white shadow-xs"
        >
          {initial}
        </div>
      </div>

      {/* DaisyUI Chat Header (??? ? ??? ?????? ??? ???? ?????????? ????????) */}
      <div className="chat-header text-primary/75 mb-0.5 flex items-center gap-1.5 text-[10.5px] font-black">
        <span>{senderLabel}</span>
        {timeLabel && (
          <time className="text-[9.5px] font-bold opacity-60">{timeLabel}</time>
        )}
        {msg?.isEdited && (
          <span className="badge badge-ghost badge-xs text-[9px] font-bold">
            edited
          </span>
        )}
      </div>

      {/* DaisyUI Chat Bubble + ?????? ????-?? ???? */}
      <div className="flex max-w-[82%] items-center gap-1.5">
        {isOwnMessage && (canEdit || canDelete) && !isEditing && (
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((p) => !p)}
              aria-label="Message Options"
              className="btn btn-ghost btn-xs btn-circle hover:bg-base-300 opacity-60 transition-opacity group-hover:opacity-100"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="text-primary h-3.5 w-3.5"
              >
                <circle cx="12" cy="5" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="12" cy="19" r="2" />
              </svg>
            </button>

            {menuOpen && (
              <ul className="menu bg-base-100 absolute right-0 bottom-7 z-40 w-28 rounded-2xl border border-amber-400/70 p-1 shadow-xl">
                {canEdit && (
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setEditText(msg.text);
                        setIsEditing(true);
                      }}
                      className="text-primary text-xs font-black"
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
                      className="text-error text-xs font-black"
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

        {isEditing ? (
          <form
            onSubmit={handleSaveEdit}
            className="card bg-base-100 flex-row items-center gap-1.5 rounded-2xl border-2 border-amber-400 p-1.5 shadow-lg"
          >
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              autoFocus
              className="input input-bordered input-xs text-primary w-44 rounded-xl text-xs font-bold sm:w-56"
            />
            <button
              type="submit"
              className="btn btn-xs btn-success rounded-xl font-black text-white"
            >
              ✓
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="btn btn-xs btn-ghost rounded-xl font-black"
            >
              ✕
            </button>
          </form>
        ) : (
          <div
            style={
              isOwnMessage
                ? {
                    background:
                      "linear-gradient(135deg, #090d3a 0%, #3b0764 60%, #86198f 100%)",
                  }
                : undefined
            }
            className={`chat-bubble min-h-0 px-3.5 py-2 text-xs leading-relaxed font-bold shadow-md sm:text-[13px] ${
              isOwnMessage
                ? "border border-amber-400/60 text-white"
                : "border-primary/15 bg-base-100 text-primary border"
            }`}
          >
            {msg.text}
          </div>
        )}

        {!isOwnMessage && (canEdit || canDelete) && !isEditing && (
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((p) => !p)}
              aria-label="Message Options"
              className="btn btn-ghost btn-xs btn-circle hover:bg-base-300 opacity-60 transition-opacity group-hover:opacity-100"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="text-primary h-3.5 w-3.5"
              >
                <circle cx="12" cy="5" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="12" cy="19" r="2" />
              </svg>
            </button>

            {menuOpen && (
              <ul className="menu bg-base-100 absolute bottom-7 left-0 z-40 w-28 rounded-2xl border border-amber-400/70 p-1 shadow-xl">
                {canEdit && (
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setEditText(msg.text);
                        setIsEditing(true);
                      }}
                      className="text-primary text-xs font-black"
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
                      className="text-error text-xs font-black"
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
    </div>
  );
}
