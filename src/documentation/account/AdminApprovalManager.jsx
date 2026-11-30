import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminApprovalManager({
  students = [],
  onToggleApproval,
  onOpenProfile,
  onLogout,
}) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | approved | pending

  const approvedCount = students.filter((s) => s.isApproved !== false).length;
  const pendingCount = students.filter((s) => s.isApproved === false).length;

  const filteredStudents = students.filter((st) => {
    const isApproved = st.isApproved !== false;
    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "approved" && isApproved) ||
      (statusFilter === "pending" && !isApproved);

    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      (st.name || st.fullName || "").toLowerCase().includes(q) ||
      (st.studentClass || "").toLowerCase().includes(q) ||
      String(st.rollNumber || st.roll || "")
        .toLowerCase()
        .includes(q) ||
      String(st.phone || "")
        .toLowerCase()
        .includes(q);

    return matchStatus && matchSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-left">
      {/* ১. স্মার্ট 3D নেভবার */}
      {/* ১. স্মার্ট 3D নেভবার (তীর চিহ্ন ছাড়া প্রিমিয়াম হোভার বাটনসহ) */}
      <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#000066] via-[#000080] to-[#0a1960] border-b-2 border-yellow-400 shadow-lg text-white">
        <div className="w-full h-1 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-red-600" />
        </div>

        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* বামপাশে গোল ভেক্টর একাডেমিক ক্যাপ লোগো ও ছোট রাউন্ডেড ADMIN ব্যাজ */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-300 to-amber-500 text-[#000080] border-2 border-white !rounded-full flex items-center justify-center shrink-0 shadow-md">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-xl font-black tracking-tight text-white leading-none">
                  একাডেমিক-সমাধান
                </span>
                <span className="bg-red-600 text-yellow-300 border border-yellow-300/70 !rounded-full text-[9px] font-black px-2 py-0.5 tracking-widest uppercase leading-none shadow-xs">
                  ADMIN
                </span>
              </div>
              <span className="block text-[10px] sm:text-xs font-semibold text-amber-200/90 mt-1">
                শিক্ষার্থী অনুমোদন ও এক্সেস নিয়ন্ত্রণ
              </span>
            </div>
          </div>

          {/* ডানপাশে স্মার্ট হোভার বাটনসমূহ (কোনো তীর চিহ্ন ছাড়া) */}
          <div className="flex items-center flex-wrap gap-2 sm:gap-2.5">
            {/* ড্যাশবোর্ড বাটন (গ্রিড আইকন + স্মার্ট হোভার) */}
            <button
              type="button"
              onClick={() => navigate("/admin")}
              className="group inline-flex items-center gap-2 bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-yellow-300 border-b-2 border-red-600 hover:border-yellow-300 text-xs sm:text-sm font-black px-4 py-2 shadow-sm hover:shadow-[0_8px_20px_-4px_rgba(250,204,21,0.5)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="w-4 h-4 group-hover:scale-110 transition-transform"
              >
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              <span>ড্যাশবোর্ড</span>
            </button>

            {/* প্রোফাইল বাটন */}
            {onOpenProfile && (
              <button
                type="button"
                onClick={onOpenProfile}
                title="অ্যাডমিন প্রোফাইল"
                className="group w-9 h-9 sm:w-10 sm:h-10 bg-white/10 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border-2 border-white/25 hover:border-white !rounded-full flex items-center justify-center shadow-sm hover:shadow-[0_8px_20px_-4px_rgba(250,204,21,0.45)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-5 h-5 group-hover:scale-110 transition-transform"
                >
                  <path
                    fillRule="evenodd"
                    d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}

            {/* স্টুডেন্ট ভিউ বাটন */}
            <button
              type="button"
              onClick={() => navigate("/quiz")}
              className="group inline-flex items-center gap-1.5 bg-white/10 hover:bg-emerald-500 text-white border border-white/25 hover:border-emerald-300 !rounded-xl text-xs sm:text-sm font-extrabold px-3.5 py-2 shadow-sm hover:shadow-[0_8px_20px_-4px_rgba(16,185,129,0.5)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="w-4 h-4 text-amber-300 group-hover:text-white group-hover:scale-110 transition-transform"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>স্টুডেন্ট ভিউ</span>
            </button>

            {/* লগআউট বাটন (Power Off আইকন + স্মার্ট হোভার) */}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="লগআউট"
                aria-label="লগআউট"
                className="group w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-amber-400 to-orange-500 hover:from-red-600 hover:to-rose-700 text-gray-950 hover:text-white border-2 border-white/40 hover:border-white !rounded-full flex items-center justify-center shadow-md hover:shadow-[0_8px_20px_-4px_rgba(239,68,68,0.55)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4.5 h-4.5 group-hover:rotate-12 transition-transform"
                >
                  <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                  <line x1="12" y1="2" x2="12" y2="12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ২. মূল কন্টেন্ট অংশ */}
      <main className="max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-6 space-y-5">
        {/* পরিসংখ্যান ও সার্চ বার */}
        <div className="bg-white border-2 border-[#000080]/20 border-t-4 border-t-[#000080] p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`px-3.5 py-2 text-xs font-black border-b-2 cursor-pointer transition ${
                statusFilter === "all"
                  ? "bg-[#000080] text-yellow-300 border-red-600"
                  : "bg-slate-100 text-[#000080] border-slate-300 hover:bg-blue-50"
              }`}
            >
              সব শিক্ষার্থী ({students.length})
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter("approved")}
              className={`px-3.5 py-2 text-xs font-black border-b-2 cursor-pointer transition ${
                statusFilter === "approved"
                  ? "bg-emerald-600 text-white border-yellow-400"
                  : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
              }`}
            >
              ✓ অনুমোদিত ({approvedCount})
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter("pending")}
              className={`px-3.5 py-2 text-xs font-black border-b-2 cursor-pointer transition ${
                statusFilter === "pending"
                  ? "bg-red-600 text-yellow-300 border-yellow-400"
                  : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
              }`}
            >
              ⏳ এক্সেস বন্ধ / অপেক্ষমাণ ({pendingCount})
            </button>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম, শ্রেণি, রোল বা ফোন নম্বর দিয়ে খুঁজুন..."
            className="w-full md:w-72 bg-slate-50 border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none"
          />
        </div>

        {/* ৩. 3D শিক্ষার্থী কার্ড গ্রিড */}
        {filteredStudents.length === 0 ? (
          <div className="bg-white border-2 border-slate-200 p-10 text-center text-sm font-bold text-slate-500">
            কোনো শিক্ষার্থী পাওয়া যায়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {filteredStudents.map((st, idx) => {
              const isApproved = st.isApproved !== false;
              const displayName =
                st.name ||
                st.fullName ||
                st.displayName ||
                "নাম যুক্ত করা হয়নি";
              const displayRoll = st.rollNumber || st.roll;

              return (
                <div
                  key={st.id}
                  className={`group relative overflow-hidden bg-white border-2 border-b-4 transition-all duration-200 shadow-sm hover:shadow-md ${
                    isApproved
                      ? "border-[#000080]/20 hover:border-[#000080] border-b-[#000080]"
                      : "border-red-200 hover:border-red-500 border-b-red-600 bg-red-50/20"
                  }`}
                >
                  {/* ওপরে ৩ রঙের (Navy-Yellow-Red) 3D অ্যাকসেন্ট স্ট্রিপ */}
                  <div className="w-full h-1 flex">
                    <div className="flex-1 bg-[#000080]" />
                    <div className="flex-1 bg-yellow-400" />
                    <div className="flex-1 bg-red-600" />
                  </div>

                  <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <span className="w-9 h-9 bg-[#000080] text-yellow-300 border-b-2 border-red-600 font-black text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base sm:text-lg font-black text-[#000080] truncate">
                            {displayName}
                          </h3>
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 border ${
                              isApproved
                                ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                : "bg-red-100 text-red-700 border-red-300"
                            }`}
                          >
                            {isApproved ? "✓ অনুমোদিত" : "✕ এক্সেস বন্ধ"}
                          </span>
                        </div>

                        <p className="text-xs font-bold text-slate-600 mt-1">
                          {st.studentClass || "শ্রেণি নেই"}
                          {displayRoll ? ` • রোল: ${displayRoll}` : ""}
                        </p>

                        {st.phone && (
                          <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                            📞 {st.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* এক্সেস অনুমোদন / বন্ধ করার 3D বাটন */}
                    <button
                      type="button"
                      onClick={() => onToggleApproval(st)}
                      className={`px-3.5 sm:px-4 py-2 text-xs font-black border-b-2 shadow-xs cursor-pointer transition-all shrink-0 ${
                        isApproved
                          ? "bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 border-b-red-600"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white border-b-yellow-300"
                      }`}
                    >
                      {isApproved ? "এক্সেস বন্ধ করুন" : "✓ অনুমোদন দিন"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
