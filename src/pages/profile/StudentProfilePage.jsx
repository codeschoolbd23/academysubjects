import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, sendPasswordResetEmail } from "firebase/auth";
import { doc, onSnapshot, setDoc, collection, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { CLASS_OPTIONS } from "../../utils/classes";
import Footer from "../../components/shared/Footer";
import PremiumPaymentModal from "../../features/modals/PremiumPaymentModal";
import SmartMessageModal from "../../features/chat/SmartMessageModal";

export default function StudentProfilePage() {
  const [user, setUser] = useState(() => auth.currentUser);
  const [name, setName] = useState(() => auth.currentUser?.displayName || "");
  const [studentClass, setStudentClass] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [institution, setInstitution] = useState("");
  const [studyVersion, setStudyVersion] = useState("bn");
  const [phone, setPhone] = useState(() => auth.currentUser?.phoneNumber || "");
  const [isNameLocked, setIsNameLocked] = useState(false);
  const [isClassLocked, setIsClassLocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activePanel, setActivePanel] = useState("none");
  const location = useLocation();
  const paymentModalOpen = location.pathname === "/profile/payment";
  const [isPremium, setIsPremium] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let unsubUserDoc = null;

    const applyDocData = (data, currentUser) => {
      if (!data) return;
      const savedName = data.name || data.fullName || currentUser?.displayName || "";
      const cls = data.studentClass || "";
      if (savedName) setName(savedName);
      setStudentClass(cls);
      setRollNumber(data.rollNumber || data.roll || "");
      setInstitution(data.institution || data.college || "");
      setStudyVersion(data.version || data.medium || "bn");
      setPhone(data.phone || data.mobile || currentUser?.phoneNumber || "");
      setIsPremium(Boolean(data.isPremium));
      setIsNameLocked(Boolean(data.isNameLocked));
      setIsClassLocked(Boolean(data.isClassLocked || cls));
    };

    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubUserDoc) unsubUserDoc();
      if (!currentUser) {
        navigate("/login");
        return;
      }
      setUser(currentUser);
      if (currentUser.displayName) setName((prev) => prev || currentUser.displayName);

      unsubUserDoc = onSnapshot(
        doc(db, "users", currentUser.uid),
        async (docSnap) => {
          if (docSnap.exists()) {
            applyDocData(docSnap.data(), currentUser);
          } else if (currentUser.email) {
            try {
              const q = query(collection(db, "users"), where("email", "==", currentUser.email));
              const qSnap = await getDocs(q);
              if (!qSnap.empty) {
                applyDocData(qSnap.docs[0].data(), currentUser);
              }
            } catch (e) {}
          }
          setLoading(false);
        },
        () => setLoading(false)
      );
    });

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
    };
  }, [navigate]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user || !name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        rollNumber: rollNumber.trim(),
        roll: rollNumber.trim(),
        institution: institution.trim(),
        version: studyVersion,
        medium: studyVersion === "en" ? "English Version" : "Bangla Version",
        phone: phone.trim(),
        email: user.email || "",
        updatedAt: serverTimestamp(),
      };
      if (!isNameLocked && name.trim()) {
        payload.name = name.trim();
        payload.fullName = name.trim();
        payload.isNameLocked = true;
      }
      if (!isClassLocked && studentClass.trim()) {
        payload.studentClass = studentClass.trim();
        payload.allowedSubjects = [];
        payload.isClassLocked = true;
      }
      await setDoc(doc(db, "users", user.uid), payload, { merge: true });
      setActivePanel("none");
      alert("আপনার প্রোফাইল সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("প্রোফাইল সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const [smartMsg, setSmartMsg] = useState({ open: false, title: "", message: "", email: "", type: "success" });

  const handlePasswordReset = async () => {
    if (!user?.email) {
      setSmartMsg({
        open: true,
        title: "ইমেইল পাওয়া যায়নি",
        message: "পাসওয়ার্ড রিসেটের জন্য আপনার অ্যাকাউন্টে ইমেইল যুক্ত থাকতে হবে।",
        email: "",
        type: "error",
      });
      return;
    }
    try {
      await sendPasswordResetEmail(auth, user.email, {
        url: window.location.origin + "/auth-action",
        handleCodeInApp: false,
      });
      setSmartMsg({
        open: true,
        title: "পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে",
        message: "আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।",
        email: user.email,
        type: "success",
      });
    } catch (err) {
      setSmartMsg({
        open: true,
        title: "ইমেইল পাঠাতে সমস্যা হয়েছে",
        message: err.message,
        email: "",
        type: "error",
      });
    }
  };

  const quickLinks = [
    {
      icon: "📚",
      title: "পাঠ্যবই ও গাইড বই",
      desc: "সকল শ্রেণির একাডেমিক বই ও গাইড PDF পড়ুন।",
      btn: "বই দেখুন →",
      path: "/books",
      accent: "linear-gradient(135deg, #000080 0%, #2563eb 100%)",
    },
    {
      icon: "▶️",
      title: "ক্লাস ভিডিও লেকচার",
      desc: "YouTube থিয়েটার মোডে রেকর্ডেড ক্লাস ভিডিও দেখুন।",
      btn: "দেখুন →",
      path: "/videos",
      accent: "linear-gradient(135deg, #b91c1c 0%, #ef4444 100%)",
    },
    {
      icon: "📄",
      title: "লেকচার শিট ও PDF",
      desc: "PDF নোটস পড়ুন ও ডাউনলোড করুন।",
      btn: "পড়ুন →",
      path: "/lecture-pdfs",
      accent: "linear-gradient(135deg, #6d28d9 0%, #d611d0 100%)",
    },
    {
      icon: "📊",
      title: "কুইজ ফলাফল ও চার্ট",
      desc: "বার চার্ট এবং সঠিক উত্তরসহ উত্তরপত্র দেখুন।",
      btn: "ফলাফল →",
      path: "/results",
      accent: "linear-gradient(135deg, #047857 0%, #10b981 100%)",
    },
  ];

  const infoItems = [
    { icon: "👤", label: "পূর্ণ নাম", value: name || user?.displayName || "দেওয়া হয়নি", upper: true },
    { icon: "✉️", label: "ইমেইল ঠিকানা", value: user?.email || "দেওয়া হয়নি", upper: false },
    { icon: "🏛️", label: "কলেজ / শিক্ষাপ্রতিষ্ঠান", value: institution || "দেওয়া হয়নি", upper: true },
    { icon: "📞", label: "মোবাইল নম্বর", value: phone || "দেওয়া হয়নি", upper: false },
  ];

  return (
    <div className="flex min-h-screen flex-col font-sans bg-transparent">
      {!paymentModalOpen && (
        <main className="mx-auto w-full max-w-7xl flex-1 px-3 pt-6 pb-20 text-left bg-transparent">
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 bg-transparent">
            {/* ??? ????: ???????? ????? */}
            <div
              style={{ border: "1.5px solid rgba(0, 0, 128, 0.16)", borderRadius: "20px" }}
              className="overflow-hidden rounded-2xl bg-white/95 shadow-md backdrop-blur-md lg:col-span-4"
            >
              <div
                style={{ background: "linear-gradient(90deg, #000080 0%, #6d28d9 50%, #d611d0 100%)" }}
                className="h-1.5 w-full"
              />

              <div className="p-4">
                <div className="flex items-center gap-3 pb-3 border-b border-indigo-900/10">
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={name || "Profile"}
                      referrerPolicy="no-referrer"
                      style={{ border: "2px solid #d611d0" }}
                      className="h-14 w-14 shrink-0 rounded-full object-cover shadow-sm"
                    />
                  ) : (
                    <div
                      style={{ background: "linear-gradient(135deg, #000080, #6d28d9)", color: "#ffffff" }}
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full shadow-sm"
                    >
                      <span className="text-xl font-black">👤</span>
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        style={{ color: "#000080", WebkitTextFillColor: "#000080" }}
                        className="truncate text-base font-black tracking-wide uppercase sm:text-lg"
                      >
                        {name || user?.displayName || "নাম সেট করা হয়নি"}
                      </span>
                      <span
                        title="ভেরিফাইড"
                        style={{ backgroundColor: "#10b981", color: "#ffffff" }}
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-black"
                      >
                        ✓
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span
                        style={{
                          background: "linear-gradient(135deg, #000080 0%, #581c87 100%)",
                          color: "#ffffff",
                          WebkitTextFillColor: "#ffffff",
                        }}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] leading-none font-black shadow-2xs"
                      >
                        <span>🎓</span>
                        <span>{studentClass || "শ্রেণি নির্ধারিত নয়"}</span>
                      </span>
                      {isPremium && (
                        <span
                          style={{ backgroundColor: "#fef08a", color: "#78350f" }}
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-black"
                        >
                          ⭐ PRO
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-2.5">
                  {infoItems.slice(0, 2).map((item, idx) => (
                    <div
                      key={idx}
                      style={{ border: "1px solid rgba(0, 0, 128, 0.1)", backgroundColor: "#f8faff" }}
                      className="flex items-center gap-2.5 rounded-xl p-2.5"
                    >
                      <span
                        style={{ backgroundColor: "rgba(0, 0, 128, 0.08)", color: "#000080" }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-black"
                      >
                        {item.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span
                          style={{ color: "#475569", WebkitTextFillColor: "#475569" }}
                          className="block text-[10px] font-extrabold"
                        >
                          {item.label}
                        </span>
                        <span
                          style={{ color: "#000080", WebkitTextFillColor: "#000080" }}
                          className={`block truncate text-xs font-black sm:text-sm ${item.upper ? "uppercase" : ""}`}
                        >
                          {item.value}
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="grid grid-cols-2 gap-2">
                    <div
                      style={{ border: "1px solid rgba(0, 0, 128, 0.1)", backgroundColor: "#f8faff" }}
                      className="flex items-center gap-2 rounded-xl p-2.5"
                    >
                      <span
                        style={{ backgroundColor: "rgba(0, 0, 128, 0.08)", color: "#000080" }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black"
                      >
                        🎓
                      </span>
                      <div className="min-w-0">
                        <span style={{ color: "#475569", WebkitTextFillColor: "#475569" }} className="block text-[10px] font-extrabold">
                          শ্রেণি / বিভাগ
                        </span>
                        <span style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block truncate text-xs font-black">
                          {studentClass || "দেওয়া হয়নি"}
                        </span>
                      </div>
                    </div>

                    <div
                      style={{ border: "1px solid rgba(0, 0, 128, 0.1)", backgroundColor: "#f8faff" }}
                      className="flex items-center gap-2 rounded-xl p-2.5"
                    >
                      <span
                        style={{ backgroundColor: "rgba(0, 0, 128, 0.08)", color: "#000080" }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black"
                      >
                        🆔
                      </span>
                      <div className="min-w-0">
                        <span style={{ color: "#475569", WebkitTextFillColor: "#475569" }} className="block text-[10px] font-extrabold">
                          রোল নম্বর
                        </span>
                        <span style={{ color: "#000080", WebkitTextFillColor: "#000080" }} className="block truncate text-xs font-black">
                          {rollNumber || "দেওয়া হয়নি"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {infoItems.slice(2).map((item, idx) => (
                    <div
                      key={idx}
                      style={{ border: "1px solid rgba(0, 0, 128, 0.1)", backgroundColor: "#f8faff" }}
                      className="flex items-center gap-2.5 rounded-xl p-2.5"
                    >
                      <span
                        style={{ backgroundColor: "rgba(0, 0, 128, 0.08)", color: "#000080" }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-black"
                      >
                        {item.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span
                          style={{ color: "#475569", WebkitTextFillColor: "#475569" }}
                          className="block text-[10px] font-extrabold"
                        >
                          {item.label}
                        </span>
                        <span
                          style={{ color: "#000080", WebkitTextFillColor: "#000080" }}
                          className={`block truncate text-xs font-black sm:text-sm ${item.upper ? "uppercase" : ""}`}
                        >
                          {item.value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ??? ????: ?????????? ?????? ? ??????? ????-??????? ????????? */}
            <div className="space-y-3 lg:col-span-8">
              <div
                style={{ border: "1.5px solid rgba(0, 0, 128, 0.16)", borderRadius: "20px" }}
                className="space-y-3 rounded-2xl bg-white/95 p-4 shadow-md backdrop-blur-md"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div
                      style={{ color: "#000080", WebkitTextFillColor: "#000080" }}
                      className="flex items-center gap-2 text-base font-black uppercase sm:text-lg"
                    >
                      <span>⚙️</span>
                      <span>অ্যাকাউন্ট সেটিংস</span>
                    </div>
                    <p style={{ color: "#475569", WebkitTextFillColor: "#475569" }} className="mt-0.5 text-xs font-semibold">
                      প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে বাটনে ক্লিক করুন
                    </p>
                  </div>

                  <div className="flex flex-wrap shrink-0 items-center gap-2">
                    {!isPremium ? (
                      <button
                        type="button"
                        onClick={() => navigate("/profile/payment")}
                        style={{
                          background: "linear-gradient(135deg, #7e22ce 0%, #d611d0 55%, #ff4500 100%)",
                          color: "#ffffff",
                          WebkitTextFillColor: "#ffffff",
                          border: "1px solid rgba(250, 204, 21, 0.7)",
                        }}
                        className="!rounded-full uppercase h-9 min-w-[144px] inline-flex cursor-pointer items-center justify-center gap-1.5 px-4 text-xs font-black shadow-sm transition hover:scale-105"
                      >
                        💳 প্রিমিয়াম আনলক (৳২৯৯)
                      </button>
                    ) : (
                      <span
                        style={{ background: "linear-gradient(135deg, #facc15, #f59e0b)", color: "#000080" }}
                        className="rounded-full px-3.5 py-1.5 text-xs font-black shadow-2xs"
                      >
                        ⭐ প্রিমিয়াম সদস্য
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setActivePanel(activePanel === "edit" ? "none" : "edit")}
                      style={{
                        background: "linear-gradient(135deg, #000080 0%, #4338ca 100%)",
                        color: "#ffffff",
                        WebkitTextFillColor: "#ffffff",
                      }}
                      className="!rounded-full uppercase h-9 min-w-[132px] inline-flex cursor-pointer items-center justify-center gap-1.5 px-3.5 text-xs font-black shadow-sm transition hover:scale-105"
                    >
                      {activePanel === "edit" ? "✕ বন্ধ করুন" : "✎ প্রোফাইল এডিট"}
                    </button>
                    <button
                      type="button"
                      onClick={handlePasswordReset}
                      style={{
                        background: "linear-gradient(135deg, #1e1b4b 0%, #581c87 100%)",
                        color: "#ffffff",
                        WebkitTextFillColor: "#ffffff",
                      }}
                      className="!rounded-full uppercase h-9 min-w-[132px] inline-flex cursor-pointer items-center justify-center gap-1.5 px-3.5 text-xs font-black shadow-sm transition hover:scale-105"
                    >
                      🔒 পাসওয়ার্ড
                    </button>
                  </div>
                </div>

                {activePanel === "edit" && (
                  <form onSubmit={handleSaveProfile} className="space-y-2.5 border-t border-indigo-900/10 pt-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <label style={{ color: "#000080" }} className="mb-1 block text-xs font-black">পূর্ণ নাম *</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={isNameLocked} required style={{ border: "1.5px solid rgba(0,0,128,0.2)" }} className="w-full rounded-xl bg-white p-2.5 text-sm font-bold text-slate-800" />
                      </div>
                      <div>
                        <label style={{ color: "#000080" }} className="mb-1 block text-xs font-black">শ্রেণি / বিভাগ *</label>
                        <select value={studentClass} onChange={(e) => setStudentClass(e.target.value)} disabled={isClassLocked} required style={{ border: "1.5px solid rgba(0,0,128,0.2)" }} className="w-full rounded-xl bg-white p-2.5 text-sm font-bold text-slate-800">
                          <option value="">শ্রেণি নির্বাচন করুন</option>
                          {CLASS_OPTIONS.map((cls) => (<option key={cls} value={cls}>{cls}</option>))}
                          {studentClass && !CLASS_OPTIONS.includes(studentClass) && (<option value={studentClass}>{studentClass}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input type="text" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} placeholder="রোল নম্বর" style={{ border: "1.5px solid rgba(0,0,128,0.2)" }} className="w-full rounded-xl bg-white p-2.5 text-sm font-bold text-slate-800" />
                      <input type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="শিক্ষাপ্রতিষ্ঠানের নাম" style={{ border: "1.5px solid rgba(0,0,128,0.2)" }} className="w-full rounded-xl bg-white p-2.5 text-sm font-bold text-slate-800" />
                      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="মোবাইল নম্বর" style={{ border: "1.5px solid rgba(0,0,128,0.2)" }} className="w-full rounded-xl bg-white p-2.5 text-sm font-bold text-slate-800" />
                    </div>
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <label style={{ color: "#000080" }} className="mb-1 block text-xs font-black">পড়াশোনার মাধ্যম</label>
                        <select value={studyVersion} onChange={(e) => setStudyVersion(e.target.value)} style={{ border: "1.5px solid rgba(0,0,128,0.2)" }} className="rounded-xl bg-white p-2 text-xs font-bold text-slate-800">
                          <option value="bn">বাংলা ভার্সন</option>
                          <option value="en">ইংরেজি ভার্সন</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setActivePanel("none")} style={{ backgroundColor: "#e2e8f0", color: "#1e293b", WebkitTextFillColor: "#1e293b" }} className="!rounded-full uppercase h-9 min-w-[110px] inline-flex cursor-pointer items-center justify-center px-3 text-xs font-black">বাতিল</button>
                        <button type="submit" disabled={saving} style={{ background: "linear-gradient(135deg, #047857, #10b981)", color: "#ffffff", WebkitTextFillColor: "#ffffff" }} className="!rounded-full uppercase h-9 min-w-[140px] inline-flex cursor-pointer items-center justify-center px-3.5 text-xs font-black shadow-sm">{saving ? "সেভ হচ্ছে..." : "💾 আপডেট সেভ করুন"}</button>
                      </div>
                    </div>
                  </form>
                )}
              </div>

              {/* ??? ??????? ????? ??????? ????? */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {quickLinks.map((item, idx) => (
                  <div
                    key={idx}
                    style={{ border: "1.5px solid rgba(0, 0, 128, 0.14)", borderRadius: "18px" }}
                    className="group flex flex-col justify-between gap-3 rounded-2xl bg-white/95 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        style={{ background: item.accent, color: "#ffffff" }}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl shadow-xs"
                      >
                        {item.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div
                          style={{ color: "#000080", WebkitTextFillColor: "#000080" }}
                          className="text-sm font-black uppercase sm:text-base"
                        >
                          {item.title}
                        </div>
                        <p style={{ color: "#475569", WebkitTextFillColor: "#475569" }} className="mt-1 text-xs font-semibold leading-snug">
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => navigate(item.path)}
                        style={{
                          background: item.accent,
                          color: "#ffffff",
                          WebkitTextFillColor: "#ffffff",
                        }}
                        className="!rounded-full uppercase h-8 px-4 inline-flex cursor-pointer items-center justify-center text-xs font-black shadow-xs transition group-hover:scale-105"
                      >
                        {item.btn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      )}

      <PremiumPaymentModal
        isOpen={paymentModalOpen}
        onClose={() => navigate("/profile")}
        courseTitle="সকল প্রিমিয়াম কোর্স ও মডেল টেস্ট (All-Access)"
        courseAmount={299}
        studentProfile={{ name, studentClass }}
      />
      <SmartMessageModal
        isOpen={smartMsg.open}
        onClose={() => setSmartMsg((prev) => ({ ...prev, open: false }))}
        title={smartMsg.title}
        message={smartMsg.message}
        email={smartMsg.email}
        type={smartMsg.type}
      />
      <Footer />
    </div>
  );
}
