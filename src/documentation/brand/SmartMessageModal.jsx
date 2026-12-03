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
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 p-4 text-left font-sans backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden border-2 border-b-4 border-[#000080] border-b-red-600 bg-white shadow-2xl"
      >
        <div className="flex h-1.5 w-full">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
        </div>

        <div className="flex items-center justify-between border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] via-blue-950 to-red-900 px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center bg-yellow-400 text-xs font-black text-[#000080]">
              {isError ? "!" : "✓"}
            </span>
            <span className="text-xs font-black tracking-wide text-yellow-300 sm:text-sm">
              {title}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-6 w-6 cursor-pointer items-center justify-center bg-red-600 text-xs font-black text-white hover:bg-yellow-400 hover:text-[#000080]"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 p-5">
          <p className="text-xs leading-relaxed font-semibold text-slate-700 sm:text-sm">
            {message}
          </p>

          {email && (
            <div className="border-l-4 border-l-[#000080] bg-blue-50 p-2.5 text-xs font-black break-all text-[#000080]">
              ✉️ প্রাপক ইমেইল: <span className="text-red-600">{email}</span>
            </div>
          )}

          {!isError && (
            <p className="border border-emerald-200 bg-emerald-50 p-2 text-[11px] font-bold text-emerald-700">
              💡 ইনবক্সে ইমেইল না পেলে অনুগ্রহ করে <strong>Spam / Junk</strong>{" "}
              ফোল্ডারটি চেক করুন।
            </p>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border-b-2 border-yellow-400 bg-gradient-to-r from-[#000080] to-red-600 px-5 py-2 text-xs font-black text-yellow-300 transition hover:from-red-600 hover:to-[#000080] hover:text-white"
            >
              ঠিক আছে ✓
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
