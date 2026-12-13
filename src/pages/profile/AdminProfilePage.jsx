import AdminBannerSlider from "../../components/shared/AdminBannerSlider.jsx";
import { DEFAULT_HUMAN_AVATAR, OFFLINE_HUMAN_AVATAR } from "../../utils/avatarHelper";
import AdminHeaderBar from "../../components/shared/AdminHeaderBar";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
import Footer from "../../components/shared/Footer";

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
  const location = useLocation();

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
    <div className="flex min-h-screen flex-col font-sans bg-transparent">
      <div className="w-full mt-2"><AdminBannerSlider /></div>
        <AdminHeaderBar />

      <main className="w-full max-w-full flex-1 space-y-2 sm: m-0 p-0.5 ] pt-[94px] bg-transparent">
        <div className="grid grid-cols-2 gap-1.5.5 sm:grid-cols-4 bg-transparent">
          <div className="rounded-none border  p-2 text-center shadow-2xs bg-transparent">
            <p className="text-xs font-bold ">মোট বিষয়</p>
            <p className="mt-1 text-lg sm:text-xl font-black  sm:text-3xl">
              {stats.subjects}টি
            </p>
          </div>
          <div className="rounded-none border  p-2 text-center shadow-2xs bg-transparent">
            <p className="text-xs font-bold ">মোট কুইজ সেট</p>
            <p className="mt-1 text-lg sm:text-xl font-black  sm:text-3xl">
              {stats.quizBanks}টি
            </p>
          </div>
          <div className="rounded-none border  p-2 text-center shadow-2xs bg-transparent">
            <p className="text-xs font-bold ">মোট প্রশ্নব্যাংক</p>
            <p className="mt-1 text-lg sm:text-xl font-black  sm:text-3xl">
              {stats.questions}টি
            </p>
          </div>
          <div className="rounded-none border  p-2 text-center shadow-2xs bg-transparent">
            <p className="text-xs font-bold ">শিক্ষার্থী অংশগ্রহণ</p>
            <p className="mt-1 text-lg sm:text-xl font-black  sm:text-3xl">
              {stats.attempts} বার
            </p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-none border  p-12 text-center bg-transparent">
            <p className="text-sm font-semibold ">
              অ্যাডমিন প্রোফাইল লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-2 lg:grid-cols-12 bg-transparent">
            {/* বাম পাশ: অ্যাডমিনের তথ্য ভিউ */}
            <div className="overflow-hidden rounded-none border  text-left shadow-2xs lg:col-span-5 bg-transparent">
              <div className="flex items-center gap-1.5 bg-linear- ] p-2.5  bg-transparent">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-none border-2  shadow-md bg-transparent">
                <img
                  src={user?.photoURL || DEFAULT_HUMAN_AVATAR}
                  alt="Admin"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                  }}
                  className="h-full w-full object-cover"
                />
              </div>
                <div className="min-w-0 bg-transparent">
                  <div className="flex items-center gap-2 bg-transparent">
                    <h1 className="leading-tight break-words text-lg font-extrabold sm:text-xl">
                      {name}
                    </h1>
                    <span className="rounded-none  px-2 py-0.5 text-[10px] font-extrabold ">
                      Admin
                    </span>
                  </div>
                  <p className="mt-0.5 leading-tight break-words text-xs ">
                    {designation || "প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেটর"}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 p-2 sm:p-2.5 bg-transparent">
                <div className="rounded-none border  p-3.5 bg-transparent">
                  <p className="text-[11px] font-semibold ">
                    অ্যাডমিনের পূর্ণ নাম
                  </p>
                  <p className="mt-0.5 text-sm font-bold ">
                    {name || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="rounded-none border  p-3.5 bg-transparent">
                  <p className="text-[11px] font-semibold ">
                    ইমেইল ঠিকানা
                  </p>
                  <p className="mt-0.5 text-sm font-bold break-all ">
                    {user?.email || "দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-1.5 bg-transparent">
                  <div className="rounded-none border  p-3.5 bg-transparent">
                    <p className="text-[11px] font-semibold ">
                      পদবি (Designation)
                    </p>
                    <p className="mt-0.5 text-sm font-bold ">
                      {designation || "দেওয়া হয়নি"}
                    </p>
                  </div>

                  <div className="rounded-none border  p-3.5 bg-transparent">
                    <p className="text-[11px] font-semibold ">
                      মোবাইল নম্বর
                    </p>
                    <p className="mt-0.5 text-sm font-bold ">
                      {phone || "দেওয়া হয়নি"}
                    </p>
                  </div>
                </div>

                <div className="rounded-none border  p-3.5 bg-transparent">
                  <p className="text-[11px] font-semibold ">
                    সংক্ষিপ্ত পরিচিতি (Bio)
                  </p>
                  <p className="mt-1 text-xs leading-relaxed font-medium  sm:text-sm">
                    {bio || "কোনো পরিচিতি যোগ করা হয়নি।"}
                  </p>
                </div>
              </div>
            </div>
            {/* ডান পাশ: এডিট, পাসওয়ার্ড আপডেট এবং কন্টেন্ট ম্যানেজমেন্ট কার্ড */}
            <div className="space-y-2 text-left lg:col-span-7 bg-transparent">
              <div className="space-y-1.5 rounded-none border  p-2 shadow-2xs bg-transparent">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-transparent">
                  <div>
                    <h2 className="text-base font-extrabold ">
                      ⚙️ অ্যাডমিন অ্যাকাউন্ট সেটিংস
                    </h2>
                    <p className="text-xs ">
                      প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে নিচের বাটনে ক্লিক করুন
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 bg-transparent">
                    <button
                      type="button"
                      onClick={() =>
                        setActivePanel(
                          activePanel === "editProfile"
                            ? "none"
                            : "editProfile",
                        )
                      }
                      className={`rounded-none px-2 py-2 text-xs font-bold transition sm:text-sm ${
                        activePanel === "editProfile"
                          ? "  shadow-xs"
                          : "     "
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
                      className={`rounded-none px-2 py-2 text-xs font-bold transition sm:text-sm ${
                        activePanel === "changePassword"
                          ? "  shadow-xs"
                          : "border    "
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
                    className="space-y-1.5.5 pt-4"
                  >
                    <div>
                      <label className="mb-1 block text-xs font-bold ">
                        অ্যাডমিনের পূর্ণ নাম *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full rounded-none  px-3.5 py-2.5 text-sm focus:ring-2  focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-1.5.5 sm:grid-cols-2 bg-transparent">
                      <div>
                        <label className="mb-1 block text-xs font-bold ">
                          পদবি (Designation)
                        </label>
                        <input
                          type="text"
                          value={designation}
                          onChange={(e) => setDesignation(e.target.value)}
                          placeholder="যেমন: প্রভাষক, আইসিটি"
                          className="w-full rounded-none  px-3.5 py-2.5 text-sm focus:ring-2  focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold ">
                          মোবাইল নম্বর
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full rounded-none  px-3.5 py-2.5 text-sm focus:ring-2  focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold ">
                        সংক্ষিপ্ত পরিচিতি (Bio)
                      </label>
                      <textarea
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="আপনার সম্পর্কে সংক্ষেপে লিখুন..."
                        className="w-full rounded-none  px-3.5 py-2 text-sm focus:ring-2  focus:outline-none"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-1 bg-transparent">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="rounded-none px-2 py-2 text-xs font-semibold  "
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className=" px-2.5 py-2 font-bold  sm: transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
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
                    className="space-y-1.5.5 pt-4"
                  >
                    <div className="grid grid-cols-1 gap-1.5.5 sm:grid-cols-2 bg-transparent">
                      <div>
                        <label className="mb-1 block text-xs font-bold ">
                          নতুন পাসওয়ার্ড *
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="কমপক্ষে ৬ অক্ষর"
                          required
                          className="w-full rounded-none  px-3.5 py-2.5 text-sm focus:ring-2  focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold ">
                          নতুন পাসওয়ার্ড নিশ্চিত করুন *
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="পুনরায় পাসওয়ার্ড দিন"
                          required
                          className="w-full rounded-none  px-3.5 py-2.5 text-sm focus:ring-2  focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1 bg-transparent">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="rounded-none px-2 py-2 text-xs font-semibold  "
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={updatingPass}
                        className="px-2.5 py-2 font-bold sm: transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
                      >
                        {updatingPass ? "আপডেট হচ্ছে..." : "পাসওয়ার্ড আপডেট করুন"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
              {/* ডানপাশের ৩টি রেসপন্সিভ কন্টেন্ট কার্ড (Video, PDF, Quiz) */}
              <div className="grid grid-cols-1 gap-1.5 bg-transparent">
                {/* ১. ভিডিও কন্টেন্ট */}
                <div
                  onClick={() => navigate("/videos")}
                  className="group flex flex-col justify-between gap-1.5.5 rounded-none border   p-2 shadow-2xs transition-all   hover:shadow-md sm:flex-row sm:items-center sm:p-2"
                >
                  <div className="flex min-w-0 items-start gap-1.5.5 sm:items-center bg-transparent">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none bg-linear- text-lg  shadow-md sm:h-12 sm:w-12 sm:text-xl bg-transparent">
                      ▶
                    </div>
                    <div className="min-w-0 flex-1 bg-transparent">
                      <h3 className="text-sm leading-snug font-extrabold  transition-colors  sm:text-base">
                        ক্লাস ভিডিও লেকচার (Video Content)
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed ">
                        YouTube থিয়েটার মোডে আপলোডকৃত ক্লাস ভিডিওগুলো দেখুন।
                      </p>
                    </div>
                  </div>
                  <span className="w-full shrink-0 rounded-none  px-2 py-2.5 text-center text-xs font-bold  sm:w-auto">
                    ভিডিও দেখুন →
                  </span>
                </div>

                {/* ২. PDF কন্টেন্ট */}
                <div
                  onClick={() => navigate("/admin")}
                  className="group flex flex-col justify-between gap-1.5.5 rounded-none border   p-2 shadow-2xs transition-all   hover:shadow-md sm:flex-row sm:items-center sm:p-2"
                >
                  <div className="flex min-w-0 items-start gap-1.5.5 sm:items-center bg-transparent">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none bg-linear- ] text-lg  shadow-md sm:h-12 sm:w-12 sm:text-xl bg-transparent">
                      📄
                    </div>
                    <div className="min-w-0 flex-1 bg-transparent">
                      <h3 className="text-sm leading-snug font-extrabold  transition-colors  sm:text-base">
                        লেকচার শিট ও নোটস (PDF Content)
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed ">
                        অ্যাডমিন প্যানেল থেকে নতুন PDF লেকচার শিট যোগ ও পরিচালনা
                        করুন।
                      </p>
                    </div>
                  </div>
                  <span className="w-full shrink-0 rounded-none  px-2 py-2.5 text-center text-xs font-bold  sm:w-auto">
                    পরিচালনা →
                  </span>
                </div>

                {/* ৩. কুইজ কন্টেন্ট */}
                <div
                  onClick={() => navigate("/admin")}
                  className="group flex flex-col justify-between gap-1.5.5 rounded-none border   p-2 shadow-2xs transition-all   hover:shadow-md sm:flex-row sm:items-center sm:p-2"
                >
                  <div className="flex min-w-0 items-start gap-1.5.5 sm:items-center bg-transparent">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none bg-linear- ] text-lg  shadow-md sm:h-12 sm:w-12 sm:text-xl bg-transparent">
                      📝
                    </div>
                    <div className="min-w-0 flex-1 bg-transparent">
                      <h3 className="text-sm leading-snug font-extrabold  transition-colors  sm:text-base">
                        কুইজ সেট ও প্রশ্নব্যাংক (Quiz Content)
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed ">
                        নতুন কুইজ তৈরি, AI প্রশ্ন জেনারেশন এবং ফলাফল দেখুন।
                      </p>
                    </div>
                  </div>
                  <span className="w-full shrink-0 rounded-none  px-2 py-2.5 text-center text-xs font-bold  sm:w-auto">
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
