import ThemeModeToggle from "./ThemeModeToggle.jsx";
import { useRef } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import { detectUserSide } from "../../utils/homeConfigs";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import StudentGlobalHeader from "./StudentGlobalHeader";
import { useNavigate } from "react-router-dom";
import MedhaPulseLogo from "./MedhaPulseLogo";

// যে পেজগুলোর নিজস্ব কাস্টম হেডার আগে থেকেই আছে, সেখানে ডাবল হেডার এড়াতে:
// ৬ নম্বর লাইনটি এভাবে আপডেট করুন:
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
  const [u, setU] = useState(null);
  const loc = useLocation();
  useEffect(() => onAuthStateChanged(auth, setU), []);
    const prevScopeRef = useRef(null);
  const navHook = useNavigate();

  useEffect(() => {
    if (!u || u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      prevScopeRef.current = null;
      return;
    }
    const unsubDoc = onSnapshot(doc(db, "users", u.uid), (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      const side = detectUserSide(d);
      const cls = String(d.studentClass || d.class || d.selectedClass || "").trim();
      const scopeKey = side + "::" + cls;

      if (prevScopeRef.current && prevScopeRef.current !== scopeKey) {
        prevScopeRef.current = scopeKey;
        navHook("/home", { replace: true });
      } else {
        prevScopeRef.current = scopeKey;
      }
    });
    return () => unsubDoc();
  }, [u, navHook]);

  const showStuHeader = u && u.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase() && !["/", "/auth-action", "/external"].includes(loc.pathname) && !loc.pathname.startsWith("/admin");

  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  // ব্রাউজার ট্যাবের টাইটেল সব পেজে অটোমেটিক আপডেট রাখা
  useEffect(() => {
    document.title = "মেধাপালস (MedhaPulse) — স্মার্ট লার্নিং পোর্টাল";
  }, [path]);

  // রাউট অনুযায়ী অটোমেটিক ব্যাজ ও সাবটাইটেল নির্ধারণ
  const getRouteBranding = () => {
    if (path.startsWith("/admin")) {
      return {
        subtitle: "অ্যাডমিন কন্ট্রোল প্যানেল",
        badgeText: "ADMIN",
        homePath: "/admin",
      };
    }
    if (path.startsWith("/job")) {
      return {
        subtitle: "BCS • NTRCA • Primary • Bank",
        badgeText: "JOB",
        homePath: "/job",
      };
    }
    return {
      subtitle: "স্মার্ট লার্নিং ও অনলাইন এক্সাম পোর্টাল",
      badgeText: "",
      homePath: "/home",
    };
  };

  const hasCustomHeader =
    path === "/" ||
    CUSTOM_HEADER_PATHS.some((prefix) => path.startsWith(prefix));

  const branding = getRouteBranding();

  return (
    <>
      {/* যেসব পেজে আলাদা হেডার নেই (যেমন: Profile, Books, Results), সেখানে অটোমেটিক লোগো বার দেখাবে */}
      {!hasCustomHeader && !showStuHeader && (
        <>
          <header style={{ backfaceVisibility: "hidden" }} className="fixed top-0 right-0 left-0 z-50 w-full ]  shadow-md transform-gpu h-[60px] flex items-center ">
            <div className="w-full mx-auto flex max-w-full items-center justify-between gap-1.5 sm: px-1.5 sm:px-2 bg-transparent">
              <MedhaPulseLogo
                subtitle={branding.subtitle}
                badgeText={branding.badgeText}
                onClick={() => navigate(branding.homePath)}
              />

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="shrink-0  px-3.5 py-1.5 text-xs font-black  transition  "
              >
                ← ফিরে যান
              </button>
</div>
            <div className="flex shrink-0 items-center pr-1.5"><ThemeModeToggle /></div>
    </header>
          <div className="h-[58px] sm:h-[64px] bg-transparent" />
        </>
      )}

      {showStuHeader && (<><StudentGlobalHeader /></>)} {children}
    </>
  );
}
