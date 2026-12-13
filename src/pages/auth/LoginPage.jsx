import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function LoginPage() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const ensureUserDoc = async (u, customName = "") => {
    if (!u) return;
    const ref = doc(db, "users", u.uid);
    const snap = await getDoc(ref).catch(() => null);
    if (!snap || !snap.exists()) {
      await setDoc(
        ref,
        {
          uid: u.uid,
          name: customName || u.displayName || "",
          fullName: customName || u.displayName || "",
          email: u.email || "",
          photoURL: u.photoURL || "",
          role: "student",
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      await ensureUserDoc(res.user);
      navigate("/home");
    } catch (err) {
      setError(err.message || "Google login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    setLoading(true);
    try {
      if (isRegister) {
        const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) {
          await updateProfile(res.user, { displayName: name.trim() }).catch(() => {});
        }
        await ensureUserDoc(res.user, name.trim());
      } else {
        const res = await signInWithEmailAndPassword(auth, email.trim(), password);
        await ensureUserDoc(res.user);
      }
      navigate("/home");
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfoMsg("");
    if (!email.trim()) {
      setError("পাসওয়ার্ড রিসেট করতে উপরের ঘরে আপনার ইমেইল ঠিকানাটি লিখুন।");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg("আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      style={{ background: "linear-gradient(135deg, #eef2ff 0%, #f5f3ff 50%, #fdf2f8 100%)" }}
      className="flex min-h-screen items-center justify-center px-3 py-8 sm:px-6"
    >
      <div
        style={{
          border: "1.5px solid rgba(0, 0, 128, 0.14)",
          boxShadow: "0 26px 56px -14px rgba(0, 0, 128, 0.22), 0 8px 20px -4px rgba(214, 17, 208, 0.12)",
        }}
        className="mp-auth-card grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl bg-white lg:grid-cols-12"
      >
        {/* ??? ???: ???? ? ???????????? ???? */}
        <div className="flex flex-col justify-center p-6 sm:p-9 lg:col-span-6">
          <div className="mb-5 flex justify-center">
            <MedhaPulseLogo />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="mp-auth-google-btn flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-4 text-xs font-black tracking-wide transition sm:text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span>
              <span style={{ color: "#4285F4", WebkitTextFillColor: "#4285F4" }}>G</span>
              <span style={{ color: "#EA4335", WebkitTextFillColor: "#EA4335" }}>O</span>
              <span style={{ color: "#FBBC05", WebkitTextFillColor: "#FBBC05" }}>O</span>
              <span style={{ color: "#4285F4", WebkitTextFillColor: "#4285F4" }}>G</span>
              <span style={{ color: "#34A853", WebkitTextFillColor: "#34A853" }}>L</span>
              <span style={{ color: "#EA4335", WebkitTextFillColor: "#EA4335" }}>E</span>
              <span style={{ color: "#0f172a", WebkitTextFillColor: "#0f172a" }}> দিয়ে প্রবেশ করুন</span>
            </span>
          </button>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-bold text-slate-500">অথবা ইমেইল দিয়ে</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {error && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
              {error}
            </div>
          )}
          {infoMsg && (
            <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
            {isRegister && (
              <div>
                <label className="mb-1 block text-xs font-black text-slate-800">শিক্ষার্থীর পূর্ণ নাম *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার নাম লিখুন"
                  className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-indigo-700 focus:bg-white"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-black text-slate-800">ইমেইল ঠিকানা *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-indigo-700 focus:bg-white"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="text-xs font-black text-slate-800">পাসওয়ার্ড *</label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="mp-auth-link-btn cursor-pointer text-xs font-extrabold underline underline-offset-2"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="????????"
                className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-indigo-700 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mp-auth-submit-btn mt-1 flex h-11 w-full cursor-pointer items-center justify-center rounded-full text-sm font-black tracking-wide transition hover:scale-[1.01]"
            >
              {loading
                ? "অপেক্ষা করুন..."
                : isRegister
                  ? "নতুন অ্যাকাউন্ট তৈরি করুন →"
                  : "লগইন করুন →"}
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setIsRegister((prev) => !prev);
                setError("");
                setInfoMsg("");
              }}
              className="mp-auth-switch-btn flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-black transition sm:text-sm"
            >
              {isRegister ? (
                <span>ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন →</span>
              ) : (
                <span>নতুন শিক্ষার্থী? নতুন অ্যাকাউন্ট খুলুন →</span>
              )}
            </button>
          </div>
        </div>

        {/* ??? ???: ????????? ??? ???? ???? ?????????? ??????? */}
        <div
          style={{ background: "linear-gradient(145deg, #090d3a 0%, #2e1065 55%, #86198f 100%)" }}
          className="relative flex flex-col items-center justify-between overflow-hidden p-6 text-center text-white sm:p-8 lg:col-span-6"
        >
          <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-fuchsia-500/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-sky-400/20 blur-2xl" />

          <div className="relative z-10 w-full">
            <span
              style={{ backgroundColor: "rgba(250, 204, 21, 0.16)", border: "1px solid rgba(250, 204, 21, 0.55)", color: "#fde047" }}
              className="inline-block rounded-full px-3.5 py-1 text-[10px] font-black tracking-widest uppercase"
            >
              ✨ SMART DIGITAL LEARNING PORTAL
            </span>
            <h2 className="mt-3 text-lg font-black leading-snug text-white sm:text-2xl">
              একাডেমিক, ভর্তি ও চাকরির সেরা প্রস্তুতি
            </h2>
          </div>

          {/* ???? ??? ???? ?????????? SVG */}
          <div className="relative z-10 my-4 w-full max-w-sm">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 240" className="w-full drop-shadow-xl" fill="none">
              <defs>
                <linearGradient id="authGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#facc15" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
              </defs>

              {/* ?????? ?????-????? */}
              <circle cx="54" cy="40" r="3" fill="#fde047">
                <animate attributeName="opacity" values="0.2;1;0.2" dur="1.7s" repeatCount="indefinite" />
              </circle>
              <circle cx="328" cy="46" r="3.5" fill="#38bdf8">
                <animate attributeName="opacity" values="1;0.2;1" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle cx="315" cy="196" r="3" fill="#f472b6">
                <animate attributeName="opacity" values="0.3;1;0.3" dur="1.8s" repeatCount="indefinite" />
              </circle>

              {/* ????? ???? ?? ? ???? ???????? ?????????? */}
              <g transform="translate(88, 66)">
                <rect x="0" y="0" width="204" height="132" rx="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
                <rect x="10" y="8" width="90" height="116" rx="8" fill="#f8fafc" />
                <rect x="20" y="22" width="56" height="7" rx="3.5" fill="#0284c7" />
                <rect x="20" y="37" width="68" height="6" rx="3" fill="#94a3b8" />
                <rect x="20" y="50" width="60" height="6" rx="3" fill="#cbd5e1" />
                <rect x="20" y="72" width="64" height="34" rx="7" fill="#dcfce7" stroke="#10b981" strokeWidth="1.5" />
                <text x="52" y="93" fontFamily="sans-serif" fontSize="9.5" fontWeight="900" fill="#047857" textAnchor="middle">সঠিক ✓</text>

                <rect x="104" y="8" width="90" height="116" rx="8" fill="#ffffff" />
                <rect x="114" y="22" width="56" height="7" rx="3.5" fill="#d97706" />
                <rect x="114" y="37" width="68" height="6" rx="3" fill="#94a3b8" />
                <circle cx="148" cy="84" r="20" fill="url(#authGold)" />
                <text x="148" y="88" fontFamily="sans-serif" fontSize="9" fontWeight="900" fill="#78350f" textAnchor="middle">PRO</text>

                {/* ??? ???? ???? ????? ????? ???? */}
                <g transform="translate(102, 8)">
                  <g>
                    <animateTransform attributeName="transform" type="scale" values="1,1; 0.05,1; -1,1; -1,1" keyTimes="0; 0.28; 0.55; 1" dur="3.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1; 0.9; 0.95; 0" keyTimes="0; 0.28; 0.58; 0.68" dur="3.4s" repeatCount="indefinite" />
                    <path d="M0,0 Q45,-6 90,0 L90,116 Q45,110 0,116 Z" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
                    <rect x="14" y="18" width="54" height="6.5" rx="3.2" fill="#4f46e5" />
                    <rect x="14" y="32" width="64" height="5" rx="2.5" fill="#94a3b8" />
                    <rect x="14" y="45" width="56" height="5" rx="2.5" fill="#cbd5e1" />
                  </g>
                </g>
                <line x1="102" y1="6" x2="102" y2="126" stroke="#64748b" strokeWidth="2.5" />
              </g>

              {/* ???? ?????? ???????????? ????? */}
              <g transform="translate(190, 34)">
                <g>
                  <animateTransform attributeName="transform" type="translate" values="0,3; 0,-4; 0,3" dur="2.5s" repeatCount="indefinite" />
                  <polygon points="0,-20 40,-3 0,14 -40,-3" fill="url(#authGold)" stroke="#ffffff" strokeWidth="1.5" />
                  <path d="M-22 5 V19 C-22 26, 22 26, 22 19 V5" fill="#1e1b4b" stroke="#fde047" strokeWidth="1.5" />
                  <line x1="38" y1="-3" x2="38" y2="18" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
                </g>
              </g>

              {/* ??????? ?????? LIVE QUIZ ????? */}
              <g transform="translate(22, 108)">
                <g>
                  <animateTransform attributeName="transform" type="translate" values="0,0; 0,-6; 0,0" dur="2.4s" repeatCount="indefinite" />
                  <rect width="84" height="36" rx="12" fill="#059669" stroke="#6ee7b7" strokeWidth="1.6" />
                  <text x="42" y="22" fontFamily="sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle">LIVE QUIZ</text>
                </g>
              </g>

              {/* ??????? ?????? PDF & VIDEO ????? */}
              <g transform="translate(274, 108)">
                <g>
                  <animateTransform attributeName="transform" type="translate" values="0,-5; 0,2; 0,-5" dur="2.4s" repeatCount="indefinite" />
                  <rect width="84" height="36" rx="12" fill="#d611d0" stroke="#fde047" strokeWidth="1.6" />
                  <text x="42" y="22" fontFamily="sans-serif" fontSize="9.5" fontWeight="900" fill="#ffffff" textAnchor="middle">PDF &amp; VIDEO</text>
                </g>
              </g>
            </svg>
          </div>

          <div className="relative z-10 grid w-full grid-cols-3 gap-2 text-center">
            <div style={{ backgroundColor: "rgba(255,255,255,0.1)" }} className="rounded-xl p-2.5 backdrop-blur-xs">
              <div className="text-sm font-black text-amber-300">CLASS 6-12</div>
              <div className="text-[10px] font-semibold text-slate-200">একাডেমিক</div>
            </div>
            <div style={{ backgroundColor: "rgba(255,255,255,0.1)" }} className="rounded-xl p-2.5 backdrop-blur-xs">
              <div className="text-sm font-black text-sky-300">ADMISSION</div>
              <div className="text-[10px] font-semibold text-slate-200">ভর্তি প্রস্তুতি</div>
            </div>
            <div style={{ backgroundColor: "rgba(255,255,255,0.1)" }} className="rounded-xl p-2.5 backdrop-blur-xs">
              <div className="text-sm font-black text-emerald-300">JOB PREP</div>
              <div className="text-[10px] font-semibold text-slate-200">বিসিএস ও ব্যাংক</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
