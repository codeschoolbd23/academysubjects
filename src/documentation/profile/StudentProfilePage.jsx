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

export default function StudentProfilePage() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [institution, setInstitution] = useState("");
  const [phone, setPhone] = useState("");

  const [isNameLocked, setIsNameLocked] = useState(false);
  const [isClassLocked, setIsClassLocked] = useState(false);
  const [isJobStudent, setIsJobStudent] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activePanel, setActivePanel] = useState("none");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const handlePasswordReset = async () => {
    if (!user?.email) {
      alert("পাসওয়ার্ড রিসেটের জন্য আপনার অ্যাকাউন্টে ইমেইল যুক্ত থাকতে হবে।");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, user.email);
      alert(
        `পাসওয়ার্ড পরিবর্তনের লিংক "${user.email}" ঠিকানায় পাঠানো হয়েছে!`,
      );
    } catch (err) {
      alert("ইমেইল পাঠাতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-sm font-black text-[#000080]">
          প্রোফাইল লোড হচ্ছে...
        </p>
      </div>
    );
  }

  const homeRoute = isJobStudent ? "/job" : "/home";

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 font-sans">
      {/* টপ নেভবার (Yellow - Blue - Red - Green) */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-linear-to-r from-[#000070] via-[#000080] to-red-900 border-b-2 border-yellow-400 shadow-lg text-white">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div
            onClick={() => navigate(homeRoute)}
            className="flex items-center gap-2.5  min-w-0"
          >
            <MedhaPulseLogo
              subtitle="শিক্ষার্থী প্রোফাইল ও স্টাডি ড্যাশবোর্ড"
              userClass={user?.uid ? studentClass : ""}
            />
          </div>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate(homeRoute)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-yellow-400 hover:bg-emerald-500 text-[#000080] hover:text-white border-b-2 border-red-600 text-xs font-black  transition"
            >
              {isJobStudent ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    className="w-4 h-4 shrink-0"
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
                    className="w-4 h-4 shrink-0"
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
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border-b-2 border-yellow-400 text-xs font-black  transition"
            >
              📊 ফলাফল
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white border-b-2 border-yellow-400 text-xs font-black  transition"
            >
              ⏻ লগআউট
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-9 h-9 bg-white/15 text-yellow-300 border border-white/25 flex items-center justify-center font-black "
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-[#000060] border-t border-white/15 px-4 py-3 space-y-2 text-left">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(homeRoute);
              }}
              className="w-full py-2 px-3 bg-yellow-400 text-[#000080] text-xs font-black text-left inline-flex items-center gap-2 "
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
                    className="w-4 h-4 shrink-0"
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
              className="w-full py-2 px-3 bg-emerald-600 text-white text-xs font-black text-left "
            >
              📊 ফলাফল দেখুন
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full py-2 px-3 bg-red-600 text-white text-xs font-black text-center "
            >
              ⏻ লগআউট করুন
            </button>
          </div>
        )}
      </header>
      {/* মূল দুই-কলাম লেআউট */}
      <main className="flex-1 pt-20 pb-10 max-w-7xl w-full mx-auto px-3.5 sm:px-6 text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* বাম কলাম: প্রোফাইল ব্যানার ও তথ্য কার্ডসমূহ (৪ কলাম) */}
          <div className="lg:col-span-4 bg-white border-2 border-[#000080]/20 border-b-4 border-b-red-600 shadow-md overflow-hidden">
            {/* ৩-রঙা স্ট্রাইপ (Blue - Red - Yellow) */}
            <div className="w-full h-1 flex">
              <div className="flex-1 bg-[#000080]" />
              <div className="flex-1 bg-red-600" />
              <div className="flex-1 bg-yellow-400" />
            </div>

            {/* অর্ধেক উচ্চতার আল্ট্রা-কমপ্যাক্ট প্রোফাইল হেডার কার্ড */}
            <div className="bg-linear-to-r from-[#000080] via-blue-950 to-red-800 px-3 py-6  flex items-center gap-2.5 text-white border-b-2 border-yellow-400">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={name || "Profile"}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border-2 border-yellow-400 shrink-0 bg-[#000080]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-yellow-400 text-[#000080] border-2 border-red-600 flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                  </svg>
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span
                    style={{ fontSize: "32px", lineHeight: "1.2", margin: 0 }}
                    className="font-black text-yellow-300 tracking-wide truncate"
                  >
                    {name || "নাম সেট করা হয়নি"}
                  </span>
                  <span
                    title="ভেরিফাইড শিক্ষার্থী"
                    className="w-3.5 h-3.5 rounded-full bg-emerald-400 text-[#000080] flex items-center justify-center text-[9px] font-black shrink-0"
                  >
                    ✓
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 bg-yellow-400 text-[#000080] border-b-2 border-red-600 text-[10px] font-black px-2 py-0.5 leading-none shadow-2xs">
                    <span>🎓</span>
                    <span>{studentClass || "শ্রেণি নির্ধারিত নয়"}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* তথ্য তালিকা (Yellow, Blue, Red, Green অ্যাকসেন্ট বর্ডার) */}
            <div className="p-4 space-y-2.5">
              {/* ১. পূর্ণ নাম */}
              <div className="bg-blue-50/70 border border-blue-200 border-l-4 border-l-[#000080] p-3 flex items-center gap-3">
                <span className="w-9 h-9 bg-[#000080] text-yellow-300 flex items-center justify-center font-black text-sm shrink-0">
                  👤
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-red-600">
                    পূর্ণ নাম
                  </span>
                  <span className="block text-sm font-black text-[#000080] truncate">
                    {name || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ২. ইমেইল ঠিকানা */}
              <div className="bg-emerald-50/70 border border-emerald-200 border-l-4 border-l-emerald-600 p-3 flex items-center gap-3">
                <span className="w-9 h-9 bg-emerald-600 text-white flex items-center justify-center font-black text-sm shrink-0">
                  ✉️
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-emerald-800">
                    ইমেইল ঠিকানা
                  </span>
                  <span className="block text-xs sm:text-sm font-black text-[#000080] truncate">
                    {user?.email || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ৩. শ্রেণি / বিভাগ */}
              <div className="bg-yellow-50/80 border border-yellow-300 border-l-4 border-l-yellow-500 p-3 flex items-center gap-3">
                <span className="w-9 h-9 bg-yellow-400 text-[#000080] flex items-center justify-center font-black text-sm shrink-0">
                  🎓
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-red-600">
                    শ্রেণি / বিভাগ
                  </span>
                  <span className="block text-sm font-black text-[#000080] truncate">
                    {studentClass || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ৪. রোল নম্বর */}
              <div className="bg-red-50/70 border border-red-200 border-l-4 border-l-red-600 p-3 flex items-center gap-3">
                <span className="w-9 h-9 bg-red-600 text-yellow-300 flex items-center justify-center font-black text-sm shrink-0">
                  🆔
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-red-700">
                    রোল নম্বর
                  </span>
                  <span className="block text-sm font-black text-[#000080] truncate">
                    {rollNumber || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ৫. কলেজ / শিক্ষাপ্রতিষ্ঠান */}
              <div className="bg-blue-50/70 border border-blue-200 border-l-4 border-l-[#000080] p-3 flex items-center gap-3">
                <span className="w-9 h-9 bg-[#000080] text-emerald-300 flex items-center justify-center font-black text-sm shrink-0">
                  🏛️
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-red-600">
                    কলেজ / শিক্ষাপ্রতিষ্ঠান
                  </span>
                  <span className="block text-sm font-black text-[#000080] truncate">
                    {institution || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>

              {/* ৬. মোবাইল নম্বর */}
              <div className="bg-emerald-50/70 border border-emerald-200 border-l-4 border-l-emerald-600 p-3 flex items-center gap-3">
                <span className="w-9 h-9 bg-emerald-600 text-yellow-300 flex items-center justify-center font-black text-sm shrink-0">
                  📞
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-extrabold text-emerald-800">
                    মোবাইল নম্বর
                  </span>
                  <span className="block text-sm font-black text-[#000080] truncate">
                    {phone || "দেওয়া হয়নি"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ডান কলাম: অ্যাকাউন্ট সেটিংস ও স্টাডি রিসোর্স কার্ডসমূহ (৮ কলাম) */}
          <div className="lg:col-span-8 space-y-4">
            {/* ১. অ্যাকাউন্ট সেটিংস কার্ড */}
            <div className="bg-white border-2 border-[#000080]/20 border-t-4 border-t-yellow-400 p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#000080] flex items-center gap-2">
                    <span className="text-yellow-500">⚙️</span>
                    <span>অ্যাকাউন্ট সেটিংস</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে বাটনে ক্লিক করুন
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePanel(activePanel === "edit" ? "none" : "edit")
                    }
                    className="px-4 py-2 bg-[#000080] hover:bg-blue-900 text-yellow-300 border-b-2 border-red-600 text-xs font-black  transition"
                  >
                    {activePanel === "edit" ? "✕ বন্ধ করুন" : "✎ প্রোফাইল এডিট"}
                  </button>

                  <button
                    type="button"
                    onClick={handlePasswordReset}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border-b-2 border-[#000080] text-xs font-black  transition"
                  >
                    🔒 পাসওয়ার্ড
                  </button>
                </div>
              </div>

              {/* প্রোফাইল এডিট ফর্ম (নাম ও শ্রেণি লক বাটনসহ) */}
              {activePanel === "edit" && (
                <form
                  onSubmit={handleSaveProfile}
                  className="pt-4 border-t-2 border-slate-100 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-black text-[#000080] mb-1">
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
                            ? "bg-slate-200 border-slate-300 text-slate-600 cursor-not-allowed"
                            : "bg-blue-50 border-blue-300 text-[#000080]"
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-[#000080] mb-1">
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
                            ? "bg-slate-200 border-slate-300 text-slate-600 cursor-not-allowed"
                            : "bg-blue-50 border-blue-300 text-[#000080] "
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

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="রোল নম্বর"
                      className="w-full bg-slate-50 border border-slate-300 p-2.5 text-sm font-bold text-[#000080]"
                    />
                    <input
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="শিক্ষাপ্রতিষ্ঠানের নাম"
                      className="w-full bg-slate-50 border border-slate-300 p-2.5 text-sm font-bold text-[#000080]"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="মোবাইল নম্বর"
                      className="w-full bg-slate-50 border border-slate-300 p-2.5 text-sm font-bold text-[#000080]"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePanel("none")}
                      className="px-4 py-2 bg-red-50 text-red-700 border border-red-300 text-xs font-black "
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2 bg-gradient-to-r from-[#000080] to-emerald-600 text-yellow-300 border-b-2 border-red-600 text-xs font-black "
                    >
                      {saving ? "সেভ হচ্ছে..." : "💾 আপডেট সেভ করুন"}
                    </button>
                  </div>
                </form>
              )}
            </div>
            {/* ২. আমার স্টাডি লকার */}
            <div className="bg-white border-2 border-[#000080]/15 border-l-4 border-l-yellow-400 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-yellow-400 text-[#000080] border-b-2 border-red-600 flex items-center justify-center text-xl font-black shrink-0">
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
                className="px-4 py-2 bg-yellow-400 hover:bg-[#000080] text-[#000080] hover:text-yellow-300 border-b-2 border-red-600 text-xs font-black  transition shrink-0"
              >
                বই, গাইড ও PDF রাখুন →
              </button>
            </div>

            {/* ৩. পাঠ্যবই ও গাইড বই */}
            <div className="bg-white border-2 border-[#000080]/15 border-l-4 border-l-[#000080] p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-[#000080] text-yellow-300 border-b-2 border-emerald-400 flex items-center justify-center text-xl font-black shrink-0">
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
                className="px-4 py-2 bg-[#000080] hover:bg-blue-900 text-yellow-300 border-b-2 border-yellow-400 text-xs font-black  transition shrink-0"
              >
                বই দেখুন →
              </button>
            </div>

            {/* ৪. ক্লাস ভিডিও লেকচার */}
            <div className="bg-white border-2 border-[#000080]/15 border-l-4 border-l-red-600 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-red-600 text-white border-b-2 border-yellow-400 flex items-center justify-center text-xl font-black shrink-0">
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
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white border-b-2 border-[#000080] text-xs font-black  transition shrink-0"
              >
                দেখুন →
              </button>
            </div>

            {/* ৫. লেকচার শিট ও PDF */}
            <div className="bg-white border-2 border-[#000080]/15 border-l-4 border-l-emerald-600 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-emerald-600 text-yellow-300 border-b-2 border-[#000080] flex items-center justify-center text-xl font-black shrink-0">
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
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border-b-2 border-yellow-400 text-xs font-black  transition shrink-0"
              >
                পড়ুন →
              </button>
            </div>
            {/* ৬. কুইজ ফলাফল ও চার্ট */}
            <div className="bg-white border-2 border-[#000080]/15 border-l-4 border-l-yellow-400 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-gradient-to-br from-[#000080] to-blue-700 text-yellow-300 border-b-2 border-red-600 flex items-center justify-center text-xl font-black shrink-0">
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
                className="px-4 py-2 bg-[#000080] hover:bg-red-600 text-yellow-300 hover:text-white border-b-2 border-yellow-400 text-xs font-black  transition shrink-0"
              >
                ফলাফল →
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
