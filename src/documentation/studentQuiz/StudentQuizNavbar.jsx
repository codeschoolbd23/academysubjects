import { useState } from "react";
import { useNavigate } from "react-router-dom";
import QuizNotificationBell from "../quize/QuizNotificationBell";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";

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
    <header className="fixed top-0 left-0 right-0 z-50 w-full bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2">
        {/* বাম পাশ: ব্র্যান্ড নাম ও নিচে স্মার্ট পোর্টালের পাশে শ্রেণি ব্যাজ */}
        <div className="flex items-center gap-2.5 min-w-0 shrink">
          <div className="text-left min-w-0">
            <MedhaPulseLogo
              subtitle="স্মার্ট লার্নিং পোর্টাল"
              userClass={!isAdmin ? userClass : ""}
              onClick={onResetAll}
            />
          </div>
        </div>

        {/* ডান পাশ: ডেস্কটপ ও ট্যাবলেট বাটনসমূহ */}
        <div className="hidden md:flex items-center gap-2 lg:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPayment}
            className="inline-flex items-center gap-1 text-xs lg:text-sm bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-red-600 hover:to-red-700 text-[#000080] hover:text-yellow-300 font-black px-3 lg:px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap shadow-xs"
          >
            💎 প্রিমিয়াম কোর্স
          </button>

          <button
            type="button"
            onClick={() => navigate("/results")}
            className="inline-flex items-center gap-1 text-xs lg:text-sm bg-white/10 hover:bg-white/20 text-white border border-white/15 font-semibold px-3 lg:px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap"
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
              className="inline-flex items-center gap-1 text-xs lg:text-sm bg-white/10 hover:bg-white/20 text-white border border-white/15 font-semibold px-3 lg:px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap"
            >
              <span>📚 বিষয় তালিকা</span>
              <span className="text-[10px] text-amber-300">▼</span>
            </button>

            {subjectDropdownOpen && (
              <div className="absolute right-0 mt-2 w-76 sm:w-84 bg-white rounded-none border-2 border-[#000080] border-b-4 border-b-red-600 shadow-[0_22px_50px_-10px_rgba(0,0,128,0.45)] z-50 overflow-hidden text-left">
                <div className="w-full h-1.5 flex">
                  <div className="flex-1 bg-red-600" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-orange-500" />
                </div>

                <div className="bg-linear-to-r from-[#000080] via-blue-900 to-red-800 px-4 py-2.5 flex items-center justify-between border-b-2 border-yellow-400">
                  <span className="text-white font-black text-sm">
                    বিষয় নির্বাচন করুন
                  </span>
                  <span className="bg-orange-500 text-white text-xs font-black px-2.5 py-0.5">
                    {permittedSubjects.length}টি
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setSubjectDropdownOpen(false);
                  }}
                  className="w-full px-4 py-2.5 bg-yellow-50 hover:bg-orange-500 text-[#000080] hover:text-white border-b-2 border-blue-100 flex items-center gap-2.5 text-xs sm:text-sm font-black transition cursor-pointer"
                >
                  <span>🏠</span>
                  <span>সকল বিষয়ের মূল পাতা</span>
                </button>

                <div className="max-h-[60vh] overflow-y-auto divide-y divide-blue-100 pb-3">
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
                          className={`w-full px-4 py-3 flex items-center justify-between gap-3 transition cursor-pointer text-left ${
                            isActive
                              ? "bg-yellow-50 border-l-4 border-l-red-600"
                              : "bg-white hover:bg-blue-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className="w-8 h-8 bg-[#000080] text-yellow-300 font-black text-xs flex items-center justify-center shrink-0">
                              {sub.badge ||
                                (sub.title || "S").charAt(0).toUpperCase()}
                            </span>
                            <span className="text-sm font-extrabold text-[#000080] truncate">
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
            className="inline-flex items-center gap-1 text-xs lg:text-sm bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 font-semibold px-3 lg:px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap"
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
              className="w-9 h-9 bg-white/12 hover:bg-amber-400 border border-white/25 text-amber-300 hover:text-[#000080] rounded-full flex items-center justify-center font-black text-lg transition cursor-pointer shrink-0"
            >
              ⋮
            </button>

            {threeDotOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl z-50 overflow-hidden text-left divide-y divide-slate-100">
                <div className="w-full h-1 flex">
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
                    className="w-full px-4 py-2.5 hover:bg-emerald-50 text-emerald-800 text-xs font-black flex items-center gap-2.5 transition-all hover:translate-x-1 cursor-pointer"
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
                  className="w-full px-4 py-3 hover:bg-amber-50 text-[#000080] text-xs font-black flex items-center gap-2.5 transition-all hover:translate-x-1 cursor-pointer"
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
                  className="w-full px-4 py-3 hover:bg-blue-50 text-[#000080] text-xs font-black flex items-center gap-2.5 transition-all hover:translate-x-1 cursor-pointer"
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
                  className="w-full px-4 py-3 bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-black flex items-center gap-2.5 transition cursor-pointer"
                >
                  <span>⏻</span>
                  <span>লগআউট করুন</span>
                </button>
              </div>
            )}
          </div>
        </div>
        {/* মোবাইল স্ক্রিনে নোটিফিকেশন বেল ও থ্রি-লাইন বাটন */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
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
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 border border-white/15 font-black transition cursor-pointer"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* মোবাইল ড্রপডাউন মেনু তালিকা */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#000066] border-t border-white/15 px-4 pt-3 pb-4 space-y-2 shadow-xl text-left">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPayment();
            }}
            className="w-full text-left flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 text-[#000080] font-black text-sm cursor-pointer"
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
              className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-semibold text-sm cursor-pointer"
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
            className="w-full text-left flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition cursor-pointer"
          >
            <span>📊</span>
            <span>ফলাফল ও উত্তরপত্র</span>
          </button>

          {/* মোবাইল বিষয় তালিকা ড্রপডাউন */}
          <div className="bg-white/5 rounded-2xl overflow-hidden border border-white/15">
            <button
              type="button"
              onClick={() => setMobileSubjectDropdownOpen((prev) => !prev)}
              className="w-full text-left flex items-center justify-between px-4 py-3 bg-white/10 hover:bg-white/15 text-white font-bold text-sm transition cursor-pointer"
            >
              <span>📚 বিষয় তালিকা</span>
              <span className="text-amber-300 text-xs">
                {mobileSubjectDropdownOpen ? "▲" : "▼"}
              </span>
            </button>

            {mobileSubjectDropdownOpen && (
              <div className="bg-[#000055] border-t border-white/15 px-2.5 py-2.5 space-y-1.5 max-h-60 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setMobileSubjectDropdownOpen(false);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 bg-emerald-600/25 text-amber-300 text-xs font-extrabold cursor-pointer"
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
                    className={`w-full text-left px-3 py-2 text-xs font-bold transition cursor-pointer ${
                      selectedSubject?.id === sub.id
                        ? "bg-amber-400 text-gray-950 font-black"
                        : "bg-white/5 hover:bg-white/15 text-slate-100"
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
            className="w-full text-left flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition cursor-pointer"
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
            className="w-full text-left flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-yellow-300 font-semibold text-sm transition cursor-pointer"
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
            className="w-full text-left flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition cursor-pointer"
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
            className="w-full py-2.5 rounded-xl bg-red-600 text-white font-black text-sm mt-2 cursor-pointer"
          >
            ⏻ লগআউট
          </button>
        </div>
      )}
    </header>
  );
}
