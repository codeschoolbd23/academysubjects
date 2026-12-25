import MedhaPulseLogo from "./MedhaPulseLogo";
import ThemeModeToggle from "./ThemeModeToggle.jsx";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase";

export default function PublicFreeHeader() {
  const [isLoggedOut, setIsLoggedOut] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [activeLbl, setActiveLbl] = useState(() => {
    try {
      return localStorage.getItem("medhapulse_student_class") || "";
    } catch {
      return "";
    }
  });
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => onAuthStateChanged(auth, (u) => setIsLoggedOut(!u)), []);
  if (
    !isLoggedOut ||
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/login")
  )
    return null;

  const go = (p, lbl = "") => {
    setMenuOpen(false);
    setDropOpen(false);
    if (lbl) {
      try {
        localStorage.setItem("medhapulse_student_class", lbl);
        localStorage.setItem(
          "mp_active_course_layout",
          JSON.stringify({ title: lbl, className: lbl }),
        );
        setActiveLbl(lbl);
        window.dispatchEvent(new Event("mp_course_layout_changed"));
      } catch {}
    }
    navigate(p);
  };

  const isJobActive = /job|bcs|bank|ntrca|primary/i.test(
    `${location.pathname} ${activeLbl}`,
  );

  const cols = [
    {
      h: "🏫 একাডেমিক ক্লাস (6-12)",
      items: [
        "ষষ্ঠ শ্রেণি",
        "সপ্তম শ্রেণি",
        "অষ্টম শ্রেণি",
        "নবম-দশম (বিজ্ঞান)",
        "নবম-দশম (মানবিক)",
        "নবম-দশম (ব্যবসায় শিক্ষা)",
        "একাদশ-দ্বাদশ (বিজ্ঞান)",
        "একাদশ-দ্বাদশ (মানবিক)",
        "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
      ].map((v) => ({
        label: v,
        val: v,
        path: `/home?class=${encodeURIComponent(v)}`,
      })),
    },
    {
      h: "🎯 ভর্তি পরীক্ষা (Admission)",
      items: [
        {
          label: "Medical (মেডিকেল)",
          val: "Admission: Medical",
          path: "/admission/medical",
        },
        {
          label: "Engineering (ইঞ্জিনিয়ারিং)",
          val: "Admission: Engineering",
          path: "/admission/engineering",
        },
        {
          label: "University (বিশ্ববিদ্যালয়)",
          val: "Admission: Varsity",
          path: "/admission/varsity",
        },
        {
          label: "All Admission (সব ভর্তি)",
          val: "Admission",
          path: "/admission",
        },
      ],
    },
    {
      h: "💼 চাকরি প্রস্তুতি (Job)",
      items: [
        {
          label: "BCS (বিসিএস)",
          val: "Job: BCS",
          path: "/job/bcs",
        },
        {
          label: "Bank (ব্যাংক)",
          val: "Job: Bank",
          path: "/job/bank",
        },
        {
          label: "NTRCA (শিক্ষক নিবন্ধন)",
          val: "Job: NTRCA",
          path: "/job/ntrca",
        },
        {
          label: "Primary (প্রাইমারি)",
          val: "Job: Primary",
          path: "/job/primary",
        },
        {
          label: "All Job (সব চাকরি)",
          val: "Job",
          path: "/job",
        },
      ],
    },
  ];

  const extraButtons = [
    {
      path: "/books",
      label: "📚 পাঠ্যবই ও গাইড",
    },
    {
      path: "/lecture-pdfs",
      label: "📄 লেকচার শিট",
    },
    {
      path: "/videos",
      label: "🎬 স্মার্ট ক্লাসরুম",
    },
    ...(isJobActive
      ? [
          {
            path: "/job/circulars",
            label: "📢 নিয়োগ",
          },
        ]
      : []),
    { path: "/quiz", label: "🎯 কুইজ" },
  ];

  return (
    <>
      <header
        style={{
          background: "linear-gradient(90deg, #090d3a, #3b0764, #86198f)",
        }}
        className="navbar fixed top-0 right-0 left-0 z-[10030] h-[52px] min-h-[52px] w-full justify-between border-b border-amber-400/50 px-3 text-white shadow-md"
      >
        <div onClick={() => go("/")} className="mr-auto cursor-pointer pr-2">
          <MedhaPulseLogo size="sm" />
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="hidden items-center gap-1 lg:flex">
            <button
              type="button"
              onClick={() => go("/")}
              className="btn btn-xs rounded-full border-white/25 bg-white/15 font-semibold text-white"
            >
              {"🏠 হোম"}
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropOpen((v) => !v)}
                className="btn btn-xs hover:text-neutral rounded-full border border-amber-400 bg-amber-400/20 font-semibold text-amber-200 hover:bg-amber-400"
              >
                {"🎓"} {activeLbl ? `কোর্স: ${activeLbl}` : "কোর্স"} {"▾"}
              </button>
              {dropOpen && (
                <div
                  style={{
                    background:
                      "linear-gradient(135deg, #090d3a, #3b0764, #86198f)",
                  }}
                  className="fixed top-[54px] right-4 left-4 z-[10050] mx-auto grid max-w-4xl grid-cols-1 gap-3 rounded-lg border border-t-4 border-amber-400/80 p-3.5 text-white shadow-2xl backdrop-blur-xl md:grid-cols-3"
                >
                  {cols.map((col) => (
                    <div
                      key={col.h}
                      className="space-y-1 rounded-md border border-white/15 bg-white/[0.06] p-2.5"
                    >
                      <div className="border-b border-amber-400/40 pb-1 text-xs font-semibold text-amber-300">
                        {col.h}
                      </div>
                      {col.items.map((it) => (
                        <button
                          key={it.path}
                          type="button"
                          onClick={() => go(it.path, it.val)}
                          className="hover:text-neutral block w-full rounded-md px-2.5 py-1.5 text-left text-xs font-bold text-white hover:bg-amber-400"
                        >
                          {it.label}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {extraButtons.map((b) => (
              <button
                key={b.path}
                type="button"
                onClick={() => go(b.path)}
                className="btn btn-xs rounded-full border-white/25 bg-white/15 font-semibold text-white hover:border-amber-400 hover:bg-white/25"
              >
                {b.label}
              </button>
            ))}
          </div>
          <ThemeModeToggle />
          <button
            type="button"
            onClick={() => go("/login")}
            className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full px-3 font-semibold"
          >
            {"লগইন"}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="btn btn-xs sm:btn-sm btn-ghost border border-white/25 text-white lg:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </header>
      <div className="h-[52px] w-full shrink-0" />
      {menuOpen && (
        <div
          style={{
            background: "linear-gradient(135deg, #090d3a, #3b0764, #86198f)",
          }}
          className="fixed top-[52px] right-0 left-0 z-[10025] max-h-[82vh] space-y-2 overflow-y-auto border-b-2 border-amber-400 p-4 text-white shadow-2xl lg:hidden"
        >
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => go("/")}
              className="btn btn-xs rounded-full bg-white/15 font-semibold text-white"
            >
              {"🏠 হোম"}
            </button>
            {extraButtons.map((b) => (
              <button
                key={b.path}
                type="button"
                onClick={() => go(b.path)}
                className="btn btn-xs rounded-full bg-white/15 font-semibold text-white"
              >
                {b.label}
              </button>
            ))}
          </div>
          {cols.map((col) => (
            <div key={col.h} className="rounded-xl bg-white/5 p-2">
              <div className="mb-1 text-xs font-semibold text-amber-300">
                {col.h}
              </div>
              {col.items.map((it) => (
                <button
                  key={it.path}
                  type="button"
                  onClick={() => go(it.path, it.val)}
                  className="hover:text-neutral block w-full rounded-lg px-2 py-1 text-left text-xs font-bold text-white hover:bg-amber-400"
                >
                  {it.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
