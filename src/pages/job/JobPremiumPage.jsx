import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
  onSnapshot,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import Footer from "../../components/shared/Footer";

const PAYMENT_METHODS = [
  {
    id: "bKash",
    name: "বিকাশ (bKash)",
    number: "01302265408",
    activeClass: "bg-[#e2136e] text-white border-[#e2136e]",
  },
  {
    id: "Nagad",
    name: "নগদ (Nagad)",
    number: "01302265408",
    activeClass: "bg-[#f6921e] text-white border-[#f6921e]",
  },
  {
    id: "Rocket",
    name: "রকেট (Rocket)",
    number: "013022654089",
    activeClass: "bg-[#8c3494] text-white border-[#8c3494]",
  },
];

export default function JobPremiumPage() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState({});
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(
    "Full Job Package (BCS + Bank + Primary + NTRCA)",
  );
  const [method, setMethod] = useState("bKash");
  const [senderNumber, setSenderNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [amount, setAmount] = useState("500");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let unsubSubs = () => {};
    const unsubAuth = onAuthStateChanged(auth, async (uState) => {
      if (!uState) return;
      setUser(uState);
      try {
        const snap = await getDoc(doc(db, "users", uState.uid));
        if (snap.exists()) setUserProfile(snap.data());
      } catch {}
      unsubSubs = onSnapshot(collection(db, "subjects"), (snap) =>
        setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      );
    });
    return () => {
      unsubAuth();
      unsubSubs();
    };
  }, []);

  const activeMethodObj =
    PAYMENT_METHODS.find((m) => m.id === method) || PAYMENT_METHODS[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!senderNumber.trim() || !trxId.trim()) {
      setErrorMsg("অনুগ্রহ করে সেন্ডার নম্বর এবং TrxID দিন।");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, "payments"), {
        userId: user.uid,
        userName: userProfile.name || user.displayName || user.email,
        userEmail: user.email,
        studentClass: userProfile.studentClass || "Job",
        courseName: selectedCourse,
        paymentMethod: method,
        senderNumber: senderNumber.trim(),
        trxId: trxId.trim().toUpperCase(),
        amount: Number(amount) || 500,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setSuccessMsg("✅ আপনার পেমেন্ট রিকয়েস্ট সফলভাবে জমা হয়েছে!");
      setSenderNumber("");
      setTrxId("");
    } catch {
      setErrorMsg("পেমেন্ট জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-base-200/60 flex min-h-[100dvh] w-full flex-col text-left font-sans">
      <main className="mx-auto w-full max-w-4xl flex-1 px-3 py-4 sm:px-5">
        <div className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-xl">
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
            className="p-4 text-white sm:p-6"
          >
            <h1 className="text-base font-semibold sm:text-xl">
              💎 প্রিমিয়াম কোর্স পেমেন্ট (bKash / Nagad / Rocket)
            </h1>
            <p className="mt-1 text-xs font-semibold text-amber-200">
              নিচের যেকোনো মাধ্যমে Send Money করে TrxID জমা দিন।
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-6">
            <div>
              <label className="text-primary mb-2 block text-xs font-semibold">
                ১. পেমেন্ট মাধ্যম নির্বাচন করুন:
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {PAYMENT_METHODS.map((pm) => {
                  const active = method === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setMethod(pm.id)}
                      className={`btn h-auto flex-col gap-1 rounded-2xl border-2 py-3 ${active ? pm.activeClass : "btn-outline border-base-300 bg-base-100 text-primary"}`}
                    >
                      <span className="badge badge-xs font-semibold">
                        {pm.id}
                      </span>
                      <span className="text-xs font-semibold">{pm.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl p-4 shadow-xs ${activeMethodObj.activeClass}`}
            >
              <span className="text-xs font-semibold">
                {activeMethodObj.name} Send Money নম্বর:
              </span>
              <span className="badge badge-lg text-neutral bg-white px-4 py-3 text-sm font-semibold tracking-wider">
                {activeMethodObj.number}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  ২. কোর্স নির্বাচন করুন
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="select select-bordered select-sm sm:select-md border-primary/25 text-primary w-full rounded-xl font-bold"
                >
                  <option value="Full Job Package (BCS + Bank + Primary + NTRCA)">
                    সম্পূর্ণ জব প্যাকেজ (সব বিষয়)
                  </option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  ৩. পেমেন্টের পরিমাণ (টাকা)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  ৪. যে নম্বর থেকে টাকা পাঠিয়েছেন
                </label>
                <input
                  type="tel"
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  required
                  className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  ৫. Transaction ID (TrxID)
                </label>
                <input
                  type="text"
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="যেমন: 9A7B5C3D1E"
                  required
                  className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-semibold uppercase"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="alert alert-error rounded-xl py-2.5 text-xs font-bold text-white">
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="alert alert-success rounded-xl py-2.5 text-xs font-bold text-white">
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="btn btn-md h-12 w-full rounded-2xl border-amber-400/70 text-sm font-semibold text-white shadow-md"
            >
              {submitting ? "জমা হচ্ছে..." : "✅ পেমেন্ট তথ্য জমা দিন"}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
