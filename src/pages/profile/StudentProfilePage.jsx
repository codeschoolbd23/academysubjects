import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, sendPasswordResetEmail } from "firebase/auth";
import {
  doc,
  onSnapshot,
  setDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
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
  const [saving, setSaving] = useState(false);
  const [allPlatformSubjects, setAllPlatformSubjects] = useState([]);
  const [profile, setProfile] = useState(null);
  const [activePanel, setActivePanel] = useState("none");
  const location = useLocation();
  const paymentModalOpen = location.pathname === "/profile/payment";
  const [isPremium, setIsPremium] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let unsubUserDoc = null;

    const applyDocData = (data, currentUser) => {
      if (!data) return;
      const savedName =
        data.name || data.fullName || currentUser?.displayName || "";
      const cls = data.studentClass || "";
      if (savedName) setName(savedName);
      setStudentClass(cls);
      setRollNumber(data.rollNumber || data.roll || "");
      setInstitution(data.institution || data.college || "");
      setStudyVersion(data.version || data.medium || "bn");
      setPhone(data.phone || data.mobile || currentUser?.phoneNumber || "");
      setIsPremium(Boolean(data.isPremium || data.premiumMember));
      setIsNameLocked(Boolean(data.isNameLocked));
      setIsClassLocked(Boolean(data.isClassLocked || cls));
    };

    getDocs(collection(db, "subjects"))
      .then((snap) =>
        setAllPlatformSubjects(
          snap.docs.map((d) => ({ id: d.id, ...d.data() })),
        ),
      )
      .catch(() => {});

    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubUserDoc) unsubUserDoc();
      if (!currentUser) {
        navigate("/login");
        return;
      }
      setUser(currentUser);
      if (currentUser.displayName)
        setName((prev) => prev || currentUser.displayName);

      unsubUserDoc = onSnapshot(
        doc(db, "users", currentUser.uid),
        async (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data());
            applyDocData(docSnap.data(), currentUser);
          } else if (currentUser.email) {
            try {
              const q = query(
                collection(db, "users"),
                where("email", "==", currentUser.email),
              );
              const qSnap = await getDocs(q);
              if (!qSnap.empty) {
                setProfile(qSnap.docs[0].data());
                applyDocData(qSnap.docs[0].data(), currentUser);
              }
            } catch {}
          }
        },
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

  const [smartMsg, setSmartMsg] = useState({
    open: false,
    title: "",
    message: "",
    email: "",
    type: "success",
  });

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
      btnClass: "btn-primary",
    },
    {
      icon: "▶️",
      title: "ক্লাস ভিডিও লেকচার",
      desc: "YouTube থিয়েটার মোডে রেকর্ডেড ক্লাস ভিডিও দেখুন।",
      btn: "দেখুন →",
      path: "/videos",
      btnClass: "btn-error",
    },
    {
      icon: "📄",
      title: "লেকচার শিট ও PDF",
      desc: "PDF নোটস পড়ুন ও ডাউনলোড করুন।",
      btn: "পড়ুন →",
      path: "/lecture-pdfs",
      btnClass: "btn-secondary",
    },
    {
      icon: "📊",
      title: "কুইজ ফলাফল ও চার্ট",
      desc: "বার চার্ট এবং সঠিক উত্তরসহ উত্তরপত্র দেখুন।",
      btn: "ফলাফল →",
      path: "/results",
      btnClass: "btn-success",
    },
  ];

  const infoItems = [
    {
      icon: "👤",
      label: "পূর্ণ নাম",
      value: name || user?.displayName || "দেওয়া হয়নি",
      upper: true,
    },
    {
      icon: "✉️",
      label: "ইমেইল ঠিকানা",
      value: user?.email || "দেওয়া হয়নি",
      upper: false,
    },
    {
      icon: "🏛️",
      label: "কলেজ / শিক্ষাপ্রতিষ্ঠান",
      value: institution || "দেওয়া হয়নি",
      upper: true,
    },
    {
      icon: "📞",
      label: "মোবাইল নম্বর",
      value: phone || "দেওয়া হয়নি",
      upper: false,
    },
  ];

  const showPremiumBanner = Boolean(
    isPremium ||
    profile?.isPremium ||
    profile?.premiumMember ||
    (Array.isArray(profile?.enrolledCourses) &&
      profile.enrolledCourses.length > 0),
  );

  return (
    <div className="bg-base-200/50 flex min-h-screen flex-col font-sans">
      {!paymentModalOpen && (
        <>
          {/* ???-???? ?????-?? ????????? ??????? ??????? */}
          {showPremiumBanner && (
            <div
              style={{
                background:
                  "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="w-full overflow-hidden rounded-none border-b-2 border-amber-400 px-4 py-3.5 text-left text-white shadow-md sm:px-6 sm:py-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-none border-2 border-amber-300 bg-gradient-to-br from-amber-300 to-yellow-500 text-2xl shadow-md">
                    👑
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge badge-warning badge-sm text-neutral font-black tracking-wider uppercase">
                        ✨ PREMIUM MEMBER
                      </span>
                      {(profile?.studentClass || studentClass) && (
                        <span className="badge badge-outline badge-sm border-amber-300/70 font-black text-amber-200">
                          🎓 {profile?.studentClass || studentClass}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-base font-black text-white sm:text-lg">
                      মেধাপালস প্রিমিয়াম মেম্বারশিপ সক্রিয় আছে
                    </h3>
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                {Array.isArray(profile?.enrolledCourses) &&
                  profile.enrolledCourses.length > 0 && (
                    <div>
                      <span className="mb-1 block text-[11px] font-black text-amber-300">
                        📚 সক্রিয় কোর্সসমূহ:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.enrolledCourses.map((cName, idx) => (
                          <span
                            key={idx}
                            className="badge badge-warning badge-md text-neutral font-black"
                          >
                            ✓ {cName}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {Array.isArray(profile?.allowedSubjects) &&
                  profile.allowedSubjects.length > 0 && (
                    <div>
                      <span className="mb-1.5 block text-[11px] font-black text-sky-300">
                        📘 অনুমোদিত বিষয়সমূহ ({profile.allowedSubjects.length}টি):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.allowedSubjects.map((subId) => {
                          const subObj = allPlatformSubjects.find(
                            (s) => s.id === subId,
                          );
                          return (
                            <span
                              key={subId}
                              className="badge border-white/25 bg-white/15 px-3 py-2.5 text-xs font-bold text-white"
                            >
                              {subObj ? subObj.title : subId}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          )}

          <main className="mx-auto w-full max-w-7xl flex-1 px-3 pt-4 pb-20 text-left sm:px-5">
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
              {/* ??? ????: ???????? ????? */}
              <div className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-lg lg:col-span-4">
                <div className="flex h-1.5 w-full">
                  <div className="bg-primary flex-1" />
                  <div className="bg-secondary flex-1" />
                  <div className="bg-accent flex-1" />
                </div>

                <div className="p-4">
                  <div className="border-base-200 flex items-center gap-3 border-b pb-3.5">
                    {user?.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={name || "Profile"}
                        referrerPolicy="no-referrer"
                        className="border-secondary h-14 w-14 shrink-0 rounded-full border-2 object-cover shadow-sm"
                      />
                    ) : (
                      <div className="bg-primary flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-black text-white shadow-sm">
                        👤
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-primary truncate text-base font-black tracking-wide uppercase sm:text-lg">
                          {name || user?.displayName || "নাম সেট করা হয়নি"}
                        </span>
                        <span
                          title="Verified"
                          className="badge badge-success badge-xs font-black text-white"
                        >
                          ✓
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="badge badge-primary badge-sm font-black text-white">
                          🎓 {studentClass || "শ্রেণি নির্ধারিত নয়"}
                        </span>
                        {showPremiumBanner && (
                          <span className="badge badge-warning badge-sm text-neutral font-black">
                            👑 PRO
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {infoItems.slice(0, 2).map((item, idx) => (
                      <div
                        key={idx}
                        className="border-base-300 bg-base-200/60 flex items-center gap-2.5 rounded-2xl border p-2.5"
                      >
                        <span className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black">
                          {item.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="text-base-content/65 block text-[10px] font-extrabold">
                            {item.label}
                          </span>
                          <span
                            className={`text-primary block truncate text-xs font-black sm:text-sm ${item.upper ? "uppercase" : ""}`}
                          >
                            {item.value}
                          </span>
                        </div>
                      </div>
                    ))}

                    <div className="grid grid-cols-2 gap-2">
                      <div className="border-base-300 bg-base-200/60 flex items-center gap-2 rounded-2xl border p-2.5">
                        <span className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-black">
                          🎓
                        </span>
                        <div className="min-w-0">
                          <span className="text-base-content/65 block text-[10px] font-extrabold">
                            শ্রেণি / বিভাগ
                          </span>
                          <span className="text-primary block truncate text-xs font-black">
                            {studentClass || "দেওয়া হয়নি"}
                          </span>
                        </div>
                      </div>

                      <div className="border-base-300 bg-base-200/60 flex items-center gap-2 rounded-2xl border p-2.5">
                        <span className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-black">
                          🆔
                        </span>
                        <div className="min-w-0">
                          <span className="text-base-content/65 block text-[10px] font-extrabold">
                            রোল নম্বর
                          </span>
                          <span className="text-primary block truncate text-xs font-black">
                            {rollNumber || "দেওয়া হয়নি"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {infoItems.slice(2).map((item, idx) => (
                      <div
                        key={idx}
                        className="border-base-300 bg-base-200/60 flex items-center gap-2.5 rounded-2xl border p-2.5"
                      >
                        <span className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black">
                          {item.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="text-base-content/65 block text-[10px] font-extrabold">
                            {item.label}
                          </span>
                          <span
                            className={`text-primary block truncate text-xs font-black sm:text-sm ${item.upper ? "uppercase" : ""}`}
                          >
                            {item.value}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ??? ????: ?????????? ?????? ? ???? ???? ????? */}
              <div className="space-y-4 lg:col-span-8">
                <div className="card border-primary/15 bg-base-100 space-y-3 rounded-3xl border p-4 shadow-lg sm:p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-primary flex items-center gap-2 text-base font-black uppercase sm:text-lg">
                        <span>⚙️</span>
                        <span>অ্যাকাউন্ট সেটিংস</span>
                      </h2>
                      <p className="text-base-content/70 mt-0.5 text-xs font-semibold">
                        প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে বাটনে ক্লিক করুন
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {!showPremiumBanner ? (
                        <button
                          type="button"
                          onClick={() => navigate("/profile/payment")}
                          className="btn btn-xs sm:btn-sm btn-secondary rounded-full font-black text-white shadow-xs"
                        >
                          💳 প্রিমিয়াম আনলক
                        </button>
                      ) : (
                        <span className="badge badge-warning badge-lg text-neutral font-black shadow-xs">
                          👑 প্রিমিয়াম সদস্য
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setActivePanel(
                            activePanel === "edit" ? "none" : "edit",
                          )
                        }
                        className={`btn btn-xs sm:btn-sm rounded-full font-black ${activePanel === "edit" ? "btn-primary text-white" : "btn-outline btn-primary"}`}
                      >
                        {activePanel === "edit"
                          ? "✕ বন্ধ করুন"
                          : "✎ প্রোফাইল এডিট"}
                      </button>
                      <button
                        type="button"
                        onClick={handlePasswordReset}
                        className="btn btn-xs sm:btn-sm btn-outline btn-secondary rounded-full font-black"
                      >
                        🔒 পাসওয়ার্ড
                      </button>
                    </div>
                  </div>

                  {activePanel === "edit" && (
                    <form
                      onSubmit={handleSaveProfile}
                      className="border-base-200 space-y-3 border-t pt-3"
                    >
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="text-primary mb-1 block text-xs font-black">
                            পূর্ণ নাম *
                          </label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isNameLocked}
                            required
                            className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-primary mb-1 block text-xs font-black">
                            শ্রেণি / বিভাগ *
                          </label>
                          <select
                            value={studentClass}
                            onChange={(e) => setStudentClass(e.target.value)}
                            disabled={isClassLocked}
                            required
                            className="select select-bordered select-sm sm:select-md border-primary/25 text-primary w-full rounded-xl font-bold"
                          >
                            <option value="">শ্রেণি নির্বাচন করুন</option>
                            {CLASS_OPTIONS.map((cls) => (
                              <option key={cls} value={cls}>
                                {cls}
                              </option>
                            ))}
                            {studentClass &&
                              !CLASS_OPTIONS.includes(studentClass) && (
                                <option value={studentClass}>
                                  {studentClass}
                                </option>
                              )}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <input
                          type="text"
                          value={rollNumber}
                          onChange={(e) => setRollNumber(e.target.value)}
                          placeholder="রোল নম্বর"
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                        <input
                          type="text"
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          placeholder="শিক্ষাপ্রতিষ্ঠানের নাম"
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="মোবাইল নম্বর"
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                      </div>

                      <div className="flex flex-wrap items-end justify-between gap-2">
                        <div>
                          <label className="text-primary mb-1 block text-xs font-black">
                            পড়াশোনার মাধ্যম
                          </label>
                          <select
                            value={studyVersion}
                            onChange={(e) => setStudyVersion(e.target.value)}
                            className="select select-bordered select-sm border-primary/25 text-primary rounded-xl font-bold"
                          >
                            <option value="bn">বাংলা ভার্সন</option>
                            <option value="en">ইংরেজি ভার্সন</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActivePanel("none")}
                            className="btn btn-sm btn-ghost rounded-full font-bold"
                          >
                            বাতিল
                          </button>
                          <button
                            type="submit"
                            disabled={saving}
                            className="btn btn-sm btn-success rounded-full px-5 font-black text-white"
                          >
                            {saving ? "সেভ হচ্ছে..." : "💾 আপডেট সেভ করুন"}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>

                {/* ??? ???? ???? ????? */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {quickLinks.map((item, idx) => (
                    <div
                      key={idx}
                      className="card group border-primary/15 bg-base-100 flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl shadow-2xs">
                          {item.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-primary text-sm font-black sm:text-base">
                            {item.title}
                          </h3>
                          <p className="text-base-content/75 mt-1 text-xs leading-snug font-semibold">
                            {item.desc}
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => navigate(item.path)}
                          className={`btn btn-xs sm:btn-sm rounded-full font-black text-white shadow-xs ${item.btnClass}`}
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
        </>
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
