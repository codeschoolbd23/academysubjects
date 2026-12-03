import { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminPaymentsTab() {
  const [requests, setRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const q = query(
      collection(db, "paymentRequests"),
      orderBy("createdAt", "desc"),
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error("Payment requests sync error:", err);
        setLoading(false);
      },
    );

    return () => unsub();
  }, []);

  // পেমেন্ট অনুমোদন (Approve) ও শিক্ষার্থীর প্রিমিয়াম অ্যাক্সেস অটো-আনলক
  const handleApprove = async (req) => {
    if (
      !window.confirm(
        `আপনি কি "${req.studentName}"-এর ৳${req.amount} (${req.trxId}) পেমেন্টটি অনুমোদন করতে চান?`,
      )
    ) {
      return;
    }

    setProcessingId(req.id);
    try {
      await updateDoc(doc(db, "paymentRequests", req.id), {
        status: "approved",
        approvedAt: serverTimestamp(),
      });

      if (req.userId) {
        const userUpdatePayload = {
          isApproved: true,
          isPremium: true,
          lastPaymentTrxId: req.trxId || "",
          premiumActivatedAt: serverTimestamp(),
        };

        if (Array.isArray(req.subjectIds) && req.subjectIds.length > 0) {
          userUpdatePayload.allowedSubjects = arrayUnion(...req.subjectIds);
        }

        await updateDoc(doc(db, "users", req.userId), userUpdatePayload);
      }

      alert("পেমেন্ট অনুমোদিত হয়েছে এবং শিক্ষার্থীর প্রিমিয়াম অ্যাক্সেস চালু হয়েছে!");
    } catch (err) {
      alert("অনুমোদন করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setProcessingId(null);
    }
  };

  // পেমেন্ট বাতিল (Reject) করা
  const handleReject = async (req) => {
    if (
      !window.confirm(
        `আপনি কি "${req.studentName}"-এর এই পেমেন্ট রিকোয়েস্টটি বাতিল (Reject) করতে চান?`,
      )
    ) {
      return;
    }

    setProcessingId(req.id);
    try {
      await updateDoc(doc(db, "paymentRequests", req.id), {
        status: "rejected",
        rejectedAt: serverTimestamp(),
      });
    } catch (err) {
      alert("বাতিল করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setProcessingId(null);
    }
  };

  // রেকর্ড ডিলিট করা
  const handleDelete = async (id) => {
    if (!window.confirm("আপনি কি এই পেমেন্ট রেকর্ডটি স্থায়ীভাবে মুছে ফেলতে চান?")) {
      return;
    }
    try {
      await deleteDoc(doc(db, "paymentRequests", id));
    } catch (err) {
      alert("মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const filteredRequests = requests.filter((r) =>
    filterStatus === "all" ? true : (r.status || "pending") === filterStatus,
  );

  const pendingCount = requests.filter(
    (r) => (r.status || "pending") === "pending",
  ).length;

  const totalApprovedAmount = requests
    .filter((r) => r.status === "approved")
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  return (
    <div className="space-y-4 text-left">
      {/* উপরের সামারি ও ফিল্টার বার (Blue - Red - Yellow) */}
      <div className="flex flex-col justify-between gap-4 border-2 border-t-4 border-[#000080]/20 border-t-red-600 bg-white p-4 shadow-md sm:p-5 md:flex-row md:items-center">
        <div>
          <h2 className="text-base font-black text-[#000080] sm:text-lg">
            💳 শিক্ষার্থী পেমেন্ট ভেরিফিকেশন ({requests.length}টি)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            বিকাশ, নগদ ও রকেট TrxID যাচাই করে এক ক্লিকেই কোর্স আনলক করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="border border-amber-300 bg-amber-50 px-3 py-1.5 text-center">
            <span className="block text-[10px] font-bold text-slate-600">
              অপেক্ষমাণ (Pending)
            </span>
            <span className="text-sm font-black text-red-600">
              {pendingCount}টি
            </span>
          </div>

          <div className="border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-center">
            <span className="block text-[10px] font-bold text-slate-600">
              মোট অনুমোদিত আয়
            </span>
            <span className="text-sm font-black text-emerald-700">
              ৳{totalApprovedAmount}
            </span>
          </div>
        </div>
      </div>

      {/* স্ট্যাটাস ফিল্টার বাটন */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "all", label: `সবগুলো (${requests.length})` },
          { id: "pending", label: `⏳ পেন্ডিং (${pendingCount})` },
          { id: "approved", label: "✅ অনুমোদিত" },
          { id: "rejected", label: "❌ বাতিল" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterStatus(tab.id)}
            className={`cursor-pointer border-2 px-3.5 py-1.5 text-xs font-black transition ${
              filterStatus === tab.id
                ? "border-[#000080] border-b-red-600 bg-[#000080] text-yellow-300"
                : "border-slate-200 bg-white text-[#000080] hover:border-[#000080]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* পেমেন্ট তালিকা */}
      {loading ? (
        <div className="border border-slate-200 bg-white p-8 text-center text-xs font-black text-[#000080]">
          পেমেন্ট তথ্য লোড হচ্ছে...
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="border-2 border-dashed border-slate-300 bg-white p-10 text-center text-xs font-bold text-slate-500">
          এই ক্যাটাগরিতে কোনো পেমেন্ট রিকোয়েস্ট পাওয়া যায়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filteredRequests.map((req) => {
            const status = req.status || "pending";
            const isBusy = processingId === req.id;

            return (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-3 border-2 border-l-4 border-[#000080]/15 border-l-red-600 bg-white p-4 shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-black text-[#000080]">
                        {req.studentName}
                      </span>
                      <span className="block truncate text-[11px] text-slate-500">
                        ✉️ {req.userEmail || "ইমেইল নেই"}{" "}
                        {req.studentClass && `• 🎓 ${req.studentClass}`}
                      </span>
                    </div>

                    <span
                      className={`shrink-0 px-2 py-0.5 text-[10px] font-black uppercase ${
                        status === "approved"
                          ? "border border-emerald-300 bg-emerald-100 text-emerald-800"
                          : status === "rejected"
                            ? "border border-red-300 bg-red-100 text-red-700"
                            : "border border-red-600 bg-yellow-300 text-[#000080]"
                      }`}
                    >
                      {status === "approved"
                        ? "✓ অনুমোদিত"
                        : status === "rejected"
                          ? "✕ বাতিল"
                          : "⏳ পেন্ডিং"}
                    </span>
                  </div>

                  {/* কোর্স ও টাকার পরিমাণ */}
                  <div className="flex items-center justify-between gap-2 border border-blue-200 bg-blue-50/70 p-2.5">
                    <span className="line-clamp-1 text-xs font-bold text-[#000080]">
                      📦{" "}
                      {req.packageTitle || req.courseTitle || "প্রিমিয়াম প্যাকেজ"}
                    </span>
                    <span className="shrink-0 text-sm font-black text-red-600">
                      ৳{req.amount}
                    </span>
                  </div>

                  {/* পেমেন্ট মাধ্যম ও TrxID */}
                  <div className="grid grid-cols-3 gap-1.5 border border-amber-200 bg-amber-50/80 p-2 text-[11px]">
                    <div>
                      <span className="block text-[9px] font-bold text-slate-500">
                        মাধ্যম
                      </span>
                      <span className="font-black text-[#000080]">
                        {req.method}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-slate-500">
                        সেন্ডার নম্বর
                      </span>
                      <span className="font-black text-emerald-700">
                        {req.senderNumber}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-slate-500">
                        TrxID
                      </span>
                      <span className="font-black text-red-600 select-all">
                        {req.trxId}
                      </span>
                    </div>
                  </div>
                </div>

                {/* অ্যাকশন বাটনসমূহ */}
                <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-2">
                  {status !== "approved" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleApprove(req)}
                      className="cursor-pointer border-b-2 border-[#000080] bg-emerald-600 px-3.5 py-1.5 text-xs font-black text-white transition hover:bg-emerald-700"
                    >
                      {isBusy ? "..." : "✓ অনুমোদন ও আনলক"}
                    </button>
                  )}

                  {status === "pending" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleReject(req)}
                      className="cursor-pointer border border-amber-300 bg-amber-100 px-3 py-1.5 text-xs font-black text-amber-900 transition hover:bg-amber-200"
                    >
                      বাতিল
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(req.id)}
                    className="cursor-pointer bg-red-600 px-2.5 py-1.5 text-xs font-black text-white transition hover:bg-red-700"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
