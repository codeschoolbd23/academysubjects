import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged, updatePassword } from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import Footer from "../footer/Footer";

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
        "পাসওয়ার্ড আপডেট ব্যর্থ হয়েছে (পুনরায় লগইন করে চেষ্টা করুন): " + err.message,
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
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans">
      <header className="fixed top-0 right-0 left-0 z-50 w-full border-b border-amber-400/30 bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] shadow-md backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          {/* বামপাশ: ব্র্যান্ড লোগো */}
          <div
            onClick={() => navigate("/admin")}
            className="flex min-w-0 items-center gap-2"
          >
            <div className="truncate">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm leading-tight font-extrabold tracking-wide text-white sm:text-lg lg:text-xl">
                  মেধাপালস
                </span>
                <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 uppercase sm:text-[10px]">
                  Admin
                </span>
              </div>
              <span className="hidden text-[10px] font-semibold tracking-[0.18em] text-amber-300/90 uppercase sm:block">
                অ্যাডমিন প্রোফাইল ড্যাশবোর্ড
              </span>
            </div>
          </div>

          {/* ডানপাশ: রেসপন্সিভ বাটনসমূহ */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <button
              onClick={() => navigate("/admin")}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-bold text-slate-100 transition hover:bg-white/20 sm:px-3.5 sm:py-2 sm:text-sm"
            >
              <span>←</span>
              <span>ড্যাশবোর্ড</span>
            </button>

            <button
              onClick={handleLogout}
              title="লগআউট"
              aria-label="লগআউট"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-r from-amber-400 to-orange-500 text-gray-950 shadow-md transition hover:from-amber-300 hover:to-orange-400 sm:h-10 sm:w-10"
            >
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 sm:h-5 sm:w-5"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pt-24 pb-12 sm:px-6 sm:pt-28">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          <div className="rounded-2xl border border-gray-200/80 bg-white p-4 text-center shadow-2xs">
            <p className="text-xs font-bold text-gray-500">মোট বিষয়</p>
            <p className="mt-1 text-2xl font-black text-[#000080] sm:text-3xl">
              {stats.subjects}টি
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200/80 bg-white p-4 text-center shadow-2xs">
            <p className="text-xs font-bold text-gray-500">মোট কুইজ সেট</p>
            <p className="mt-1 text-2xl font-black text-[#16697a] sm:text-3xl">
              {stats.quizBanks}টি
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200/80 bg-white p-4 text-center shadow-2xs">
            <p className="text-xs font-bold text-gray-500">মোট প্রশ্নব্যাংক</p>
            <p className="mt-1 text-2xl font-black text-amber-600 sm:text-3xl">
              {stats.questions}টি
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200/80 bg-white p-4 text-center shadow-2xs">
            <p className="text-xs font-bold text-gray-500">শিক্ষার্থী অংশগ্রহণ</p>
            <p className="mt-1 text-2xl font-black text-emerald-700 sm:text-3xl">
              {stats.attempts} বার
            </p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-gray-200 bg-white p-12 text-center">
            <p className="text-sm font-semibold text-gray-600">
              অ্যাডমিন প্রোফাইল লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* বাম পাশ: অ্যাডমিনের তথ্য ভিউ */}
            <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white text-left shadow-2xs lg:col-span-5">
              <div className="flex items-center gap-4 bg-linear-to-r from-[#000080] via-[#0a1960] to-[#16697a] p-6 text-white">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-amber-300 to-orange-500 text-2xl font-black text-gray-950 shadow-lg">
                  {(name || "A").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="truncate text-lg font-extrabold sm:text-xl">
                      {name}
                    </h1>
                    <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-gray-950">
                      Admin
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-blue-200">
                    {designation || "প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেটর"}
                  </p>
                </div>
              </div>

              <div className="space-y-3 p-5 sm:p-6">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-semibold text-gray-400">
                    অ্যাডমিনের পূর্ণ নাম
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-gray-900">
                    {name || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-semibold text-gray-400">
                    ইমেইল ঠিকানা
                  </p>
                  <p className="mt-0.5 text-sm font-bold break-all text-gray-800">
                    {user?.email || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                    <p className="text-[11px] font-semibold text-gray-400">
                      পদবি (Designation)
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#000080]">
                      {designation || "দেওয়া হয়নি"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                    <p className="text-[11px] font-semibold text-gray-400">
                      মোবাইল নম্বর
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-gray-900">
                      {phone || "দেওয়া হয়নি"}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-semibold text-gray-400">
                    সংক্ষিপ্ত পরিচিতি (Bio)
                  </p>
                  <p className="mt-1 text-xs leading-relaxed font-medium text-gray-700 sm:text-sm">
                    {bio || "কোনো পরিচিতি যোগ করা হয়নি।"}
                  </p>
                </div>
              </div>
            </div>
            {/* ডান পাশ: এডিট, পাসওয়ার্ড আপডেট এবং কন্টেন্ট ম্যানেজমেন্ট কার্ড */}
            <div className="space-y-5 text-left lg:col-span-7">
              <div className="space-y-4 rounded-3xl border border-gray-200/80 bg-white p-5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900">
                      ⚙️ অ্যাডমিন অ্যাকাউন্ট সেটিংস
                    </h2>
                    <p className="text-xs text-gray-500">
                      প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে নিচের বাটনে ক্লিক করুন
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
                      className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                        activePanel === "editProfile"
                          ? "bg-amber-400 text-gray-950 shadow-xs"
                          : "bg-[#000080] text-white hover:bg-[#0a1960]"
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
                      className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                        activePanel === "changePassword"
                          ? "bg-amber-400 text-gray-950 shadow-xs"
                          : "border border-slate-200 bg-slate-100 text-gray-800 hover:bg-slate-200"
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
                    className="space-y-3.5 border-t border-gray-100 pt-4"
                  >
                    <div>
                      <label className="mb-1 block text-xs font-bold text-gray-700">
                        অ্যাডমিনের পূর্ণ নাম *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#16697a] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-gray-700">
                          পদবি (Designation)
                        </label>
                        <input
                          type="text"
                          value={designation}
                          onChange={(e) => setDesignation(e.target.value)}
                          placeholder="যেমন: প্রভাষক, আইসিটি"
                          className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#16697a] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-gray-700">
                          মোবাইল নম্বর
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#16697a] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-gray-700">
                        সংক্ষিপ্ত পরিচিতি (Bio)
                      </label>
                      <textarea
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="আপনার সম্পর্কে সংক্ষেপে লিখুন..."
                        className="w-full rounded-xl bg-slate-100 px-3.5 py-2 text-sm focus:ring-2 focus:ring-[#16697a] focus:outline-none"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#16697a] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#115361] sm:text-sm"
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
                    className="space-y-3.5 border-t border-gray-100 pt-4"
                  >
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-gray-700">
                          নতুন পাসওয়ার্ড *
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="কমপক্ষে ৬ অক্ষর"
                          required
                          className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#16697a] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-gray-700">
                          নতুন পাসওয়ার্ড নিশ্চিত করুন *
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="পুনরায় পাসওয়ার্ড দিন"
                          required
                          className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#16697a] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={updatingPass}
                        className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-gray-950 shadow-xs hover:bg-amber-600 sm:text-sm"
                      >
                        {updatingPass ? "আপডেট হচ্ছে..." : "পাসওয়ার্ড আপডেট করুন"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
              {/* ডানপাশের ৩টি রেসপন্সিভ কন্টেন্ট কার্ড (Video, PDF, Quiz) */}
              <div className="grid grid-cols-1 gap-4">
                {/* ১. ভিডিও কন্টেন্ট */}
                <div
                  onClick={() => navigate("/videos")}
                  className="group flex flex-col justify-between gap-3.5 rounded-3xl border border-gray-200/90 bg-white p-4 shadow-2xs transition-all hover:border-red-500 hover:bg-rose-50/40 hover:shadow-md sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-red-600 to-rose-500 text-lg text-white shadow-md sm:h-12 sm:w-12 sm:text-xl">
                      ▶
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm leading-snug font-extrabold text-gray-900 transition-colors group-hover:text-red-700 sm:text-base">
                        ক্লাস ভিডিও লেকচার (Video Content)
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-gray-500">
                        YouTube থিয়েটার মোডে আপলোডকৃত ক্লাস ভিডিওগুলো দেখুন।
                      </p>
                    </div>
                  </div>
                  <span className="w-full shrink-0 rounded-xl bg-red-600 px-4 py-2.5 text-center text-xs font-bold text-white sm:w-auto">
                    ভিডিও দেখুন →
                  </span>
                </div>

                {/* ২. PDF কন্টেন্ট */}
                <div
                  onClick={() => navigate("/admin")}
                  className="group flex flex-col justify-between gap-3.5 rounded-3xl border border-gray-200/90 bg-white p-4 shadow-2xs transition-all hover:border-[#16697a] hover:bg-teal-50/40 hover:shadow-md sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-[#16697a] to-teal-600 text-lg text-white shadow-md sm:h-12 sm:w-12 sm:text-xl">
                      📄
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm leading-snug font-extrabold text-gray-900 transition-colors group-hover:text-[#16697a] sm:text-base">
                        লেকচার শিট ও নোটস (PDF Content)
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-gray-500">
                        অ্যাডমিন প্যানেল থেকে নতুন PDF লেকচার শিট যোগ ও পরিচালনা
                        করুন।
                      </p>
                    </div>
                  </div>
                  <span className="w-full shrink-0 rounded-xl bg-[#16697a] px-4 py-2.5 text-center text-xs font-bold text-white sm:w-auto">
                    পরিচালনা →
                  </span>
                </div>

                {/* ৩. কুইজ কন্টেন্ট */}
                <div
                  onClick={() => navigate("/admin")}
                  className="group flex flex-col justify-between gap-3.5 rounded-3xl border border-gray-200/90 bg-white p-4 shadow-2xs transition-all hover:border-[#000080] hover:bg-blue-50/40 hover:shadow-md sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-[#000080] to-blue-700 text-lg text-amber-300 shadow-md sm:h-12 sm:w-12 sm:text-xl">
                      📝
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm leading-snug font-extrabold text-gray-900 transition-colors group-hover:text-[#000080] sm:text-base">
                        কুইজ সেট ও প্রশ্নব্যাংক (Quiz Content)
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-gray-500">
                        নতুন কুইজ তৈরি, AI প্রশ্ন জেনারেশন এবং ফলাফল দেখুন।
                      </p>
                    </div>
                  </div>
                  <span className="w-full shrink-0 rounded-xl bg-[#000080] px-4 py-2.5 text-center text-xs font-bold text-white sm:w-auto">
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
