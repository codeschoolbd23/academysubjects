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
      alert("আপনার প্রোফাইল সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("প্রোফাইল সেভ করতে সমস্যা হয়েছে: " + err.message);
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
        message: "পাসওয়ার্ড রিসেটের জন্য আপনার অ্যাকাউন্টে ইমেইল যুক্ত থাকতে হবে।",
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
        title: "পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে",
        message: "আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।",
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

  return (
    <div className="flex min-h-screen flex-col font-sans bg-transparent">
      {!paymentModalOpen && (
        <main className="mx-auto w-full max-w-7xl flex-1 px-3 pt-6 pb-20 text-left bg-transparent">
          <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-12 bg-transparent">
            {/* ??? ????: ???????? ??????? ? ???? ????????? (? ????) */}
            <div className="overflow-hidden rounded-2xl p-3 shadow-sm lg:col-span-4">
              <div className="flex items-center gap-2.5 px-1 py-2">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt={name || "Profile"} referrerPolicy="no-referrer" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
                    <span className="text-lg font-black">👤</span>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-lg font-black tracking-wide uppercase">{name || user?.displayName || "নাম সেট করা হয়নি"}</span>
                    <span title="ভেরিফাইড" className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-black">✓</span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] leading-none font-black">
                      <span>🎓</span>
                      <span>{studentClass || "শ্রেণি নির্ধারিত নয়"}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-2 space-y-2">
                <div className="flex items-center gap-2 rounded-xl p-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center text-sm font-black">👤</span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-extrabold opacity-75">পূর্ণ নাম</span>
                    <span className="block truncate text-sm font-black uppercase">{name || user?.displayName || "দেওয়া হয়নি"}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl p-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center text-sm font-black">✉️</span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-extrabold opacity-75">ইমেইল ঠিকানা</span>
                    <span className="block truncate text-xs font-black sm:text-sm">{user?.email || "দেওয়া হয়নি"}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1.5 rounded-xl p-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center text-sm font-black">🎓</span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-extrabold opacity-75">শ্রেণি / বিভাগ</span>
                      <span className="block truncate text-xs font-black">{studentClass || "দেওয়া হয়নি"}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-xl p-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center text-sm font-black">🆔</span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-extrabold opacity-75">রোল নম্বর</span>
                      <span className="block truncate text-xs font-black">{rollNumber || "দেওয়া হয়নি"}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl p-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center text-sm font-black">🏛️</span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-extrabold opacity-75">কলেজ / শিক্ষাপ্রতিষ্ঠান</span>
                    <span className="block truncate text-sm font-black uppercase">{institution || "দেওয়া হয়নি"}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl p-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center text-sm font-black">📞</span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-extrabold opacity-75">মোবাইল নম্বর</span>
                    <span className="block truncate text-sm font-black">{phone || "দেওয়া হয়নি"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ??? ????: ?????????? ?????? ? ?????? ??????? ????????? (? ????) */}
            <div className="space-y-2.5 lg:col-span-8">
              <div className="space-y-2 rounded-2xl p-3 shadow-sm">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2 text-base font-black uppercase sm:text-lg">
                      <span>⚙️</span>
                      <span>অ্যাকাউন্ট সেটিংস</span>
                    </div>
                    <p className="mt-0.5 text-xs opacity-80">প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে বাটনে ক্লিক করুন</p>
                  </div>

                  <div className="flex flex-wrap shrink-0 items-center gap-2">
                    {!isPremium ? (
                      <button type="button" onClick={() => navigate("/profile/payment")} className="!rounded-full uppercase h-9 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-black">
                        💳 প্রিমিয়াম আনলক (৳২৯৯)
                      </button>
                    ) : (
                      <span className="rounded-full px-3.5 py-1.5 text-xs font-black">⭐ প্রিমিয়াম সদস্য</span>
                    )}
                    <button type="button" onClick={() => setActivePanel(activePanel === "edit" ? "none" : "edit")} className="!rounded-full uppercase h-9 min-w-[132px] inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-black">
                      {activePanel === "edit" ? "✕ বন্ধ করুন" : "✎ প্রোফাইল এডিট"}
                    </button>
                    <button type="button" onClick={handlePasswordReset} className="!rounded-full uppercase h-9 min-w-[132px] inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-black">
                      🔒 পাসওয়ার্ড
                    </button>
                  </div>
                </div>

                {activePanel === "edit" && (
                  <form onSubmit={handleSaveProfile} className="space-y-2.5 pt-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-black">পূর্ণ নাম *</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={isNameLocked} required className="w-full rounded-xl p-2.5 text-sm font-bold" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-black">শ্রেণি / বিভাগ *</label>
                        <select value={studentClass} onChange={(e) => setStudentClass(e.target.value)} disabled={isClassLocked} required className="w-full rounded-xl p-2.5 text-sm font-bold">
                          <option value="">শ্রেণি নির্বাচন করুন</option>
                          {CLASS_OPTIONS.map((cls) => (<option key={cls} value={cls}>{cls}</option>))}
                          {studentClass && !CLASS_OPTIONS.includes(studentClass) && (<option value={studentClass}>{studentClass}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input type="text" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} placeholder="রোল নম্বর" className="w-full rounded-xl p-2.5 text-sm font-bold" />
                      <input type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="শিক্ষাপ্রতিষ্ঠানের নাম" className="w-full rounded-xl p-2.5 text-sm font-bold" />
                      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="মোবাইল নম্বর" className="w-full rounded-xl p-2.5 text-sm font-bold" />
                    </div>
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <label className="mb-1 block text-xs font-black">পড়াশোনার মাধ্যম</label>
                        <select value={studyVersion} onChange={(e) => setStudyVersion(e.target.value)} className="rounded-xl p-2 text-xs font-bold">
                          <option value="bn">বাংলা ভার্সন</option>
                          <option value="en">ইংরেজি ভার্সন</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setActivePanel("none")} className="!rounded-full uppercase h-9 min-w-[110px] inline-flex items-center justify-center px-3 text-xs font-black">বাতিল</button>
                        <button type="submit" disabled={saving} className="!rounded-full uppercase h-9 min-w-[140px] inline-flex items-center justify-center px-3.5 text-xs font-black">{saving ? "সেভ হচ্ছে..." : "💾 আপডেট সেভ করুন"}</button>
                      </div>
                    </div>
                  </form>
                )}
              </div>

              {/* ??????? ? ???? ?? */}
              <div className="flex flex-col justify-between gap-2 rounded-2xl p-3 shadow-sm sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center text-xl font-black">📚</div>
                  <div>
                    <div className="text-base font-black uppercase">পাঠ্যবই ও গাইড বই</div>
                    <p className="text-xs opacity-80">সকল শ্রেণির একাডেমিক বই ও গাইড PDF পড়ুন।</p>
                  </div>
                </div>
                <button type="button" onClick={() => navigate("/books")} className="!rounded-full uppercase h-9 w-36 shrink-0 inline-flex items-center justify-center text-xs font-black">বই দেখুন →</button>
              </div>

              {/* ????? ????? ?????? */}
              <div className="flex flex-col justify-between gap-2 rounded-2xl p-3 shadow-sm sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center text-xl font-black">▶️</div>
                  <div>
                    <div className="text-base font-black uppercase">ক্লাস ভিডিও লেকচার</div>
                    <p className="text-xs opacity-80">YouTube থিয়েটার মোডে রেকর্ডেড ক্লাস ভিডিও দেখুন।</p>
                  </div>
                </div>
                <button type="button" onClick={() => navigate("/videos")} className="!rounded-full uppercase h-9 w-36 shrink-0 inline-flex items-center justify-center text-xs font-black">দেখুন →</button>
              </div>

              {/* ?????? ??? ? PDF */}
              <div className="flex flex-col justify-between gap-2 rounded-2xl p-3 shadow-sm sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center text-xl font-black">📄</div>
                  <div>
                    <div className="text-base font-black uppercase">লেকচার শিট ও PDF</div>
                    <p className="text-xs opacity-80">PDF নোটস পড়ুন ও ডাউনলোড করুন।</p>
                  </div>
                </div>
                <button type="button" onClick={() => navigate("/lecture-pdfs")} className="!rounded-full uppercase h-9 w-36 shrink-0 inline-flex items-center justify-center text-xs font-black">পড়ুন →</button>
              </div>

              {/* ???? ????? ? ????? */}
              <div className="flex flex-col justify-between gap-2 rounded-2xl p-3 shadow-sm sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center text-xl font-black">📊</div>
                  <div>
                    <div className="text-base font-black uppercase">কুইজ ফলাফল ও চার্ট</div>
                    <p className="text-xs opacity-80">বার চার্ট এবং সঠিক উত্তরসহ উত্তরপত্র দেখুন।</p>
                  </div>
                </div>
                <button type="button" onClick={() => navigate("/results")} className="!rounded-full uppercase h-9 w-36 shrink-0 inline-flex items-center justify-center text-xs font-black">ফলাফল →</button>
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