export default function SmartMessageModal({
  isOpen,
  onClose,
  title = "মেধাপালস (MedhaPulse) বার্তা",
  message = "",
  email = "",
  type = "success",
}) {
  if (!isOpen) return null;
  const isError = type === "error";

  return (
    <div
      onClick={onClose}
      className="mp-live-chat-widget fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-3 text-left backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card border-primary/30 bg-base-100 w-full max-w-md overflow-hidden rounded-3xl border-2 shadow-2xl"
      >
        <div className="flex h-1.5 w-full">
          <div className="bg-primary flex-1" />
          <div className="bg-secondary flex-1" />
          <div className="bg-accent flex-1" />
        </div>

        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="flex items-center justify-between px-4 py-3 text-white"
        >
          <div className="flex items-center gap-2">
            <span
              className={`badge badge-sm font-semibold ${isError ? "badge-error text-white" : "badge-warning text-neutral"}`}
            >
              {isError ? "!" : "✓"}
            </span>
            <span className="text-xs font-semibold tracking-wide sm:text-sm">
              {title}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-xs btn-circle btn-ghost text-white"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 p-4">
          <p className="text-base-content text-xs leading-relaxed font-bold sm:text-sm">
            {message}
          </p>

          {email && (
            <div className="border-l-primary bg-base-200 text-primary rounded-xl border-l-4 p-3 text-xs font-semibold break-all">
              ✉️ প্রাপক ইমেইল: <span>{email}</span>
            </div>
          )}

          {!isError && (
            <div className="alert alert-info rounded-xl py-2 text-[11px] font-bold">
              <span>
                💡 ইনবক্সে ইমেইল না পেলে অনুগ্রহ করে <strong>Spam / Junk</strong>{" "}
                ফোল্ডারটি চেক করুন।
              </span>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-sm btn-primary rounded-full px-5 font-semibold text-white"
            >
              ঠিক আছে ✓
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
