import { useLocation } from "react-router-dom";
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
      className="mp-live-chat-widget fixed inset-0 z-[9999] flex items-center justify-center  p-2 text-left font-sans backdrop-blur-xs bg-transparent"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden border-2 -4  -red-600 bg-transparent shadow-2xl"
      >
        <div className="flex h-1.5 w-full bg-transparent">
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
        </div>

        <div className="flex items-center justify-between bg-linear- ] px-2 py-1.5  bg-transparent">
          <div className="flex items-center gap-2 bg-transparent">
            <span className="flex h-6 w-6 items-center justify-center  text-xs font-black ">
              {isError ? "!" : "✓"}
            </span>
            <span className="text-xs font-black tracking-wide  sm:text-sm">
              {title}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-6 w-6 cursor-pointer items-center justify-center font-black transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            ✕
          </button>
        </div>

        <div className="space-y-1.5 p-2 bg-transparent">
          <p className="text-xs leading-relaxed font-semibold  sm:text-sm">
            {message}
          </p>

          {email && (
            <div className="border-l-4 border-l-[#000080] p-2.5 text-xs font-black break-all  bg-transparent">
              ✉️ প্রাপক ইমেইল: <span className="">{email}</span>
            </div>
          )}

          {!isError && (
            <p className="border   p-2 text-[11px] font-bold ">
              💡 ইনবক্সে ইমেইল না পেলে অনুগ্রহ করে <strong>Spam / Junk</strong>{" "}
              ফোল্ডারটি চেক করুন।
            </p>
          )}

          <div className="flex justify-end pt-2 bg-transparent">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer ] px-2.5 py-2 font-black transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              ঠিক আছে ✓
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
