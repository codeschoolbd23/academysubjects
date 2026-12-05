import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  onAuthStateChanged,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { CLASS_OPTIONS } from "../constants/classes";
import Footer from "../footer/Footer";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";
import PremiumPaymentModal from "../payment/PremiumPaymentModal";
import SmartMessageModal from "../brand/SmartMessageModal";

export default function StudentProfilePage() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [institution, setInstitution] = useState("");
  const [studyVersion, setStudyVersion] = useState("bn");
  const [phone, setPhone] = useState("");

  const [isNameLocked, setIsNameLocked] = useState(false);
  const [isClassLocked, setIsClassLocked] = useState(false);
  const [isJobStudent, setIsJobStudent] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activePanel, setActivePanel] = useState("none");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    let unsubUserDoc = null;

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      if (unsubUserDoc) unsubUserDoc();

      if (!currentUser) {
        navigate("/");
        return;
      }

      setUser(currentUser);

      unsubUserDoc = onSnapshot(
        doc(db, "users", currentUser.uid),
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            const savedName =
              data.name || data.fullName || currentUser.displayName || "";
            const cls = data.studentClass || "";

            setName(savedName);
            setStudentClass(cls);
            setRollNumber(data.rollNumber || data.roll || "");
            setInstitution(data.institution || "");
            setStudyVersion(
              (typeof data !== "undefined"
                ? data.version || data.medium
                : "") || "bn",
            );
            setPhone(data.phone || currentUser.phoneNumber || "");

            setIsNameLocked(Boolean(data.isNameLocked));
            setIsClassLocked(Boolean(data.isClassLocked || cls));

            const clsLower = String(cls).toLowerCase();
            setIsJobStudent(
              clsLower.includes("job") ||
                clsLower.includes("চাকরি") ||
                clsLower.includes("bcs"),
            );
          } else {
            setName(currentUser.displayName || "");
            setPhone(currentUser.phoneNumber || "");
            setIsNameLocked(false);
            setIsClassLocked(false);
            setIsJobStudent(false);
          }
          setLoading(false);
        },
        (err) => {
          console.error("Profile sync error:", err);
          setLoading(false);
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
        message: "পাসওয়ার্ড রিসেটের জন্য আপনার অ্যাকাউন্টে ইমেইল যুক্ত থাকতে হবে।",
        email: "",
        type: "error",
      });
      return;
    }

    try {
      const actionCodeSettings = {
        url: `${window.location.origin}/auth-action`,
        handleCodeInApp: false,
      };

      await sendPasswordResetEmail(auth, user.email, actionCodeSettings);

      setSmartMsg({
        open: true,
        title: "পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে",
        message:
          "আপনার পাসওয়ার্ড পরিবর্তনের জন্য একটি নিরাপদ লিংক নিচের ইমেইলে পাঠানো হয়েছে। ইমেইলের লিংকে ক্লিক করে নতুন পাসওয়ার্ড সেট করুন।",
        email: user.email,
        type: "success",
      });
    } catch (err) {
      setSmartMsg({
        open: true,
        title: "ইমেইল পাঠাতে সমস্যা হয়েছে",
        message: "অনুগ্রহ করে আবার চেষ্টা করুন। বিস্তারিত: " + err.message,
        email: "",
        type: "error",
      });
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-sm font-black text-[#000080]">প্রোফাইল লোড হচ্ছে...</p>
      </div>
    );
  }

  const homeRoute = isJobStudent ? "/job" : "/home";

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 font-sans">
      {/* টপ নেভবার (Yellow - Blue - Red - Green) */}
      <header className="fixed top-0 right-0 left-0 z-50 w-full border-b-2 border-yellow-400 bg-linear-to-r from-[#000070] via-[#000080] to-red-900 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6">
          <div
            onClick={() => navigate(homeRoute)}
            className="flex min-w-0 items-center gap-2.5"
          >
            <MedhaPulseLogo
              subtitle="শিক্ষার্থী প্রোফাইল ও স্টাডি ড্যাশবোর্ড"
              userClass={user?.uid ? studentClass : ""}
            />
          </div>

          <div className="hidden shrink-0 items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={() => navigate(homeRoute)}
              className="inline-flex items-center gap-1.5 border-b-2 border-red-600 bg-yellow-400 px-4 py-2 text-xs font-black text-[#000080] transition hover:bg-emerald-500 hover:text-white"
            >
              {isJobStudent ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    className="h-4 w-4 shrink-0"
                  >
                    <rect x="2" y="7" width="20" height="14" rx="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                  <span>জব পাতা</span>
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    className="h-4 w-4 shrink-0"
                  >
                    <path
                      d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>হোম পেজ</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/results")}
              className="border-b-2 border-yellow-400 bg-emerald-600 px-4 py-2 text-xs font-black text-white transition hover:bg-emerald-700"
            >
              📊 ফলাফল
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border-b-2 border-yellow-400 bg-red-600 px-4 py-2 text-xs font-black text-white transition hover:bg-red-700"
            >
              ⏻ লগআউট
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center border border-white/25 bg-white/15 font-black text-yellow-300 md:hidden"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="space-y-2 border-t border-white/15 bg-[#000060] px-4 py-3 text-left md:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(homeRoute);
              }}
              className="inline-flex w-full items-center gap-2 bg-yellow-400 px-3 py-2 text-left text-xs font-black text-[#000080]"
            >
              {isJobStudent ? (
                <>
                  <span>💼</span>
                  <span>জব পাতা</span>
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    className="h-4 w-4 shrink-0"
                  >
                    <path
                      d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>হোম পেজ</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/results");
              }}
              className="w-full bg-emerald-600 px-3 py-2 text-left text-xs font-black text-white"
            >
              📊 ফলাফল দেখুন
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full bg-red-600 px-3 py-2 text-center text-xs font-black text-white"
            >
              ⏻ লগআউট করুন
            </button>
          </div>
        )}
      </header>
      {/* মূল দুই-কলাম লেআউট */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 pt-20 pb-10 text-left sm:px-6">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* বাম কলাম: প্রোফাইল ব্যানার ও তথ্য কার্ডসমূহ (৪ কলাম) */}
          <div className="overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-red-600 bg-white shadow-md lg:col-span-4">
            {/* ৩-রঙা স্ট্রাইপ (Blue - Red - Yellow) */}
            <div className="flex h-1 w-full">
              <div className="flex-1 bg-[#000080]" />
              <div className="flex-1 bg-red-600" />
              <div className="flex-1 bg-yellow-400" />
            </div>

            {/* অর্ধেক উচ্চতার আল্ট্রা-কমপ্যাক্ট প্রোফাইল হেডার কার্ড */}
            <div className="flex items-center gap-2.5 border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] via-blue-950 to-red-800 px-3 py-6 text-white">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={name || "Profile"}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 shrink-0 rounded-full border-2 border-yellow-400 bg-[#000080] object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-red-600 bg-yellow-400 text-[#000080]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5"
                  >
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                  </svg>
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span
                    style={{ fontSize: "32px", lineHeight: "1.2", margin: 0 }}
                    className="truncate font-black tracking-wide text-yellow-300"
                  >
                    {name || "নাম সেট করা হয়নি"}
                  </span>
                  <span
                    title="ভেরিফাইড শিক্ষার্থী"
                    className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-[9px] font-black text-[#000080]"
                  >
                    ✓
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 border-b-2 border-red-600 bg-yellow-400 px-2 py-0.5 text-[10px] leading-none font-black text-[#000080] shadow-2xs">
                    <span>🎓</span>
                    <span>{studentClass || "শ্রেণি নির্ধারিত নয়"}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* তথ্য তালিকা (Yellow, Blue, Red, Green অ্যাকসেন্ট বর্ডার) */}
            <div className="space-y-2.5 p-4">
              {/* ১. পূর্ণ নাম */}
              <div className="flex items-center gap-3 border border-l-4 border-blue-200 border-l-[#000080] bg-blue-50/70 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#000080] text-sm font-black text-yellow-300">
                  👤
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-red-600">
                    পূর্ণ নাম
                  </span>
                  <span className="block truncate text-sm font-black text-[#000080]">
                    {name || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ২. ইমেইল ঠিকানা */}
              <div className="flex items-center gap-3 border border-l-4 border-emerald-200 border-l-emerald-600 bg-emerald-50/70 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-emerald-600 text-sm font-black text-white">
                  ✉️
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-emerald-800">
                    ইমেইল ঠিকানা
                  </span>
                  <span className="block truncate text-xs font-black text-[#000080] sm:text-sm">
                    {user?.email || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ৩. শ্রেণি / বিভাগ */}
              <div className="flex items-center gap-3 border border-l-4 border-yellow-300 border-l-yellow-500 bg-yellow-50/80 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-yellow-400 text-sm font-black text-[#000080]">
                  🎓
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-red-600">
                    শ্রেণি / বিভাগ
                  </span>
                  <span className="block truncate text-sm font-black text-[#000080]">
                    {studentClass || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ৪. রোল নম্বর */}
              <div className="flex items-center gap-3 border border-l-4 border-red-200 border-l-red-600 bg-red-50/70 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-red-600 text-sm font-black text-yellow-300">
                  🆔
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-red-700">
                    রোল নম্বর
                  </span>
                  <span className="block truncate text-sm font-black text-[#000080]">
                    {rollNumber || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ৫. কলেজ / শিক্ষাপ্রতিষ্ঠান */}
              <div className="flex items-center gap-3 border border-l-4 border-blue-200 border-l-[#000080] bg-blue-50/70 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#000080] text-sm font-black text-emerald-300">
                  🏛️
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-red-600">
                    কলেজ / শিক্ষাপ্রতিষ্ঠান
                  </span>
                  <span className="block truncate text-sm font-black text-[#000080]">
                    {institution || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ৬. মোবাইল নম্বর */}
              <div className="flex items-center gap-3 border border-l-4 border-emerald-200 border-l-emerald-600 bg-emerald-50/70 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-emerald-600 text-sm font-black text-yellow-300">
                  📞
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-emerald-800">
                    মোবাইল নম্বর
                  </span>
                  <span className="block truncate text-sm font-black text-[#000080]">
                    {phone || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ডান কলাম: অ্যাকাউন্ট সেটিংস ও স্টাডি রিসোর্স কার্ডসমূহ (৮ কলাম) */}
          <div className="space-y-4 lg:col-span-8">
            {/* ১. অ্যাকাউন্ট সেটিংস কার্ড */}
            <div className="space-y-4 border-2 border-t-4 border-[#000080]/20 border-t-yellow-400 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col justify-between gap-3 sm:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-black text-[#000080] sm:text-lg">
                    <span className="text-yellow-500">⚙️</span>
                    <span>অ্যাকাউন্ট সেটিংস</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে বাটনে ক্লিক করুন
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!isPremium ? (
                    <button
                      type="button"
                      onClick={() => setPaymentModalOpen(true)}
                      className="cursor-pointer border-b-2 border-[#000080] bg-gradient-to-r from-red-600 to-amber-500 px-4 py-2 text-xs font-black text-white shadow-sm transition hover:from-[#000080] hover:to-red-600"
                    >
                      💳 প্রিমিয়াম আনলক (৳২৯৯)
                    </button>
                  ) : (
                    <span className="border border-emerald-400 bg-emerald-100 px-3 py-1.5 text-xs font-black text-emerald-800">
                      ⭐ প্রিমিয়াম সদস্য
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setActivePanel(activePanel === "edit" ? "none" : "edit")
                    }
                    className="border-b-2 border-red-600 bg-[#000080] px-4 py-2 text-xs font-black text-yellow-300 transition hover:bg-blue-900"
                  >
                    {activePanel === "edit" ? "✕ বন্ধ করুন" : "✎ প্রোফাইল এডিট"}
                  </button>

                  <button
                    type="button"
                    onClick={handlePasswordReset}
                    className="border-b-2 border-[#000080] bg-emerald-600 px-4 py-2 text-xs font-black text-white transition hover:bg-emerald-700"
                  >
                    🔒 পাসওয়ার্ড
                  </button>
                </div>
              </div>

              {/* প্রোফাইল এডিট ফর্ম (নাম ও শ্রেণি লক বাটনসহ) */}
              {activePanel === "edit" && (
                <form
                  onSubmit={handleSaveProfile}
                  className="space-y-3 border-t-2 border-slate-100 pt-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-black text-[#000080]">
                        পূর্ণ নাম *{" "}
                        {isNameLocked && (
                          <span className="text-[10px] text-red-600">
                            (লক করা)
                          </span>
                        )}
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={isNameLocked}
                        required
                        className={`w-full border p-2.5 text-sm font-bold focus:outline-none ${
                          isNameLocked
                            ? "cursor-not-allowed border-slate-300 bg-slate-200 text-slate-600"
                            : "border-blue-300 bg-blue-50 text-[#000080]"
                        }`}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-black text-[#000080]">
                        শ্রেণি / বিভাগ *{" "}
                        {isClassLocked && (
                          <span className="text-[10px] text-red-600">
                            (ডিজেবল)
                          </span>
                        )}
                      </label>
                      <select
                        value={studentClass}
                        onChange={(e) => setStudentClass(e.target.value)}
                        disabled={isClassLocked}
                        required
                        className={`w-full border p-2.5 text-sm font-bold focus:outline-none ${
                          isClassLocked
                            ? "cursor-not-allowed border-slate-300 bg-slate-200 text-slate-600"
                            : "border-blue-300 bg-blue-50 text-[#000080] "
                        }`}
                      >
                        <option value="">শ্রেণি নির্বাচন করুন</option>
                        {CLASS_OPTIONS.map((cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ))}
                        {studentClass &&
                          !CLASS_OPTIONS.includes(studentClass) && (
                            <option value={studentClass}>{studentClass}</option>
                          )}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="রোল নম্বর"
                      className="w-full border border-slate-300 bg-slate-50 p-2.5 text-sm font-bold text-[#000080]"
                    />
                    <input
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="শিক্ষাপ্রতিষ্ঠানের নাম"
                      className="w-full border border-slate-300 bg-slate-50 p-2.5 text-sm font-bold text-[#000080]"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="মোবাইল নম্বর"
                      className="w-full border border-slate-300 bg-slate-50 p-2.5 text-sm font-bold text-[#000080]"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePanel("none")}
                      className="border border-red-300 bg-red-50 px-4 py-2 text-xs font-black text-red-700"
                    >
                      বাতিল
                    </button>
                    <div>
                      <label className="mb-1 block text-xs font-black text-[#000080]">
                        পড়াশোনার মাধ্যম (Version)
                      </label>
                      <select
                        value={studyVersion}
                        onChange={(e) => setStudyVersion(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none"
                      >
                        <option value="bn">
                          🇧🇩 বাংলা ভার্সন (Bangla Version)
                        </option>
                        <option value="en">
                          🇬🇧 ইংরেজি ভার্সন (English Version)
                        </option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="border-b-2 border-red-600 bg-gradient-to-r from-[#000080] to-emerald-600 px-5 py-2 text-xs font-black text-yellow-300"
                    >
                      {saving ? "সেভ হচ্ছে..." : "💾 আপডেট সেভ করুন"}
                    </button>
                  </div>
                </form>
              )}
            </div>
            {/* ২. আমার স্টাডি লকার */}
            <div className="flex flex-col justify-between gap-3 border-2 border-l-4 border-[#000080]/15 border-l-yellow-400 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-2 border-red-600 bg-yellow-400 text-xl font-black text-[#000080]">
                  🗄️
                </div>
                <div>
                  <h3 className="text-base font-black text-[#000080]">
                    আমার স্টাডি লকার
                  </h3>
                  <p className="text-xs text-slate-500">
                    আপনার সংরক্ষিত বই, গাইড ও ব্যক্তিগত নোটসমূহ
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/books")}
                className="shrink-0 border-b-2 border-red-600 bg-yellow-400 px-4 py-2 text-xs font-black text-[#000080] transition hover:bg-[#000080] hover:text-yellow-300"
              >
                বই, গাইড ও PDF রাখুন →
              </button>
            </div>

            {/* ৩. পাঠ্যবই ও গাইড বই */}
            <div className="flex flex-col justify-between gap-3 border-2 border-l-4 border-[#000080]/15 border-l-[#000080] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-2 border-emerald-400 bg-[#000080] text-xl font-black text-yellow-300">
                  📚
                </div>
                <div>
                  <h3 className="text-base font-black text-[#000080]">
                    পাঠ্যবই ও গাইড বই
                  </h3>
                  <p className="text-xs text-slate-500">
                    সকল শ্রেণির একাডেমিক বই ও গাইড PDF পড়ুন।
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/books")}
                className="shrink-0 border-b-2 border-yellow-400 bg-[#000080] px-4 py-2 text-xs font-black text-yellow-300 transition hover:bg-blue-900"
              >
                বই দেখুন →
              </button>
            </div>

            {/* ৪. ক্লাস ভিডিও লেকচার */}
            <div className="flex flex-col justify-between gap-3 border-2 border-l-4 border-[#000080]/15 border-l-red-600 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-2 border-yellow-400 bg-red-600 text-xl font-black text-white">
                  ▶️
                </div>
                <div>
                  <h3 className="text-base font-black text-[#000080]">
                    ক্লাস ভিডিও লেকচার
                  </h3>
                  <p className="text-xs text-slate-500">
                    YouTube থিয়েটার মোডে রেকর্ডেড ক্লাস ভিডিও দেখুন।
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(homeRoute)}
                className="shrink-0 border-b-2 border-[#000080] bg-red-600 px-4 py-2 text-xs font-black text-white transition hover:bg-red-700"
              >
                দেখুন →
              </button>
            </div>

            {/* ৫. লেকচার শিট ও PDF */}
            <div className="flex flex-col justify-between gap-3 border-2 border-l-4 border-[#000080]/15 border-l-emerald-600 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-2 border-[#000080] bg-emerald-600 text-xl font-black text-yellow-300">
                  📄
                </div>
                <div>
                  <h3 className="text-base font-black text-[#000080]">
                    লেকচার শিট ও PDF
                  </h3>
                  <p className="text-xs text-slate-500">
                    অধ্যায়ভিত্তিক PDF নোটস পড়ুন ও ডাউনলোড করুন।
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(homeRoute)}
                className="shrink-0 border-b-2 border-yellow-400 bg-emerald-600 px-4 py-2 text-xs font-black text-white transition hover:bg-emerald-700"
              >
                পড়ুন →
              </button>
            </div>
            {/* ৬. কুইজ ফলাফল ও চার্ট */}
            <div className="flex flex-col justify-between gap-3 border-2 border-l-4 border-[#000080]/15 border-l-yellow-400 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-2 border-red-600 bg-gradient-to-br from-[#000080] to-blue-700 text-xl font-black text-yellow-300">
                  📊
                </div>
                <div>
                  <h3 className="text-base font-black text-[#000080]">
                    কুইজ ফলাফল ও চার্ট
                  </h3>
                  <p className="text-xs text-slate-500">
                    বার চার্ট এবং সঠিক উত্তরসহ উত্তরপত্র দেখুন।
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/results")}
                className="shrink-0 border-b-2 border-yellow-400 bg-[#000080] px-4 py-2 text-xs font-black text-yellow-300 transition hover:bg-red-600 hover:text-white"
              >
                ফলাফল →
              </button>
            </div>
          </div>
        </div>
      </main>
      <PremiumPaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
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
