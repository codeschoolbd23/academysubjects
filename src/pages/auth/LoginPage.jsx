import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  updateProfile,
  deleteUser,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  collection,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

const normalizeBdPhone = (raw = "") => {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("8801") && digits.length === 13)
    return "0" + digits.slice(2);
  if (digits.startsWith("1") && digits.length === 10) return "0" + digits;
  return digits;
};

const isPhoneInput = (val = "") => {
  const clean = String(val || "").trim();
  if (clean.includes("@")) return false;
  return /^01[3-9]\d{8}$/.test(normalizeBdPhone(clean));
};

const detectBdOperator = (raw = "") => {
  const norm = normalizeBdPhone(raw);
  if (!/^01[3-9]\d{8}$/.test(norm)) return "";
  const prefix = norm.slice(0, 3);
  if (prefix === "017" || prefix === "013") return "Grameenphone";
  if (prefix === "018") return "Robi";
  if (prefix === "019" || prefix === "014") return "Banglalink";
  if (prefix === "016") return "Airtel";
  if (prefix === "015") return "Teletalk";
  return "BD Mobile";
};

const FIXED_ADMIN_EMAIL = "hossainmubarak477@gmail.com";
const isShortAdminInput = (val = "") =>
  String(val || "")
    .trim()
    .toLowerCase() === "admin";

const isRollInput = (val = "") => {
  const clean = String(val || "")
    .trim()
    .toUpperCase();
  if (!clean || clean.includes("@") || isPhoneInput(clean)) return false;
  return /^MP-?\d{4,8}$/.test(clean) || /^\d{4,8}$/.test(clean);
};
const normalizeRollNumber = (val = "") => {
  const clean = String(val || "")
    .trim()
    .toUpperCase()
    .replace(/^MP-?/, "");
  return clean ? `MP-${clean}` : "";
};
const generateUniqueRollNumber = () => {
  const yr = String(new Date().getFullYear()).slice(-2);
  return `MP-${yr}${Math.floor(1000 + Math.random() * 9000)}`;
};
const phoneToAuthEmail = (phone = "") =>
  `${normalizeBdPhone(phone)}@phone.medhapulse.local`;

