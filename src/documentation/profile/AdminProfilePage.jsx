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
  collection,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { ADMIN_EMAIL } from '../../config';
import Footer from '../footer/Footer';

export default function AdminProfilePage() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("Administrator");
  const [designation, setDesignation] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");

  const [stats, setStats] = useState({
    subjects: 0,
    quizBanks: 0,
    questions: 0,
    attempts: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activePanel, setActivePanel] = useState("none");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPass, setUpdatingPass] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser || currentUser.email !== ADMIN_EMAIL) {
        navigate("/");
        return;
      }

      setUser(currentUser);
      try {
        const docSnap = await getDoc(doc(db, "users", currentUser.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setName(data.name || currentUser.displayName || "Administrator");
          setDesignation(data.designation || "");
          setPhone(data.phone || "");
          setBio(data.bio || "");
        }
      } catch (err) {
        console.error("Admin profile load error:", err);
      } finally {
        setLoading(false);
      }
    });

    const unsubSub = onSnapshot(collection(db, "subjects"), (s) =>
      setStats((prev) => ({ ...prev, subjects: s.size })),
    );
    const unsubQb = onSnapshot(collection(db, "quizBanks"), (s) =>
      setStats((prev) => ({ ...prev, quizBanks: s.size })),
    );
    const unsubQ = onSnapshot(collection(db, "questions"), (s) =>
      setStats((prev) => ({ ...prev, questions: s.size })),
    );
    const unsubRes = onSnapshot(collection(db, "results"), (s) =>
      setStats((prev) => ({ ...prev, attempts: s.size })),
    );

    return () => {
      unsubAuth();
      unsubSub();
      unsubQb();
      unsubQ();
      unsubRes();
    };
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
          designation: designation.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          email: user.email || "",
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      setActivePanel("none");
      alert("অ্যাডমিন প্রোফাইল সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("সেভ করতে সমস্যা হয়েছে: " + err.message);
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
        "পাসওয়ার্ড আপডেট ব্যর্থ হয়েছে (পুনরায় লগইন করে চেষ্টা করুন): " +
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
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2">
          {/* বামপাশ: ব্র্যান্ড লোগো */}
          <div
            onClick={() => navigate("/admin")}
            className="flex items-center gap-2  min-w-0"
          >
            
            <div className="truncate">
              <div className="flex items-center gap-1.5">
                <span className="text-white font-extrabold text-sm sm:text-lg lg:text-xl tracking-wide leading-tight truncate">
                  একাডেমিক-সমাধান
                </span>
                <span className="bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase shrink-0">
                  Admin
                </span>
              </div>
              <span className="hidden sm:block text-[10px] text-amber-300/90 font-semibold uppercase tracking-[0.18em]">
                অ্যাডমিন প্রোফাইল ড্যাশবোর্ড
              </span>
            </div>
          </div>

          {/* ডানপাশ: রেসপন্সিভ বাটনসমূহ */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={() => navigate("/admin")}
              className="inline-flex items-center gap-1 text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 font-bold px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition "
            >
              <span>←</span>
              <span>ড্যাশবোর্ড</span>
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

      <main className="flex-1 pt-24 sm:pt-28 max-w-6xl w-full mx-auto px-4 sm:px-6 pb-12 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-2xs text-center">
            <p className="text-xs font-bold text-gray-500">মোট বিষয়</p>
            <p className="text-2xl sm:text-3xl font-black text-[#000080] mt-1">
              {stats.subjects}টি
            </p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-2xs text-center">
            <p className="text-xs font-bold text-gray-500">মোট কুইজ সেট</p>
            <p className="text-2xl sm:text-3xl font-black text-[#16697a] mt-1">
              {stats.quizBanks}টি
            </p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-2xs text-center">
            <p className="text-xs font-bold text-gray-500">মোট প্রশ্নব্যাংক</p>
            <p className="text-2xl sm:text-3xl font-black text-amber-600 mt-1">
              {stats.questions}টি
            </p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-2xs text-center">
            <p className="text-xs font-bold text-gray-500">
              শিক্ষার্থী অংশগ্রহণ
            </p>
            <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
              {stats.attempts} বার
            </p>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
            <p className="text-sm font-semibold text-gray-600">
              অ্যাডমিন প্রোফাইল লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* বাম পাশ: অ্যাডমিনের তথ্য ভিউ */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200/80 shadow-2xs overflow-hidden text-left">
              <div className="bg-linear-to-r from-[#000080] via-[#0a1960] to-[#16697a] p-6 text-white flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-amber-300 to-orange-500 text-gray-950 font-black text-2xl flex items-center justify-center shadow-lg shrink-0">
                  {(name || "A").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg sm:text-xl font-extrabold truncate">
                      {name}
                    </h1>
                    <span className="text-[10px] font-extrabold bg-amber-400 text-gray-950 px-2 py-0.5 rounded-full">
                      Admin
                    </span>
                  </div>
                  <p className="text-xs text-blue-200 mt-0.5 truncate">
                    {designation || "প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেটর"}
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-3">
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <p className="text-[11px] font-semibold text-gray-400">
                    অ্যাডমিনের পূর্ণ নাম
                  </p>
                  <p className="text-sm font-bold text-gray-900 mt-0.5">
                    {name || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <p className="text-[11px] font-semibold text-gray-400">
                    ইমেইল ঠিকানা
                  </p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5 break-all">
                    {user?.email || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    <p className="text-[11px] font-semibold text-gray-400">
                      পদবি (Designation)
                    </p>
                    <p className="text-sm font-bold text-[#000080] mt-0.5">
                      {designation || "দেওয়া হয়নি"}
                    </p>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    <p className="text-[11px] font-semibold text-gray-400">
                      মোবাইল নম্বর
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">
                      {phone || "দেওয়া হয়নি"}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <p className="text-[11px] font-semibold text-gray-400">
                    সংক্ষিপ্ত পরিচিতি (Bio)
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-gray-700 mt-1 leading-relaxed">
                    {bio || "কোনো পরিচিতি যোগ করা হয়নি।"}
                  </p>
                </div>
              </div>
            </div>
            {/* ডান পাশ: এডিট, পাসওয়ার্ড আপডেট এবং কন্টেন্ট ম্যানেজমেন্ট কার্ড */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900">
                      ⚙️ অ্যাডমিন অ্যাকাউন্ট সেটিংস
                    </h2>
                    <p className="text-xs text-gray-500">
                      প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে নিচের বাটনে ক্লিক
                      করুন
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActivePanel(
                          activePanel === "editProfile"
                            ? "none"
                            : "editProfile",
                        )
                      }
                      className={`text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition  ${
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
                      className={`text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition  ${
                        activePanel === "changePassword"
                          ? "bg-amber-400 text-gray-950 shadow-xs"
                          : "bg-slate-100 hover:bg-slate-200 text-gray-800 border border-slate-200"
                      }`}
                    >
                      🔐 পাসওয়ার্ড পরিবর্তন
                    </button>
                  </div>
                </div>

                {/* প্রোফাইল এডিট ফর্ম */}
                {activePanel === "editProfile" && (
                  <form
                    onSubmit={handleSaveProfile}
                    className="pt-4 border-t border-gray-100 space-y-3.5"
                  >
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        অ্যাডমিনের পূর্ণ নাম *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          পদবি (Designation)
                        </label>
                        <input
                          type="text"
                          value={designation}
                          onChange={(e) => setDesignation(e.target.value)}
                          placeholder="যেমন: প্রভাষক, আইসিটি"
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

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        সংক্ষিপ্ত পরিচিতি (Bio)
                      </label>
                      <textarea
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="আপনার সম্পর্কে সংক্ষেপে লিখুন..."
                        className="w-full bg-slate-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                      />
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
                          নতুন পাসওয়ার্ড নিশ্চিত করুন *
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
              {/* ডানপাশের ৩টি রেসপন্সিভ কন্টেন্ট কার্ড (Video, PDF, Quiz) */}
              <div className="grid grid-cols-1 gap-4">
                {/* ১. ভিডিও কন্টেন্ট */}
                <div
                  onClick={() => navigate("/student/videos")}
                  className="group bg-white hover:bg-rose-50/40 border border-gray-200/90 hover:border-red-500 rounded-3xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all  flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-linear-to-br from-red-600 to-rose-500 text-white text-lg sm:text-xl flex items-center justify-center shadow-md shrink-0">
                      ▶
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-extrabold text-gray-900 group-hover:text-red-700 transition-colors leading-snug">
                        ক্লাস ভিডিও লেকচার (Video Content)
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                        YouTube থিয়েটার মোডে আপলোডকৃত ক্লাস ভিডিওগুলো দেখুন।
                      </p>
                    </div>
                  </div>
                  <span className="w-full sm:w-auto text-center bg-red-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shrink-0">
                    ভিডিও দেখুন →
                  </span>
                </div>

                {/* ২. PDF কন্টেন্ট */}
                <div
                  onClick={() => navigate("/admin")}
                  className="group bg-white hover:bg-teal-50/40 border border-gray-200/90 hover:border-[#16697a] rounded-3xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all  flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-linear-to-br from-[#16697a] to-teal-600 text-white text-lg sm:text-xl flex items-center justify-center shadow-md shrink-0">
                      📄
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-extrabold text-gray-900 group-hover:text-[#16697a] transition-colors leading-snug">
                        লেকচার শিট ও নোটস (PDF Content)
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                        অ্যাডমিন প্যানেল থেকে নতুন PDF লেকচার শিট যোগ ও পরিচালনা
                        করুন।
                      </p>
                    </div>
                  </div>
                  <span className="w-full sm:w-auto text-center bg-[#16697a] text-white text-xs font-bold px-4 py-2.5 rounded-xl shrink-0">
                    পরিচালনা →
                  </span>
                </div>

                {/* ৩. কুইজ কন্টেন্ট */}
                <div
                  onClick={() => navigate("/admin")}
                  className="group bg-white hover:bg-blue-50/40 border border-gray-200/90 hover:border-[#000080] rounded-3xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all  flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-linear-to-br from-[#000080] to-blue-700 text-amber-300 text-lg sm:text-xl flex items-center justify-center shadow-md shrink-0">
                      📝
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-extrabold text-gray-900 group-hover:text-[#000080] transition-colors leading-snug">
                        কুইজ সেট ও প্রশ্নব্যাংক (Quiz Content)
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                        নতুন কুইজ তৈরি, AI প্রশ্ন জেনারেশন এবং ফলাফল দেখুন।
                      </p>
                    </div>
                  </div>
                  <span className="w-full sm:w-auto text-center bg-[#000080] text-white text-xs font-bold px-4 py-2.5 rounded-xl shrink-0">
                    ড্যাশবোর্ড →
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
