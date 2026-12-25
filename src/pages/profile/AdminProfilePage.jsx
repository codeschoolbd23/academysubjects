import AdminBannerSlider from "../../components/shared/AdminBannerSlider.jsx";
import {
  DEFAULT_HUMAN_AVATAR,
  OFFLINE_HUMAN_AVATAR,
} from "../../utils/avatarHelper";
import AdminHeaderBar from "../../components/shared/AdminHeaderBar";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, updatePassword } from "firebase/auth";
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
      } catch {
      } finally {
        setLoading(false);
      }
    });

    const unsubSub = onSnapshot(collection(db, "subjects"), (s) =>
      setStats((p) => ({ ...p, subjects: s.size })),
    );
    const unsubQb = onSnapshot(collection(db, "quizBanks"), (s) =>
      setStats((p) => ({ ...p, quizBanks: s.size })),
    );
    const unsubQ = onSnapshot(collection(db, "questions"), (s) =>
      setStats((p) => ({ ...p, questions: s.size })),
    );
    const unsubRes = onSnapshot(collection(db, "results"), (s) =>
      setStats((p) => ({ ...p, attempts: s.size })),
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
      alert("অ্যাডমিন প্রোফাইল সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (newPassword.length < 6) {
      alert("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert("নতুন পাসওয়ার্ড এবং নিশ্চিতকরণ পাসওয়ার্ড মিলছে না!");
      return;
    }
    setUpdatingPass(true);
    try {
      await updatePassword(user, newPassword);
      setNewPassword("");
      setConfirmPassword("");
      setActivePanel("none");
      alert("পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!");
    } catch (err) {
      alert("পাসওয়ার্ড আপডেট ব্যর্থ হয়েছে: " + err.message);
    } finally {
      setUpdatingPass(false);
    }
  };

  return (
    <div className="bg-base-200/60 flex min-h-screen flex-col font-sans">
      <AdminHeaderBar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-3 pt-[96px] pb-16 sm:px-5">
        <AdminBannerSlider />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card border-primary/15 bg-base-100 rounded-2xl border p-3.5 text-center shadow-sm">
            <p className="text-base-content/70 text-xs font-bold">মোট বিষয়</p>
            <p className="text-primary mt-1 text-xl font-semibold sm:text-2xl">
              {stats.subjects}টি
            </p>
          </div>
          <div className="card border-primary/15 bg-base-100 rounded-2xl border p-3.5 text-center shadow-sm">
            <p className="text-base-content/70 text-xs font-bold">
              মোট কুইজ সেট
            </p>
            <p className="text-secondary mt-1 text-xl font-semibold sm:text-2xl">
              {stats.quizBanks}টি
            </p>
          </div>
          <div className="card border-primary/15 bg-base-100 rounded-2xl border p-3.5 text-center shadow-sm">
            <p className="text-base-content/70 text-xs font-bold">
              মোট প্রশ্নব্যাংক
            </p>
            <p className="text-primary mt-1 text-xl font-semibold sm:text-2xl">
              {stats.questions}টি
            </p>
          </div>
          <div className="card border-primary/15 bg-base-100 rounded-2xl border p-3.5 text-center shadow-sm">
            <p className="text-base-content/70 text-xs font-bold">
              শিক্ষার্থী অংশগ্রহণ
            </p>
            <p className="mt-1 text-xl font-semibold text-emerald-700 sm:text-2xl">
              {stats.attempts} বার
            </p>
          </div>
        </div>

        {loading ? (
          <div className="card border-primary/15 bg-base-100 text-primary rounded-3xl border p-10 text-center text-sm font-semibold">
            <span className="loading loading-spinner loading-sm mr-2" /> অ্যাডমিন
            প্রোফাইল লোড হচ্ছে...
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            <div className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border text-left shadow-lg lg:col-span-5">
              <div
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="flex items-center gap-3.5 p-4 text-white"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-amber-400 shadow-md">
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
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="truncate text-lg font-semibold sm:text-xl">
                      {name}
                    </h1>
                    <span className="badge badge-warning badge-xs text-neutral font-semibold">
                      Admin
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-amber-200">
                    {designation || "প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেটর"}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 p-4">
                <div className="border-base-300 bg-base-200/50 rounded-2xl border p-3">
                  <p className="text-base-content/70 text-[11px] font-bold">
                    অ্যাডমিনের পূর্ণ নাম
                  </p>
                  <p className="text-primary mt-0.5 text-sm font-semibold">
                    {name || "দেওয়া হয়নি"}
                  </p>
                </div>
                <div className="border-base-300 bg-base-200/50 rounded-2xl border p-3">
                  <p className="text-base-content/70 text-[11px] font-bold">
                    ইমেইল ঠিকানা
                  </p>
                  <p className="text-primary mt-0.5 text-sm font-semibold break-all">
                    {user?.email || "দেওয়া হয়নি"}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="border-base-300 bg-base-200/50 rounded-2xl border p-3">
                    <p className="text-base-content/70 text-[11px] font-bold">
                      পদবি (Designation)
                    </p>
                    <p className="text-primary mt-0.5 text-xs font-semibold sm:text-sm">
                      {designation || "দেওয়া হয়নি"}
                    </p>
                  </div>
                  <div className="border-base-300 bg-base-200/50 rounded-2xl border p-3">
                    <p className="text-base-content/70 text-[11px] font-bold">
                      মোবাইল নম্বর
                    </p>
                    <p className="text-primary mt-0.5 text-xs font-semibold sm:text-sm">
                      {phone || "দেওয়া হয়নি"}
                    </p>
                  </div>
                </div>
                <div className="border-base-300 bg-base-200/50 rounded-2xl border p-3">
                  <p className="text-base-content/70 text-[11px] font-bold">
                    সংক্ষিপ্ত পরিচিতি (Bio)
                  </p>
                  <p className="text-base-content mt-1 text-xs leading-relaxed font-medium">
                    {bio || "কোনো পরিচিতি যোগ করা হয়নি।"}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-left lg:col-span-7">
              <div className="card border-primary/15 bg-base-100 space-y-3 rounded-3xl border p-4 shadow-lg sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-primary text-base font-semibold">
                      ⚙️ অ্যাডমিন অ্যাকাউন্ট সেটিংস
                    </h2>
                    <p className="text-base-content/75 text-xs font-medium">
                      প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে নিচের বাটনে ক্লিক করুন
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
                      className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${activePanel === "editProfile" ? "btn-primary text-white" : "btn-outline btn-primary"}`}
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
                      className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${activePanel === "changePassword" ? "btn-secondary text-white" : "btn-outline btn-secondary"}`}
                    >
                      🔐 পাসওয়ার্ড পরিবর্তন
                    </button>
                  </div>
                </div>

                {activePanel === "editProfile" && (
                  <form
                    onSubmit={handleSaveProfile}
                    className="border-base-200 space-y-3 border-t pt-3"
                  >
                    <div>
                      <label className="text-primary mb-1 block text-xs font-semibold">
                        অ্যাডমিনের পূর্ণ নাম *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="text-primary mb-1 block text-xs font-semibold">
                          পদবি (Designation)
                        </label>
                        <input
                          type="text"
                          value={designation}
                          onChange={(e) => setDesignation(e.target.value)}
                          placeholder="যেমন: প্রভাষক, আইসিটি"
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-primary mb-1 block text-xs font-semibold">
                          মোবাইল নম্বর
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-primary mb-1 block text-xs font-semibold">
                        সংক্ষিপ্ত পরিচিতি (Bio)
                      </label>
                      <textarea
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="আপনার সম্পর্কে সংক্ষেপে লিখুন..."
                        className="textarea textarea-bordered border-primary/25 w-full rounded-xl font-bold"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="btn btn-sm btn-ghost rounded-xl font-bold"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="btn btn-sm btn-primary rounded-xl px-5 font-semibold text-white"
                      >
                        {saving ? "সেভ হচ্ছে..." : "তথ্য সেভ করুন"}
                      </button>
                    </div>
                  </form>
                )}

                {activePanel === "changePassword" && (
                  <form
                    onSubmit={handleUpdatePassword}
                    className="border-base-200 space-y-3 border-t pt-3"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="text-primary mb-1 block text-xs font-semibold">
                          নতুন পাসওয়ার্ড *
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="কমপক্ষে ৬ অক্ষর"
                          required
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-primary mb-1 block text-xs font-semibold">
                          নতুন পাসওয়ার্ড নিশ্চিত করুন *
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="পুনরায় পাসওয়ার্ড দিন"
                          required
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActivePanel("none")}
                        className="btn btn-sm btn-ghost rounded-xl font-bold"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={updatingPass}
                        className="btn btn-sm btn-secondary rounded-xl px-5 font-semibold text-white"
                      >
                        {updatingPass ? "আপডেট হচ্ছে..." : "পাসওয়ার্ড আপডেট করুন"}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div
                  onClick={() => navigate("/videos")}
                  className="card border-primary/15 bg-base-100 cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-error flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-semibold text-white shadow-sm">
                      ▶
                    </div>
                    <div>
                      <h3 className="text-primary text-sm font-semibold sm:text-base">
                        ক্লাস স্মার্ট ক্লাসরুম (Video Content)
                      </h3>
                      <p className="text-base-content/75 mt-0.5 text-xs font-medium">
                        YouTube থিয়েটার মোডে আপলোডকৃত ক্লাস ভিডিওগুলো দেখুন।
                      </p>
                    </div>
                  </div>
                  <span className="btn btn-xs sm:btn-sm btn-error rounded-full font-semibold text-white">
                    ভিডিও দেখুন →
                  </span>
                </div>

                <div
                  onClick={() => navigate("/admin/pdfs")}
                  className="card border-primary/15 bg-base-100 cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-secondary flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-semibold text-white shadow-sm">
                      📄
                    </div>
                    <div>
                      <h3 className="text-primary text-sm font-semibold sm:text-base">
                        লেকচার শিট ও নোটস (PDF Content)
                      </h3>
                      <p className="text-base-content/75 mt-0.5 text-xs font-medium">
                        অ্যাডমিন প্যানেল থেকে নতুন PDF লেকচার শিট যোগ ও পরিচালনা
                        করুন।
                      </p>
                    </div>
                  </div>
                  <span className="btn btn-xs sm:btn-sm btn-secondary rounded-full font-semibold text-white">
                    পরিচালনা →
                  </span>
                </div>

                <div
                  onClick={() => navigate("/admin/quizzes")}
                  className="card border-primary/15 bg-base-100 cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-semibold text-white shadow-sm">
                      📝
                    </div>
                    <div>
                      <h3 className="text-primary text-sm font-semibold sm:text-base">
                        কুইজ সেট ও প্রশ্নব্যাংক (Quiz Content)
                      </h3>
                      <p className="text-base-content/75 mt-0.5 text-xs font-medium">
                        নতুন কুইজ তৈরি, AI প্রশ্ন জেনারেশন এবং ফলাফল দেখুন।
                      </p>
                    </div>
                  </div>
                  <span className="btn btn-xs sm:btn-sm btn-primary rounded-full font-semibold text-white">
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
