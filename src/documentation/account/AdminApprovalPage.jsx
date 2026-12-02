import { useState, useEffect } from "react";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import AdminApprovalHeader from "../header/AdminApprovalHeader";
import Footer from "../footer/Footer";

export default function AdminApprovalPage() {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((u) => u.email !== ADMIN_EMAIL);

      list.sort(
        (a, b) => Number(Boolean(a.isApproved)) - Number(Boolean(b.isApproved)),
      );
      setStudents(list);
    });
    return () => unsubscribe();
  }, []);

  const handleToggleApproval = async (studentId, currentStatus) => {
    setUpdatingId(studentId);
    try {
      await updateDoc(doc(db, "users", studentId), {
        isApproved: !currentStatus,
      });
    } catch (err) {
      alert("অনুমোদন পরিবর্তন করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setUpdatingId("");
    }
  };

  const approvedCount = students.filter((s) => Boolean(s.isApproved)).length;
  const pendingCount = students.filter((s) => !s.isApproved).length;

  const filteredStudents = students.filter((st) => {
    const isApproved = Boolean(st.isApproved);
    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "approved" && isApproved) ||
      (statusFilter === "pending" && !isApproved);

    const name = (st.name || st.fullName || "").toLowerCase();
    const roll = String(st.rollNumber || st.roll || "").toLowerCase();
    const cls = (st.studentClass || "").toLowerCase();
    const contact = String(st.email || st.phone || "").toLowerCase();
    const term = searchTerm.toLowerCase();

    return (
      matchStatus &&
      (name.includes(term) ||
        roll.includes(term) ||
        cls.includes(term) ||
        contact.includes(term))
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-left">
      <AdminApprovalHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-6 space-y-5">
        <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-[#000080] shadow-md overflow-hidden">
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-yellow-400" />
            <div className="flex-1 bg-red-600" />
          </div>

          <div className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b-2 border-blue-100 pb-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-linear-to-br from-[#000080] to-indigo-900 text-yellow-300 border-b-3 border-red-600 flex items-center justify-center shrink-0 shadow-sm">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    className="w-5 h-5"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-black text-[#000080]">
                      শিক্ষার্থী অনুমোদন ও এক্সেস নিয়ন্ত্রণ
                    </h2>
                    {pendingCount > 0 && (
                      <span className="bg-red-600 text-yellow-300 text-xs font-black px-2.5 py-0.5 border-b-2 border-yellow-400 animate-pulse">
                        {pendingCount} জন অপেক্ষমাণ
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    শুধুমাত্র অনুমোদিত (Approved) শিক্ষার্থীরাই কুইজ, ভিডিও ও
                    PDF কন্টেন্ট দেখতে পারবে।
                  </p>
                </div>
              </div>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="নাম, রোল, শ্রেণি বা মোবাইল খুঁজুন..."
                className="w-full md:w-72 bg-slate-50 border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none transition-colors"
              />
            </div>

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
                ⏳ অপেক্ষমাণ ({pendingCount})
              </button>
            </div>
          </div>
        </div>
        {filteredStudents.length === 0 ? (
          <div className="bg-white border-2 border-slate-200 p-10 text-center text-sm font-bold text-slate-500">
            কোনো শিক্ষার্থী পাওয়া যায়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredStudents.map((st, idx) => {
              const isApproved = Boolean(st.isApproved);
              return (
                <div
                  key={st.id}
                  className={`group relative overflow-hidden bg-white border-2 border-b-4 transition-all duration-200 shadow-sm hover:shadow-md ${
                    isApproved
                      ? "border-[#000080]/20 hover:border-[#000080] border-b-[#000080]"
                      : "border-amber-300 hover:border-red-500 border-b-red-600 bg-amber-50/30"
                  }`}
                >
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
                          <h3 className="font-black text-base text-[#000080] truncate">
                            {st.name || st.fullName || "নামহীন শিক্ষার্থী"}
                          </h3>
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 border ${
                              isApproved
                                ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                : "bg-amber-100 text-amber-900 border-amber-300"
                            }`}
                          >
                            {isApproved ? "✓ অনুমোদিত" : "⏳ অপেক্ষমাণ"}
                          </span>
                        </div>

                        <p className="text-xs font-bold text-slate-600 mt-1">
                          {st.studentClass || "শ্রেণি নেই"}{" "}
                          {st.rollNumber || st.roll
                            ? `• রোল: ${st.rollNumber || st.roll}`
                            : ""}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-400 truncate mt-0.5">
                          {st.email || st.phone || ""}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={updatingId === st.id}
                      onClick={() => handleToggleApproval(st.id, isApproved)}
                      className={`text-xs font-black px-3.5 py-2 border-b-2 shadow-2xs transition-all cursor-pointer shrink-0 ${
                        isApproved
                          ? "bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 border-b-red-600"
                          : "bg-linear-to-r from-[#000080] to-indigo-800 hover:from-emerald-600 hover:to-emerald-700 text-yellow-300 hover:text-white border-b-yellow-400"
                      }`}
                    >
                      {updatingId === st.id
                        ? "..."
                        : isApproved
                          ? "এক্সেস বন্ধ করুন"
                          : "✓ অনুমতি দিন"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
