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
    <div className="flex min-h-screen flex-col bg-slate-50 text-left font-sans">
      <AdminApprovalHeader />

      <main className="mx-auto max-w-7xl px-3 pt-16 pb-6 sm:px-6 sm:pt-20">
        <div className="overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-[#000080] bg-white shadow-md">
          <div className="flex h-1.5 w-full">
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-yellow-400" />
            <div className="flex-1 bg-red-600" />
          </div>

          <div className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-3 border-b-2 border-blue-100 pb-4 md:flex-row md:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-3 border-red-600 bg-linear-to-br from-[#000080] to-indigo-900 text-yellow-300 shadow-sm">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    className="h-5 w-5"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-black text-[#000080] sm:text-xl">
                      শিক্ষার্থী অনুমোদন ও এক্সেস নিয়ন্ত্রণ
                    </h2>
                    {pendingCount > 0 && (
                      <span className="animate-pulse border-b-2 border-yellow-400 bg-red-600 px-2.5 py-0.5 text-xs font-black text-yellow-300">
                        {pendingCount} জন অপেক্ষমাণ
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    শুধুমাত্র অনুমোদিত (Approved) শিক্ষার্থীরাই কুইজ, ভিডিও ও PDF
                    কন্টেন্ট দেখতে পারবে।
                  </p>
                </div>
              </div>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="নাম, রোল, শ্রেণি বা মোবাইল খুঁজুন..."
                className="w-full border-2 border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#000080] transition-colors focus:border-[#000080] focus:outline-none sm:text-sm md:w-72"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`border-b-2 px-3.5 py-2 text-xs font-black transition ${
                  statusFilter === "all"
                    ? "border-red-600 bg-[#000080] text-yellow-300"
                    : "border-slate-300 bg-slate-100 text-[#000080] hover:bg-blue-50"
                }`}
              >
                সব শিক্ষার্থী ({students.length})
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("approved")}
                className={`border-b-2 px-3.5 py-2 text-xs font-black transition ${
                  statusFilter === "approved"
                    ? "border-yellow-400 bg-emerald-600 text-white"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                }`}
              >
                ✓ অনুমোদিত ({approvedCount})
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("pending")}
                className={`border-b-2 px-3.5 py-2 text-xs font-black transition ${
                  statusFilter === "pending"
                    ? "border-yellow-400 bg-red-600 text-yellow-300"
                    : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                }`}
              >
                ⏳ অপেক্ষমাণ ({pendingCount})
              </button>
            </div>
          </div>
        </div>
        {filteredStudents.length === 0 ? (
          <div className="border-2 border-slate-200 bg-white p-10 text-center text-sm font-bold text-slate-500">
            কোনো শিক্ষার্থী পাওয়া যায়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredStudents.map((st, idx) => {
              const isApproved = Boolean(st.isApproved);
              return (
                <div
                  key={st.id}
                  className={`group relative overflow-hidden border-2 border-b-4 bg-white shadow-sm transition-all duration-200 hover:shadow-md ${
                    isApproved
                      ? "border-[#000080]/20 border-b-[#000080] hover:border-[#000080]"
                      : "border-amber-300 border-b-red-600 bg-amber-50/30 hover:border-red-500"
                  }`}
                >
                  <div className="flex h-1 w-full">
                    <div className="flex-1 bg-[#000080]" />
                    <div className="flex-1 bg-yellow-400" />
                    <div className="flex-1 bg-red-600" />
                  </div>

                  <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center border-b-2 border-red-600 bg-[#000080] text-xs font-black text-yellow-300">
                        {idx + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-base font-black text-[#000080]">
                            {st.name || st.fullName || "নামহীন শিক্ষার্থী"}
                          </h3>
                          <span
                            className={`border px-2 py-0.5 text-[10px] font-black ${
                              isApproved
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                : "border-amber-300 bg-amber-100 text-amber-900"
                            }`}
                          >
                            {isApproved ? "✓ অনুমোদিত" : "⏳ অপেক্ষমাণ"}
                          </span>
                        </div>

                        <p className="mt-1 text-xs font-bold text-slate-600">
                          {st.studentClass || "শ্রেণি নেই"}{" "}
                          {st.rollNumber || st.roll
                            ? `• রোল: ${st.rollNumber || st.roll}`
                            : ""}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-400">
                          {st.email || st.phone || ""}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={updatingId === st.id}
                      onClick={() => handleToggleApproval(st.id, isApproved)}
                      className={`shrink-0 border-b-2 px-3.5 py-2 text-xs font-black shadow-2xs transition-all ${
                        isApproved
                          ? "border border-red-200 border-b-red-600 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white"
                          : "border-b-yellow-400 bg-linear-to-r from-[#000080] to-indigo-800 text-yellow-300 hover:from-emerald-600 hover:to-emerald-700 hover:text-white"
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
