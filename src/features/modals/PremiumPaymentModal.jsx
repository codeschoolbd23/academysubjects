import { useState, useEffect } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import {
  STUDENT_CLASSES,
  ADMISSION_TRACKS,
  JOB_SECTORS,
} from "../../core/platformCatalog";

const PAYMENT_METHODS = [
  {
    id: "bkash",
    name: "বিকাশ (bKash)",
    number: "01302265408",
    type: "Personal (Send Money)",
    activeClass: "bg-[#e2136e] text-white border-[#e2136e]",
  },
  {
    id: "nagad",
    name: "নগদ (Nagad)",
    number: "01302265408",
    type: "Personal (Send Money)",
    activeClass: "bg-[#f6921e] text-white border-[#f6921e]",
  },
  {
    id: "rocket",
    name: "রকেট (Rocket)",
    number: "013022654089",
    type: "Personal (Send Money)",
    activeClass: "bg-[#8c3494] text-white border-[#8c3494]",
  },
];

const SECTOR_COURSES = {
  academic: STUDENT_CLASSES.map((c) => ({
    id: c.id,
    category: "academic",
    title: c.title,
    price: c.price || 399,
  })),
  admission: ADMISSION_TRACKS.map((a) => ({
    id: a.id,
    category: "admission",
    title: a.title,
    price: a.price || 799,
  })),
  job: JOB_SECTORS.map((j) => ({
    id: j.id,
    category: "job",
    title: j.title,
    price: j.price || 499,
  })),
};

