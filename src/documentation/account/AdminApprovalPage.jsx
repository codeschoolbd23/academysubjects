import { useState, useEffect } from "react";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import AdminApprovalHeader from "../header/AdminApprovalHeader";
import Footer from "../footer/Footer";

export default function AdminApprovalPage() {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  // সব নিবন্ধিত শিক্ষার্থী রিয়েল-টাইমে লোড করা
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((u) => u.email !== ADMIN_EMAIL);

      // অনুমোদনের অপেক্ষায় থাকা (Pending) শিক্ষার্থীরা ওপরে থাকবে
      list.sort(
        (a, b) => Number(Boolean(a.isApproved)) - Number(Boolean(b.isApproved)),
      );
      setStudents(list);
    });
    return () => unsubscribe();
  }, []);

  // অনুমোদন দেওয়া বা বাতিল করা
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

  const filteredStudents = students.filter((st) => {
    const name = (st.name || st.fullName || "").toLowerCase();
    const roll = String(st.rollNumber || st.roll || "").toLowerCase();
    const cls = (st.studentClass || "").toLowerCase();
    const term = searchTerm.toLowerCase();
    return name.includes(term) || roll.includes(term) || cls.includes(term);
  });

  const pendingCount = students.filter((s) => !s.isApproved).length;

  return (
    <div>
      <AdminApprovalHeader/>
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-left">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-gray-900">
                🛡️ শিক্ষার্থী অনুমোদন ও এক্সেস নিয়ন্ত্রণ
              </h2>
              {pendingCount > 0 && (
                <span className="bg-red-100 text-red-700 text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                  {pendingCount} জন অপেক্ষমাণ
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              শুধুমাত্র অনুমোদিত (Approved) শিক্ষার্থীরাই কুইজ ও PDF কন্টেন্ট
              দেখতে পারবে।
            </p>
          </div>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="নাম, রোল বা শ্রেণি খুঁজুন..."
            className="bg-slate-100 rounded-xl px-4 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
          />
        </div>

        {filteredStudents.length === 0 ? (
          <p className="text-center text-sm text-gray-500 py-8">
            কোনো শিক্ষার্থী পাওয়া যায়নি।
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredStudents.map((st) => {
              const isApproved = Boolean(st.isApproved);
              return (
                <div
                  key={st.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-left transition ${
                    isApproved
                      ? "bg-emerald-50/40 border-emerald-200"
                      : "bg-amber-50/60 border-amber-300"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-sm text-gray-900 truncate">
                        {st.name || st.fullName || "নামহীন শিক্ষার্থী"}
                      </h3>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          isApproved
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-200 text-amber-900"
                        }`}
                      >
                        {isApproved ? "✓ অনুমোদিত" : "⏳ অপেক্ষমাণ"}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 mt-1">
                      {st.studentClass || "শ্রেণি নেই"}{" "}
                      {st.rollNumber || st.roll
                        ? `• রোল: ${st.rollNumber || st.roll}`
                        : ""}
                    </p>
                    <p className="text-[11px] text-gray-400 truncate mt-0.5">
                      {st.email || st.phone || ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={updatingId === st.id}
                    onClick={() => handleToggleApproval(st.id, isApproved)}
                    className={`text-xs font-bold px-3.5 py-2 rounded-xl shadow-2xs transition  shrink-0 ${
                      isApproved
                        ? "bg-red-100 hover:bg-red-200 text-red-700"
                        : "bg-linear-to-r from-[#000080] to-[#16697a] hover:opacity-90 text-white"
                    }`}
                  >
                    {updatingId === st.id
                      ? "..."
                      : isApproved
                        ? "এক্সেস বন্ধ করুন"
                        : "✓ অনুমতি দিন"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Footer/>
    </div>
  );
}
