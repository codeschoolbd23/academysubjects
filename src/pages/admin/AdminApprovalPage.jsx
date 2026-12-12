import AdminNavbar from "../../components/shared/AdminNavbar";
import { useState, useEffect } from "react";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import AdminApprovalHeader from "../../components/shared/AdminApprovalHeader";
import Footer from "../../components/shared/Footer";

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
    <div className="flex min-h-screen flex-col text-left font-sans bg-transparent">
      <AdminApprovalHeader />

      <main className="max-w-full w-full sm: m-0 p-0.5 pt-[60px] bg-transparent">
        <div className="overflow-hidden border-2 -4  -[#000080] shadow-md bg-transparent">
          <div className="flex h-1.5 w-full bg-transparent">
            <div className="flex-1  bg-transparent" />
            <div className="flex-1  bg-transparent" />
            <div className="flex-1  bg-transparent" />
          </div>

          <div className="space-y-1.5 p-2 sm:p-2.5 bg-transparent">
            <div className="flex flex-col justify-between gap-1.5 pb-4 md:flex-row md:items-center bg-transparent">
              <div className="flex items-center gap-1.5.5 bg-transparent">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-linear- ]  shadow-sm bg-transparent">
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
                  <div className="flex flex-wrap items-center gap-2 bg-transparent">
                    <h2 className="text-lg font-black  sm:text-xl">
                      শিক্ষার্থী অনুমোদন ও এক্সেস নিয়ন্ত্রণ
                    </h2>
                  <button
                    type="button"
                    onClick={() => navigate("/admin/students")}
                    className="!rounded-full inline-flex h-8 items-center gap-1.5 px-3.5 text-xs font-black uppercase"
                  >
                    👥 শিক্ষার্থী
                  </button>
                    {pendingCount > 0 && (
                      <span className="animate-pulse  px-2.5 py-0.5 text-xs font-black ">
                        {pendingCount} জন অপেক্ষমাণ
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-medium ">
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
                className="w-full border-2   px-3.5 py-2 text-xs font-bold  transition-colors  focus:outline-none sm:text-sm md:w-72"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 bg-transparent">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`-2 px-3.5 py-2 text-xs font-black transition ${
                  statusFilter === "all"
                    ? "   border   "
                    : "   "
                }`}
              >
                সব শিক্ষার্থী ({students.length})
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("approved")}
                className={`-2 px-3.5 py-2 text-xs font-black transition ${
                  statusFilter === "approved"
                    ? "  "
                    : "   "
                }`}
              >
                ✓ অনুমোদিত ({approvedCount})
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("pending")}
                className={`-2 px-3.5 py-2 text-xs font-black transition ${
                  statusFilter === "pending"
                    ? "  "
                    : "   "
                }`}
              >
                ⏳ অপেক্ষমাণ ({pendingCount})
              </button>
            </div>
          </div>
        </div>
        {filteredStudents.length === 0 ? (
          <div className="border-2  p-2.5 text-center text-sm font-bold  bg-transparent">
            কোনো শিক্ষার্থী পাওয়া যায়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2 bg-transparent">
            {filteredStudents.map((st, idx) => {
              const isApproved = Boolean(st.isApproved);
              return (
                <div
                  key={st.id}
                  className={`group relative overflow-hidden border-2 -4  shadow-sm transition-all duration-200 hover:shadow-md ${
                    isApproved
                      ? " -[#000080] "
                      : "-red-600  "
                  }`}
                >
                  <div className="flex h-1 w-full bg-transparent">
                    <div className="flex-1  bg-transparent" />
                    <div className="flex-1  bg-transparent" />
                    <div className="flex-1  bg-transparent" />
                  </div>

                  <div className="flex items-center justify-between gap-1.5 p-2 sm:p-2 bg-transparent">
                    <div className="flex min-w-0 flex-1 items-start gap-1.5 bg-transparent">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center  text-xs font-black ">
                        {idx + 1}
                      </span>

                      <div className="min-w-0 flex-1 bg-transparent">
                        <div className="flex flex-wrap items-center gap-2 bg-transparent">
                          <h3 className="truncate text-base font-black ">
                            {st.name || st.fullName || "নামহীন শিক্ষার্থী"}
                          </h3>
                          <span
                            className={`border px-2 py-0.5 text-[10px] font-black ${
                              isApproved
                                ? "  "
                                : "  "
                            }`}
                          >
                            {isApproved ? "✓ অনুমোদিত" : "⏳ অপেক্ষমাণ"}
                          </span>
                        </div>

                        <p className="mt-1 text-xs font-bold ">
                          {st.studentClass || "শ্রেণি নেই"}{" "}
                          {st.rollNumber || st.roll
                            ? `• রোল: ${st.rollNumber || st.roll}`
                            : ""}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] font-semibold ">
                          {st.email || st.phone || ""}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={updatingId === st.id}
                      onClick={() => handleToggleApproval(st.id, isApproved)}
                      className={`shrink-0 -2 px-3.5 py-2 text-xs font-black shadow-2xs transition-all ${
                        isApproved
                          ? "border -red-600    "
                          : "-yellow-400 bg-linear-to-r    hover: hover: "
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
