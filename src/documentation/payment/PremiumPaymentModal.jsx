import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";

const PAYMENT_METHODS = [
  {
    id: "bkash",
    name: "বিকাশ (bKash)",
    number: "01700-000000", // আপনার আসল বিকাশ পার্সোনাল/মার্চেন্ট নম্বর দিন
    type: "Personal (Send Money)",
    badgeBg: "bg-pink-600 text-white",
  },
  {
    id: "nagad",
    name: "নগদ (Nagad)",
    number: "01800-000000", // আপনার আসল নগদ নম্বর দিন
    type: "Personal (Send Money)",
    badgeBg: "bg-orange-600 text-white",
  },
  {
    id: "rocket",
    name: "রকেট (Rocket)",
    number: "01900-000000", // আপনার আসল রকেট নম্বর দিন
    type: "Personal (Send Money)",
    badgeBg: "bg-purple-700 text-white",
  },
];

export default function PremiumPaymentModal({
  isOpen,
  onClose,
  courseTitle = "সকল প্রিমিয়াম কোর্স ও মডেল টেস্ট (All-Access)",
  courseAmount = 299,
  subjectIds = [],
  studentProfile = {},
}) {
  const [selectedMethod, setSelectedMethod] = useState("bkash");
  const [senderNumber, setSenderNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const activeMethodObj =
    PAYMENT_METHODS.find((m) => m.id === selectedMethod) || PAYMENT_METHODS;

  const handleCopyNumber = () => {
    navigator.clipboard?.writeText(activeMethodObj.number.replace("-", ""));
    alert(`${activeMethodObj.name} নম্বর কপি হয়েছে: ${activeMethodObj.number}`);
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      alert("পেমেন্ট সাবমিট করার আগে অনুগ্রহ করে লগইন করুন।");
      return;
    }
    if (!senderNumber.trim() || !trxId.trim()) {
      alert("অনুগ্রহ করে আপনার মোবাইল নম্বর এবং Transaction ID (TrxID) দিন।");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, "paymentRequests"), {
        userId: user.uid,
        userEmail: user.email || "",
        studentName:
          studentProfile.name ||
          studentProfile.fullName ||
          user.displayName ||
          "শিক্ষার্থী",
        studentClass: studentProfile.studentClass || "",
        courseTitle,
        amount: Number(courseAmount) || 0,
        subjectIds: Array.isArray(subjectIds) ? subjectIds : [],
        method: activeMethodObj.name,
        senderNumber: senderNumber.trim(),
        trxId: trxId.trim().toUpperCase(),
        status: "pending",
        createdAt: serverTimestamp(),
      });

      alert(
        "আপনার পেমেন্ট তথ্য সফলভাবে জমা হয়েছে! অ্যাডমিন যাচাই করার সাথে সাথেই আপনার প্রিমিয়াম কোর্স চালু হয়ে যাবে।",
      );
      setSenderNumber("");
      setTrxId("");
      onClose();
    } catch (err) {
      alert("পেমেন্ট জমা দিতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 text-left overflow-y-auto">
      <div className="bg-white max-w-lg w-full border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl overflow-hidden my-auto">
        <div className="w-full h-1.5 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-red-600" />
        </div>

        {/* হেডার */}
        <div className="bg-gradient-to-r from-[#000080] to-indigo-950 text-white px-5 py-3.5 flex items-center justify-between">
          <div>
            <span className="inline-block bg-yellow-400 text-[#000080] text-[10px] font-black px-2 py-0.5 uppercase">
              PREMIUM COURSE ENROLLMENT
            </span>
            <h3 className="text-base sm:text-lg font-black text-white mt-0.5">
              প্রিমিয়াম কোর্স পেমেন্ট
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white hover:text-yellow-300 font-black text-sm px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* কোর্স ও ফি সারসংক্ষেপ */}
          <div className="bg-blue-50 border border-blue-200 p-3.5 flex items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] font-bold text-slate-500">
                নির্বাচিত প্যাকেজ / কোর্স:
              </span>
              <span className="block text-xs sm:text-sm font-black text-[#000080]">
                {courseTitle}
              </span>
            </div>
            <div className="text-right shrink-0">
              <span className="block text-[10px] font-bold text-slate-500">
                কোর্স ফি
              </span>
              <span className="text-lg sm:text-xl font-black text-red-600">
                ৳{courseAmount}
              </span>
            </div>
          </div>

          {/* পেমেন্ট মেথড নির্বাচন */}
          <div>
            <label className="block text-xs font-black text-[#000080] mb-1.5">
              ১. পেমেন্ট মাধ্যম নির্বাচন করুন:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((m) => {
                const isSelected = selectedMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMethod(m.id)}
                    className={`py-2 px-2 text-xs font-black border-2 transition cursor-pointer ${
                      isSelected
                        ? `${m.badgeBg} border-[#000080] shadow-sm`
                        : "bg-slate-50 hover:bg-slate-100 text-[#000080] border-slate-200"
                    }`}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* নম্বর ও নির্দেশনা বক্স */}
          <div className="bg-amber-50 border border-amber-300 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-700">
                {activeMethodObj.name} নম্বর ({activeMethodObj.type}):
              </span>
              <button
                type="button"
                onClick={handleCopyNumber}
                className="bg-[#000080] text-yellow-300 text-[10px] font-black px-2.5 py-1 cursor-pointer"
              >
                📋 নম্বর কপি করুন
              </button>
            </div>
            <div className="text-base sm:text-lg font-black text-[#000080] tracking-wider">
              {activeMethodObj.number}
            </div>
            <p className="text-[11px] font-semibold text-slate-600">
              ওপরের নম্বরে <strong>৳{courseAmount}</strong> Send Money করে নিচের
              ফর্মে আপনার নম্বর এবং Transaction ID (TrxID) লিখুন।
            </p>
          </div>

          {/* পেমেন্ট ভেরিফিকেশন ফর্ম */}
          <form onSubmit={handleSubmitPayment} className="space-y-3">
            <div>
              <label className="block text-xs font-black text-[#000080] mb-1">
                ২. যে নম্বর থেকে টাকা পাঠিয়েছেন *
              </label>
              <input
                type="tel"
                value={senderNumber}
                onChange={(e) => setSenderNumber(e.target.value)}
                placeholder="যেমন: 017XXXXXXXX"
                required
                className="w-full bg-slate-100 border border-slate-300 p-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none focus:border-[#000080]"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-[#000080] mb-1">
                ৩. Transaction ID (TrxID) *
              </label>
              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder="যেমন: 9H7K4L2M8P"
                required
                className="w-full bg-slate-100 border border-slate-300 p-2.5 text-xs sm:text-sm font-black uppercase text-[#000080] focus:outline-none focus:border-[#000080]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-gradient-to-r from-[#000080] to-indigo-900 hover:from-emerald-600 hover:to-emerald-700 text-yellow-300 hover:text-white border-b-2 border-red-600 text-xs sm:text-sm font-black cursor-pointer transition"
              >
                {submitting ? "জমা হচ্ছে..." : "✅ পেমেন্ট নিশ্চিত করুন"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
