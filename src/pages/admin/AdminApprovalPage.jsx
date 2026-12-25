import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import AdminApprovalHeader from "../../components/shared/AdminApprovalHeader";
import Footer from "../../components/shared/Footer";

export default function AdminApprovalPage() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((u) => u.email !== ADMIN_EMAIL && u.role !== "admin");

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
      alert("অনুমোদন পরিবর্তন করতে সমস্যা হয়েছে: " + err.message);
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
    <div className="flex min-h-screen flex-col bg-transparent text-left font-sans">
      <AdminApprovalHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 bg-transparent px-3 pt-4 pb-8 sm:px-5">
        <div
          style={{
            border: "1.5px solid rgba(0, 0, 128, 0.16)",
            borderRadius: "18px",
          }}
          className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-lg"
        >
          <div
            style={{
              background:
                "linear-gradient(90deg, #000080 0%, #d611d0 50%, #ff4500 100%)",
            }}
            className="h-1.5 w-full"
          />

          <div className="space-y-3.5 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="flex items-start gap-3">
                <div
                  style={{
                    background:
                      "linear-gradient(135deg, #000080 0%, #6d28d9 60%, #d611d0 100%)",
                    color: "#ffffff",
                  }}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm"
                >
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
                    <h2 className="text-base font-semibold text-[#000080] sm:text-xl">
                      শিক্ষার্থী অনুমোদন ও এক্সেস নিয়ন্ত্রণ
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate("/admin/students")}
                      style={{
                        background:
                          "linear-gradient(135deg, #000080 0%, #4338ca 100%)",
                        color: "#ffffff",
                        WebkitTextFillColor: "#ffffff",
                      }}
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-3 text-[11px] font-semibold shadow-xs transition hover:brightness-110"
                    >
                      <span>👥 শিক্ষার্থী</span>
                    </button>
                    {pendingCount > 0 && (
                      <span
                        style={{ backgroundColor: "#fee2e2", color: "#b91c1c" }}
                        className="animate-pulse rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      >
                        {pendingCount} জন অপেক্ষমান
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-600">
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
                style={{
                  border: "1.5px solid rgba(0, 0, 128, 0.25)",
                  borderRadius: "12px",
                }}
                className="w-full bg-white px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors focus:border-[#d611d0] focus:outline-none sm:text-sm md:w-72"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                style={
                  statusFilter === "all"
                    ? {
                        background: "linear-gradient(135deg, #000080, #4338ca)",
                        color: "#ffffff",
                        WebkitTextFillColor: "#ffffff",
                      }
                    : { backgroundColor: "#f1f5f9", color: "#1e293b" }
                }
                className="cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold shadow-2xs transition"
              >
                সব শিক্ষার্থী ({students.length})
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("approved")}
                style={
                  statusFilter === "approved"
                    ? {
                        background: "linear-gradient(135deg, #047857, #10b981)",
                        color: "#ffffff",
                        WebkitTextFillColor: "#ffffff",
                      }
                    : { backgroundColor: "#ecfdf5", color: "#065f46" }
                }
                className="cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold shadow-2xs transition"
              >
                ✓ অনুমোদিত ({approvedCount})
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("pending")}
                style={
                  statusFilter === "pending"
                    ? {
                        background: "linear-gradient(135deg, #b91c1c, #ef4444)",
                        color: "#ffffff",
                        WebkitTextFillColor: "#ffffff",
                      }
                    : { backgroundColor: "#fef2f2", color: "#991b1b" }
                }
                className="cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold shadow-2xs transition"
              >
                ⏳ অপেক্ষমান ({pendingCount})
              </button>
            </div>
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <div
            style={{
              border: "1.5px solid rgba(0, 0, 128, 0.15)",
              borderRadius: "16px",
            }}
            className="card border-base-300 bg-base-100 text-base-content/70 rounded-2xl border p-8 text-center text-sm font-bold shadow-xs"
          >
            কোনো শিক্ষার্থী পাওয়া যায়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredStudents.map((st, idx) => {
              const isApproved = Boolean(st.isApproved);
              return (
                <div
                  key={st.id}
                  style={{
                    border: isApproved
                      ? "1.5px solid rgba(0, 0, 128, 0.2)"
                      : "1.5px solid rgba(220, 38, 38, 0.35)",
                    borderRadius: "16px",
                  }}
                  className="card group border-primary/15 bg-base-100 relative overflow-hidden rounded-2xl border shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div
                    style={{
                      background: isApproved
                        ? "linear-gradient(90deg, #000080, #10b981)"
                        : "linear-gradient(90deg, #dc2626, #f59e0b)",
                    }}
                    className="h-1 w-full"
                  />

                  <div className="flex items-center justify-between gap-2.5 p-3.5">
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <span
                        style={{
                          background:
                            "linear-gradient(135deg, #000080, #6d28d9)",
                          color: "#ffffff",
                        }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold shadow-2xs"
                      >
                        {idx + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-[#000080] sm:text-base">
                            {st.name || st.fullName || "নামহীন শিক্ষার্থী"}
                          </h3>
                          <span
                            style={
                              isApproved
                                ? {
                                    backgroundColor: "#dcfce7",
                                    color: "#15803d",
                                  }
                                : {
                                    backgroundColor: "#fee2e2",
                                    color: "#b91c1c",
                                  }
                            }
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          >
                            {isApproved ? "✓ অনুমোদিত" : "⏳ অপেক্ষমান"}
                          </span>
                        </div>

                        <p className="mt-1 text-xs font-bold text-slate-700">
                          {st.studentClass || "শ্রেণি নেই"}{" "}
                          {st.rollNumber || st.roll
                            ? `• রোল: ${st.rollNumber || st.roll}`
                            : ""}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-500">
                          {st.email || st.phone || ""}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={updatingId === st.id}
                      onClick={() => handleToggleApproval(st.id, isApproved)}
                      style={
                        isApproved
                          ? {
                              backgroundColor: "#fee2e2",
                              color: "#b91c1c",
                              border: "1px solid #fca5a5",
                            }
                          : {
                              background:
                                "linear-gradient(135deg, #000080 0%, #6d28d9 60%, #d611d0 100%)",
                              color: "#ffffff",
                              WebkitTextFillColor: "#ffffff",
                            }
                      }
                      className="shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold shadow-xs transition-all hover:scale-105 disabled:opacity-50"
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
