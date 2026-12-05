import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, setDoc, where, writeBatch, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import { CLASS_OPTIONS } from "../constants/classes";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [phone, setPhone] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [unverifiedUser, setUnverifiedUser] = useState(null);

  const navigate = useNavigate();

    const syncAndMergeProfileByEmail = async (uid, userEmail, fallbackData = {}) => {
    const cleanEmail = String(userEmail || "").trim().toLowerCase();
    const userRef = doc(db, "users", uid);
    const currentSnap = await getDoc(userRef);
    const currentData = currentSnap.exists() ? currentSnap.data() : {};

    let mergedAllowed = Array.isArray(currentData.allowedSubjects)
      ? [...currentData.allowedSubjects]
      : [];
    let bestData = { ...fallbackData, ...currentData };
    const duplicateIds = [];

    if (cleanEmail) {
      const allUsersSnap = await getDocs(collection(db, "users"));
      allUsersSnap.forEach((docItem) => {
        if (docItem.id === uid) return;
        const d = docItem.data();
        if (String(d.email || "").trim().toLowerCase() === cleanEmail) {
          duplicateIds.push(docItem.id);
          if (Array.isArray(d.allowedSubjects)) {
            mergedAllowed = Array.from(new Set([...mergedAllowed, ...d.allowedSubjects]));
          }
          bestData = {
            ...d,
            ...bestData,
            name: bestData.name || d.name || d.fullName || "",
            fullName: bestData.fullName || d.fullName || d.name || "",
            studentClass: bestData.studentClass || d.studentClass || "",
            rollNumber: bestData.rollNumber || d.rollNumber || d.roll || "",
            roll: bestData.roll || d.roll || d.rollNumber || "",
            institution: bestData.institution || d.institution || "",
            phone: bestData.phone || d.phone || "",
            photoURL: bestData.photoURL || d.photoURL || "",
            isApproved: Boolean(bestData.isApproved || d.isApproved),
          };
        }
      });
    }

    const finalPayload = {
      ...bestData,
      uid,
      email: userEmail || bestData.email || "",
      allowedSubjects: mergedAllowed,
      lastLogin: serverTimestamp(),
    };

    await setDoc(userRef, finalPayload, { merge: true });

    if (duplicateIds.length > 0) {
      const batch = writeBatch(db);
      for (const oldId of duplicateIds) {
        const resSnap = await getDocs(
          query(collection(db, "results"), where("userId", "==", oldId)),
        );
        resSnap.forEach((rDoc) => batch.update(rDoc.ref, { userId: uid }));
        batch.delete(doc(db, "users", oldId));
      }
      await batch.commit();
    }
  };

  const redirectUserByTrack = async (uid, userEmail) => {
    if (userEmail && userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      navigate("/admin", { replace: true });
      return;
    }

    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        const data = snap.data();
        const clsLower = String(
          data.studentClass || data.track || "",
        ).toLowerCase();
        if (
          clsLower.includes("job") ||
          clsLower.includes("চাকরি") ||
          clsLower.includes("bcs")
        ) {
          navigate("/job", { replace: true });
          return;
        }
      }
    } catch (err) {
      console.error("Redirect check error:", err);
    }

    navigate("/home", { replace: true });
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) return;

      if (
        currentUser.email &&
        currentUser.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase() &&
        !currentUser.emailVerified
      ) {
        return;
      }

      await redirectUserByTrack(currentUser.uid, currentUser.email);
    });
    return () => unsub();
  }, [navigate]);

  // ১. সুরক্ষিত Google Sign-In (আগে সেভ করা নাম কখনোই পরিবর্তন হবে না)
  const handleGoogleLogin = async () => {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userRef = doc(db, "users", user.uid);
      const existingSnap = await getDoc(userRef);
      const existingData = existingSnap.exists() ? existingSnap.data() : {};
      const preservedName =
        existingData.name || existingData.fullName || user.displayName || "";

      await syncAndMergeProfileByEmail(user.uid, user.email, {
        name: preservedName,
        fullName: preservedName,
        photoURL: existingData.photoURL || user.photoURL || "",
        role:
          user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
            ? "admin"
            : existingData.role || "student",
      });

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
  // ২. ইমেইল ও পাসওয়ার্ড দিয়ে লগইন অথবা নতুন অ্যাকাউন্ট তৈরি
  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setUnverifiedUser(null);
    setLoading(true);

    try {
      if (isRegister) {
        if (!fullName.trim() || !studentClass.trim()) {
          setError("অনুগ্রহ করে আপনার পূর্ণ নাম এবং শ্রেণি/ট্র্যাক নির্বাচন করুন।");
          setLoading(false);
          return;
        }

        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );

        await syncAndMergeProfileByEmail(cred.user.uid, email.trim(), {
          name: fullName.trim(),
          fullName: fullName.trim(),
          isNameLocked: true,
          studentClass: studentClass.trim(),
          isClassLocked: true,
          rollNumber: rollNumber.trim(),
          roll: rollNumber.trim(),
          phone: phone.trim(),
          role:
            email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()
              ? "admin"
              : "student",
          isApproved: email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase(),
          createdAt: serverTimestamp(),
        });

        const actionCodeSettings = {
          url: `${window.location.origin}/auth-action`,
          handleCodeInApp: false,
        };

        await sendEmailVerification(cred.user, actionCodeSettings);
        await signOut(auth);

        setMessage(
          "অ্যাকাউন্ট তৈরি হয়েছে! আপনার ইমেইলে পাঠানো ভেরিফিকেশন লিংকে ক্লিক করে লগইন করুন।",
        );
        setIsRegister(false);
      } else {
        const cred = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );

        if (
          cred.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase() &&
          !cred.user.emailVerified
        ) {
          setUnverifiedUser(cred.user);
          setError(
            "আপনার ইমেইলটি এখনো ভেরিফাই করা হয়নি। ইনবক্স বা স্প্যাম ফোল্ডার চেক করুন।",
          );
          await signOut(auth);
          setLoading(false);
          return;
        }

        await syncAndMergeProfileByEmail(cred.user.uid, cred.user.email);
        await redirectUserByTrack(cred.user.uid, cred.user.email);
      }
    } catch (err) {
      console.error(err);
      if (err.code === "auth/invalid-credential") {
        setError("ইমেইল অথবা পাসওয়ার্ড ভুল হয়েছে।");
      } else if (err.code === "auth/email-already-in-use") {
        setError("এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে।");
      } else if (err.code === "auth/weak-password") {
        setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      } else {
        setError("লগইন করতে সমস্যা হয়েছে: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    try {
      await sendEmailVerification(unverifiedUser);
      setMessage("নতুন ভেরিফিকেশন ইমেইল পাঠানো হয়েছে!");
      setError("");
    } catch (err) {
      setError("ইমেইল পাঠাতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setError("পাসওয়ার্ড রিসেট করতে ওপরের বক্সে আপনার ইমেইল লিখুন।");
      return;
    }
    try {
      const actionCodeSettings = {
        url: `${window.location.origin}/auth-action`,
        handleCodeInApp: false,
      };

      await sendPasswordResetEmail(auth, email.trim(), actionCodeSettings);
      setMessage(`পাসওয়ার্ড রিসেট লিংক "${email.trim()}" ঠিকানায় পাঠানো হয়েছে!`);
      setError("");
    } catch (err) {
      setError("রিসেট ইমেইল পাঠাতে সমস্যা হয়েছে: " + err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#000070] via-[#000080] to-slate-900 p-4 font-sans">
      <div className="w-full max-w-md overflow-hidden border-2 border-b-4 border-[#000080] border-b-red-600 bg-white text-left shadow-2xl">
        {/* উপরের ত্রি-রঙা অ্যাকসেন্ট বার */}
        <div className="flex h-1.5 w-full">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-orange-500" />
        </div>

        {/* ব্র্যান্ড হেডার */}
        <div className="border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] via-blue-950 to-red-900 px-6 py-4 text-center text-white">
          <MedhaPulseLogo />
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {error && (
            <div className="space-y-1.5 border-l-4 border-red-600 bg-red-50 p-3 text-xs font-bold text-red-700">
              <p>{error}</p>
              {unverifiedUser && (
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="font-black text-[#000080] underline"
                >
                  পুনরায় ভেরিফিকেশন ইমেইল পাঠান →
                </button>
              )}
            </div>
          )}

          {message && (
            <div className="border-l-4 border-emerald-600 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
              {message}
            </div>
          )}

          {/* এক ক্লিকে Google লগইন বাটন */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2.5 border-2 border-[#000080]/25 bg-white px-4 py-2.5 text-xs font-black text-[#000080] shadow-xs transition hover:border-[#000080] hover:bg-slate-50 sm:text-sm"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21 7.4 24 12 24z"
              />
            </svg>
            <span>Google দিয়ে প্রবেশ করুন</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="w-1/3 border-t border-slate-200" />
            <span className="bg-white px-2 text-[11px] font-bold text-slate-400 uppercase">
              অথবা ইমেইল দিয়ে
            </span>
            <div className="w-1/3 border-t border-slate-200" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            {isRegister && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-black text-[#000080]">
                    পূর্ণ নাম *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="আপনার পূর্ণ নাম লিখুন"
                    required
                    className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-black text-[#000080]">
                    শ্রেণি / প্রস্তুতি ট্র্যাক *
                  </label>
                  <select
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    required
                    className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
                  >
                    <option value="">নির্বাচন করুন</option>
                    {CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="রোল নম্বর"
                    className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#000080]"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="মোবাইল নম্বর"
                    className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#000080]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-black text-[#000080]">
                ইমেইল ঠিকানা *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                required
                className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="block text-xs font-black text-[#000080]">
                  পাসওয়ার্ড *
                </label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] font-bold text-red-600 hover:underline"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
                  </button>
                )}
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full border-b-2 border-orange-500 bg-gradient-to-r from-[#000080] to-red-600 py-2.5 text-xs font-black text-yellow-300 shadow-md transition hover:from-red-600 hover:to-[#000080] hover:text-white sm:text-sm"
            >
              {loading
                ? "অপেক্ষা করুন..."
                : isRegister
                  ? "নতুন অ্যাকাউন্ট তৈরি করুন"
                  : "লগইন করুন →"}
            </button>
          </form>

          <div className="border-t border-slate-200 pt-2 text-center">
            <button
              type="button"
              onClick={() => {
                setIsRegister((prev) => !prev);
                setError("");
                setMessage("");
              }}
              className="text-xs font-extrabold text-[#000080] hover:text-red-600"
            >
              {isRegister
                ? "আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন"
                : "নতুন শিক্ষার্থী? নতুন অ্যাকাউন্ট খুলুন"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
