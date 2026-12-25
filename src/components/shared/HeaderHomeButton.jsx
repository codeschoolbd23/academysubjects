import { useNavigate, useLocation } from "react-router-dom";

export default function HeaderHomeButton({
  targetPath = "/home",
  label = "হোম",
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = location.pathname === targetPath;

  return (
    <button
      type="button"
      onClick={() => navigate(targetPath)}
      title={label}
      aria-label={label}
      className={`btn btn-xs sm:btn-sm group shrink-0 gap-1.5 rounded-full px-1 font-semibold transition-all duration-300 ease-out hover:scale-105 active:scale-95 sm:px-3 ${
        isActive
          ? "btn-warning text-neutral border-orange-500 shadow-md"
          : "hover:text-neutral border-white/25 bg-white/15 text-white shadow-xs hover:border-amber-400 hover:bg-amber-400"
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 sm:h-4 sm:w-4"
      >
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        <path d="M9 21v-6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6" />
      </svg>
      <span className="hidden text-xs sm:inline">{label}</span>
    </button>
  );
}
