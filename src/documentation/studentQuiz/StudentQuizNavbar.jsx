import { useState } from "react";
import { useNavigate } from "react-router-dom";
import QuizNotificationBell from "../quize/QuizNotificationBell";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";

const isPureJobSubject = (sub) => {
  const targets = Array.isArray(sub?.targetClasses)
    ? sub.targetClasses
    : [sub?.targetClass || ""];
  const joined = targets.join(" ").toLowerCase();
  const titleLower = String(sub?.title || "").toLowerCase();

  const hasJobTag =
    joined.includes("bcs") ||
    joined.includes("বিসিএস") ||
    joined.includes("bank") ||
    joined.includes("ব্যাংক") ||
    joined.includes("primary") ||
    joined.includes("প্রাইমারি") ||
    joined.includes("ntrca") ||
    joined.includes("নিবন্ধন") ||
    joined.includes("job") ||
    joined.includes("চাকরি") ||
    joined.includes("gk") ||
    joined.includes("সাধারণ জ্ঞান") ||
    titleLower.includes("বাংলাদেশ বিষয়াবলি") ||
    titleLower.includes("আন্তর্জাতিক বিষয়াবলি") ||
    titleLower.includes("মানসিক দক্ষতা") ||
    titleLower.includes("নৈতিকতা") ||
    titleLower === "সাধারণ বিজ্ঞান";

  const hasAcademicTag =
    joined.includes("ষষ্ঠ") ||
    joined.includes("সপ্তম") ||
    joined.includes("অষ্টম") ||
    joined.includes("নবম") ||
    joined.includes("দশম") ||
    joined.includes("একাদশ") ||
    joined.includes("দ্বাদশ") ||
    joined.includes("class") ||
    joined.includes("ssc") ||
    joined.includes("hsc") ||
    joined.includes("admission") ||
    joined.includes("ভর্তি");

  return hasJobTag && !hasAcademicTag;
};

