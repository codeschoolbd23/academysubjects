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

  const ensureUserDoc = async (uObj, customName = "") => {
    if (!uObj) return;
    const ref = doc(db, "users", uObj.uid);
    const snap = await getDoc(ref).catch(() => null);
    if (!snap || !snap.exists()) {
      await setDoc(
        ref,
        {
          uid: uObj.uid,
          name: customName || uObj.displayName || "",
          fullName: customName || uObj.displayName || "",
          email: uObj.email || "",
          photoURL: uObj.photoURL || "",
          role: "student",
          createdAt: serverTimestamp(),
        },
        { merge: true },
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
        const res = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        if (name.trim()) {
          await updateProfile(res.user, { displayName: name.trim() }).catch(
            () => {},
          );
        }
        await ensureUserDoc(res.user, name.trim());
      } else {
        const res = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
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
      style={{
        background:
          "linear-gradient(135deg, #eef2ff 0%, #f5f3ff 50%, #fdf2f8 100%)",
      }}
      className="flex min-h-screen items-center justify-center px-3 py-8 sm:px-6"
    >
      <div className="card border-primary/15 bg-base-100 grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border shadow-2xl lg:grid-cols-12">
        {/* ??? ???: ???? ? ???????????? ???? */}
        <div className="flex flex-col justify-center p-6 sm:p-9 lg:col-span-6">
          <div className="mb-4 flex justify-center">
            <div
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="rounded-2xl border border-amber-400/70 px-4 py-2.5 shadow-md"
            >
              <MedhaPulseLogo />
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="btn btn-outline border-base-300 bg-base-100 hover:border-primary hover:bg-base-200 h-11 w-full rounded-full px-4 text-xs font-black tracking-wide shadow-xs sm:text-sm"
          >
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="text-primary">GOOGLE দিয়ে প্রবেশ করুন</span>
          </button>

          <div className="divider text-base-content/60 my-4 text-xs font-bold">
            অথবা ইমেইল দিয়ে
          </div>

          {error && (
            <div className="alert alert-error mb-3 rounded-xl py-2.5 text-xs font-bold text-white">
              <span>{error}</span>
            </div>
          )}
          {infoMsg && (
            <div className="alert alert-success mb-3 rounded-xl py-2.5 text-xs font-bold text-white">
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
            {isRegister && (
              <div>
                <label className="text-primary mb-1 block text-xs font-black">
                  শিক্ষার্থীর পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার নাম লিখুন"
                  className="input input-bordered border-primary/25 bg-base-200/40 focus:border-primary focus:bg-base-100 h-11 w-full rounded-xl text-sm font-bold"
                />
              </div>
            )}

            <div>
              <label className="text-primary mb-1 block text-xs font-black">
                ইমেইল ঠিকানা *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="input input-bordered border-primary/25 bg-base-200/40 focus:border-primary focus:bg-base-100 h-11 w-full rounded-xl text-sm font-bold"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="text-primary text-xs font-black">
                  পাসওয়ার্ড *
                </label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="link link-secondary text-xs font-extrabold"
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
                placeholder="••••••••"
                className="input input-bordered border-primary/25 bg-base-200/40 focus:border-primary focus:bg-base-100 h-11 w-full rounded-xl text-sm font-bold"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="btn btn-primary mt-1 h-11 w-full rounded-full border-amber-400/70 text-sm font-black tracking-wide text-white shadow-md hover:brightness-110"
            >
              {loading
                ? "অপেক্ষা করুন..."
                : isRegister
                  ? "নতুন অ্যাকাউন্ট তৈরি করুন →"
                  : "লগইন করুন →"}
            </button>
          </form>

          <div className="border-base-200 mt-5 border-t pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setIsRegister((prev) => !prev);
                setError("");
                setInfoMsg("");
              }}
              className="btn btn-outline btn-primary w-full rounded-2xl text-xs font-black sm:text-sm"
            >
              {isRegister
                ? "ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন →"
                : "নতুন শিক্ষার্থী? নতুন অ্যাকাউন্ট খুলুন →"}
            </button>
          </div>
        </div>

        {/* ??? ???: ??????? ??????? ??????? ????? */}
        <div
          style={{
            background:
              "linear-gradient(145deg, #090d3a 0%, #2e1065 55%, #86198f 100%)",
          }}
          className="relative flex flex-col items-center justify-between overflow-hidden p-6 text-center text-white sm:p-8 lg:col-span-6"
        >
          <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-fuchsia-500/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-sky-400/20 blur-2xl" />

          <div className="relative z-10 w-full">
            <span className="badge badge-warning badge-outline badge-sm font-black tracking-widest uppercase">
              ✨ SMART DIGITAL LEARNING PORTAL
            </span>
            <h2 className="mt-3 text-lg leading-snug font-black text-white sm:text-2xl">
              একাডেমিক, ভর্তি ও চাকরির সেরা প্রস্তুতি
            </h2>
          </div>

          <div className="relative z-10 my-4 w-full max-w-sm">
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 380 245"
              className="w-full drop-shadow-2xl"
              fill="none"
            >
              <defs>
                <linearGradient
                  id="winGlass"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#0f172a" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient
                  id="goldAccent"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>

              {/* ???????? ???????? ????????? */}
              <circle cx="34" cy="36" r="3" fill="#fde047">
                <animate
                  attributeName="opacity"
                  values="0.2;1;0.2"
                  dur="1.8s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle cx="346" cy="44" r="3.5" fill="#38bdf8">
                <animate
                  attributeName="opacity"
                  values="1;0.2;1"
                  dur="2.1s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle cx="338" cy="206" r="3" fill="#f472b6">
                <animate
                  attributeName="opacity"
                  values="0.3;1;0.3"
                  dur="1.9s"
                  repeatCount="indefinite"
                />
              </circle>

              {/* ??? ??????? ???????? ????? */}
              <rect
                x="48"
                y="20"
                width="284"
                height="202"
                rx="20"
                fill="url(#winGlass)"
                stroke="#38bdf8"
                strokeWidth="2"
              />
              <rect
                x="48"
                y="20"
                width="284"
                height="30"
                rx="20"
                fill="#1e293b"
              />
              <rect x="48" y="36" width="284" height="14" fill="#1e293b" />
              <circle cx="68" cy="35" r="4.5" fill="#ef4444" />
              <circle cx="83" cy="35" r="4.5" fill="#facc15" />
              <circle cx="98" cy="35" r="4.5" fill="#22c55e" />
              <rect
                x="122"
                y="29"
                width="136"
                height="12"
                rx="6"
                fill="#0f172a"
              />
              <text
                x="190"
                y="38"
                fontFamily="sans-serif"
                fontSize="7.5"
                fontWeight="800"
                fill="#94a3b8"
                textAnchor="middle"
              >
                medhapulse.edu.bd/login
              </text>

              {/* ??? ?: Google ???? ??? ????? ?????? (0s - 2.3s) */}
              <g>
                <animate
                  attributeName="opacity"
                  values="1;1;0;0;1"
                  keyTimes="0;0.38;0.44;0.94;1"
                  dur="5.5s"
                  repeatCount="indefinite"
                />

                <text
                  x="190"
                  y="76"
                  fontFamily="sans-serif"
                  fontSize="11"
                  fontWeight="900"
                  fill="#e2e8f0"
                  textAnchor="middle"
                >
                  এক ক্লিকেই প্রবেশ করুন
                </text>

                {/* ????? ???? ??? */}
                <rect
                  x="86"
                  y="94"
                  width="208"
                  height="46"
                  rx="23"
                  stroke="#facc15"
                  strokeWidth="2.5"
                  fill="none"
                  opacity="0"
                >
                  <animate
                    attributeName="opacity"
                    values="0;0;0.95;0;0"
                    keyTimes="0;0.24;0.28;0.37;1"
                    dur="5.5s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="x"
                    values="86;86;76;76;86"
                    keyTimes="0;0.24;0.36;0.9;1"
                    dur="5.5s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="width"
                    values="208;208;228;228;208"
                    keyTimes="0;0.24;0.36;0.9;1"
                    dur="5.5s"
                    repeatCount="indefinite"
                  />
                </rect>

                {/* Google ???? */}
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,0; 0,0; 0,2; 0,0; 0,0"
                    keyTimes="0;0.22;0.26;0.31;1"
                    dur="5.5s"
                    repeatCount="indefinite"
                  />
                  <rect
                    x="90"
                    y="98"
                    width="200"
                    height="38"
                    rx="19"
                    fill="#ffffff"
                    stroke="#facc15"
                    strokeWidth="2"
                  />
                  {/* Google G ???? */}
                  <circle cx="116" cy="117" r="10" fill="#f1f5f9" />
                  <path
                    d="M122.5 117.2c0-.5 0-1-.1-1.4h-6.4v2.7h3.7c-.2.9-.7 1.6-1.4 2.1v1.8h2.3c1.3-1.2 1.9-3 1.9-5.2z"
                    fill="#4285F4"
                  />
                  <path
                    d="M116 123.8c1.8 0 3.4-.6 4.5-1.6l-2.3-1.8c-.6.4-1.4.7-2.2.7-1.7 0-3.2-1.2-3.7-2.8h-2.3v1.8c1.1 2.2 3.4 3.7 6 3.7z"
                    fill="#34A853"
                  />
                  <path
                    d="M112.3 118.3c-.1-.4-.2-.8-.2-1.3s.1-.9.2-1.3v-1.8H110c-.5 1-.8 2-.8 3.1s.3 2.1.8 3.1l2.3-1.8z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M116 112.9c1 0 1.9.3 2.6 1l1.9-1.9c-1.2-1.1-2.7-1.8-4.5-1.8-2.6 0-4.9 1.5-6 3.7l2.3 1.8c.5-1.6 2-2.8 3.7-2.8z"
                    fill="#EA4335"
                  />

                  <text
                    x="200"
                    y="121"
                    fontFamily="sans-serif"
                    fontSize="10.5"
                    fontWeight="900"
                    fill="#090d3a"
                    textAnchor="middle"
                  >
                    Google দিয়ে লগইন
                  </text>
                </g>

                {/* ????? ???? ????? ???? */}
                <rect
                  x="110"
                  y="152"
                  width="160"
                  height="8"
                  rx="4"
                  fill="#334155"
                />
                <rect
                  x="130"
                  y="168"
                  width="120"
                  height="8"
                  rx="4"
                  fill="#1e293b"
                />
              </g>

              {/* ??? ?: Google ?????????? ????? / ??????? ???? (2.2s - 3.4s) */}
              <g opacity="0">
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0;0"
                  keyTimes="0;0.39;0.43;0.58;0.63;1"
                  dur="5.5s"
                  repeatCount="indefinite"
                />
                <circle
                  cx="190"
                  cy="118"
                  r="22"
                  stroke="#334155"
                  strokeWidth="4"
                />
                <path
                  d="M190 96 A22 22 0 0 1 212 118"
                  stroke="#facc15"
                  strokeWidth="4"
                  strokeLinecap="round"
                >
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0 190 118"
                    to="360 190 118"
                    dur="0.75s"
                    repeatCount="indefinite"
                  />
                </path>
                <text
                  x="190"
                  y="162"
                  fontFamily="sans-serif"
                  fontSize="11"
                  fontWeight="900"
                  fill="#fde047"
                  textAnchor="middle"
                >
                  Google যাচাই হচ্ছে...
                </text>
              </g>

              {/* ??? ?: ???? ??? ? ?????????? ???? (3.4s - 5.5s) */}
              <g opacity="0">
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0"
                  keyTimes="0;0.59;0.64;0.93;1"
                  dur="5.5s"
                  repeatCount="indefinite"
                />

                <rect
                  x="98"
                  y="64"
                  width="184"
                  height="32"
                  rx="16"
                  fill="#059669"
                  stroke="#6ee7b7"
                  strokeWidth="1.8"
                />
                <text
                  x="190"
                  y="84"
                  fontFamily="sans-serif"
                  fontSize="11"
                  fontWeight="900"
                  fill="#ffffff"
                  textAnchor="middle"
                >
                  ✓ লগইন সফল! স্বাগতম
                </text>

                {/* ?????????? ????? ??????? */}
                <rect
                  x="72"
                  y="108"
                  width="110"
                  height="44"
                  rx="10"
                  fill="#1e293b"
                  stroke="#38bdf8"
                  strokeWidth="1.4"
                />
                <text
                  x="127"
                  y="128"
                  fontFamily="sans-serif"
                  fontSize="9.5"
                  fontWeight="900"
                  fill="#38bdf8"
                  textAnchor="middle"
                >
                  LIVE QUIZ
                </text>
                <text
                  x="127"
                  y="142"
                  fontFamily="sans-serif"
                  fontSize="8"
                  fontWeight="700"
                  fill="#cbd5e1"
                  textAnchor="middle"
                >
                  অনলাইন পরীক্ষা
                </text>

                <rect
                  x="198"
                  y="108"
                  width="110"
                  height="44"
                  rx="10"
                  fill="#1e293b"
                  stroke="#f472b6"
                  strokeWidth="1.4"
                />
                <text
                  x="253"
                  y="128"
                  fontFamily="sans-serif"
                  fontSize="9.5"
                  fontWeight="900"
                  fill="#f472b6"
                  textAnchor="middle"
                >
                  PDF &amp; VIDEO
                </text>
                <text
                  x="253"
                  y="142"
                  fontFamily="sans-serif"
                  fontSize="8"
                  fontWeight="700"
                  fill="#cbd5e1"
                  textAnchor="middle"
                >
                  লেকচার শিট
                </text>

                <rect
                  x="105"
                  y="164"
                  width="170"
                  height="34"
                  rx="17"
                  fill="url(#goldAccent)"
                />
                <text
                  x="190"
                  y="185"
                  fontFamily="sans-serif"
                  fontSize="10.5"
                  fontWeight="900"
                  fill="#090d3a"
                  textAnchor="middle"
                >
                  ড্যাশবোর্ড আনলক হয়েছে →
                </text>
              </g>

              {/* ????? ???? ?????? ?? ??? Google ????? ????? ??? */}
              <g>
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="295,195; 210,122; 210,126; 210,122; 295,195"
                  keyTimes="0;0.20;0.25;0.31;1"
                  dur="5.5s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0;1;1;0;0"
                  keyTimes="0;0.08;0.35;0.42;1"
                  dur="5.5s"
                  repeatCount="indefinite"
                />
                <path
                  d="M0 0 L0 22 L5.5 17 L9.5 25 L13 23.5 L9 15.5 L16 15.5 Z"
                  fill="#ffffff"
                  stroke="#090d3a"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </g>
            </svg>
          </div>

          <div className="relative z-10 grid w-full grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-xs">
              <div className="text-sm font-black text-amber-300">
                CLASS 6-12
              </div>
              <div className="text-[10px] font-semibold text-slate-200">
                একাডেমিক
              </div>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-xs">
              <div className="text-sm font-black text-sky-300">ADMISSION</div>
              <div className="text-[10px] font-semibold text-slate-200">
                ভর্তি প্রস্তুতি
              </div>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-xs">
              <div className="text-sm font-black text-emerald-300">
                JOB PREP
              </div>
              <div className="text-[10px] font-semibold text-slate-200">
                বিসিএস ও ব্যাংক
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
