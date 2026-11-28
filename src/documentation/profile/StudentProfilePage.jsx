import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../../firebase';
import Footer from '../footer/Footer';
import { CLASS_OPTIONS } from '../constants/classes';

export default function StudentProfilePage() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [institution, setInstitution] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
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
        } else {
          setName(currentUser.displayName || "");
          setPhone(currentUser.phoneNumber || "");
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
      setIsEditing(false);
      alert("আপনার প্রোফাইল সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("প্রোফাইল সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div
            onClick={() => navigate("/quiz")}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-1.5 h-8 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 shrink-0" />
            <div>
              <span className="text-white font-extrabold text-base sm:text-lg lg:text-xl tracking-wide block leading-tight">
                একাডেমিক-সমাধান
              </span>
              <span className="hidden sm:block text-[10px] text-amber-300/90 font-semibold uppercase tracking-[0.18em]">
                শিক্ষার্থী প্রোফাইল
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              onClick={() => navigate("/quiz")}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 font-medium px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <span>📚</span>
              <span>কুইজ পাতা</span>
            </button>
            <button
              onClick={handleLogout}
              title="লগআউট"
              aria-label="লগআউট"
              className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 flex items-center justify-center shadow-md transition cursor-pointer"
            >
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 pt-24 sm:pt-28 max-w-4xl w-full mx-auto px-4 sm:px-6 pb-12 space-y-6">
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
            <p className="text-sm font-semibold text-gray-600">
              প্রোফাইল তথ্য লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-3xl border border-gray-200/80 shadow-2xs overflow-hidden">
              <div className="bg-gradient-to-r from-[#000080] via-[#0a1960] to-[#16697a] p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-gray-950 font-black text-2xl flex items-center justify-center shadow-lg shrink-0">
                    {(name || "S").charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                      {name || "শিক্ষার্থী"}
                    </h1>
                    <p className="text-xs sm:text-sm text-blue-200 mt-0.5">
                      {user?.email || phone || "নিবন্ধিত শিক্ষার্থী"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditing(!isEditing)}
                  className="bg-amber-400 hover:bg-amber-300 text-gray-950 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-md transition cursor-pointer"
                >
                  {isEditing ? "✕ বাতিল করুন" : "✏️ প্রোফাইল এডিট করুন"}
                </button>
              </div>

              <div className="p-6 sm:p-8">
                {!isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-xs font-semibold text-gray-400">
                        পূর্ণ নাম
                      </p>
                      <p className="text-sm sm:text-base font-bold text-gray-900 mt-1">
                        {name || "দেওয়া হয়নি"}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-xs font-semibold text-gray-400">
                        শ্রেণি / বিভাগ
                      </p>
                      <p className="text-sm sm:text-base font-bold text-[#000080] mt-1">
                        {studentClass || "দেওয়া হয়নি"}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-xs font-semibold text-gray-400">
                        শিক্ষা প্রতিষ্ঠান
                      </p>
                      <p className="text-sm sm:text-base font-bold text-gray-900 mt-1">
                        {institution || "দেওয়া হয়নি"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <p className="text-xs font-semibold text-gray-400">
                          রোল নম্বর
                        </p>
                        <p className="text-sm sm:text-base font-bold text-gray-900 mt-1">
                          {rollNumber || "দেওয়া হয়নি"}
                        </p>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <p className="text-xs font-semibold text-gray-400">
                          মোবাইল নম্বর
                        </p>
                        <p className="text-sm sm:text-base font-bold text-gray-900 mt-1">
                          {phone || "দেওয়া হয়নি"}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSaveProfile}
                    className="space-y-4 text-left"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          পূর্ণ নাম *
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="w-full bg-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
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
                          className="w-full bg-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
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

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          শিক্ষা প্রতিষ্ঠান
                        </label>
                        <input
                          type="text"
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          placeholder="কলেজ বা স্কুলের নাম"
                          className="w-full bg-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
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
                          className="w-full bg-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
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
                          className="w-full bg-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                        />
                      </div>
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
                        disabled={saving}
                        className="bg-[#16697a] hover:bg-[#115361] text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-xs cursor-pointer"
                      >
                        {saving ? "সেভ হচ্ছে..." : "পরিবর্তন সেভ করুন"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
