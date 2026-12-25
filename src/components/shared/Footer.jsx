import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";
import { Link, useLocation } from "react-router-dom";
import MedhaPulseLogo from "./MedhaPulseLogo";

export default function Footer() {
  const [showMailModal, setShowMailModal] = useState(false);
  const [mName, setMName] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mMsg, setMMsg] = useState("");
  const [mSending, setMSending] = useState(false);
  const [mSent, setMSent] = useState(false);
  const location = useLocation();
  const currentPath = location.pathname;

  const email = "medhapulse24@gmail.com";
  const sub = "মেধাপালস পোর্টাল সংক্রান্ত তথ্য";
  const gmailUrl =
    ["https://mail", "google", "com/mail/?view=cm&fs=1&to="].join(".") +
    encodeURIComponent(email) +
    "&su=" +
    encodeURIComponent(sub);
  const mailtoUrl = "mailto:" + email + "?subject=" + encodeURIComponent(sub);
  const waUrl =
    ["https://wa", "me/8801302265408?text="].join(".") +
    encodeURIComponent("Assalamu Alaikum, MedhaPulse");

  const isRouteActive = (to) => {
    if (to === "/quiz") return currentPath.startsWith("/quiz");
    if (to === "/job/model-test") return currentPath.startsWith("/job");
    if (to === "/results") return currentPath.startsWith("/results");
    if (to === "/profile/payment") return currentPath === "/profile/payment";
    return currentPath === to;
  };

  const handleNavClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const examLinks = [
    { label: "বিষয়ভিত্তিক স্মার্ট কুইজ", to: "/quiz" },
    { label: "ভর্তি পরীক্ষা প্রস্তুতি", to: "/admission" },
    { label: "জব মডেল টেস্ট ও সার্কুলার", to: "/job/model-test" },
    { label: "শ্রেণি-ভিত্তিক লিডারবোর্ড", to: "/leaderboard" },
    { label: "ফলাফল, উত্তরপত্র ও সনদ", to: "/results" },
  ];

  const resourceLinks = [
    { label: "পাঠ্যবই ও গাইড লাইব্রেরি", to: "/books" },
    { label: "লেকচার শিট PDF", to: "/lecture-pdfs" },
    { label: "অ্যানিমেটেড ক্লাস ও ভিডিও", to: "/animated-lectures" },
    { label: "ব্যক্তিগত স্টাডি লকার", to: "/locker" },
    { label: "প্রিমিয়াম কোর্স অ্যাক্সেস", to: "/profile/payment" },
  ];

  const isAcademicActive =
    currentPath === "/home" ||
    currentPath.startsWith("/quiz") ||
    currentPath.startsWith("/admission");
  const isJobActive = currentPath.startsWith("/job");

  return (
    <footer
      style={{
        background:
          "linear-gradient(145deg, #06092b 0%, #1a073b 52%, #090d3a 100%)",
      }}
      className="relative mt-auto w-full overflow-hidden border-t-2 border-amber-400 text-slate-200"
    >
      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div className="flex h-1 w-full">
        <div className="bg-primary flex-1" />
        <div className="bg-secondary flex-1" />
        <div className="flex-1 bg-amber-400" />
      </div>

      <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-fuchsia-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-9 pb-16 sm:px-6 sm:pb-8 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-7 text-left sm:grid-cols-2 lg:grid-cols-12">
          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div className="space-y-3.5 sm:col-span-2 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <Link to="/home" onClick={handleNavClick}>
                <MedhaPulseLogo />
              </Link>
              <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold shadow-xs">
                ⚡ SMART EDTECH
              </span>
            </div>

            <p className="text-xs leading-relaxed text-slate-300/95 sm:text-sm">
              ষষ্ঠ থেকে দ্বাদশ শ্রেণি, মেডিকেল-ইঞ্জিনিয়ারিং-বিশ্ববিদ্যালয় ভর্তি এবং
              বিসিএস-ব্যাংক-প্রাইমারি জব প্রস্তুতির একটি সম্পূর্ণ ডিজিটাল প্ল্যাটফর্ম।
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/quiz"
                onClick={handleNavClick}
                className={`group rounded-2xl border p-3 transition-all duration-200 hover:-translate-y-0.5 ${
                  isAcademicActive
                    ? "border-amber-400 bg-amber-400/15 shadow-md"
                    : "border-amber-400/35 bg-white/5 hover:border-amber-400 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-amber-300">
                  <span>🎓 একাডেমিক ও ভর্তি</span>
                  {isAcademicActive ? (
                    <span className="h-2 w-2 animate-ping rounded-full bg-amber-300" />
                  ) : (
                    <span className="transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  )}
                </div>
                <div className="mt-1 text-[11px] font-medium text-blue-100/80">
                  ষষ্ঠ-দ্বাদশ, মেডিকেল ও ভার্সিটি
                </div>
              </Link>

              <Link
                to="/job/model-test"
                onClick={handleNavClick}
                className={`group rounded-2xl border p-3 transition-all duration-200 hover:-translate-y-0.5 ${
                  isJobActive
                    ? "border-emerald-400 bg-emerald-400/15 shadow-md"
                    : "border-emerald-400/35 bg-white/5 hover:border-emerald-400 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
                  <span>💼 জব পোর্টাল</span>
                  {isJobActive ? (
                    <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                  ) : (
                    <span className="transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  )}
                </div>
                <div className="mt-1 text-[11px] font-medium text-blue-100/80">
                  বিসিএস, ব্যাংক ও প্রাইমারি টেস্ট
                </div>
              </Link>
            </div>
          </div>

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div className="hidden space-y-2.5 lg:col-span-2 lg:block">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-400 uppercase sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span>পরীক্ষা ও মেধা</span>
            </h3>
            <ul className="space-y-1.5 text-xs font-bold">
              {examLinks.map((item) => {
                const active = isRouteActive(item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={handleNavClick}
                      className={`group flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-1.5 transition-all duration-200 ${
                        active
                          ? "border border-amber-400/70 bg-amber-400/20 font-semibold text-amber-300 shadow-xs"
                          : "text-slate-200/90 hover:translate-x-1 hover:bg-white/10 hover:text-amber-300"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span
                          className={`text-[10px] transition-transform ${
                            active
                              ? "scale-125 text-amber-300"
                              : "text-amber-400 group-hover:scale-125"
                          }`}
                        >
                          {active ? "●" : "◆"}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {active && (
                        <span className="badge badge-warning badge-xs text-neutral shrink-0 text-[9px] font-semibold">
                          LIVE
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div className="hidden space-y-2.5 lg:col-span-2 lg:block">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-sky-300 uppercase sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-sky-400" />
              <span>স্টাডি রিসোর্স</span>
            </h3>
            <ul className="space-y-1.5 text-xs font-bold">
              {resourceLinks.map((item) => {
                const active = isRouteActive(item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={handleNavClick}
                      className={`group flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-1.5 transition-all duration-200 ${
                        active
                          ? "border border-sky-400/70 bg-sky-400/20 font-semibold text-sky-300 shadow-xs"
                          : "text-slate-200/90 hover:translate-x-1 hover:bg-white/10 hover:text-sky-300"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span
                          className={`text-[10px] transition-transform ${
                            active
                              ? "scale-125 text-sky-300"
                              : "text-sky-400 group-hover:scale-125"
                          }`}
                        >
                          {active ? "●" : "◆"}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {active && (
                        <span className="badge badge-info badge-xs shrink-0 text-[9px] font-semibold text-white">
                          LIVE
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div
            style={{
              background:
                "linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(59,7,100,0.88) 55%, rgba(6,78,59,0.9) 100%)",
            }}
            className="card relative overflow-hidden rounded-3xl border border-amber-400/75 p-4 shadow-2xl backdrop-blur-md sm:col-span-2 sm:p-5 lg:col-span-4"
          >
            <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-amber-400/20 blur-2xl" />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-amber-300 sm:text-base">
                🎧 যোগাযোগ ও সহায়তা
              </h3>
              <span className="badge badge-success badge-xs gap-1 font-semibold text-white">
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                LIVE SUPPORT
              </span>
            </div>

            <div className="relative z-10 mt-2.5 flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-white">
              <span>📍</span>
              <span>নরসিংদী, ঢাকা, বাংলাদেশ</span>
            </div>

            <div className="relative z-10 mt-3 space-y-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group btn btn-sm h-10 w-full justify-between rounded-2xl border-[#25D366] bg-white px-3.5 text-emerald-950 shadow-md transition-all duration-200 hover:scale-[1.02] hover:bg-emerald-50"
              >
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    className="h-5 w-5 shrink-0"
                  >
                    <path
                      fill="#25D366"
                      d="M24 4C12.972 4 4 12.972 4 24c0 3.63.978 7.032 2.681 9.969L4 44l10.326-2.633A19.89 19.89 0 0 0 24 44c11.028 0 20-8.972 20-20S35.028 4 24 4z"
                    />
                    <path
                      fill="#FFF"
                      d="M34.614 31.119c-.442 1.244-2.186 2.278-3.575 2.578-.951.203-2.193.365-6.373-1.368-5.349-2.216-8.794-7.651-9.062-8.007-.258-.356-2.162-2.878-2.162-5.489 0-2.611 1.367-3.895 1.852-4.427.485-.532 1.058-.665 1.411-.665.353 0 .705.003 1.014.018.325.016.761-.124 1.191.908.442 1.063 1.501 3.666 1.633 3.932.132.266.22.576.044.932-.176.356-.265.576-.529.887-.265.31-.557.693-.794.93-.265.265-.541.552-.232 1.084.309.532 1.373 2.266 2.948 3.671 2.025 1.806 3.732 2.366 4.262 2.632.529.266.838.222 1.147-.133.309-.355 1.323-1.544 1.676-2.076.353-.532.705-.443 1.191-.266.485.177 3.088 1.457 3.617 1.723.529.266.882.399 1.014.621.132.222.132 1.286-.31 2.53z"
                    />
                  </svg>
                  <span>WhatsApp-এ কথা বলুন</span>
                </span>
                <span className="badge badge-success badge-xs font-semibold text-white transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </a>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href="#gmail-compose"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setMSent(false);
                    setShowMailModal(true);
                  }}
                >
                  ✉ Gmail করুন
                </a>
                <a
                  href={mailtoUrl}
                  className="btn btn-sm btn-warning text-neutral rounded-2xl text-xs font-semibold shadow-xs transition-transform duration-200 hover:scale-[1.02]"
                >
                  📨 Mail অ্যাপ
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div className="mt-7 flex flex-col items-center justify-between gap-2.5 border-t border-white/15 pt-4 text-xs text-slate-300/85 sm:flex-row">
          <p className="font-semibold">© ২০২৬ মেধাপালস। সর্বস্বত্ব সংরক্ষিত।</p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="font-bold text-amber-300/90">
              ✨ শিক্ষার্থীদের জন্য একটি স্মার্ট অনলাইন শিক্ষা প্ল্যাটফর্ম
            </span>
            <button
              type="button"
              onClick={handleNavClick}
              className="btn btn-xs btn-warning text-neutral rounded-full px-3 font-semibold shadow-xs transition-transform duration-200 hover:-translate-y-0.5"
            >
              ↑ উপরে যান
            </button>
          </div>
        </div>
      </div>

      {showMailModal && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs"
          onClick={() => setShowMailModal(false)}
        >
          <div
            className="card bg-base-100 border-primary/25 w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background:
                  "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="flex items-center justify-between px-5 py-3 text-white"
            >
              <span className="text-xs font-semibold">
                📧 medhapulse24@gmail.com
              </span>
              <button
                type="button"
                onClick={() => setShowMailModal(false)}
                className="btn btn-xs btn-circle btn-error text-white"
              >
                ✕
              </button>
            </div>
            <div className="p-5">
              {mSent ? (
                <div className="alert alert-success rounded-2xl text-xs font-semibold text-white">
                  ✓ আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে!
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setMSending(true);
                    try {
                      await addDoc(collection(db, "messages"), {
                        name: mName || "Student",
                        email: mEmail,
                        subject: "মেধাপালস পোর্টাল বার্তা",
                        message: mMsg,
                        to: "medhapulse24@gmail.com",
                        createdAt: serverTimestamp(),
                      });
                      setMSent(true);
                      setMMsg("");
                    } finally {
                      setMSending(false);
                    }
                  }}
                  className="space-y-3"
                >
                  <input
                    type="text"
                    required
                    value={mName}
                    onChange={(e) => setMName(e.target.value)}
                    placeholder="আপনার নাম"
                    className="input input-sm input-bordered w-full rounded-xl font-bold"
                  />
                  <input
                    type="email"
                    required
                    value={mEmail}
                    onChange={(e) => setMEmail(e.target.value)}
                    placeholder="আপনার Gmail / Email"
                    className="input input-sm input-bordered w-full rounded-xl font-bold"
                  />
                  <textarea
                    required
                    rows={3}
                    value={mMsg}
                    onChange={(e) => setMMsg(e.target.value)}
                    placeholder="আপনার বার্তা লিখুন..."
                    className="textarea textarea-bordered w-full rounded-xl font-bold"
                  />
                  <button
                    type="submit"
                    disabled={mSending}
                    className="btn btn-sm btn-primary w-full rounded-full font-semibold text-white"
                  >
                    {mSending ? "Sending..." : "📨 বার্তা পাঠান"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
