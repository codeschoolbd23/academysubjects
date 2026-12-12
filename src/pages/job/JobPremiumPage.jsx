import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, addDoc, serverTimestamp, doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import Footer from "../../components/shared/Footer";

const PAYMENT_METHODS = [
  { id: "bKash", name: "বিকাশ (bKash)",  badge: " ", number: "01302265408" },
  { id: "Nagad", name: "নগদ (Nagad)",  badge: " ", number: "01302265408" },
  { id: "Rocket", name: "রকেট (Rocket)",  badge: " ", number: "013022654089" },
];

export default function JobPremiumPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("Full Job Package (BCS + Bank + Primary + NTRCA)");
  const [method, setMethod] = useState("bKash");
  const [senderNumber, setSenderNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [amount, setAmount] = useState("500");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let unsubSubs = () => {};
    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setIsAdmin(u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase());
      try {
        const snap = await getDoc(doc(db, "users", u.uid));
        if (snap.exists()) setUserProfile(snap.data());
      } catch {}
      unsubSubs = onSnapshot(collection(db, "subjects"), (snap) => {
        setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
    });
    return () => { unsubAuth(); unsubSubs(); };
  }, [navigate]);

  const activeMethodObj = PAYMENT_METHODS.find((m) => m.id === method) || PAYMENT_METHODS[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(""); setSuccessMsg("");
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
      setSenderNumber(""); setTrxId("");
    } catch {
      setErrorMsg("পেমেন্ট জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally { setSubmitting(false); }
  };

  return (
    <div className="flex min-h-[100dvh] w-full flex-col  text-left font-sans rounded-none shadow-none border-0 bg-transparent">
      <main className="w-full max-w-full flex-1 sm: m-0 p-0.5 bg-transparent">
        <div className="overflow-hidden -4 -[#000080]/20 -red-600 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
          <div className="flex h-1.5 w-full rounded-none shadow-none border-0 bg-transparent"><div className="flex-1  rounded-none shadow-none border-0 bg-transparent" /><div className="flex-1  rounded-none shadow-none border-0 bg-transparent" /><div className="flex-1 rounded-none shadow-none border-0 bg-transparent" /></div>
          <div className="bg-linear- ] px-2 pt-0 mt-0 pb-4  rounded-none shadow-none border-0 bg-transparent">
            <h1 style={{ fontSize: "19px", lineHeight: "1.3", margin: 0 }} className="font-semibold ">💎 প্রিমিয়াম কোর্স পেমেন্ট (bKash / Nagad / Rocket)</h1>
            <p className="mt-1 text-xs font-semibold ">নিচের যেকোনো মাধ্যমে Send Money করে TrxID জমা দিন।</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-0.5.5 p-3.5 sm:p-2">
            <div>
              <label className="mb-2 block text-xs font-semibold ">১. পেমেন্ট মাধ্যম নির্বাচন করুন:</label>
              <div className="grid grid-cols-3 gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                {PAYMENT_METHODS.map((pm) => {
                  const active = method === pm.id;
                  return (
                    <button key={pm.id} type="button" onClick={() => setMethod(pm.id)} className={`cursor-pointer  p-3 text-center transition ${active ? `${pm.color}  -[#000080] font-semibold shadow-none` : "-200    font-bold"}`}>
                      <span className={`inline-block px-2 py-0.5 text-[10px] font-semibold mb-1 ${pm.badge}`}>{pm.id}</span>
                      <span className="block text-xs">{pm.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={` p-3.5 ${activeMethodObj.color}`}>
              <div className="flex flex-wrap items-center justify-between gap-0.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                <span className="text-xs font-semibold">{activeMethodObj.name} Send Money নম্বর:</span>
                <span className=" px-3 py-1 text-sm font-semibold tracking-wider ">{activeMethodObj.number}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-0.5.5 sm:grid-cols-2 rounded-none shadow-none border-0 bg-transparent">
              <div>
                <label className="mb-1 block text-xs font-semibold ">২. কোর্স নির্বাচন করুন</label>
                <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className="w-full -300  px-3 py-2 text-xs font-semibold  -[#000080] focus:outline-none">
                  <option value="Full Job Package (BCS + Bank + Primary + NTRCA)">সম্পূর্ণ জব প্যাকেজ (সব বিষয়)</option>
                  {courses.map((c) => (<option key={c.id} value={c.title}>{c.title}</option>))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold ">৩. পেমেন্টের পরিমাণ (টাকা)</label>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required className="w-full -300  px-3 py-2 text-xs font-semibold  -[#000080] focus:outline-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-0.5.5 sm:grid-cols-2 rounded-none shadow-none border-0 bg-transparent">
              <div>
                <label className="mb-1 block text-xs font-semibold ">৪. যে নম্বর থেকে টাকা পাঠিয়েছেন</label>
                <input type="tel" value={senderNumber} onChange={(e) => setSenderNumber(e.target.value)} placeholder="01XXXXXXXXX" required className="w-full -300  px-3 py-2 text-xs font-semibold  -[#000080] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold ">৫. ট্রানজেকশন আইডি (TrxID)</label>
                <input type="text" value={trxId} onChange={(e) => setTrxId(e.target.value)} placeholder="e.g. 9A7B6C5D4E" required className="w-full -300  px-3 py-2 text-xs font-semibold uppercase  -[#000080] focus:outline-none" />
              </div>
            </div>

            {errorMsg && (<div className="-[1.5px] -600  p-3 text-xs font-bold  rounded-none shadow-none border-0 bg-transparent">{errorMsg}</div>)}
            {successMsg && (<div className="-[1.5px] -600 p-3 text-xs font-bold  rounded-none shadow-none border-0 bg-transparent">{successMsg}</div>)}

            <button type="submit" disabled={submitting} className="w-full cursor-pointer bg-linear- ] pt-0 mt-0 pb-4 sm: font-semibold transition disabled:opacity-50 transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs">
              {submitting ? "জমা হচ্ছে..." : "✅ পেমেন্ট তথ্য জমা দিন"}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
