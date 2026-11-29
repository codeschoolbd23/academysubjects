import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

import { isTrustedEmail } from "../utils/emailValidator";
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { ADMIN_EMAIL } from '../../config';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fullName, setFullName] = useState("");

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // এক ক্লিকে Google Sign-In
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

      if (user.email === ADMIN_EMAIL) {
        navigate("/admin");
      } else {
        navigate("/quiz");
      }
    } catch (err) {
      console.error(err);
      if (err.code !== "auth/popup-closed-by-user") {
        setError("Google লগইনে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    } finally {
      setLoading(false);
    }
  };

  // ইমেইল ও পাসওয়ার্ড লগইন / রেজিস্ট্রেশন
  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (isRegister) {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(
          doc(db, "users", res.user.uid),
          {
            email: res.user.email,
            role: res.user.email === ADMIN_EMAIL ? "admin" : "student",
            createdAt: serverTimestamp(),
          },
          { merge: true },
        );
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      if (email.trim() === ADMIN_EMAIL) {
        navigate("/admin");
      } else {
        navigate("/quiz");
      }
    } catch (err) {
      setError("ইমেইল বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError("পাসওয়ার্ড রিসেট করতে প্রথমে আপনার ইমেইল লিখুন।");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।");
    } catch (err) {
      setError("পাসওয়ার্ড রিসেট লিংক পাঠানো যায়নি।");
    }
  };
  // ১. নতুন অ্যাকাউন্ট তৈরির সময় (Sign Up)
  const handleEmailSignUp = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    // ভুয়া বা টেম্পোরারি ইমেইল চেক করা
    if (!isTrustedEmail(cleanEmail)) {
      alert(
        "ভুয়া বা অস্থায়ী ইমেইল গ্রহণযোগ্য নয়! অনুগ্রহ করে আপনার আসল Gmail, Yahoo, Outlook বা প্রাতিষ্ঠানিক (.edu.bd) ইমেইল ব্যবহার করুন।",
      );
      return;
    }

    setLoading(true);
    try {
      const userCred = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password,
      );

      // ইমেইলে ভেরিফিকেশন লিংক পাঠানো
      await sendEmailVerification(userCred.user);

      // ভেরিফাই না করা পর্যন্ত লগআউট রাখা
      await signOut(auth);

      alert(
        `আপনার "${cleanEmail}" ঠিকানায় একটি ভেরিফিকেশন লিংক পাঠানো হয়েছে! অনুগ্রহ করে ইনবক্স (বা Spam ফোল্ডার) চেক করে লিংকে ক্লিক করুন এবং তারপর লগইন করুন।`,
      );
    } catch (err) {
      alert("রেজিস্ট্রেশন ব্যর্থ হয়েছে: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ২. লগইন করার সময় (Sign In)
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    setLoading(true);
    try {
      const userCred = await signInWithEmailAndPassword(
        auth,
        cleanEmail,
        password,
      );

      // অ্যাডমিন না হলে এবং ইমেইল ভেরিফাইড না থাকলে লগইন আটকে দেওয়া
      if (
        cleanEmail !== ADMIN_EMAIL.toLowerCase() &&
        !userCred.user.emailVerified
      ) {
        // পুনরায় ভেরিফিকেশন লিংক পাঠানোর অপশন
        const resend = window.confirm(
          "আপনার ইমেইলটি এখনো ভেরিফাই করা হয়নি! আপনি কি নতুন করে ভেরিফিকেশন লিংক পেতে চান?",
        );
        if (resend) {
          await sendEmailVerification(userCred.user);
          alert("নতুন ভেরিফিকেশন লিংক আপনার ইমেইলে পাঠানো হয়েছে!");
        }
        await signOut(auth);
        return;
      }

      // ভেরিফাইড হলে ড্যাশবোর্ডে প্রবেশ
      navigate(cleanEmail === ADMIN_EMAIL.toLowerCase() ? "/admin" : "/quiz");
    } catch (err) {
      alert("লগইন ব্যর্থ হয়েছে: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Top Navbar */}
      <header className="w-full bg-[#000080] px-6 py-3.5 flex items-center shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="text-white font-bold text-lg tracking-wide">
            একাডেমিক-সমাধান
          </span>
        </div>
      </header>

      {/* Main Centered Card */}
      <main className="flex-1 w-full pt-0 sm:pt-2 pb-0 sm:pb-4 px-0 sm:px-4 flex flex-col items-center justify-start sm:justify-center">
        <div className="w-full max-w-md bg-white rounded-none sm:rounded-3xl border-y sm:border border-slate-200/90 shadow-none sm:shadow-xl px-4 py-6 sm:p-8">
          {/* Top Highlighted Banner (এ বাদ দিয়ে সরাসরি লগইন বা নতুন অ্যাকাউন্ট হাইলাইট) */}
          <div className="w-full p-2 rounded-xl bg-linear-to-r from-blue-400 to-orange-500 flex items-center justify-center mb-5 shadow-xs">
            <span className="text-gray-900 font-bold text-xl sm:text-lg tracking-wide">
              {isRegister ? "নতুন অ্যাকাউন্ট" : "লগইন"}
            </span>
          </div>

          <div className="text-center mb-6">
            <p className="text-sm text-gray-500">
              {isRegister
                ? "নতুন অ্যাকাউন্ট তৈরি করে কুইজে অংশগ্রহণ করুন।"
                : "কুইজ দিতে আপনার অ্যাকাউন্টে প্রবেশ করুন।"}
            </p>
          </div>

          {/* Error & Success Messages */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
              {message}
            </div>
          )}

          {/* এক ক্লিকে Google Sign-In বাটন */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full hover:bg-gray-300 text-gray-800 font-semibold text-sm py-3 px-4 rounded-xl border border-gray-300 shadow-2xs transition flex items-center justify-center gap-3 "
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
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
            <span className="text-sm font-medium">Google Login</span>
          </button>

          {/* বিভাজক (Divider) */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-gray-400">
                অথবা ইমেইল দিয়ে লগইন করুন
              </span>
            </div>
          </div>

          {/* ইমেইল ও পাসওয়ার্ড ফর্ম */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div>
              {isRegister && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    পূর্ণ নাম *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="আপনার পূর্ণ নাম লিখুন"
                    required
                    className="w-full bg-slate-200/75 text-gray-900 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                  />
                </div>
              )}

              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ইমেইল
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                required
                className="w-full bg-slate-200/75 text-gray-900 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-slate-200/75 text-gray-900 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-xs text-gray-500 hover:text-gray-800 "
                >
                  {showPassword ? "লুকান" : "দেখুন"}
                </button>
              </div>
              {!isRegister && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs text-[#16697a] hover:underline mt-1.5 block text-right w-full "
                >
                  পাসওয়ার্ড ভুলে গেছেন?
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-[#16697a] hover:bg-[#115361] text-white font-medium text-sm px-6 py-2.5 rounded-xl shadow-md transition "
              >
                {loading
                  ? "অপেক্ষা করুন..."
                  : isRegister
                    ? "অ্যাকাউন্ট খুলুন"
                    : "লগইন করুন"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setError("");
                }}
                className="bg-white hover:bg-gray-50 text-gray-800 font-medium text-sm px-5 py-2.5 rounded-xl border border-gray-200 transition "
              >
                {isRegister ? "লগইন পেজে ফিরুন" : "নতুন অ্যাকাউন্ট খুলুন"}
              </button>
            </div>
          </form>
        </div>
      </main>
      <footer className="w-full bg-[#000080] px-6 py-3.5 flex items-center shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="text-white font-bold text-lg tracking-wide">
            CopyRight@একাডেমিক-সমাধান-2026
          </span>
        </div>
      </footer>
    </div>
  );
}
