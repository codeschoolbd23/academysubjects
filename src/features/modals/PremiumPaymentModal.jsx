import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";

const PAYMENT_METHODS = [
  {
    id: "bkash",
    name: "বিকাশ (bKash)",
    number: "01302265408",
    type: "Personal (Send Money)",
    badgeBg: " ",
  },
  {
    id: "nagad",
    name: "নগদ (Nagad)",
    number: "01302265408",
    type: "Personal (Send Money)",
    badgeBg: " ",
  },
  {
    id: "rocket",
    name: "রকেট (Rocket)",
    number: "013022654089",
    type: "Personal (Send Money)",
    badgeBg: " ",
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
    PAYMENT_METHODS.find((m) => m.id === selectedMethod) || PAYMENT_METHODS[0];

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
    <div className="w-full max-w-4xl mx-auto px-2 py-3 bg-transparent">
      <div className="my-auto w-full max-w-lg overflow-hidden border-2 -4  -red-600 shadow-2xl bg-transparent">
        <div className="flex h-1.5 w-full bg-transparent">
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
        </div>

        {/* হেডার */}
        <div className="flex items-center justify-between bg-gradient- ] px-2.5 py-2  bg-transparent">
          <div>
            <span className="inline-block  px-2 py-0.5 text-[10px] font-black  uppercase">
              PREMIUM COURSE ENROLLMENT
            </span>
            <h3 className="mt-0.5 text-base font-black  sm:text-lg">
              প্রিমিয়াম কোর্স পেমেন্ট
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-2 font-black transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            ✕
          </button>
        </div>

        <div className="space-y-1.5 p-2 sm:p-2 bg-transparent">
          {/* কোর্স ও ফি সারসংক্ষেপ */}
          <div className="flex items-center justify-between gap-1.5 border  p-3.5 bg-transparent">
            <div>
              <span className="block text-[11px] font-bold ">
                নির্বাচিত প্যাকেজ / কোর্স:
              </span>
              <span className="block text-xs font-black  sm:text-sm">
                {courseTitle}
              </span>
            </div>
            <div className="shrink-0 text-right bg-transparent">
              <span className="block text-[10px] font-bold ">
                কোর্স ফি
              </span>
              <span className="text-lg font-black  sm:text-xl">
                ৳{courseAmount}
              </span>
            </div>
          </div>

          {/* পেমেন্ট মেথড নির্বাচন */}
          <div>
            <label className="mb-1.5 block text-xs font-black ">
              ১. পেমেন্ট মাধ্যম নির্বাচন করুন:
            </label>
            <div className="grid grid-cols-3 gap-2 bg-transparent">
              {PAYMENT_METHODS.map((m) => {
                const isSelected = selectedMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMethod(m.id)}
                    className={`cursor-pointer border-2 px-2 py-2 text-xs font-black transition ${
                      isSelected
                        ? `${m.badgeBg}  shadow-sm`
                        : "   "
                    }`}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* নম্বর ও নির্দেশনা বক্স */}
          <div className="space-y-1.5 border  p-3.5 bg-transparent">
            <div className="flex items-center justify-between gap-2 bg-transparent">
              <span className="text-xs font-extrabold ">
                {activeMethodObj.name} নম্বর ({activeMethodObj.type}):
              </span>
              <button
                type="button"
                onClick={handleCopyNumber}
                className="cursor-pointer  px-2.5 py-1 text-[10px] font-black transition-all duration-200 -300 hover: active:scale-[0.99] !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
              >
                📋 নম্বর কপি করুন
              </button>
            </div>
            <div className="text-base font-black tracking-wider  sm:text-lg bg-transparent">
              {activeMethodObj.number}
            </div>
            <p className="text-[11px] font-semibold ">
              ওপরের নম্বরে <strong>৳{courseAmount}</strong> Send Money করে নিচের
              ফর্মে আপনার নম্বর এবং Transaction ID (TrxID) লিখুন।
            </p>
          </div>

          {/* পেমেন্ট ভেরিফিকেশন ফর্ম */}
          <form onSubmit={handleSubmitPayment} className="space-y-1.5">
            <div>
              <label className="mb-1 block text-xs font-black ">
                ২. যে নম্বর থেকে টাকা পাঠিয়েছেন *
              </label>
              <input
                type="tel"
                value={senderNumber}
                onChange={(e) => setSenderNumber(e.target.value)}
                placeholder="যেমন: 017XXXXXXXX"
                required
                className="w-full border   p-2.5 text-xs font-bold   focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-black ">
                ৩. Transaction ID (TrxID) *
              </label>
              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder="যেমন: 9H7K4L2M8P"
                required
                className="w-full border   p-2.5 text-xs font-black  uppercase  focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 bg-transparent">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer px-2 py-2.5 font-black  transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
              >
                বাতিল
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex-1 cursor-pointer ] px-2 py-2.5 font-black transition sm: transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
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
