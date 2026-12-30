import ThemeModeToggle from "./ThemeModeToggle.jsx";
import { useRef, useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db, auth } from "../../firebase";
import { detectUserSide } from "../../utils/homeConfigs";
import { useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { ADMIN_EMAIL } from "../../config";
import StudentGlobalHeader from "./StudentGlobalHeader";
import MedhaPulseLogo from "./MedhaPulseLogo";

const CUSTOM_HEADER_PATHS = [
  "/home",
  "/",
  "/job",
  "/admin",
  "/results",
  "/profile",
  "/books",
  "/locker",
  "/external",
];

export default function GlobalBrandWrapper({ children }) {
  const [uState, setUState] = useState(null);
  const loc = useLocation();
  const navigate = useNavigate();
  const prevScopeRef = useRef(null);

  useEffect(() => onAuthStateChanged(auth, setUState), []);

  useEffect(() => {
    if (!uState || uState.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      prevScopeRef.current = null;
      return;
    }
    const unsubDoc = onSnapshot(doc(db, "users", uState.uid), (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      const side = detectUserSide(d);
      const cls = String(
        d.studentClass || d.class || d.selectedClass || "",
      ).trim();
      const scopeKey = side + "::" + cls;
      if (prevScopeRef.current && prevScopeRef.current !== scopeKey) {
        prevScopeRef.current = scopeKey;
        navigate("/", { replace: true });
      } else {
        prevScopeRef.current = scopeKey;
      }
    });
    return () => unsubDoc();
  }, [uState, navigate]);

  const path = loc.pathname;
  useEffect(() => {
    document.title = "মেধাপালস (MedhaPulse) — স্মার্ট লার্নিং পোর্টাল";
  }, [path]);

  const showStuHeader =
    uState &&
    (uState.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
      path === "/") &&
    !["/auth-action", "/external", "/login"].includes(path) &&
    !path.startsWith("/admin");

  const hasCustomHeader =
    path === "/" ||
    CUSTOM_HEADER_PATHS.some((prefix) => path.startsWith(prefix));
  const homePath = path.startsWith("/admin")
    ? "/admin"
    : path.startsWith("/job")
      ? "/job"
      : "/";

  return (
    <>
      {!hasCustomHeader && !showStuHeader && (
        <>
          <header
            style={{
              background:
                "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="navbar fixed top-0 right-0 left-0 z-50 min-h-[56px] w-full justify-between border-amber-400/50 px-3 text-white shadow-md"
          >
            <div
              onClick={() => navigate(homePath)}
              className="mr-auto cursor-pointer"
            >
              <MedhaPulseLogo size="sm" />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn btn-xs sm:btn-sm rounded-full border-white/30 bg-white/15 font-semibold text-white hover:bg-white/25"
              >
                ← ফিরে যান
              </button>
              <ThemeModeToggle />
            </div>
          </header>
          <div
            style={{ height: "calc(52px + env(safe-area-inset-top, 0px))" }}
            className="w-full shrink-0"
          />
        </>
      )}
      {showStuHeader && <StudentGlobalHeader />}
      {children}
    </>
  );
}
