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

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate("/quiz")}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 font-semibold px-3 py-2 sm:px-3.5 rounded-xl transition "
            >
              <span>📚</span>
              <span>কুইজ পাতা</span>
            </button>

            <button
              onClick={handleLogout}
              title="লগআউট"
              aria-label="লগআউট"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-linear-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 flex items-center justify-center shadow-md transition  shrink-0"
            >
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 sm:w-5 sm:h-5"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Main Content */}
      <main className="flex-1 pt-20 sm:pt-26 lg:pt-28 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pb-12">
        {loading ? (
          <div className="bg-white rounded-3xl p-10 sm:p-12 text-center border border-gray-200">
            <p className="text-sm font-semibold text-gray-600">
              প্রোফাইল তথ্য লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* বাম পাশ: শিক্ষার্থীর সকল তথ্য ভিউ */}
            {/* বাম পাশ: শিক্ষার্থীর সকল তথ্য ভিউ (অরেঞ্জ-গোল্ডেন-ব্লু কম্প্যাক্ট ব্যানারসহ) */}
            <div className="lg:col-span-5 w-full bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-2xs overflow-hidden text-left">
              {/* ছোট ও আকর্ষণীয় অরেঞ্জ-গোল্ডেন-ব্লু ব্যানার */}
              <div className="w-full bg-linear-to-r from-orange-500 via-amber-500 to-[#000080] px-4 py-3.5 sm:px-5 sm:py-4 text-white flex items-center gap-3">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/95 text-[#000080] font-black text-lg sm:text-xl flex items-center justify-center shadow-md shrink-0">
                  {(name || "S").charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white truncate">
                    {name || "শিক্ষার্থী"}
                  </h1>
                  <span className="inline-block mt-0.5 text-[10px] sm:text-[11px] font-bold bg-[#000080]/85 text-amber-200 border border-amber-300/40 px-2.5 py-0.5 rounded-full truncate max-w-full">
                    {studentClass || "নিবন্ধিত শিক্ষার্থী"}
                  </span>
                </div>
              </div>

              {/* শিক্ষার্থীর তথ্যের গ্রিড (মোবাইলে ১ কলাম, ট্যাবলেটে ২ কলাম) */}
              <div className="p-3.5 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-3">
                <div className="bg-slate-50 p-3 rounded-xl sm:rounded-2xl border border-slate-100">
                  <p className="text-[11px] font-semibold text-gray-400">
                    পূর্ণ নাম
                  </p>
                  <p className="text-sm font-bold text-gray-900 mt-0.5 wrap-break">
                    {name || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl sm:rounded-2xl border border-slate-100">
                  <p className="text-[11px] font-semibold text-gray-400">
                    ইমেইল ঠিকানা
                  </p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5 break-all">
                    {user?.email || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl sm:rounded-2xl border border-slate-100">
                  <p className="text-[11px] font-semibold text-gray-400">
                    শ্রেণি / বিভাগ
                  </p>
                  <p className="text-sm font-bold text-[#000080] mt-0.5">
                    {studentClass || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl sm:rounded-2xl border border-slate-100">
                  <p className="text-[11px] font-semibold text-gray-400">
                    রোল নম্বর
                  </p>
                  <p className="text-sm font-bold text-gray-900 mt-0.5">
                    {rollNumber || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl sm:rounded-2xl border border-slate-100">
                  <p className="text-[11px] font-semibold text-gray-400">
                    কলেজ / শিক্ষাপ্রতিষ্ঠান
                  </p>
                  <p className="text-sm font-bold text-gray-900 mt-0.5 break-words">
                    {institution || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl sm:rounded-2xl border border-slate-100">
                  <p className="text-[11px] font-semibold text-gray-400">
                    মোবাইল নম্বর
                  </p>
                  <p className="text-sm font-bold text-gray-900 mt-0.5">
                    {phone || "দেওয়া হয়নি"}
                  </p>
                </div>
              </div>
            </div>

            {/* ডান পাশ: এডিট, পাসওয়ার্ড আপডেট এবং একাডেমিক কন্টেন্ট কার্ডসমূহ */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-left">
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-200/80 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-gray-900">
                      ⚙️ অ্যাকাউন্ট সেটিংস
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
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
                      className={`text-xs sm:text-sm font-bold px-3 sm:px-4 py-2.5 rounded-xl transition  text-center ${
                        activePanel === "editProfile"
                          ? "bg-amber-400 text-gray-950 shadow-xs"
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
                      className={`text-xs sm:text-sm font-bold px-3 sm:px-4 py-2.5 rounded-xl transition  text-center ${
                        activePanel === "changePassword"
                          ? "bg-amber-400 text-gray-950 shadow-xs"
                          : "bg-slate-100 hover:bg-slate-200 text-gray-800 border border-slate-200"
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
                    className="pt-4 border-t border-gray-100 space-y-3.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          পূর্ণ নাম *
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          শ্রেণি / বিভাগ *
                        </label>
                        <select
                          value={studentClass}
                          onChange={(e) => setStudentClass(e.target.value)}
                          required
                          className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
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
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          কলেজ / প্রতিষ্ঠান
                        </label>
                        <input
                          type="text"
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          placeholder="কলেজ বা স্কুলের নাম"
                          className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          রোল নম্বর
                        </label>
                        <input
                          type="text"
                          value={rollNumber}
                          onChange={(e) => setRollNumber(e.target.value)}
                          placeholder="যেমন: ১০৫"
                          className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          মোবাইল নম্বর
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl "
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="bg-[#16697a] hover:bg-[#115361] text-white text-xs sm:text-sm font-bold px-5 py-2 rounded-xl shadow-xs "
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
                    className="pt-4 border-t border-gray-100 space-y-3.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          নতুন পাসওয়ার্ড *
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="কমপক্ষে ৬ অক্ষর"
                          required
                          className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          পাসওয়ার্ড নিশ্চিত করুন *
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="পুনরায় পাসওয়ার্ড দিন"
                          required
                          className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl "
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={updatingPass}
                        className="bg-amber-500 hover:bg-amber-600 text-gray-950 text-xs sm:text-sm font-bold px-5 py-2 rounded-xl shadow-xs "
                      >
                        {updatingPass
                          ? "আপডেট হচ্ছে..."
                          : "পাসওয়ার্ড আপডেট করুন"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
              {/* ডানপাশের ৩টি একাডেমিক কন্টেন্ট কার্ড (মোবাইল, ট্যাবলেট ও ডেস্কটপ রেসপন্সিভ) */}
              {/* ডানপাশের ৩টি একাডেমিক কন্টেন্ট কার্ড (শুধুমাত্র Approved শিক্ষার্থীদের জন্য) */}
              {!isApproved ? (
                <div className="bg-amber-50/90 border border-amber-300 rounded-3xl p-6 text-center space-y-2.5 shadow-2xs">
                  <div className="w-12 h-12 rounded-2xl bg-amber-200/80 text-amber-800 flex items-center justify-center text-2xl mx-auto">
                    🔒
                  </div>
                  <h3 className="text-base font-extrabold text-gray-900">
                    ভিডিও, PDF ও কুইজ কন্টেন্ট লক করা আছে
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
                    অ্যাডমিন আপনার অ্যাকাউন্টে অনুমতি দেওয়ার সাথে সাথেই ক্লাস
                    ভিডিও, লেকচার শিট PDF এবং কুইজ অপশনগুলো এখানে
                    স্বয়ংক্রিয়ভাবে চালু হয়ে যাবে।
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5 sm:gap-4">
                  {/* ১. ভিডিও কন্টেন্ট */}
                  <div
                    onClick={() => navigate("/student/videos")}
                    className="group bg-white hover:bg-rose-50/40 border border-gray-200/90 hover:border-red-500 rounded-3xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all  flex flex-row sm:flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-3.5"
                  >
                    <div className="flex items-center sm:flex-col lg:flex-row sm:items-start lg:items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-linear-to-br from-red-600 to-rose-500 text-white text-lg sm:text-xl flex items-center justify-center shadow-md shrink-0">
                        ▶
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-extrabold text-gray-900 group-hover:text-red-700 transition-colors">
                          ক্লাস ভিডিও লেকচার
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                          YouTube থিয়েটার মোডে রেকর্ডেড ক্লাস ভিডিও দেখুন।
                        </p>
                      </div>
                    </div>
                    <span className="bg-red-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl shrink-0 sm:w-full lg:w-auto text-center">
                      দেখুন →
                    </span>
                  </div>

                  {/* ২. PDF লেকচার শিট */}
                  <div
                    onClick={() => navigate("/quiz")}
                    className="group bg-white hover:bg-teal-50/40 border border-gray-200/90 hover:border-[#16697a] rounded-3xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all  flex flex-row sm:flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-3.5"
                  >
                    <div className="flex items-center sm:flex-col lg:flex-row sm:items-start lg:items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-linear-to-br from-[#16697a] to-teal-600 text-white text-lg sm:text-xl flex items-center justify-center shadow-md shrink-0">
                        📄
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-extrabold text-gray-900 group-hover:text-[#16697a] transition-colors">
                          লেকচার শিট ও PDF
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                          অধ্যায়ভিত্তিক PDF নোটস পড়ুন ও ডাউনলোড করুন।
                        </p>
                      </div>
                    </div>
                    <span className="bg-[#16697a] text-white text-xs font-bold px-3.5 py-2 rounded-xl shrink-0 sm:w-full lg:w-auto text-center">
                      পড়ুন →
                    </span>
                  </div>

                  {/* ৩. কুইজ ও ফলাফল */}
                  <div
                    onClick={() => navigate("/student/results")}
                    className="group bg-white hover:bg-blue-50/40 border border-gray-200/90 hover:border-[#000080] rounded-3xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all  flex flex-row sm:flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-3.5"
                  >
                    <div className="flex items-center sm:flex-col lg:flex-row sm:items-start lg:items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-linear-to-br from-[#000080] to-blue-700 text-amber-300 text-lg sm:text-xl flex items-center justify-center shadow-md shrink-0">
                        📊
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-extrabold text-gray-900 group-hover:text-[#000080] transition-colors">
                          কুইজ ফলাফল ও চার্ট
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                          বার চার্ট এবং সঠিক উত্তরসহ উত্তরপত্র দেখুন।
                        </p>
                      </div>
                    </div>
                    <span className="bg-[#000080] text-white text-xs font-bold px-3.5 py-2 rounded-xl shrink-0 sm:w-full lg:w-auto text-center">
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