export default function StudentQuizNavbar({
  userClass,
  isAdmin,
  subjects,
  validSubjects,
  allowedSubjects,
  selectedSubject,
  onSelectSubject,
  onResetAll,
  allowedQuizBanksForNotif,
  allowedPdfsForNotif,
  onStartQuizBank,
  onOpenPayment,
  onLogout,
}) {
  const navigate = useNavigate();
  const [subjectDropdownOpen, setSubjectDropdownOpen] = useState(false);
  const [threeDotOpen, setThreeDotOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSubjectDropdownOpen, setMobileSubjectDropdownOpen] =
    useState(false);

  const permittedSubjects = isAdmin
    ? subjects
    : Array.isArray(allowedSubjects)
      ? subjects.filter((s) => allowedSubjects.includes(s.id))
      : validSubjects;

  return (
    <header className="fixed top-0 right-0 left-0 z-50 w-full border-b border-amber-400/30 bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] shadow-md backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 lg:px-8">
        {/* বাম পাশ: ব্র্যান্ড নাম ও নিচে স্মার্ট পোর্টালের পাশে শ্রেণি ব্যাজ */}
        <div className="flex min-w-0 shrink items-center gap-2.5">
          <div className="min-w-0 text-left">
            <MedhaPulseLogo
              subtitle="স্মার্ট লার্নিং পোর্টাল"
              userClass={!isAdmin ? "" : ""}
              onClick={onResetAll}
            />
          </div>
        </div>

        {/* ডান পাশ: ডেস্কটপ ও ট্যাবলেট বাটনসমূহ */}
        <div className="hidden shrink-0 items-center gap-2 md:flex lg:gap-2.5">
          <button
            type="button"
            onClick={onOpenPayment}
            className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-3 py-2 text-xs font-black whitespace-nowrap text-[#000080] shadow-xs transition hover:from-red-600 hover:to-red-700 hover:text-yellow-300 lg:px-3.5 lg:text-sm"
          >
            💎 প্রিমিয়াম কোর্স
          </button>

          <button
            type="button"
            onClick={() => navigate("/results")}
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold whitespace-nowrap text-white transition hover:bg-white/20 lg:px-3.5 lg:text-sm"
          >
            📊 ফলাফল ও উত্তরপত্র
          </button>

          {/* বিষয় তালিকা ড্রপডাউন */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setSubjectDropdownOpen((prev) => !prev);
                setThreeDotOpen(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold whitespace-nowrap text-white transition hover:bg-white/20 lg:px-3.5 lg:text-sm"
            >
              <span>📚 বিষয় তালিকা</span>
              <span className="text-[10px] text-amber-300">▼</span>
            </button>

            {subjectDropdownOpen && (
              <div className="absolute right-0 z-50 mt-2 w-76 overflow-hidden rounded-lg border-2 border-b-4 border-[#000080] border-b-red-600 bg-white text-left shadow-[0_22px_50px_-10px_rgba(0,0,128,0.45)] sm:w-84">
                <div className="flex h-1.5 w-full">
                  <div className="flex-1 bg-red-600" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-orange-500" />
                </div>

                <div className="flex items-center justify-between border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] via-blue-900 to-red-800 px-4 py-2.5">
                  <span className="text-sm font-black text-white">
                    বিষয় নির্বাচন করুন
                  </span>
                  <span className="bg-orange-500 px-2.5 py-0.5 text-xs font-black text-white">
                    {permittedSubjects.length}টি
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setSubjectDropdownOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 border-b-2 border-blue-100 bg-yellow-50 px-4 py-2.5 text-xs font-black text-[#000080] transition hover:bg-orange-500 hover:text-white sm:text-sm"
                >
                  <span>🏠</span>
                  <span>সকল বিষয়ের মূল পাতা</span>
                </button>

                <div className="max-h-[60vh] divide-y divide-blue-100 overflow-y-auto pb-3">
                  {permittedSubjects.length === 0 ? (
                    <div className="p-6 text-center text-xs font-bold text-slate-500">
                      এখনো কোনো বিষয়ের অ্যাক্সেস দেওয়া হয়নি।
                    </div>
                  ) : (
                    permittedSubjects.map((sub) => {
                      const isActive = selectedSubject?.id === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            onSelectSubject(sub);
                            setSubjectDropdownOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition ${
                            isActive
                              ? "border-l-4 border-l-red-600 bg-yellow-50"
                              : "bg-white hover:bg-blue-50"
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#000080] text-xs font-black text-yellow-300">
                              {sub.badge ||
                                (sub.title || "S").charAt(0).toUpperCase()}
                            </span>
                            <span className="truncate text-sm font-extrabold text-[#000080]">
                              {sub.title}
                            </span>
                          </div>
                          <span className="text-xs font-black text-[#000080]">
                            ▶
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate("/books")}
            className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-3 py-2 text-xs font-semibold whitespace-nowrap text-emerald-200 transition hover:bg-emerald-500/30 lg:px-3.5 lg:text-sm"
          >
            📖 বই ও গাইড
          </button>

          <QuizNotificationBell
            validQuizBanks={allowedQuizBanksForNotif}
            subjectPdfs={allowedPdfsForNotif}
            subjects={validSubjects}
            onSelectQuiz={(sub, qb) => {
              if (sub) onSelectSubject(sub);
              onStartQuizBank(qb);
            }}
            onSelectPdfSubject={(sub) => onSelectSubject(sub)}
          />

          {/* থ্রি-ডট (⋮) মেনু: লিডারবোর্ড, প্রোফাইল ও লগআউট */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setThreeDotOpen((prev) => !prev);
                setSubjectDropdownOpen(false);
              }}
              title="আরও অপশন"
              aria-label="আরও অপশন"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/12 text-lg font-black text-amber-300 transition hover:bg-amber-400 hover:text-[#000080]"
            >
              ⋮
            </button>

            {threeDotOpen && (
              <div className="absolute right-0 z-50 mt-2 w-56 divide-y divide-slate-100 overflow-hidden border-2 border-b-4 border-[#000080] border-b-red-600 bg-white text-left shadow-2xl">
                <div className="flex h-1 w-full">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-red-600" />
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setThreeDotOpen(false);
                      navigate("/admin");
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-black text-emerald-800 transition-all hover:translate-x-1 hover:bg-emerald-50"
                  >
                    <span>⚙️</span>
                    <span>অ্যাডমিন প্যানেল</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setThreeDotOpen(false);
                    navigate("/leaderboard");
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-3 text-xs font-black text-[#000080] transition-all hover:translate-x-1 hover:bg-amber-50"
                >
                  <span>🏆</span>
                  <span>লিডারবোর্ড র‍্যাঙ্কিং</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setThreeDotOpen(false);
                    navigate(isAdmin ? "/admin/profile" : "/profile");
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-3 text-xs font-black text-[#000080] transition-all hover:translate-x-1 hover:bg-blue-50"
                >
                  <span>👤</span>
                  <span>আমার প্রোফাইল</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setThreeDotOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 bg-red-50 px-4 py-3 text-xs font-black text-red-700 transition hover:bg-red-600 hover:text-white"
                >
                  <span>⏻</span>
                  <span>লগআউট করুন</span>
                </button>
              </div>
            )}
          </div>
        </div>
        {/* মোবাইল স্ক্রিনে নোটিফিকেশন বেল ও থ্রি-লাইন বাটন */}
        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <QuizNotificationBell
            validQuizBanks={allowedQuizBanksForNotif}
            subjectPdfs={allowedPdfsForNotif}
            subjects={validSubjects}
            onSelectQuiz={(sub, qb) => {
              if (sub) onSelectSubject(sub);
              onStartQuizBank(qb);
            }}
            onSelectPdfSubject={(sub) => onSelectSubject(sub)}
          />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="মেনু খুলুন"
            className="rounded-xl border border-white/15 bg-white/10 p-2 font-black text-amber-300 transition hover:bg-white/20"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* মোবাইল ড্রপডাউন মেনু তালিকা */}
      {mobileMenuOpen && (
        <div className="space-y-2 border-t border-white/15 bg-[#000066] px-4 pt-3 pb-4 text-left shadow-xl md:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPayment();
            }}
            className="flex w-full items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-3 text-left text-sm font-black text-[#000080]"
          >
            <span>💎</span>
            <span>প্রিমিয়াম কোর্স কিনুন</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/admin");
              }}
              className="flex w-full items-center gap-2.5 rounded-xl bg-emerald-500/20 px-4 py-2.5 text-left text-sm font-semibold text-emerald-300"
            >
              <span>⚙️</span>
              <span>অ্যাডমিন প্যানেল</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/results");
            }}
            className="flex w-full items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-white/15"
          >
            <span>📊</span>
            <span>ফলাফল ও উত্তরপত্র</span>
          </button>

          {/* মোবাইল বিষয় তালিকা ড্রপডাউন */}
          <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/5">
            <button
              type="button"
              onClick={() => setMobileSubjectDropdownOpen((prev) => !prev)}
              className="flex w-full items-center justify-between bg-white/10 px-4 py-3 text-left text-sm font-bold text-white transition hover:bg-white/15"
            >
              <span>📚 বিষয় তালিকা</span>
              <span className="text-xs text-amber-300">
                {mobileSubjectDropdownOpen ? "▲" : "▼"}
              </span>
            </button>

            {mobileSubjectDropdownOpen && (
              <div className="max-h-60 space-y-1.5 overflow-y-auto border-t border-white/15 bg-[#000055] px-2.5 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setMobileSubjectDropdownOpen(false);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-emerald-600/25 px-3 py-2 text-left text-xs font-extrabold text-amber-300"
                >
                  🏠 সকল বিষয়ের মূল পাতা
                </button>

                {validSubjects.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      onSelectSubject(sub);
                      setMobileSubjectDropdownOpen(false);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs font-bold transition ${
                      selectedSubject?.id === sub.id
                        ? "bg-amber-400 font-black text-gray-950"
                        : "bg-white/5 text-slate-100 hover:bg-white/15"
                    }`}
                  >
                    {sub.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/books");
            }}
            className="flex w-full items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-white/15"
          >
            <span>📖</span>
            <span>পাঠ্যবই ও গাইড বই</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/leaderboard");
            }}
            className="flex w-full items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left text-sm font-semibold text-yellow-300 transition hover:bg-white/15"
          >
            <span>🏆</span>
            <span>লিডারবোর্ড র‍্যাঙ্কিং</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate(isAdmin ? "/admin/profile" : "/profile");
            }}
            className="flex w-full items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-white/15"
          >
            <span>👤</span>
            <span>আমার প্রোফাইল</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onLogout();
            }}
            className="mt-2 w-full rounded-xl bg-red-600 py-2.5 text-sm font-black text-white"
          >
            ⏻ লগআউট
          </button>
        </div>
      )}
    </header>
  );
}
