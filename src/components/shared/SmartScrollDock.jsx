import { createPortal } from "react-dom";

export default function SmartScrollDock() {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      style={{
        zIndex: 950,
        transform: "none",
        background:
          "linear-gradient(180deg, rgba(9, 13, 58, 0.96) 0%, rgba(59, 7, 100, 0.96) 55%, rgba(134, 25, 143, 0.96) 100%)",
      }}
      className="mp-slim-scroll-dock fixed right-0 bottom-5 flex w-5 flex-col items-center gap-0.5 rounded-l-full rounded-r-none border border-r-0 border-amber-400/85 px-0.5 py-1.5 backdrop-blur-md sm:bottom-7 sm:w-6 sm:gap-1 sm:py-2 print:hidden"
    >
      <button
        type="button"
        title="Scroll Top"
        aria-label="Scroll to Top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        style={{ transform: "none" }}
        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-white/10 text-amber-300 transition-colors duration-150 hover:bg-amber-400 hover:text-[#090d3a] sm:h-5 sm:w-5"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="3"
          stroke="currentColor"
          className="mp-chevron-up pointer-events-none h-2.5 w-2.5 sm:h-3 sm:w-3"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m4.5 15.75 7.5-7.5 7.5 7.5"
          />
        </svg>
      </button>

      <div className="h-[1px] w-2.5 bg-amber-400/45 sm:w-3" />

      <button
        type="button"
        title="Scroll Bottom"
        aria-label="Scroll to Bottom"
        onClick={() =>
          window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: "smooth",
          })
        }
        style={{ transform: "none" }}
        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-150 hover:bg-amber-400 hover:text-[#090d3a] sm:h-5 sm:w-5"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="3"
          stroke="currentColor"
          className="mp-chevron-down pointer-events-none h-2.5 w-2.5 sm:h-3 sm:w-3"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m19.5 8.25-7.5 7.5-7.5-7.5"
          />
        </svg>
      </button>
    </div>,
    document.body,
  );
}