export default function PremiumPaymentModal({
  isOpen,
  onClose,
  courseTitle = "",
  courseAmount = 0,
  subjectIds = [],
  studentProfile = {},
}) {
  const [selectedSector, setSelectedSector] = useState("academic");
  const [selectedCourseId, setSelectedCourseId] = useState(
    SECTOR_COURSES.academic[0]?.id || "",
  );
  const [selectedMethod, setSelectedMethod] = useState("bkash");
  const [senderNumber, setSenderNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const preTitle = String(courseTitle || studentProfile?.studentClass || "")
      .trim()
      .toLowerCase();
    if (preTitle) {
      for (const [secKey, list] of Object.entries(SECTOR_COURSES)) {
        const matched = list.find(
          (opt) =>
            opt.title.toLowerCase().includes(preTitle) ||
            opt.id.toLowerCase().includes(preTitle),
        );
        if (matched) {
          setSelectedSector(secKey);
          setSelectedCourseId(matched.id);
          return;
        }
      }
    }
  }, [isOpen, courseTitle, studentProfile]);

  if (!isOpen) return null;

  const currentList = SECTOR_COURSES[selectedSector] || SECTOR_COURSES.academic;
  const activeCourse =
    currentList.find((opt) => opt.id === selectedCourseId) || currentList[0];
  const displayTitle = activeCourse?.title || courseTitle || "প্রিমিয়াম কোর্স";
  const displayAmount =
    Number(courseAmount) > 0 && courseTitle === displayTitle
      ? Number(courseAmount)
      : Number(activeCourse?.price || 399);
  const activeMethodObj =
    PAYMENT_METHODS.find((m) => m.id === selectedMethod) || PAYMENT_METHODS[0];

  const handleSectorChange = (nextSector) => {
    setSelectedSector(nextSector);
    const nextList = SECTOR_COURSES[nextSector] || [];
    setSelectedCourseId(nextList[0]?.id || "");
  };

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
        studentClass:
          selectedSector === "academic"
            ? activeCourse.id
            : studentProfile.studentClass || activeCourse?.title || "",
        courseId: activeCourse?.id || "",
        courseCategory: selectedSector,
        courseTitle: displayTitle,
        amount: displayAmount,
        subjectIds: Array.isArray(subjectIds) ? subjectIds : [],
        method: activeMethodObj.name,
        senderNumber: senderNumber.trim(),
        trxId: trxId.trim().toUpperCase(),
        status: "pending",
        createdAt: serverTimestamp(),
      });
      alert(
        "✅ আপনার পেমেন্ট তথ্য সফলভাবে জমা হয়েছে! অ্যাডমিন যাচাই করার সাথে সাথেই আপনার কোর্স ও সব বিষয় অটো-চালু হয়ে যাবে।",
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
    <div className="mx-auto w-full max-w-4xl px-2 py-3">
      <div className="card border-primary/25 bg-base-100 mx-auto w-full max-w-lg overflow-hidden rounded-3xl border-2 text-left shadow-2xl">
        <div className="flex h-1.5 w-full">
          <div className="bg-primary flex-1" />
          <div className="bg-secondary flex-1" />
          <div className="bg-accent flex-1" />
        </div>

        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="flex items-center justify-between px-4 py-3 text-white"
        >
          <div>
            <span className="badge badge-warning badge-xs text-neutral font-semibold uppercase">
              SMART COURSE ENROLLMENT
            </span>
            <h3 className="mt-1 text-base font-semibold sm:text-lg">
              প্রিমিয়াম কোর্স পেমেন্ট
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-xs btn-circle btn-ghost text-white"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3.5 p-4 sm:p-5">
          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div className="border-primary/15 bg-base-200/80 space-y-2.5 rounded-2xl border p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-primary text-xs font-semibold">
                ১. সেক্টর ও কোর্স নির্বাচন করুন *
              </span>
              <span className="badge badge-secondary badge-md font-semibold text-white">
                কোর্স ফি: ৳{displayAmount}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="text-base-content/75 mb-1 block text-[11px] font-extrabold">
                  সেক্টর (Academic / Admission / Job)
                </label>
                <select
                  value={selectedSector}
                  onChange={(e) => handleSectorChange(e.target.value)}
                  className="select select-bordered select-sm border-primary/30 bg-base-100 text-primary focus:border-primary w-full rounded-xl text-xs font-semibold"
                >
                  <option value="academic">🎓 একাডেমিক (ষষ্ঠ - দ্বাদশ)</option>
                  <option value="admission">🏛️ ভর্তি প্রস্তুতি (Admission)</option>
                  <option value="job">💼 চাকরি প্রস্তুতি (Job Prep)</option>
                </select>
              </div>

              <div>
                <label className="text-base-content/75 mb-1 block text-[11px] font-extrabold">
                  {selectedSector === "academic"
                    ? "শ্রেণি নির্বাচন করুন"
                    : selectedSector === "admission"
                      ? "ভর্তি প্রস্তুতি ট্র্যাক নির্বাচন"
                      : "চাকরির কোর্স নির্বাচন করুন"}
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="select select-bordered select-sm border-primary/30 bg-base-100 text-primary focus:border-primary w-full rounded-xl text-xs font-semibold"
                >
                  {currentList.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} (৳{item.price})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="text-base-content/75 text-[11px] font-bold">
              ✓ অ্যাডমিন পেমেন্ট গ্রহণ করা মাত্রই <strong>{displayTitle}</strong>{" "}
              কোর্স ও সব বিষয় স্বয়ংক্রিয়ভাবে চালু হয়ে যাবে।
            </p>
          </div>

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div>
            <label className="text-primary mb-1.5 block text-xs font-semibold">
              ২. পেমেন্ট মাধ্যম নির্বাচন করুন:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((m) => {
                const isSelected = selectedMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMethod(m.id)}
                    className={`btn btn-sm rounded-xl border-2 text-xs font-semibold ${isSelected ? m.activeClass : "btn-outline border-base-300 bg-base-100 text-primary"}`}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div className="space-y-1.5 rounded-2xl border border-amber-400/60 bg-amber-50/60 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-primary text-xs font-extrabold">
                {activeMethodObj.name} নম্বর ({activeMethodObj.type}):
              </span>
              <button
                type="button"
                onClick={handleCopyNumber}
                className="btn btn-xs btn-warning text-neutral rounded-full font-semibold"
              >
                📋 নম্বর কপি করুন
              </button>
            </div>
            <div className="text-secondary text-base font-semibold tracking-wider sm:text-lg">
              {activeMethodObj.number}
            </div>
            <p className="text-base-content/80 text-[11px] font-semibold">
              ওপরের নম্বরে <strong>৳{displayAmount}</strong> Send Money করে নিচের
              ফর্মে আপনার নম্বর এবং Transaction ID (TrxID) লিখুন।
            </p>
          </div>

          <form onSubmit={handleSubmitPayment} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  ৩. যে নম্বর থেকে টাকা পাঠিয়েছেন *
                </label>
                <input
                  type="tel"
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="017XXXXXXXX"
                  required
                  className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  ৪. Transaction ID (TrxID) *
                </label>
                <input
                  type="text"
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="9H7K4L2M8P"
                  required
                  className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-semibold uppercase"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-sm btn-ghost rounded-xl font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn btn-sm sm:btn-md flex-1 rounded-xl border-amber-400/70 font-semibold text-white shadow-md"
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
