import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import MedhaPulseLogo from "./MedhaPulseLogo";

// যে পেজগুলোর নিজস্ব কাস্টম হেডার আগে থেকেই আছে, সেখানে ডাবল হেডার এড়াতে:
// ৬ নম্বর লাইনটি এভাবে আপডেট করুন:
const CUSTOM_HEADER_PATHS = [
  "/home",
  "/job",
  "/admin",
  "/results",
  "/profile",
  "/books",
  "/locker",
  "/external",
];

export default function GlobalBrandWrapper({ children }) {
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
      {!hasCustomHeader && (
        <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b-2 border-yellow-400 shadow-md text-white">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-3">
            <MedhaPulseLogo
              subtitle={branding.subtitle}
              badgeText={branding.badgeText}
              onClick={() => navigate(branding.homePath)}
            />

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-3.5 py-1.5 bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-white border-b-2 border-red-600 text-xs font-black transition  shrink-0"
            >
              ← ফিরে যান
            </button>
          </div>
        </header>
      )}

      {children}
    </>
  );
}