export default function LoginPage() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [botHoneypot, setBotHoneypot] = useState("");
  const [formMountedAt] = useState(() => Date.now());
  const [captchaChallenge, setCaptchaChallenge] = useState(() => {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 1;
    return { a, b, ans: a + b };
  });
  const [captchaInput, setCaptchaInput] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);

  const refreshCaptcha = () => {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 1;
    setCaptchaChallenge({ a, b, ans: a + b });
    setCaptchaInput("");
  };
  const [createdRollInfo, setCreatedRollInfo] = useState(null);

  const activePhoneSample = isRegister ? registerPhone : identifier;
  const detectedOp = detectBdOperator(activePhoneSample);

  const ensureUnifiedUserDoc = async (
    uObj,
    extra = {},
    isNewSignup = false,
  ) => {
    if (!uObj) return;
    const uid = uObj.uid;
    const userRef = doc(db, "users", uid);
    const currentSnap = await getDoc(userRef).catch(() => null);
    const existingCurrent =
      currentSnap && currentSnap.exists() ? currentSnap.data() : {};

    const cleanPhone = normalizeBdPhone(
      extra.phone || existingCurrent.phone || existingCurrent.mobile || "",
    );
    const rawAuthEmail = String(uObj.email || "")
      .trim()
      .toLowerCase();
    const realEmail = String(
      extra.email ||
        (!rawAuthEmail.endsWith("@phone.medhapulse.local")
          ? rawAuthEmail
          : "") ||
        existingCurrent.email ||
        "",
    )
      .trim()
      .toLowerCase();

    let matchedLegacyData = {};
    let matchedLegacyId = null;

    try {
      if (
        existingCurrent?.primaryProfileUid &&
        existingCurrent.primaryProfileUid !== uid
      ) {
        const pSnap = await getDoc(
          doc(db, "users", existingCurrent.primaryProfileUid),
        ).catch(() => null);
        if (pSnap && pSnap.exists()) {
          matchedLegacyId = pSnap.id;
          matchedLegacyData = { ...matchedLegacyData, ...pSnap.data() };
        }
      }
      const lookupRoll =
        extra.roll ||
        existingCurrent?.rollNumber ||
        existingCurrent?.registrationNumber ||
        (rawAuthEmail.endsWith("@roll.medhapulse.local")
          ? rawAuthEmail.split("@")[0].toUpperCase()
          : "");
      if (lookupRoll) {
        const qRoll = query(
          collection(db, "users"),
          where("rollNumber", "==", lookupRoll),
        );
        const snapRoll = await getDocs(qRoll).catch(() => ({
          forEach: () => {},
        }));
        snapRoll.forEach((d) => {
          if (d.id !== uid) {
            matchedLegacyId = d.id;
            matchedLegacyData = { ...matchedLegacyData, ...d.data() };
          }
        });
      }
      if (realEmail) {
        const qEmail = query(
          collection(db, "users"),
          where("email", "==", realEmail),
        );
        const snapEmail = await getDocs(qEmail);
        snapEmail.forEach((d) => {
          if (d.id !== uid) {
            matchedLegacyId = d.id;
            matchedLegacyData = { ...matchedLegacyData, ...d.data() };
          }
        });
      }
      if (cleanPhone) {
        const qPhone = query(
          collection(db, "users"),
          where("phone", "==", cleanPhone),
        );
        const snapPhone = await getDocs(qPhone);
        let phoneOwnerId = null;
        snapPhone.forEach((d) => {
          if (d.id !== uid) {
            phoneOwnerId = d.id;
            matchedLegacyId = d.id;
            matchedLegacyData = { ...matchedLegacyData, ...d.data() };
          }
        });
        if (isNewSignup && phoneOwnerId) {
          await deleteUser(uObj).catch(() => {});
          throw new Error(
            "⚠️ এই মোবাইল নম্বরটি ইতিমধ্যে অন্য প্রোফাইলে ব্যবহৃত হয়েছে, অনুগ্রহ করে অন্য একটি নম্বর দিন।",
          );
        }
      }
    } catch {}

    const merged = { ...matchedLegacyData, ...existingCurrent };
    const finalName =
      extra.name ||
      merged.name ||
      merged.fullName ||
      uObj.displayName ||
      "শিক্ষার্থী";

    const mergedCourses = Array.from(
      new Set(
        [
          ...(Array.isArray(matchedLegacyData?.enrolledCourses)
            ? matchedLegacyData.enrolledCourses
            : []),
          ...(Array.isArray(existingCurrent?.enrolledCourses)
            ? existingCurrent.enrolledCourses
            : []),
        ].filter(Boolean),
      ),
    );

    const mergedSubjects = Array.from(
      new Set(
        [
          ...(Array.isArray(matchedLegacyData?.allowedSubjects)
            ? matchedLegacyData.allowedSubjects
            : []),
          ...(Array.isArray(existingCurrent?.allowedSubjects)
            ? existingCurrent.allowedSubjects
            : []),
        ].filter(Boolean),
      ),
    );

    const existingRoll = String(
      merged.registrationNumber || merged.rollNumber || merged.roll || "",
    ).trim();
    const assignedRoll = existingRoll
      ? existingRoll.toUpperCase().startsWith("MP-")
        ? existingRoll.toUpperCase()
        : normalizeRollNumber(existingRoll)
      : generateUniqueRollNumber();

    const unifiedPayload = {
      rollNumber: assignedRoll,
      registrationNumber: assignedRoll,
      roll: assignedRoll,
      authLoginEmail: rawAuthEmail || merged.authLoginEmail || "",
      ...merged,
      uid,
      name: finalName,
      fullName: finalName,
      email: realEmail || merged.email || "",
      phone: cleanPhone || merged.phone || "",
      mobile: cleanPhone || merged.mobile || "",
      isPhoneVerified: Boolean(cleanPhone || merged.phone),
      photoURL: uObj.photoURL || merged.photoURL || "",
      role: [
        "codeschool.bd23@gmail.com",
        "hossainmubarak477@gmail.com",
      ].includes(realEmail)
        ? "admin"
        : merged.role || "student",
      isPremium: true,
      premiumMember: true,
      membershipType: "PREMIUM MEMBER",
      enrolledCourses: mergedCourses,
      allowedSubjects: mergedSubjects,
      approvedSubjects: mergedSubjects,
      permittedSubjects: mergedSubjects,
      linkedProfileUid: matchedLegacyId || merged.linkedProfileUid || uid,
      updatedAt: serverTimestamp(),
    };

    if (!currentSnap || !currentSnap.exists()) {
      unifiedPayload.createdAt =
        matchedLegacyData.createdAt || serverTimestamp();
    }

    await setDoc(userRef, unifiedPayload, { merge: true });
    if (assignedRoll && rawAuthEmail) {
      await setDoc(
        doc(db, "roll_lookup", assignedRoll),
        { roll: assignedRoll, authLoginEmail: rawAuthEmail, uid },
        { merge: true },
      ).catch(() => {});
      try {
        localStorage.setItem(`mp_roll_email_${assignedRoll}`, rawAuthEmail);
      } catch {}
    }

    if (matchedLegacyId && matchedLegacyId !== uid) {
      await setDoc(
        doc(db, "users", matchedLegacyId),
        {
          ...unifiedPayload,
          uid: matchedLegacyId,
          primaryUid: uid,
        },
        { merge: true },
      ).catch(() => {});
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      await ensureUnifiedUserDoc(res.user);
      navigate(
        String(res?.user?.email || "").toLowerCase() === FIXED_ADMIN_EMAIL
          ? "/admin"
          : "/home",
      );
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

    if (Date.now() < lockoutUntil) {
      const sec = Math.ceil((lockoutUntil - Date.now()) / 1000);
      setError(`🛡️ অতিরিক্ত চেষ্টার কারণে ${sec} সেকেন্ড অপেক্ষা করুন।`);
      return;
    }
    if (
      botHoneypot ||
      navigator.webdriver ||
      Date.now() - formMountedAt < 1800
    ) {
      setError("🤖 অটোমেটেড বট বা সফটওয়্যার সনাক্ত হয়েছে! লগইন ব্লক করা হলো।");
      return;
    }
    if (Number(captchaInput.trim()) !== captchaChallenge.ans) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) setLockoutUntil(Date.now() + 60000);
      refreshCaptcha();
      setError("🛡️ সিকিউরিটি যাচাই (Captcha) উত্তর সঠিক নয়। আবার চেষ্টা করুন।");
      return;
    }
    setLoading(true);

    let failedTarget = ""; // "gmail" | "mobile" | "both"

    try {
      if (isRegister) {
        const cleanPhone = normalizeBdPhone(registerPhone);
        const cleanGmail = registerEmail.trim().toLowerCase();

        if (!cleanPhone && !cleanGmail) {
          failedTarget = "both";
          throw new Error(
            "⚠️ অনুগ্রহ করে ভ্যালিড মোবাইল নম্বর (013-019) অথবা Gmail ঠিকানা দিন।",
          );
        }
        if (!cleanPhone || !/^01[3-9]\d{8}$/.test(cleanPhone)) {
          failedTarget = "mobile";
          throw new Error(
            `❌ মোবাইল নম্বর ত্রুটি: "${registerPhone || "ফাঁকা"}" সঠিক নয়। ১১ ডিজিটের ভ্যালিড বাংলাদেশি মোবাইল নম্বর (013-019) দিন।`,
          );
        }
        if (cleanGmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanGmail)) {
          failedTarget = "gmail";
          throw new Error(
            `❌ Gmail ত্রুটি: "${cleanGmail}" সঠিক Gmail ফরম্যাট নয়।`,
          );
        }

        failedTarget = cleanGmail ? "gmail" : "mobile";
        const authEmail = cleanGmail || phoneToAuthEmail(cleanPhone);
        const res = await createUserWithEmailAndPassword(
          auth,
          authEmail,
          password,
        );

        if (name.trim()) {
          await updateProfile(res.user, { displayName: name.trim() }).catch(
            () => {},
          );
        }

        failedTarget = "mobile";
        const assignedRoll = await ensureUnifiedUserDoc(
          res.user,
          { name: name.trim(), email: cleanGmail, phone: cleanPhone },
          true,
        );
        try {
          const { initializeApp, deleteApp } = await import("firebase/app");
          const { getAuth, createUserWithEmailAndPassword } =
            await import("firebase/auth");
          const rEmail = `${assignedRoll.toLowerCase()}@roll.medhapulse.local`;
          const sApp = initializeApp(
            auth.app.options,
            "rollSignupProvision_" + Date.now(),
          );
          const sAuth = getAuth(sApp);
          const rRes = await createUserWithEmailAndPassword(
            sAuth,
            rEmail,
            password,
          ).catch(() => null);
          if (rRes?.user) {
            await setDoc(
              doc(db, "users", rRes.user.uid),
              {
                uid: rRes.user.uid,
                primaryProfileUid: res.user.uid,
                rollNumber: assignedRoll,
                registrationNumber: assignedRoll,
                roll: assignedRoll,
                name: name.trim(),
                phone: cleanPhone,
                email: cleanGmail,
                isPremium: true,
                role: "student",
              },
              { merge: true },
            ).catch(() => {});
          }
          await deleteApp(sApp).catch(() => {});
        } catch {}
        setCreatedRollInfo({
          roll: assignedRoll,
          name: name.trim() || "Student",
        });
        setLoading(false);
        return;
      } else {
        const rawId = identifier.trim();
        const inputIsAdmin = isShortAdminInput(rawId);
        const inputIsRoll = isRollInput(rawId);
        const inputIsPhone = isPhoneInput(rawId);
        const inputLooksEmail = rawId.includes("@");

        if (inputIsAdmin) {
          failedTarget = "gmail";
          const res = await signInWithEmailAndPassword(
            auth,
            FIXED_ADMIN_EMAIL,
            password,
          );
          await ensureUnifiedUserDoc(res.user, { email: FIXED_ADMIN_EMAIL });
          navigate("/admin");
          return;
        }

        if (inputIsRoll) {
          failedTarget = "roll";
          const normRoll = normalizeRollNumber(rawId);
          const rollAuthEmail = `${normRoll.toLowerCase()}@roll.medhapulse.local`;
          const res = await signInWithEmailAndPassword(
            auth,
            rollAuthEmail,
            password,
          );
          await ensureUnifiedUserDoc(res.user, { roll: normRoll });
          navigate("/home");
          return;
        }

        if (!inputIsPhone && !inputLooksEmail) {
          failedTarget = /\d/.test(rawId) ? "mobile" : "gmail";
          throw new Error(
            failedTarget === "mobile"
              ? `❌ মোবাইল নম্বর ত্রুটি: "${rawId}" সঠিক ১১ ডিজিটের মোবাইল নম্বর নয়।`
              : `❌ Gmail ত্রুটি: "${rawId}" সঠিক Gmail ঠিকানা নয়।`,
          );
        }

        failedTarget = inputIsPhone ? "mobile" : "gmail";
        let authEmail = rawId.toLowerCase();

        if (inputIsPhone) {
          const normPhone = normalizeBdPhone(rawId);
          let linkedEmail = "";
          try {
            const qPhone = query(
              collection(db, "users"),
              where("phone", "==", normPhone),
            );
            const snap = await getDocs(qPhone);
            snap.forEach((d) => {
              const em = String(d.data()?.email || "")
                .trim()
                .toLowerCase();
              if (em && !em.endsWith("@phone.medhapulse.local")) {
                linkedEmail = em;
              }
            });
          } catch {}

          authEmail = linkedEmail || phoneToAuthEmail(normPhone);
        }

        const res = await signInWithEmailAndPassword(auth, authEmail, password);
        await ensureUnifiedUserDoc(res.user, {
          phone: inputIsPhone ? normalizeBdPhone(rawId) : "",
        });
      }

      navigate("/home");
    } catch (err) {
      const code = err?.code || "";
      const rawMsg = String(err?.message || "");
      const targetLabel =
        failedTarget === "gmail"
          ? "Gmail ঠিকানা"
          : failedTarget === "mobile"
            ? "মোবাইল নম্বর"
            : "Gmail / মোবাইল নম্বর";

      if (code === "auth/email-already-in-use") {
        setError(
          failedTarget === "gmail"
            ? `⚠️ এই Gmail ঠিকানাটি (${registerEmail.trim().toLowerCase()}) ইতিমধ্যে অন্য অ্যাকাউন্টে ব্যবহৃত হয়েছে। অন্য Gmail দিন অথবা লগইন করুন।`
            : `⚠️ এই মোবাইল নম্বরটি (${normalizeBdPhone(registerPhone)}) ইতিমধ্যে অন্য অ্যাকাউন্টে ব্যবহৃত হয়েছে। অন্য নম্বর দিন।`,
        );
      } else if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        if (isShortAdminInput(identifier)) {
          setError(
            `⚠️ অ্যাডমিন অ্যাকাউন্টে (${FIXED_ADMIN_EMAIL}) পাসওয়ার্ড সেট করা নেই অথবা পাসওয়ার্ড ভুল। উপরে "পাসওয়ার্ড ভুলে গেছেন?" বাটনে ক্লিক করে ${FIXED_ADMIN_EMAIL}-এ পাসওয়ার্ড সেট করুন।`,
          );
          setLoading(false);
          return;
        }
        if (failedTarget === "roll") {
          setError(
            `⚠️ এই রোল নম্বরে (${identifier.trim()}) পাসওয়ার্ড সেট করা নেই অথবা পাসওয়ার্ড ভুল। প্রথমে Google বা Gmail দিয়ে প্রবেশ করে পাসওয়ার্ড সেট করুন।`,
          );
          setLoading(false);
          return;
        }
        setError(
          `❌ ${targetLabel} (${identifier.trim()}) অথবা পাসওয়ার্ড সঠিক নয়।`,
        );
      } else if (
        code === "permission-denied" ||
        rawMsg.toLowerCase().includes("insufficient permissions")
      ) {
        setError(
          `⚠️ ${targetLabel} যাচাই করতে গিয়ে ডাটাবেস পারমিশন (Firestore Rules) এরর এসেছে। অনুগ্রহ করে Google দিয়ে প্রবেশ করুন।`,
        );
      } else {
        setError(
          rawMsg || `${targetLabel} দিয়ে লগইন বা রেজিস্ট্রেশন সম্পন্ন হয়নি।`,
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfoMsg("");
    const rawForgot = identifier.trim().toLowerCase();
    const targetEmail = rawForgot === "admin" ? FIXED_ADMIN_EMAIL : rawForgot;
    if (!targetEmail || !targetEmail.includes("@")) {
      setError("পাসওয়ার্ড রিসেট করতে উপরের ঘরে আপনার Gmail ঠিকানাটি লিখুন।");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      setInfoMsg("আপনার Gmail-এ পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      style={{
        background:
          "radial-gradient(circle at top left, #e0e7ff 0%, #f3e8ff 45%, #fce7f3 100%)",
      }}
      className="flex min-h-screen items-center justify-center px-3 pt-6 pb-16 sm:px-6"
    >
      <div className="card bg-base-100 w-full max-w-5xl overflow-hidden rounded-3xl border-2 border-amber-400/70 shadow-2xl">
        {/* ?? ??????-????? ????????? ??? */}
        <div className="flex h-1.5 w-full">
          <div className="bg-primary flex-1" />
          <div className="bg-secondary flex-1" />
          <div className="flex-1 bg-amber-400" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* ??? ????: ??????? ???? ? ???????????? ???? */}
          <div className="flex flex-col justify-center p-5 sm:p-8 lg:col-span-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="inline-flex rounded-2xl border border-amber-400/80 px-3.5 py-2 shadow-md"
              >
                <MedhaPulseLogo />
              </div>

              <span className="badge badge-warning badge-sm text-neutral font-black shadow-2xs">
                👑 VIP ACCESS
              </span>
            </div>

            {/* ??????? ????? ?????? (Login / Register) */}
            <div className="bg-base-200/80 border-primary/15 mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border p-1">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(false);
                  setError("");
                  setInfoMsg("");
                }}
                style={
                  !isRegister
                    ? {
                        background:
                          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }
                    : undefined
                }
                className={`btn btn-xs sm:btn-sm rounded-xl border-0 font-black transition-all ${
                  !isRegister
                    ? "text-white shadow-sm"
                    : "btn-ghost text-primary/75 hover:text-primary"
                }`}
              >
                🔑 লগইন করুন
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRegister(true);
                  setError("");
                  setInfoMsg("");
                }}
                style={
                  isRegister
                    ? {
                        background:
                          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }
                    : undefined
                }
                className={`btn btn-xs sm:btn-sm rounded-xl border-0 font-black transition-all ${
                  isRegister
                    ? "text-white shadow-sm"
                    : "btn-ghost text-primary/75 hover:text-primary"
                }`}
              >
                ✨ নতুন অ্যাকাউন্ট
              </button>
            </div>

            {/* ?? ?????? Google ????????? ???? */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="btn btn-outline border-primary/25 bg-base-100 hover:bg-base-200/70 h-11 w-full rounded-2xl px-4 text-xs font-black tracking-wide shadow-xs transition-all hover:border-amber-400 sm:text-sm"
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
              <span className="badge badge-warning badge-xs text-neutral font-black">
                PRO
              </span>
            </button>

            <div className="divider text-base-content/55 my-3 text-[11px] font-black tracking-wider uppercase">
              {isRegister
                ? "অথবা মোবাইল নম্বর / GMAIL"
                : "অথবা রোল / রেজিস্ট্রেশন নম্বর দিয়ে"}
            </div>

            {error && (
              <div className="alert alert-error mb-3 rounded-2xl py-2.5 text-xs font-black text-white shadow-xs">
                <span>{error}</span>
              </div>
            )}
            {infoMsg && (
              <div className="alert alert-success mb-3 rounded-2xl py-2.5 text-xs font-black text-white shadow-xs">
                <span>{infoMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-left">
              {isRegister ? (
                <>
                  <div>
                    <label className="text-primary mb-1 block text-xs font-black">
                      👤 শিক্ষার্থীর পূর্ণ নাম *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="আপনার সম্পূর্ণ নাম লিখুন"
                      className="input input-bordered border-primary/25 bg-base-200/40 focus:border-primary focus:bg-base-100 h-10 w-full rounded-xl text-sm font-bold"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <label className="text-primary text-xs font-black">
                        📱 ভ্যালিড মোবাইল নম্বর (013-019) *
                      </label>
                      {(isShortAdminInput(identifier) ||
                        isRollInput(identifier) ||
                        detectedOp) && (
                        <span className="badge badge-success badge-xs font-black text-white">
                          ✓{" "}
                          {isShortAdminInput(identifier)
                            ? "\uD83D\uDC51 ADMIN"
                            : isRollInput(identifier)
                              ? "Roll ID"
                              : detectedOp}
                        </span>
                      )}
                    </div>
                    <input
                      type="tel"
                      required
                      maxLength={14}
                      value={registerPhone}
                      onChange={(e) => setRegisterPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="input input-bordered border-primary/25 bg-base-200/40 focus:border-primary focus:bg-base-100 h-10 w-full rounded-xl font-mono text-sm font-black"
                    />
                  </div>

                  <div>
                    <label className="text-primary mb-1 block text-xs font-black">
                      ✉️ Gmail ঠিকানা (প্রোফাইল সিঙ্ক করতে দিন)
                    </label>
                    <input
                      type="email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="example@gmail.com"
                      className="input input-bordered border-primary/25 bg-base-200/40 focus:border-primary focus:bg-base-100 h-10 w-full rounded-xl text-sm font-bold"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label className="text-primary text-xs font-black">
                      🆔 রোল / রেজিস্ট্রেশন নম্বর (MP-XXXXXX) *
                    </label>
                    {detectedOp && (
                      <span className="badge badge-success badge-xs font-black text-white">
                        ✓ {detectedOp}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="MP-2222 (অথবা মোবাইল / Gmail)"
                    className="input input-bordered border-primary/25 bg-base-200/40 focus:border-primary focus:bg-base-100 h-11 w-full rounded-xl text-sm font-bold"
                  />
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="text-primary text-xs font-black">
                    🔒 পাসওয়ার্ড *
                  </label>
                  {!isRegister && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="link link-secondary text-[11px] font-black"
                    >
                      পাসওয়ার্ড ভুলে গেছেন?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input input-bordered border-primary/25 bg-base-200/40 focus:border-primary focus:bg-base-100 h-11 w-full rounded-xl pr-14 text-sm font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="btn btn-xs btn-ghost text-primary/70 absolute top-1/2 right-2 -translate-y-1/2 font-black"
                  >
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* ?????? ??-??????? ????? (Honeypot) */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  name="website_url_confirm"
                  tabIndex={-1}
                  autoComplete="off"
                  value={botHoneypot}
                  onChange={(e) => setBotHoneypot(e.target.value)}
                />
              </div>

              {/* ???????? ????????? ????????? (Anti-Bot Captcha) */}
              <div className="bg-base-200/75 rounded-2xl border border-amber-400/70 p-3">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-primary text-[11px] font-black">
                    🛡️ নিরাপত্তা যাচাই *
                  </span>
                  <button
                    type="button"
                    onClick={refreshCaptcha}
                    className="btn btn-xs btn-ghost text-secondary font-black"
                  >
                    ↻ নতুন কোড
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    style={{
                      background:
                        "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="shrink-0 rounded-xl border border-amber-400 px-3.5 py-2 font-mono text-sm font-black tracking-wider text-amber-300 select-none"
                  >
                    {captchaChallenge.a} + {captchaChallenge.b} = ?
                  </div>
                  <input
                    type="number"
                    required
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="উত্তর লিখুন"
                    className="input input-bordered border-primary/25 bg-base-100 h-10 w-full rounded-xl font-mono text-sm font-black"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn btn-primary mt-2 h-11 w-full rounded-full border-2 border-amber-400/80 text-sm font-black tracking-wide text-white shadow-lg transition-transform hover:scale-[1.01]"
              >
                {loading
                  ? "অপেক্ষা করুন..."
                  : isRegister
                    ? "🚀 প্রিমিয়াম অ্যাকাউন্ট খুলুন →"
                    : "⚡ প্রিমিয়াম পোর্টালে প্রবেশ করুন →"}
              </button>
            </form>
          </div>

          {/* ??? ????: ?????? ????????? ????? ??????? */}
          <div
            style={{
              background:
                "linear-gradient(145deg, #090d3a 0%, #2e1065 55%, #86198f 100%)",
            }}
            className="relative flex flex-col justify-between overflow-hidden p-6 text-left text-white sm:p-8 lg:col-span-6"
          >
            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-amber-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-fuchsia-500/25 blur-3xl" />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-warning badge-sm text-neutral font-black uppercase">
                  ✨ UNIFIED SMART PORTAL
                </span>
                <span className="badge badge-sm border-amber-300/60 bg-white/10 font-black text-amber-200">
                  100% VERIFIED SYNC
                </span>
              </div>

              <h2 className="mt-3 text-xl leading-snug font-black text-white sm:text-2xl">
                মোবাইল, Gmail বা Google — সব মাধ্যমে একই প্রিমিয়াম প্রোফাইল
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed font-semibold text-amber-100/90">
                একবার অ্যাকাউন্ট খুললেই পাচ্ছেন ফ্রি একাডেমিক ক্লাস, ভর্তি মডেল টেস্ট
                এবং চাকরির স্পেশাল প্রস্তুতির সম্পূর্ণ ডিজিটাল ড্যাশবোর্ড।
              </p>
            </div>

            <div className="relative z-10 my-5 space-y-2.5">
              <div className="rounded-2xl border border-amber-400/70 bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                  <span className="badge badge-warning badge-xs text-neutral font-black">
                    01
                  </span>
                  <span>একই প্রোফাইলে অটো সিঙ্ক (Unified Profile)</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed font-semibold text-slate-200">
                  একই মোবাইল নম্বর বা Gmail ব্যবহার করলে আপনার সকল কোর্স, মডেল টেস্ট
                  ও রেজাল্ট একই প্রোফাইলে সুরক্ষিত থাকবে।
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-xs font-black text-sky-300">
                  <span className="badge badge-info badge-xs font-black text-white">
                    02
                  </span>
                  <span>অ্যানিমেটেড ক্লাস, PDF ও লাইভ মডেল টেস্ট</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed font-semibold text-slate-200">
                  প্রতিটি অধ্যায়ের স্মার্ট কুইজ, ব্যাখ্যাসহ সমাধান এবং মারুফ স্যারের ২৪/৭
                  লাইভ সাপোর্ট।
                </p>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl border border-amber-400/50 bg-white/10 p-2.5 backdrop-blur-xs">
                <div className="text-xs font-black text-amber-300 sm:text-sm">
                  CLASS 6-12
                </div>
                <div className="text-[10px] font-bold text-slate-200">
                  ফ্রি একাডেমিক
                </div>
              </div>
              <div className="rounded-2xl border border-sky-400/50 bg-white/10 p-2.5 backdrop-blur-xs">
                <div className="text-xs font-black text-sky-300 sm:text-sm">
                  ADMISSION
                </div>
                <div className="text-[10px] font-bold text-slate-200">
                  মেডিকেল ও ভর্তি
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-400/50 bg-white/10 p-2.5 backdrop-blur-xs">
                <div className="text-xs font-black text-emerald-300 sm:text-sm">
                  JOB PREP
                </div>
                <div className="text-[10px] font-bold text-slate-200">
                  বিসিএস ও ব্যাংক
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
