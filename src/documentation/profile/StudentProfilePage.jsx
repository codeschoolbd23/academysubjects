import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  signOut,
  onAuthStateChanged,
  updatePassword,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { CLASS_OPTIONS } from '../constants/classes';
import Footer from '../footer/Footer';

export default function StudentProfilePage() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [institution, setInstitution] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(true);
  const [isApproved, setIsApproved] = useState(false);

  const [saving, setSaving] = useState(false);

  const [activePanel, setActivePanel] = useState("none");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPass, setUpdatingPass] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        navigate("/");
        return;
      }

      setUser(currentUser);
      try {
        const docSnap = await getDoc(doc(db, "users", currentUser.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setName(data.name || data.fullName || currentUser.displayName || "");
          setStudentClass(data.studentClass || "");
          setRollNumber(data.rollNumber || data.roll || "");
          setInstitution(data.institution || "");
          setPhone(data.phone || currentUser.phoneNumber || "");
          // 👉 ঠিক এই জায়গায় অনুমোদন স্ট্যাটাস সেট করুন
          setIsApproved(Boolean(data.isApproved));
        } else {
          setName(currentUser.displayName || "");
          setPhone(currentUser.phoneNumber || "");
          setIsApproved(false);
        }
      } catch (err) {
        console.error("Profile load error:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, [navigate]);


  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user || !name.trim()) return;

    setSaving(true);
    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          name: name.trim(),
          fullName: name.trim(),
          studentClass: studentClass.trim(),
          rollNumber: rollNumber.trim(),
          roll: rollNumber.trim(),
          institution: institution.trim(),
          phone: phone.trim(),
          email: user.email || "",
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      setActivePanel("none");
      alert("আপনার প্রোফাইল সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("প্রোফাইল সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (newPassword.length < 6) {
      alert("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert("নতুন পাসওয়ার্ড এবং নিশ্চিতকরণ পাসওয়ার্ড মিলছে না!");
      return;
    }

    setUpdatingPass(true);
    try {
      await updatePassword(user, newPassword);
      setNewPassword("");
      setConfirmPassword("");
      setActivePanel("none");
      alert("পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!");
    } catch (err) {
      alert(
        "পাসওয়ার্ড আপডেট ব্যর্থ হয়েছে (নিরাপত্তার জন্য পুনরায় লগইন করে চেষ্টা করুন): " +
          err.message,
      );
    } finally {
      setUpdatingPass(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans overflow-x-hidden">
      {/* Fully Responsive Fixed Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2">
          <div
            onClick={() => navigate("/quiz")}
            className="flex items-center gap-2 sm:gap-2.5  min-w-0"
          >
            <div className="truncate">
              <span className="text-white font-extrabold text-sm sm:text-lg lg:text-xl tracking-wide block leading-tight truncate">
                একাডেমিক-সমাধান
              </span>
              <span className="hidden sm:block text-[10px] text-amber-300/90 font-semibold uppercase tracking-[0.18em]">
                শিক্ষার্থী প্রোফাইল ড্যাশবোর্ড
              </span>
            </div>
          </div>
          {/* ডানপাশে (ডেস্কটপ ও ট্যাবলেট ভিউ: স্মার্ট হোভার ও আধুনিক আইকনসহ) */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {/* ১. কুইজ পাতা বাটন */}
            <button
              type="button"
              onClick={() => navigate("/quiz")}
              className="group inline-flex items-center gap-2 text-xs sm:text-sm bg-white/12 hover:bg-amber-400 text-white hover:text-[#000080] border border-white/25 hover:border-amber-300 font-extrabold px-4 py-2 !rounded-xl shadow-sm hover:shadow-[0_8px_20px_-4px_rgba(251,191,36,0.5)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              <span className="w-5 h-5 !rounded-full bg-amber-400 group-hover:bg-[#000080] text-[#000080] group-hover:text-amber-300 flex items-center justify-center shrink-0 transition-colors">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5"
                >
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </span>
              <span>কুইজ পাতা</span>
            </button>

            {/* ২. প্রোফাইল আইকন বাটন */}
            <button
              type="button"
              onClick={() => navigate("/student/profile")}
              title="আমার প্রোফাইল"
              aria-label="আমার প্রোফাইল"
              className="group w-10 h-10 bg-white/12 hover:bg-amber-400 border-2 border-white/25 hover:border-white text-amber-300 hover:text-[#000080] !rounded-full flex items-center justify-center shadow-sm hover:shadow-[0_8px_20px_-4px_rgba(251,191,36,0.5)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5 group-hover:scale-110 transition-transform"
              >
                <path
                  fillRule="evenodd"
                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {/* ৩. লগআউট বাটন (তীর চিহ্নের বদলে আধুনিক Power Off আইকন) */}
            <button
              type="button"
              onClick={handleLogout}
              title="লগআউট"
              aria-label="লগআউট"
              className="group w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 hover:from-red-500 hover:to-rose-600 text-gray-950 hover:text-white border-2 border-white/40 hover:border-white !rounded-full flex items-center justify-center shadow-md hover:shadow-[0_8px_20px_-4px_rgba(239,68,68,0.55)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 group-hover:rotate-12 transition-transform"
              >
                <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                <line x1="12" y1="2" x2="12" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Main Content */}
      <main className="flex-1  max-w-6xl w-full mx-auto pt-14 sm:pt-22 lg:pt-22 px-0 sm:px-4 pb-2 sm:pb-5">
        {loading ? (
          <div className="bg-white rounded-3xl p-10 sm:p-12 text-center border border-gray-200">
            <p className="text-sm font-semibold text-gray-600">
              প্রোফাইল তথ্য লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 sm:gap-4 items-start">
            {/* বাম পাশ: শিক্ষার্থীর সকল তথ্য ভিউ */}
            {/* বাম পাশ: মোবাইলে একদম ফুল উইডথ (কোনো মার্জিন, প্যাডিং বা রাউন্ডেড কর্নার ছাড়া) */}
            <div className="lg:col-span-5 w-full m-0 p-0 bg-white  shadow-2xs overflow-hidden text-left">
              {/* 3D Smart Glass & Gradient Profile Banner */}
              <div className="relative w-full m-0 overflow-hidden bg-gradient-to-r from-orange-600 via-amber-500 to-[#000080] px-3 py-2.5 text-white flex items-center gap-3 border-t border-white/40 border-b  shadow-[0_8px_20px_-4px_rgba(0,0,128,0.45)]">
                {/* 3D আলোর আভা */}
                <div className="pointer-events-none absolute -top-8 -left-8 w-24 h-24 rounded-full bg-white/25 blur-xl" />
                <div className="pointer-events-none absolute -bottom-10 right-4 w-28 h-28 rounded-full bg-blue-400/20 blur-xl" />

                {/* বড় 3D হিউম্যান প্রোফাইল আইকন */}
                <div className="relative z-10 w-12 h-12 sm:w-13 sm:h-13 rounded-2xl bg-gradient-to-b from-white via-slate-50 to-amber-100 text-[#000080] flex items-center justify-center shrink-0 border-2 border-amber-200/90 shadow-[0_6px_14px_rgba(0,0,0,0.28),inset_0_2px_3px_rgba(255,255,255,0.9)]">
                  <svg
                    xmlns="http://w3.org"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-7 h-7 sm:w-7.5 sm:h-7.5 drop-shadow-[0_2px_2px_rgba(0,0,128,0.25)]"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>

                {/* গ্লাস-কার্ড স্টাইল নাম ও ব্যাজ */}
                <div className="relative z-10 min-w-0 flex-1 text-left">
                  <div className="inline-block max-w-full bg-black/20 backdrop-blur-xs border border-white/20 rounded-xl px-2.5 py-1 shadow-inner">
                    <p className="text-xs sm:text-sm font-extrabold text-white tracking-wide leading-tight truncate drop-shadow-xs">
                      {name || "শিক্ষার্থী"}
                    </p>
                  </div>

                  {studentClass && (
                    <div className="mt-1">
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-[#000080]/85 text-amber-300 border border-amber-300/40 px-2 py-0.5 rounded-full shadow-xs truncate max-w-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>{studentClass}</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* বামপাশের মোটা বর্ডার ছাড়া পরিচ্ছন্ন ব্লু-গ্রিন গ্রিড */}
              {/* বাম পাশ: অ্যানিমেটেড 3D ব্যানার ও শার্প-এজ তথ্যের গ্রিড */}
              <div className="lg:col-span-5 w-full m-0 p-0 bg-white border-y sm:border border-gray-200/80 shadow-2xs overflow-hidden text-left animate-slide-up">
                {/* 3D Smart Glass & Gradient Profile Banner */}

                {/* অ্যানিমেটেড হোভার ইফেক্টসহ ব্লু-গ্রিন গ্রিড */}
                <div className="p-0 sm:p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-0 sm:gap-2">
                  <div className="w-full bg-blue-50/80 hover:bg-blue-100/70 border-b border-blue-200/80 px-4 py-3 rounded-none transition-all duration-200 hover:pl-5">
                    <p className="text-[11px] font-extrabold text-orange-600 uppercase tracking-wide">
                      পূর্ণ নাম
                    </p>
                    <p className="text-sm font-extrabold text-[#000080] mt-0.5 break-words">
                      {name || "দেওয়া হয়নি"}
                    </p>
                  </div>

                  <div className="w-full bg-emerald-50/80 hover:bg-emerald-100/70 border-b border-emerald-200/80 px-4 py-3 rounded-none transition-all duration-200 hover:pl-5">
                    <p className="text-[11px] font-extrabold text-orange-600 uppercase tracking-wide">
                      ইমেইল ঠিকানা
                    </p>
                    <p className="text-sm font-bold text-[#000080] mt-0.5 break-all">
                      {user?.email || "দেওয়া হয়নি"}
                    </p>
                  </div>

                  <div className="w-full bg-blue-50/80 hover:bg-blue-100/70 border-b border-blue-200/80 px-4 py-3 rounded-none transition-all duration-200 hover:pl-5">
                    <p className="text-[11px] font-extrabold text-orange-600 uppercase tracking-wide">
                      শ্রেণি / বিভাগ
                    </p>
                    <p className="text-sm font-extrabold text-[#000080] mt-0.5">
                      {studentClass || "দেওয়া হয়নি"}
                    </p>
                  </div>

                  <div className="w-full bg-emerald-50/80 hover:bg-emerald-100/70 border-b border-emerald-200/80 px-4 py-3 rounded-none transition-all duration-200 hover:pl-5">
                    <p className="text-[11px] font-extrabold text-orange-600 uppercase tracking-wide">
                      রোল নম্বর
                    </p>
                    <p className="text-sm font-extrabold text-[#000080] mt-0.5">
                      {rollNumber || "দেওয়া হয়নি"}
                    </p>
                  </div>

                  <div className="w-full bg-blue-50/80 hover:bg-blue-100/70 border-b border-blue-200/80 px-4 py-3 rounded-none transition-all duration-200 hover:pl-5">
                    <p className="text-[11px] font-extrabold text-orange-600 uppercase tracking-wide">
                      কলেজ / শিক্ষাপ্রতিষ্ঠান
                    </p>
                    <p className="text-sm font-extrabold text-[#000080] mt-0.5 break-words">
                      {institution || "দেওয়া হয়নি"}
                    </p>
                  </div>

                  <div className="w-full bg-emerald-50/80 hover:bg-emerald-100/70 border-b border-emerald-200/80 px-4 py-3 rounded-none transition-all duration-200 hover:pl-5">
                    <p className="text-[11px] font-extrabold text-orange-600 uppercase tracking-wide">
                      মোবাইল নম্বর
                    </p>
                    <p className="text-sm font-extrabold text-[#000080] mt-0.5">
                      {phone || "দেওয়া হয়নি"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ডান পাশ: এডিট, পাসওয়ার্ড আপডেট এবং একাডেমিক কন্টেন্ট কার্ডসমূহ */}
            {/* ডান পাশ: অ্যানিমেটেড সেটিংস ও কন্টেন্ট কার্ডসমূহ */}
            <div className="lg:col-span-7 w-full space-y-3 sm:space-y-5 text-left animate-slide-up-delay-1">
              {/* অ্যাকাউন্ট সেটিংস বক্স */}
              <div className="bg-white rounded-none sm:rounded-3xl p-4 sm:p-5 border-y sm:border border-slate-200 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-[#000080] flex items-center gap-1.5">
                      <span className="inline-block hover:rotate-90 transition-transform duration-500">
                        ⚙️
                      </span>
                      <span>অ্যাকাউন্ট সেটিংস</span>
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে বাটনে ক্লিক করুন
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() =>
                        setActivePanel(
                          activePanel === "editProfile"
                            ? "none"
                            : "editProfile",
                        )
                      }
                      className={`text-xs sm:text-sm font-bold px-3 sm:px-4 py-2.5 rounded-none sm:rounded-xl transition-all duration-200 active:scale-95 cursor-pointer text-center ${
                        activePanel === "editProfile"
                          ? "bg-orange-500 text-white shadow-xs"
                          : "bg-[#000080] hover:bg-[#0a1960] text-white"
                      }`}
                    >
                      ✏️ প্রোফাইল এডিট
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActivePanel(
                          activePanel === "changePassword"
                            ? "none"
                            : "changePassword",
                        )
                      }
                      className={`text-xs sm:text-sm font-bold px-3 sm:px-4 py-2.5 rounded-none sm:rounded-xl transition-all duration-200 active:scale-95 cursor-pointer text-center ${
                        activePanel === "changePassword"
                          ? "bg-orange-500 text-white shadow-xs"
                          : "bg-emerald-50 hover:bg-emerald-100 text-[#000080] border border-emerald-300"
                      }`}
                    >
                      🔐 পাসওয়ার্ড
                    </button>
                  </div>
                </div>

                {/* প্রোফাইল এডিট ফর্ম */}
                {activePanel === "editProfile" && (
                  <form
                    onSubmit={handleSaveProfile}
                    className="pt-4 border-t border-slate-200 space-y-3.5 animate-slide-up"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-orange-600 mb-1">
                          পূর্ণ নাম *
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="w-full bg-blue-50/70 border border-blue-200 rounded-none sm:rounded-xl px-3.5 py-2.5 text-sm text-[#000080] font-semibold focus:outline-none focus:ring-2 focus:ring-[#000080]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-orange-600 mb-1">
                          শ্রেণি / বিভাগ *
                        </label>
                        <select
                          value={studentClass}
                          onChange={(e) => setStudentClass(e.target.value)}
                          required
                          className="w-full bg-blue-50/70 border border-blue-200 rounded-none sm:rounded-xl px-3.5 py-2.5 text-sm text-[#000080] font-semibold focus:outline-none focus:ring-2 focus:ring-[#000080]"
                        >
                          <option value="">শ্রেণি নির্বাচন করুন</option>
                          {CLASS_OPTIONS.map((cls) => (
                            <option key={cls} value={cls}>
                              {cls}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-orange-600 mb-1">
                          কলেজ / প্রতিষ্ঠান
                        </label>
                        <input
                          type="text"
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          placeholder="কলেজ বা স্কুলের নাম"
                          className="w-full bg-emerald-50/70 border border-emerald-200 rounded-none sm:rounded-xl px-3.5 py-2.5 text-sm text-[#000080] font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-orange-600 mb-1">
                          রোল নম্বর
                        </label>
                        <input
                          type="text"
                          value={rollNumber}
                          onChange={(e) => setRollNumber(e.target.value)}
                          placeholder="যেমন: ১০৫"
                          className="w-full bg-emerald-50/70 border border-emerald-200 rounded-none sm:rounded-xl px-3.5 py-2.5 text-sm text-[#000080] font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-orange-600 mb-1">
                          মোবাইল নম্বর
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full bg-emerald-50/70 border border-emerald-200 rounded-none sm:rounded-xl px-3.5 py-2.5 text-sm text-[#000080] font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-none sm:rounded-xl cursor-pointer"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="bg-[#16697a] hover:bg-[#115361] text-white text-xs sm:text-sm font-bold px-5 py-2 rounded-none sm:rounded-xl shadow-xs cursor-pointer"
                      >
                        {saving ? "সেভ হচ্ছে..." : "তথ্য সেভ করুন"}
                      </button>
                    </div>
                  </form>
                )}
                {/* পাসওয়ার্ড আপডেট ফর্ম */}
                {activePanel === "changePassword" && (
                  <form
                    onSubmit={handleUpdatePassword}
                    className="pt-4 border-t border-slate-200 space-y-3.5 animate-slide-up"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-orange-600 mb-1">
                          নতুন পাসওয়ার্ড *
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="কমপক্ষে ৬ অক্ষর"
                          required
                          className="w-full bg-blue-50/70 border border-blue-200 rounded-none sm:rounded-xl px-3.5 py-2.5 text-sm text-[#000080] focus:outline-none focus:ring-2 focus:ring-[#000080]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-orange-600 mb-1">
                          পাসওয়ার্ড নিশ্চিত করুন *
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="পুনরায় পাসওয়ার্ড দিন"
                          required
                          className="w-full bg-blue-50/70 border border-blue-200 rounded-none sm:rounded-xl px-3.5 py-2.5 text-sm text-[#000080] focus:outline-none focus:ring-2 focus:ring-[#000080]"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-none sm:rounded-xl cursor-pointer"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={updatingPass}
                        className="bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-bold px-5 py-2 rounded-none sm:rounded-xl shadow-xs cursor-pointer"
                      >
                        {updatingPass
                          ? "আপডেট হচ্ছে..."
                          : "পাসওয়ার্ড আপডেট করুন"}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <div
                onClick={() => navigate("/student/locker")}
                className="group bg-orange-50/40 sm:bg-white hover:bg-orange-50/80 border-b sm:border border-slate-200 hover:border-orange-500 rounded-none sm:rounded-3xl px-4 py-3.5 sm:p-5 transition-all duration-300 active:scale-[0.99] cursor-pointer flex flex-row sm:flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-3"
              >
                <div className="flex items-center sm:flex-col lg:flex-row sm:items-start lg:items-center gap-3 min-w-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-none sm:rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white text-base sm:text-xl flex items-center justify-center shadow-xs shrink-0 group-hover:scale-110 transition-transform duration-300">
                    💾
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-extrabold text-[#000080] group-hover:text-orange-600 transition-colors">
                      আমার স্টাডি লকার
                    </h3>
                    
                  </div>
                </div>
                <span className="bg-orange-500 text-white text-xs font-bold px-3.5 py-2 rounded-none sm:rounded-xl shrink-0 sm:w-full lg:w-auto text-center group-hover:translate-x-1 transition-transform duration-200">
                  বই , গাইড ও PDF রাখুন →
                </span>
              </div>
              {/* ৪. পাঠ্যবই ও গাইড বই লাইব্রেরি */}
              <div
                onClick={() => navigate("/student/books")}
                className="group bg-orange-50/40 sm:bg-white hover:bg-orange-50/80 border-b sm:border border-slate-200 hover:border-orange-500 rounded-none sm:rounded-3xl px-4 py-3.5 sm:p-5 transition-all duration-300 active:scale-[0.99] cursor-pointer flex flex-row sm:flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-3"
              >
                <div className="flex items-center sm:flex-col lg:flex-row sm:items-start lg:items-center gap-3 min-w-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-none sm:rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white text-base sm:text-xl flex items-center justify-center shadow-xs shrink-0 group-hover:scale-110 transition-transform duration-300">
                    📚
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-extrabold text-[#000080] group-hover:text-orange-600 transition-colors">
                      পাঠ্যবই ও গাইড বই
                    </h3>
                    <p className="hidden sm:block text-xs text-slate-600 mt-0.5 line-clamp-2">
                      সকল শ্রেণির একাডেমিক বই ও গাইড PDF পড়ুন।
                    </p>
                  </div>
                </div>
                <span className="bg-orange-500 text-white text-xs font-bold px-3.5 py-2 rounded-none sm:rounded-xl shrink-0 sm:w-full lg:w-auto text-center group-hover:translate-x-1 transition-transform duration-200">
                  বই দেখুন →
                </span>
              </div>

              {/* অ্যানিমেটেড একাডেমিক কন্টেন্ট কার্ডসমূহ */}

              {!isApproved ? (
                <div className="bg-amber-50 border-y sm:border border-amber-300 rounded-none sm:rounded-3xl p-5 text-center space-y-2 animate-slide-up-delay-2">
                  <div className="w-11 h-11 rounded-none sm:rounded-2xl bg-orange-500 text-white flex items-center justify-center text-xl mx-auto shadow-xs animate-bounce">
                    🔒
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#000080]">
                    ভিডিও, PDF ও কুইজ কন্টেন্ট লক করা আছে
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed max-w-md mx-auto">
                    অ্যাডমিন আপনার অ্যাকাউন্টে অনুমতি দেওয়ার সাথে সাথেই ক্লাস
                    ভিডিও, লেকচার শিট PDF এবং কুইজ অপশনগুলো এখানে চালু হয়ে
                    যাবে।
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-0 sm:gap-4 divide-y divide-slate-200 sm:divide-y-0 animate-slide-up-delay-2">
                  {/* ১. ভিডিও কন্টেন্ট */}
                  <div
                    onClick={() => navigate("/student/videos")}
                    className="group bg-white hover:bg-blue-50/50 border-y sm:border border-slate-200 hover:border-red-500 rounded-none sm:rounded-3xl px-4 py-3.5 sm:p-5 transition-all duration-300 active:scale-[0.99] cursor-pointer flex flex-row sm:flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-3"
                  >
                    <div className="flex items-center sm:flex-col lg:flex-row sm:items-start lg:items-center gap-3 min-w-0">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-none sm:rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white text-base sm:text-xl flex items-center justify-center shadow-xs shrink-0 group-hover:scale-110 transition-transform duration-300">
                        ▶
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#000080] group-hover:text-red-700 transition-colors">
                          ক্লাস ভিডিও লেকচার
                        </h3>
                        <p className="hidden sm:block text-xs text-slate-600 mt-0.5 line-clamp-2">
                          YouTube থিয়েটার মোডে রেকর্ডেড ক্লাস ভিডিও দেখুন।
                        </p>
                      </div>
                    </div>
                    <span className="bg-red-600 text-white text-xs font-bold px-3.5 py-2 rounded-none sm:rounded-xl shrink-0 sm:w-full lg:w-auto text-center group-hover:translate-x-1 transition-transform duration-200">
                      দেখুন →
                    </span>
                  </div>

                  {/* ২. PDF লেকচার শিট */}
                  <div
                    onClick={() => navigate("/quiz")}
                    className="group bg-emerald-50/40 sm:bg-white hover:bg-emerald-50/80 border-b sm:border border-slate-200 hover:border-emerald-600 rounded-none sm:rounded-3xl px-4 py-3.5 sm:p-5 transition-all duration-300 active:scale-[0.99] cursor-pointer flex flex-row sm:flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-3"
                  >
                    <div className="flex items-center sm:flex-col lg:flex-row sm:items-start lg:items-center gap-3 min-w-0">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-none sm:rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white text-base sm:text-xl flex items-center justify-center shadow-xs shrink-0 group-hover:scale-110 transition-transform duration-300">
                        📄
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#000080] group-hover:text-emerald-700 transition-colors">
                          লেকচার শিট ও PDF
                        </h3>
                        <p className="hidden sm:block text-xs text-slate-600 mt-0.5 line-clamp-2">
                          অধ্যায়ভিত্তিক PDF নোটস পড়ুন ও ডাউনলোড করুন।
                        </p>
                      </div>
                    </div>
                    <span className="bg-emerald-600 text-white text-xs font-bold px-3.5 py-2 rounded-none sm:rounded-xl shrink-0 sm:w-full lg:w-auto text-center group-hover:translate-x-1 transition-transform duration-200">
                      পড়ুন →
                    </span>
                  </div>

                  {/* ৩. কুইজ ও ফলাফল */}
                  <div
                    onClick={() => navigate("/student/results")}
                    className="group bg-blue-50/40 sm:bg-white hover:bg-blue-50/80 border-b sm:border border-slate-200 hover:border-[#000080] rounded-none sm:rounded-3xl px-4 py-3.5 sm:p-5 transition-all duration-300 active:scale-[0.99] cursor-pointer flex flex-row sm:flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-3"
                  >
                    <div className="flex items-center sm:flex-col lg:flex-row sm:items-start lg:items-center gap-3 min-w-0">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-none sm:rounded-2xl bg-gradient-to-br from-[#000080] to-blue-700 text-amber-300 text-base sm:text-xl flex items-center justify-center shadow-xs shrink-0 group-hover:scale-110 transition-transform duration-300">
                        📊
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#000080] group-hover:text-orange-600 transition-colors">
                          কুইজ ফলাফল ও চার্ট
                        </h3>
                        <p className="hidden sm:block text-xs text-slate-600 mt-0.5 line-clamp-2">
                          বার চার্ট এবং সঠিক উত্তরসহ উত্তরপত্র দেখুন।
                        </p>
                      </div>
                    </div>
                    <span className="bg-[#000080] text-white text-xs font-bold px-3.5 py-2 rounded-none sm:rounded-xl shrink-0 sm:w-full lg:w-auto text-center group-hover:translate-x-1 transition-transform duration-200">
                      ফলাফল →
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
