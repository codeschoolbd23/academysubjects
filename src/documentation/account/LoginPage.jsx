import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { isTrustedEmail } from "../utils/emailValidator";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState(""); // সরাসরি ইমেইল বক্সের নিচে দেখানোর জন্য
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // লগইন সফল হওয়ার পর ইউজারের প্রোফাইল চেক করে সঠিক রাউটে পাঠানো
  const redirectUserByTrack = async (uid, userEmail) => {
    if (userEmail?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      navigate("/admin", { replace: true });
      return;
    }

    try {
      const userSnap = await getDoc(doc(db, "users", uid));
      const userData = userSnap.exists() ? userSnap.data() : {};
      const cls = String(
        userData.studentClass || userData.track || "",
      ).toLowerCase();

      // প্রোফাইলে Job / চাকরি সিলেক্ট করা থাকলে সরাসরি /job পেজে যাবে, একাডেমিতে যাবে না
      if (cls.includes("job") || cls.includes("চাকরি") || cls.includes("bcs")) {
        navigate("/job", { replace: true });
      } else {
        navigate("/quiz", { replace: true });
      }
    } catch {
      navigate("/quiz", { replace: true });
    }
  };
  // ইউজার ইতিমধ্যে লগইন করা থাকলে স্বয়ংক্রিয়ভাবে তার ড্যাশবোর্ডে পাঠিয়ে দেওয়া
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const emailLower = (currentUser.email || "").toLowerCase();
        if (
          emailLower === ADMIN_EMAIL.toLowerCase() ||
          currentUser.emailVerified
        ) {
          await redirectUserByTrack(currentUser.uid, currentUser.email);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // ১. এক ক্লিকে Google Sign-In
  const handleGoogleLogin = async () => {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      await setDoc(
        doc(db, "users", user.uid),
        {
          name: user.displayName || "",
          email: user.email,
          photoURL: user.photoURL || "",
          role: user.email === ADMIN_EMAIL ? "admin" : "student",
          lastLogin: serverTimestamp(),
        },
        { merge: true },
      );

      // প্রোফাইল চেক করে সরাসরি /job অথবা /quiz পেজে পাঠানো
      await redirectUserByTrack(user.uid, user.email);
    } catch (err) {
      console.error(err);
      if (err.code !== "auth/popup-closed-by-user") {
        setError("Google লগইনে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    } finally {
      setLoading(false);
    }
  };

  // ২. নতুন অ্যাকাউন্ট তৈরি ও লগইন হ্যান্ডলার
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setEmailError("");
    setMessage("");
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setEmailError("অনুগ্রহ করে আপনার সঠিক Gmail বা ইমেইল ঠিকানা লিখুন।");
      return;
    }

    const basicEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!basicEmailRegex.test(cleanEmail)) {
      setEmailError(
        "সঠিক Gmail বা ইমেইল ঠিকানা দিন (যেমন: example@gmail.com)।",
      );
      return;
    }

    if (!password) {
      setError("অনুগ্রহ করে পাসওয়ার্ড দিন।");
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        if (!isTrustedEmail(cleanEmail)) {
          setEmailError(
            "ভুল বা অস্থায়ী ইমেইল গ্রহণযোগ্য নয়! সঠিক Gmail, Yahoo বা প্রাতিষ্ঠানিক ইমেইল দিন।",
          );
          setLoading(false);
          return;
        }

        const userCred = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password,
        );

        await setDoc(
          doc(db, "users", userCred.user.uid),
          {
            name: fullName.trim() || cleanEmail.split("@"),
            email: cleanEmail,
            role:
              cleanEmail === ADMIN_EMAIL.toLowerCase() ? "admin" : "student",
            isApproved: false,
            createdAt: serverTimestamp(),
          },
          { merge: true },
        );

        await sendEmailVerification(userCred.user);
        await signOut(auth);

        setMessage(
          `আপনার "${cleanEmail}" ঠিকানায় ভেরিফিকেশন লিংক পাঠানো হয়েছে! ইনবক্স বা Spam চেক করে ভেরিফাই করে লগইন করুন।`,
        );
        setIsRegister(false);
        setPassword("");
      } else {
        const userCred = await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password,
        );

        if (
          cleanEmail !== ADMIN_EMAIL.toLowerCase() &&
          !userCred.user.emailVerified
        ) {
          setEmailError(
            "এই Gmail/ইমেইলটি এখনো Verified নয় (Unverified)! ইনবক্স বা Spam থেকে ভেরিফিকেশন লিংকে ক্লিক করুন।",
          );

          const resend = window.confirm(
            "আপনার ইমেইলটি Unverified! নতুন করে ভেরিফিকেশন লিংক পাঠাবো?",
          );
          if (resend) {
            await sendEmailVerification(userCred.user);
            setMessage(
              `নতুন ভেরিফিকেশন লিংক "${cleanEmail}" ঠিকানায় পাঠানো হয়েছে!`,
            );
          }

          await signOut(auth);
          setLoading(false);
          return;
        }

        // প্রোফাইল চেক করে সরাসরি /job অথবা /quiz পেজে পাঠানো
        await redirectUserByTrack(userCred.user.uid, cleanEmail);
      }
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setEmailError("এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।");
      } else if (err.code === "auth/invalid-email") {
        setEmailError("সঠিক Gmail বা ইমেইল ঠিকানা দিন (Invalid Email)!");
      } else if (err.code === "auth/weak-password") {
        setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      } else if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        setEmailError(
          "সঠিক Gmail/ইমেইল অথবা পাসওয়ার্ড দিন (Incorrect Email or Password)!",
        );
      } else {
        setError("লগইন করতে সমস্যা হচ্ছে। আবার চেষ্টা করুন।");
      }
    } finally {
      setLoading(false);
    }
  };

  // ৩. পাসওয়ার্ড রিসেট
  const handleForgotPassword = async () => {
    setError("");
    setMessage("");
    if (!email.trim()) {
      setError("পাসওয়ার্ড রিসেট করতে প্রথমে আপনার ইমেইল লিখুন।");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage("আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।");
    } catch {
      setError("পাসওয়ার্ড রিসেট লিংক পাঠানো যায়নি। সঠিক ইমেইল দিন।");
    }
  };
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-left">
      <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#000066] via-[#000080] to-[#0a1960] border-b-2 border-yellow-400 shadow-lg text-white">
        <div className="w-full h-1 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-red-600" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-300 to-amber-500 text-[#000080] border-2 border-white !rounded-full flex items-center justify-center shrink-0 shadow-md">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </div>
            <div>
              <span className="block text-base sm:text-xl font-black tracking-tight text-white leading-none">
                একাডেমিক-সমাধান
              </span>
              <span className="block text-[10px] sm:text-xs font-semibold text-amber-200/90 mt-1">
                অনলাইন কুইজ ও ডিজিটাল স্টাডি প্ল্যাটফর্ম
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full py-6 sm:py-10 px-3.5 sm:px-4 flex flex-col items-center justify-center">
        <div className="w-full max-w-md bg-white border-2 border-[#000080]/20 border-b-4 border-b-[#000080] shadow-xl overflow-hidden">
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-yellow-400" />
            <div className="flex-1 bg-red-600" />
          </div>

          <div className="p-5 sm:p-7 space-y-5">
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(false);
                  setError("");
                  setMessage("");
                }}
                className={`py-2.5 text-xs sm:text-sm font-black border-b-2 transition-all cursor-pointer ${
                  !isRegister
                    ? "bg-[#000080] text-yellow-300 border-red-600 shadow-sm"
                    : "bg-transparent text-slate-600 border-transparent hover:text-[#000080]"
                }`}
              >
                🔐 লগইন করুন
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRegister(true);
                  setError("");
                  setMessage("");
                }}
                className={`py-2.5 text-xs sm:text-sm font-black border-b-2 transition-all cursor-pointer ${
                  isRegister
                    ? "bg-[#000080] text-yellow-300 border-red-600 shadow-sm"
                    : "bg-transparent text-slate-600 border-transparent hover:text-[#000080]"
                }`}
              >
                ✨ নতুন অ্যাকাউন্ট
              </button>
            </div>

            <div className="text-center">
              <h2 className="text-lg sm:text-xl font-black text-[#000080]">
                {isRegister
                  ? "শিক্ষার্থী নিবন্ধন ফর্ম"
                  : "আপনার অ্যাকাউন্টে প্রবেশ করুন"}
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-1">
                {isRegister
                  ? "সঠিক ইমেইল দিয়ে অ্যাকাউন্ট তৈরি করে কুইজ ও নোটস শুরু করুন।"
                  : "কুইজ, ভিডিও লেকচার ও ফলাফল দেখতে লগইন করুন।"}
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border-l-4 border-red-600 text-red-700 text-xs font-bold">
                ⚠️ {error}
              </div>
            )}
            {message && (
              <div className="p-3 bg-emerald-50 border-l-4 border-emerald-600 text-emerald-800 text-xs font-bold">
                ✅ {message}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full bg-white hover:bg-blue-50/70 text-[#000080] font-black text-xs sm:text-sm py-3 px-4 border-2 border-slate-200 hover:border-[#000080] border-b-4 border-b-orange-500 shadow-2xs hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              <span>Google অ্যাকাউন্ট দিয়ে সরাসরি প্রবেশ করুন</span>
            </button>
            <div className="flex items-center gap-3 my-1">
              <div className="h-[1.5px] bg-slate-200 flex-1" />
              <span className="text-[11px] font-extrabold text-slate-500 whitespace-nowrap shrink-0">
                অথবা ইমেইল দিয়ে
              </span>
              <div className="h-[1.5px] bg-slate-200 flex-1" />
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              {isRegister && (
                <div>
                  <label className="block text-xs font-extrabold text-[#000080] mb-1">
                    পূর্ণ নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="আপনার পূর্ণ নাম লিখুন..."
                    className="w-full bg-slate-50 border-2 border-slate-200 focus:border-[#000080] focus:bg-white px-3.5 py-2.5 text-sm font-bold text-[#000080] focus:outline-none transition-colors"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-extrabold text-[#000080] mb-1">
                  Gmail / ইমেইল ঠিকানা *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError("");
                  }}
                  placeholder="example@gmail.com"
                  className={`w-full px-3.5 py-2.5 text-sm font-bold text-[#000080] focus:outline-none transition-colors border-2 ${
                    emailError
                      ? "bg-red-50/70 border-red-600 focus:border-red-600"
                      : "bg-slate-50 border-slate-200 focus:border-[#000080] focus:bg-white"
                  }`}
                />
                {emailError && (
                  <p className="mt-1.5 text-[11px] font-extrabold text-red-600 flex items-center gap-1">
                    <span>⚠️</span>
                    <span>{emailError}</span>
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-extrabold text-[#000080]">
                    পাসওয়ার্ড *
                  </label>
                  {!isRegister && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] font-extrabold text-orange-600 hover:text-red-600 cursor-pointer"
                    >
                      পাসওয়ার্ড ভুলে গেছেন?
                    </button>
                  )}
                </div>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড..."
                    className="w-full bg-slate-50 border-2 border-slate-200 focus:border-[#000080] focus:bg-white px-3.5 py-2.5 pr-11 text-sm font-bold text-[#000080] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-slate-500 hover:text-[#000080] cursor-pointer"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#000080] to-indigo-800 hover:from-red-600 hover:to-orange-600 text-yellow-300 hover:text-white font-black text-xs sm:text-sm py-3 px-4 border-b-2 border-yellow-400 shadow-md hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? "অপেক্ষা করুন..."
                  : isRegister
                    ? "✨ অ্যাকাউন্ট তৈরি করুন"
                    : "🚀 লগইন করুন"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
