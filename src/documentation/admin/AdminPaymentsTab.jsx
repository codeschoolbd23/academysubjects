import { useState, useEffect } from "react";
import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminPaymentsTab() {
  const [payments, setPayments] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [processingId, setProcessingId] = useState("");

  useEffect(() => {
    const q = query(
      collection(db, "paymentRequests"),
      orderBy("createdAt", "desc"),
    );
    const unsub = onSnapshot(q, (snap) => {
      setPayments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  // পেমেন্ট অ্যাপ্রুভ করলে শিক্ষার্থীর অ্যাকাউন্ট ও প্রিমিয়াম বিষয় অটোমেটিক আনলক হবে
  const handleApprovePayment = async (pay) => {
    if (
      !window.confirm(
        `আপনি কি "${pay.studentName}"-এর ৳${pay.amount} (TrxID: ${pay.trxId}) পেমেন্টটি অনুমোদন করে প্রিমিয়াম অ্যাক্সেস চালু করতে চান?`,
      )
    )
      return;

    setProcessingId(pay.id);
    try {
      await updateDoc(doc(db, "paymentRequests", pay.id), {
        status: "approved",
        approvedAt: serverTimestamp(),
      });

      if (pay.userId) {
        const userUpdate = {
          isApproved: true,
          isPremium: true,
          updatedAt: serverTimestamp(),
        };

        if (Array.isArray(pay.subjectIds) && pay.subjectIds.length > 0) {
          userUpdate.allowedSubjects = arrayUnion(...pay.subjectIds);
        }

        await updateDoc(doc(db, "users", pay.userId), userUpdate).catch(
          () => {},
        );
      }

      alert(
        `"${pay.studentName}"-এর পেমেন্ট অনুমোদিত হয়েছে এবং প্রিমিয়াম কোর্স আনলক হয়েছে!`,
      );
    } catch (err) {
      alert("অনুমোদন করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setProcessingId("");
    }
  };

  const handleRejectPayment = async (payId) => {
    if (
      !window.confirm("আপনি কি এই পেমেন্ট রিকোয়েস্টটি বাতিল (Reject) করতে চান?")
    )
      return;
    setProcessingId(payId);
    try {
      await updateDoc(doc(db, "paymentRequests", payId), {
        status: "rejected",
      });
    } catch (err) {
      alert("সমস্যা হয়েছে: " + err.message);
    } finally {
      setProcessingId("");
    }
  };

  const handleDeletePayment = async (payId) => {
    if (!window.confirm("এই পেমেন্ট রেকর্ডটি মুছে ফেলতে চান?")) return;
    try {
      await deleteDoc(doc(db, "paymentRequests", payId));
    } catch (err) {
      alert("ডিলিট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const filteredPayments =
    filterStatus === "all"
      ? payments
      : payments.filter((p) => p.status === filterStatus);

  const pendingCount = payments.filter((p) => p.status === "pending").length;
  return (
    <div className="bg-white rounded-2xl border-2 border-[#000080]/15 p-4 sm:p-6 shadow-sm space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-black text-[#000080]">
              💳 প্রিমিয়াম কোর্স পেমেন্ট তালিকা ({payments.length}টি)
            </h2>
            {pendingCount > 0 && (
              <span className="bg-red-600 text-yellow-300 text-xs font-black px-2.5 py-0.5 rounded-full animate-pulse">
                {pendingCount}টি অপেক্ষমাণ
              </span>
            )}
          </div>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            TrxID যাচাই করে "Approve & Unlock" বাটনে ক্লিক করলে শিক্ষার্থীর
            অ্যাকাউন্ট স্বয়ংক্রিয়ভাবে সক্রিয় হবে।
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {[
            { id: "all", label: "সব" },
            { id: "pending", label: "অপেক্ষমাণ" },
            { id: "approved", label: "অনুমোদিত" },
            { id: "rejected", label: "বাতিল" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterStatus(f.id)}
              className={`px-3 py-1.5 text-xs font-black rounded-lg cursor-pointer transition ${
                filterStatus === f.id
                  ? "bg-[#000080] text-yellow-300"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredPayments.length === 0 ? (
        <p className="text-center text-sm font-bold text-slate-500 py-10">
          কোনো পেমেন্ট রিকোয়েস্ট পাওয়া যায়নি।
        </p>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-linear-to-r from-[#000080] to-indigo-900 text-white text-[11px] font-black uppercase">
                <th className="py-3 px-4">শিক্ষার্থী</th>
                <th className="py-3 px-3">কোর্স ও ফি</th>
                <th className="py-3 px-3">মাধ্যম ও নম্বর</th>
                <th className="py-3 px-3">TrxID</th>
                <th className="py-3 px-3">স্ট্যাটাস</th>
                <th className="py-3 px-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredPayments.map((pay) => (
                <tr key={pay.id} className="hover:bg-blue-50/40">
                  <td className="py-3 px-4">
                    <div className="font-black text-[#000080]">
                      {pay.studentName}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {pay.userEmail || pay.studentClass || "—"}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-800 max-w-[200px] truncate">
                      {pay.courseTitle}
                    </div>
                    <span className="inline-block bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black px-2 py-0.5 mt-0.5">
                      ৳{pay.amount}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-xs">
                    <div className="font-black text-[#000080]">
                      {pay.method}
                    </div>
                    <div className="font-bold text-slate-600">
                      {pay.senderNumber}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <span className="bg-amber-50 text-amber-950 border border-amber-300 font-mono text-xs font-black px-2.5 py-1">
                      {pay.trxId}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    {pay.status === "approved" ? (
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2.5 py-1 rounded-full">
                        ✅ অনুমোদিত
                      </span>
                    ) : pay.status === "rejected" ? (
                      <span className="bg-red-100 text-red-700 text-xs font-black px-2.5 py-1 rounded-full">
                        ❌ বাতিল
                      </span>
                    ) : (
                      <span className="bg-amber-100 text-amber-800 text-xs font-black px-2.5 py-1 rounded-full">
                        ⏳ অপেক্ষমাণ
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                    {pay.status === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={processingId === pay.id}
                          onClick={() => handleApprovePayment(pay)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-3 py-1.5 rounded-lg cursor-pointer transition"
                        >
                          ✓ Approve & Unlock
                        </button>
                        <button
                          type="button"
                          disabled={processingId === pay.id}
                          onClick={() => handleRejectPayment(pay.id)}
                          className="bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black px-2.5 py-1.5 rounded-lg cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeletePayment(pay.id)}
                      className="bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-black px-2.5 py-1.5 rounded-lg cursor-pointer transition"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
