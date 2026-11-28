import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut, updatePassword } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../../firebase';
import Footer from '../footer/Footer';

export default function AdminProfilePage() {
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [institution, setInstitution] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // সিস্টেম পরিসংখ্যান (Admin Overview Stats)
  const [stats, setStats] = useState({
    totalSubjects: 0,
    totalQuizBanks: 0,
    totalQuestions: 0,
    totalSubmissions: 0,
  });

  // পাসওয়ার্ড পরিবর্তনের স্টেট
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passMessage, setPassMessage] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const user = auth.currentUser;

  // ১. অ্যাডমিন প্রোফাইল তথ্য লোড করা
  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setName(data.name || '');
          setDesignation(data.designation || 'প্রধান অ্যাডমিন ও প্রশিক্ষক');
          setInstitution(data.institution || '');
          setPhone(data.phone || '');
          setBio(data.bio || '');
        } else {
          setIsEditing(true);
        }
      } catch (err) {
        console.error('Admin profile fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  // ২. প্ল্যাটফর্মের সামগ্রিক পরিসংখ্যান রিয়েল-টাইমে লোড করা
  useEffect(() => {
    const unsubSub = onSnapshot(collection(db, 'subjects'), (snap) => {
      setStats((prev) => ({ ...prev, totalSubjects: snap.size }));
    });
    const unsubBanks = onSnapshot(collection(db, 'quizBanks'), (snap) => {
      setStats((prev) => ({ ...prev, totalQuizBanks: snap.size }));
    });
    const unsubQuizzes = onSnapshot(collection(db, 'quizzes'), (snap) => {
      setStats((prev) => ({ ...prev, totalQuestions: snap.size }));
    });
    const unsubResults = onSnapshot(collection(db, 'results'), (snap) => {
      setStats((prev) => ({ ...prev, totalSubmissions: snap.size }));
    });

    return () => {
      unsubSub();
      unsubBanks();
      unsubQuizzes();
      unsubResults();
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          role: 'admin',
          email: user.email,
          name: name.trim(),
          designation: designation.trim(),
          institution: institution.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setIsEditing(false);
      alert('অ্যাডমিন প্রোফাইল সফলভাবে আপডেট হয়েছে!');
    } catch (err) {
      alert('প্রোফাইল সেভ করতে সমস্যা হয়েছে: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMessage('');
    if (newPassword.length < 6) {
      setPassMessage('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassMessage('নতুন পাসওয়ার্ড দুটি মিলছে না।');
      return;
    }
    try {
      await updatePassword(user, newPassword);
      setNewPassword('');
      setConfirmPassword('');
      alert('অ্যাডমিন পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!');
    } catch (err) {
      setPassMessage(
        'নিরাপত্তার কারণে পাসওয়ার্ড পরিবর্তনের আগে পুনরায় লগইন করুন। (' + err.code + ')'
      );
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-gray-600 font-medium">অ্যাডমিন প্রোফাইল লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Top Navbar */}
      {/* Smart & Responsive Admin Profile Navbar */}
      <header className="fixed top-0 left-0 right-0 z-40 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          {/* ব্র্যান্ড নাম ও Admin ব্যাজ */}
          <div
            onClick={() => navigate("/admin")}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            {/* <div className="w-1.5 h-8 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 shrink-0" /> */}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-white font-extrabold text-base sm:text-lg lg:text-xl tracking-wide leading-tight">
                  একাডেমিক-সমাধান
                </span>
                <span className="bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Admin
                </span>
              </div>
              <span className="hidden sm:block text-[10px] text-slate-300/80 font-medium tracking-wider">
                অ্যাডমিন প্রোফাইল ও সেটিংস
              </span>
            </div>
          </div>

          {/* ডেস্কটপ ও ট্যাবলেট বাটনসমূহ */}
          <div className="hidden md:flex items-center gap-2.5">
            <button
              onClick={() => navigate("/admin")}
              className="inline-flex items-center gap-1.5 text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 font-medium px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <span>⚙️</span>
              <span>অ্যাডমিন প্যানেল</span>
            </button>

            <button
              onClick={() => navigate("/quiz")}
              className="inline-flex items-center gap-1.5 text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 font-medium px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <span>👁️</span>
              <span>স্টুডেন্ট ভিউ</span>
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 text-sm bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 font-bold px-4 py-2 rounded-xl shadow-md transition cursor-pointer group"
            >
              <span>লগআউট</span>
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>

          {/* মোবাইল থ্রি-লাইন (Hamburger) বাটন */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="মেনু খুলুন"
            className="md:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition cursor-pointer"
          >
            {mobileMenuOpen ? (
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-6 h-6 text-amber-300"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-6 h-6 text-amber-300"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>

        {/* মোবাইল ড্রপডাউন মেনু */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#000066] border-t border-white/15 px-4 pt-3 pb-4 space-y-2 shadow-xl">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/admin");
              }}
              className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm"
            >
              <span>⚙️</span>
              <span>অ্যাডমিন প্যানেল</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/quiz");
              }}
              className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm"
            >
              <span>👁️</span>
              <span>স্টুডেন্ট ভিউ দেখুন</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-gray-950 font-bold text-sm mt-2"
            >
              <span>লগআউট</span>
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="pt-24 sm:pt-28 flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Platform Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
            <p className="text-xs font-semibold text-gray-500">মোট বিষয়</p>
            <p className="text-2xl font-extrabold text-[#000080] mt-1">
              {stats.totalSubjects}টি
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
            <p className="text-xs font-semibold text-gray-500">মোট কুইজ সেট</p>
            <p className="text-2xl font-extrabold text-[#16697a] mt-1">
              {stats.totalQuizBanks}টি
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
            <p className="text-xs font-semibold text-gray-500">
              মোট প্রশ্নব্যাংক
            </p>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">
              {stats.totalQuestions}টি
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
            <p className="text-xs font-semibold text-gray-500">
              শিক্ষার্থী অংশগ্রহণ
            </p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">
              {stats.totalSubmissions} বার
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* বাম পাশ: অ্যাডমিন পরিচয় ও তথ্য ফর্ম */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center text-gray-900 font-extrabold text-xl">
                  {(name || user?.email || "A")[0].toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="lg:text-md font-bold text-gray-900 text-sm">
                      {name || "Adminastrator"}
                    </p>
                    <span className="bg-blue-100 text-[#000080] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      Admin
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>

              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-xs bg-[#16697a] hover:bg-[#115361] text-white font-semibold px-3.5 py-2 rounded-xl cursor-pointer"
                >
                  প্রোফাইল এডিট
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    অ্যাডমিনের পূর্ণ নাম *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="আপনার নাম লিখুন"
                    required
                    className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      পদবি (Designation)
                    </label>
                    <input
                      type="text"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="যেমন: প্রধান শিক্ষক / অ্যাডমিন"
                      className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      মোবাইল নম্বর
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    প্রতিষ্ঠানের নাম
                  </label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="যেমন: একাডেমিক-সমাধান অনলাইন পোর্টাল"
                    className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    সংক্ষিপ্ত পরিচিতি (Bio)
                  </label>
                  <textarea
                    rows="2"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="আপনার সম্পর্কে সংক্ষেপে লিখুন..."
                    className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="bg-[#16697a] hover:bg-[#115361] text-white text-sm font-semibold px-5 py-2 rounded-xl cursor-pointer"
                  >
                    {isSaving ? "সেভ হচ্ছে..." : "তথ্য সেভ করুন"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-500">পদবি:</span>
                  <span className="font-semibold text-gray-900">
                    {designation || "নির্ধারিত নয়"}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-500">প্রতিষ্ঠান:</span>
                  <span className="font-semibold text-gray-900">
                    {institution || "নির্ধারিত নয়"}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-500">মোবাইল নম্বর:</span>
                  <span className="font-semibold text-gray-900">
                    {phone || "যুক্ত করা হয়নি"}
                  </span>
                </div>
                <div className="py-2">
                  <span className="text-gray-500 block mb-1">পরিচিতি:</span>
                  <p className="text-gray-800 bg-slate-50 p-3 rounded-xl text-xs">
                    {bio || "কোনো পরিচিতি যুক্ত করা হয়নি।"}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* ডান পাশ: অ্যাডমিন সিকিউরিটি ও পাসওয়ার্ড পরিবর্তন */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs h-fit">
            <h2 className="text-base font-bold text-gray-900 mb-1">
              সিকিউরিটি ও পাসওয়ার্ড পরিবর্তন
            </h2>
            <p className="text-xs text-gray-500 mb-4">
              অ্যাডমিন অ্যাকাউন্টের নিরাপত্তা জোরদার করতে পাসওয়ার্ড আপডেট করুন।
            </p>

            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  নতুন পাসওয়ার্ড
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
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  নতুন পাসওয়ার্ড নিশ্চিত করুন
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

              {passMessage && (
                <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg">
                  {passMessage}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-[#000080] hover:bg-blue-950 text-white text-sm font-semibold py-2.5 rounded-xl transition cursor-pointer"
              >
                পাসওয়ার্ড আপডেট করুন
              </button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
