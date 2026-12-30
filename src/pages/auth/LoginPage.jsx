import LoginForm from "./LoginForm";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  signOut,
  deleteUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  getAdditionalUserInfo,
  EmailAuthProvider,
  linkWithCredential,
  updateProfile,
  sendPasswordResetEmail,
  updatePassword,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  collection,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

const u = (s) =>
  s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) =>
    String.fromCharCode(parseInt(h, 16)),
  );
const FIXED_ADMIN_EMAIL = "medhapulse24@gmail.com";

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

export default function LoginPage() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [identifier, setIdentifier] = useState(() => {
    try {
      const v = localStorage.getItem("mp_saved_roll_id") || "";
      return v.trim().toLowerCase() === "admin" ? "" : v;
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [showFindRoll, setShowFindRoll] = useState(false);
  const [findRollQuery, setFindRollQuery] = useState("");
  const [smsHref, setSmsHref] = useState("");
  const [rollToast, setRollToast] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetTargetUser, setResetTargetUser] = useState(null);
  const [resetRollLabel, setResetRollLabel] = useState("");

  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [generatedAutoRoll, setGeneratedAutoRoll] = useState("");
  const [regName, setRegName] = useState("");
  const [regInstitution, setRegInstitution] = useState("");
  const [regClassSection, setRegClassSection] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const ensureUnifiedUserDoc = async (uObj, extra = {}) => {
    const uid = uObj.uid;
    const realEmail = String(uObj.email || "")
      .trim()
      .toLowerCase();
    const isAdminUser =
      realEmail === FIXED_ADMIN_EMAIL ||
      realEmail === "codeschool.bd23@gmail.com";
    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef).catch(() => null);
    const existing = snap && snap.exists() ? snap.data() : {};

    let legacyData = {};
    let legacyIds = [];
    if (realEmail) {
      const qEm = query(
        collection(db, "users"),
        where("email", "==", realEmail),
      );
      const sEm = await getDocs(qEm).catch(() => ({ forEach: () => {} }));
      sEm.forEach((d) => {
        if (d.id !== uid) {
          legacyIds.push(d.id);
          legacyData = { ...legacyData, ...d.data() };
        }
      });
    }

    const merged = { ...legacyData, ...existing };
    const existingRoll = String(
      merged.rollNumber || merged.registrationNumber || merged.roll || "",
    ).trim();
    const assignedRoll = existingRoll
      ? existingRoll.toUpperCase().startsWith("MP-")
        ? existingRoll.toUpperCase()
        : normalizeRollNumber(existingRoll)
      : generateUniqueRollNumber();

    const finalName = String(
      extra.name ||
        merged.name ||
        merged.fullName ||
        uObj.displayName ||
        (isAdminUser ? "Admin" : u("শিক্ষার্থী")),
    ).trim();
    const finalInst = String(
      extra.institution || merged.institution || "",
    ).trim();
    const finalPhone = String(
      extra.phone || merged.phone || merged.mobile || "",
    ).trim();
    const finalClass = String(
      extra.studentClass ||
        extra.class ||
        merged.studentClass ||
        merged.class ||
        merged.className ||
        merged.targetClass ||
        merged.activeCourseScope ||
        "",
    ).trim();

    const payload = {
      ...merged,
      uid,
      name: finalName,
      fullName: finalName,
      institution: finalInst,
      class: finalClass,
      className: finalClass,
      studentClass: finalClass,
      targetClass: finalClass,
      activeCourseScope: finalClass,
      section: finalClass,
      phone: finalPhone,
      mobile: finalPhone,
      email: realEmail || merged.email || "",
      authLoginEmail: realEmail || merged.authLoginEmail || "",
      rollNumber: assignedRoll,
      registrationNumber: assignedRoll,
      roll: assignedRoll,
      photoURL: uObj.photoURL || merged.photoURL || "",
      role: isAdminUser ? "admin" : merged.role || "student",
      isPremium: true,
      premiumMember: true,
      updatedAt: serverTimestamp(),
    };
    if (!snap || !snap.exists()) payload.createdAt = serverTimestamp();

    if (legacyIds.length) {
      payload.legacyUid = legacyIds[0];
      payload.legacyUids = legacyIds;
    }
    await setDoc(userRef, payload, { merge: true });
    try {
      const m = new Map();
      if (realEmail) {
        for (const k of ["userEmail", "studentEmail", "email"]) {
          const s = await getDocs(
            query(collection(db, "results"), where(k, "==", realEmail)),
          ).catch(() => ({ forEach: () => {} }));
          s.forEach((d) => m.set(d.id, d.ref));
        }
      }
      for (const oid of legacyIds) {
        const s2 = await getDocs(
          query(collection(db, "results"), where("userId", "==", oid)),
        ).catch(() => ({ forEach: () => {} }));
        s2.forEach((d) => m.set(d.id, d.ref));
      }
      if (m.size > 0) {
        const b = writeBatch(db);
        m.forEach((ref) =>
          b.update(ref, { userId: uid, userEmail: realEmail || "" }),
        );
        await b.commit();
      }
    } catch {}
    if (assignedRoll && realEmail) {
      await setDoc(
        doc(db, "roll_lookup", assignedRoll),
        {
          roll: assignedRoll,
          authLoginEmail: realEmail,
          email: realEmail,
          phone: finalPhone,
          mobile: finalPhone,
          name: finalName,
          uid,
        },
        { merge: true },
      ).catch(() => {});
      try {
        localStorage.setItem(`mp_roll_email_${assignedRoll}`, realEmail);
        if (isAdminUser)
          localStorage.setItem("mp_saved_admin_roll", assignedRoll);
        else localStorage.setItem("mp_saved_roll_id", assignedRoll);
      } catch {}
    }
    return assignedRoll;
  };
  useEffect(() => {
    getRedirectResult(auth).catch(() => null);
    return onAuthStateChanged(auth, async (uState) => {
      if (!uState || !uState.email || uState.email.endsWith(".local")) return;
      if (
        resetTargetUser ||
        uState.email.toLowerCase() === FIXED_ADMIN_EMAIL.toLowerCase()
      )
        return;
      const qDel = await getDoc(doc(db, "deletedAuthQueue", uState.uid)).catch(
        () => null,
      );
      if (qDel && qDel.exists()) {
        await deleteDoc(doc(db, "deletedAuthQueue", uState.uid)).catch(
          () => {},
        );
        await deleteUser(uState).catch(async () => {
          await signOut(auth).catch(() => {});
        });
        setError(
          "আপনার আগের অ্যাকাউন্টটি অ্যাডমিন কর্তৃক ডিলিট করা হয়েছে। নতুন করে অ্যাকাউন্ট তৈরি করুন।",
        );
        return;
      }
      const preSnap = await getDoc(doc(db, "users", uState.uid)).catch(
        () => null,
      );
      if (!preSnap || !preSnap.exists()) return;
      const roll = await ensureUnifiedUserDoc(uState);
      const snap = await getDoc(doc(db, "users", uState.uid)).catch(() => null);
      const d = snap && snap.exists() ? snap.data() : {};
      const hasPass = (uState.providerData || []).some(
        (p) => p.providerId === "password",
      );
      const isAlreadyRegistered =
        snap &&
        snap.exists() &&
        (d.passwordSetupCompleted === true ||
          hasPass ||
          Boolean(d.institution && d.phone));
      if (!isAlreadyRegistered) {
        setPendingGoogleUser(uState);
        setGeneratedAutoRoll(roll || d.rollNumber || "");
        setIsRegister(true);
        setRegName((prev) => prev || d.name || uState.displayName || "");
        setRegInstitution((prev) => prev || d.institution || "");
        setRegPhone((prev) => prev || d.phone || "");
      }
    });
  }, []);
  const handleGoogleStart = async () => {
    setError("");
    setInfoMsg("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const res = await signInWithPopup(auth, provider);
      const qDelPop = await getDoc(
        doc(db, "deletedAuthQueue", res.user.uid),
      ).catch(() => null);
      if (qDelPop && qDelPop.exists()) {
        await deleteDoc(doc(db, "deletedAuthQueue", res.user.uid)).catch(
          () => {},
        );
        await deleteUser(res.user).catch(async () => {
          await signOut(auth).catch(() => {});
        });
        setError(
          "আপনার আগের অ্যাকাউন্টটি অ্যাডমিন কর্তৃক ডিলিট করা হয়েছে। এখন নতুন করে অ্যাকাউন্ট তৈরি করতে পারবেন।",
        );
        return;
      }
      // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
      await ensureUnifiedUserDoc(res.user);
      const em = String(res?.user?.email || "").toLowerCase();
      if (em === FIXED_ADMIN_EMAIL) {
        const adminRoll = await ensureUnifiedUserDoc(res.user);
        const aSnap = await getDoc(doc(db, "users", res.user.uid)).catch(
          () => null,
        );
        const aData = aSnap && aSnap.exists() ? aSnap.data() : {};
        const hasPassProvider = (res.user.providerData || []).some(
          (p) => p.providerId === "password",
        );
        if (aData.adminPasswordSet === true && hasPassProvider) {
          navigate("/admin/quizzes");
          return;
        }
        setActiveTab("user");
        setResetTargetUser(res.user);
        setResetRollLabel(adminRoll || em);
        setInfoMsg(
          `✓ Admin Gmail যুক্ত হয়েছে! আপনার অ্যাডমিন রোল: ${adminRoll} — এখন পাসওয়ার্ড সেট করুন।`,
        );
        return;
      }
      const autoRoll = await ensureUnifiedUserDoc(res.user);
      const snap = await getDoc(doc(db, "users", res.user.uid)).catch(
        () => null,
      );
      const data = snap && snap.exists() ? snap.data() : {};
      const hasPassProv = (res.user.providerData || []).some(
        (p) => p.providerId === "password",
      );
      if (
        snap &&
        snap.exists() &&
        (data.passwordSetupCompleted === true ||
          hasPassProv ||
          Boolean(data.institution && data.phone))
      ) {
        const existingRoll = autoRoll || data.rollNumber || "";
        await signOut(auth).catch(() => {});
        setPendingGoogleUser(null);
        setActiveTab("user");
        if (existingRoll) setIdentifier(existingRoll);
        setError(
          existingRoll
            ? `You have already registered. Please log in with your Roll (${existingRoll}) and Password.`
            : "You have already registered. Please go to the Login page and log in.",
        );
        return;
      }
      setPendingGoogleUser(res.user);
      setGeneratedAutoRoll(autoRoll || data.rollNumber || "");
      setIsRegister(true);
      setRegName(data.name || res.user.displayName || "");
      setRegInstitution(data.institution || "");
      setRegPhone(data.phone || "");
      setRegPassword("");
    } catch (err) {
      setError(err?.message || "Google sign-up failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteGoogleProfile = async (e) => {
    e.preventDefault();
    clearMessages();
    if (
      !regName.trim() ||
      !regInstitution.trim() ||
      !regClassSection.trim() ||
      !regPhone.trim() ||
      regPassword.length < 6
    ) {
      setError(
        "নাম, প্রতিষ্ঠান, শ্রেণি/সেকশন, মোবাইল এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।",
      );
      return;
    }
    setLoading(true);
    try {
      let uObj = pendingGoogleUser || auth.currentUser;
      if (!uObj || !uObj.email) {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        const res = await signInWithPopup(auth, provider);
        uObj = res.user;
      }
      const em = String(uObj?.email || "")
        .trim()
        .toLowerCase();
      if (em === FIXED_ADMIN_EMAIL) {
        await ensureUnifiedUserDoc(uObj);
        navigate("/admin/quizzes");
        return;
      }
      const snap = await getDoc(doc(db, "users", uObj.uid)).catch(() => null);
      const existingData = snap && snap.exists() ? snap.data() : {};
      const hasPassProv = (uObj.providerData || []).some(
        (p) => p.providerId === "password",
      );
      if (
        snap &&
        snap.exists() &&
        (existingData.passwordSetupCompleted === true ||
          hasPassProv ||
          Boolean(existingData.institution && existingData.phone))
      ) {
        const existingRoll =
          existingData.rollNumber || existingData.registrationNumber || "";
        await signOut(auth).catch(() => {});
        setPendingGoogleUser(null);
        setActiveTab("user");
        if (existingRoll) setIdentifier(existingRoll);
        setError(
          existingRoll
            ? `You have already registered. Please log in with your Roll (${existingRoll}) and Password.`
            : "You have already registered. Please go to the Login page and log in.",
        );
        return;
      }

      if (uObj?.email) {
        try {
          const cred = EmailAuthProvider.credential(uObj.email, regPassword);
          await linkWithCredential(uObj, cred);
        } catch {}
      }
      await updateProfile(uObj, { displayName: regName.trim() }).catch(
        () => {},
      );
      const roll = await ensureUnifiedUserDoc(uObj, {
        name: regName.trim(),
        institution: regInstitution.trim(),
        class: regClassSection.trim(),
        studentClass: regClassSection.trim(),
        targetClass: regClassSection.trim(),
        activeCourseScope: regClassSection.trim(),
        section: regClassSection.trim(),
        phone: regPhone.trim(),
        passwordSetupCompleted: true,
      });
      try {
        localStorage.setItem("mp_active_course_scope", regClassSection.trim());
        if (roll) localStorage.setItem("mp_saved_roll_id", roll);
      } catch {}
      setGeneratedAutoRoll(roll);
      setInfoMsg(`✓ সফলভাবে অ্যাকাউন্ট তৈরি হয়েছে! আপনার রোল নম্বর: ${roll}`);
      setTimeout(() => {
        let dest = "/";
        try {
          const r = localStorage.getItem("mp_post_login_redirect");
          if (r) {
            dest = r;
            localStorage.removeItem("mp_post_login_redirect");
          }
        } catch {}
        navigate(dest);
      }, 1100);
    } catch (err) {
      setError(err?.message || "Gmail যুক্ত বা রেজিস্ট্রেশন সেভ করতে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };
  const lookupRealEmailForRoll = async (rawId) => {
    const normRoll = normalizeRollNumber(rawId);
    let loginEmail = "";
    const rollSnap = await getDoc(doc(db, "roll_lookup", normRoll)).catch(
      () => null,
    );
    if (rollSnap && rollSnap.exists()) {
      const rd = rollSnap.data();
      loginEmail =
        rd.email && !String(rd.email).endsWith(".local")
          ? rd.email
          : rd.authLoginEmail || "";
    }
    if (!loginEmail || String(loginEmail).toLowerCase().endsWith(".local")) {
      const qU = query(
        collection(db, "users"),
        where("rollNumber", "==", normRoll),
      );
      const sU = await getDocs(qU).catch(() => ({ forEach: () => {} }));
      sU.forEach((d) => {
        const ud = d.data();
        if (ud.email && !String(ud.email).toLowerCase().endsWith(".local"))
          loginEmail = ud.email;
      });
    }
    if (!loginEmail || String(loginEmail).toLowerCase().endsWith(".local"))
      return { normRoll, loginEmail: "" };
    return { normRoll, loginEmail: loginEmail.trim().toLowerCase() };
  };

  const [foundRollInfo, setFoundRollInfo] = useState(null);

  const handleFindRoll = async (rawQuery) => {
    setError("");
    setInfoMsg("");
    setRollToast("");
    setSmsHref("");
    setFoundRollInfo(null);
    const raw = String(rawQuery || "").trim();
    if (!raw) {
      setError("অনুগ্রহ করে আপনার মোবাইল নম্বর বা Gmail লিখুন।");
      return;
    }
    setLoading(true);
    try {
      let foundRoll = "";
      let foundPhone = "";
      let foundName = "";
      const rlSnap = await getDocs(collection(db, "roll_lookup")).catch(() => ({
        forEach: () => {},
      }));
      if (raw.includes("@")) {
        const em = raw.toLowerCase();
        rlSnap.forEach((docItem) => {
          if (foundRoll) return;
          const rd = docItem.data() || {};
          if (rd.deleted || !rd.roll) return;
          const rEm = String(rd.email || rd.authLoginEmail || "")
            .trim()
            .toLowerCase();
          if (rEm && rEm === em) {
            foundRoll = rd.roll || docItem.id || "";
            foundPhone = rd.phone || rd.mobile || "";
            foundName = rd.name || rd.fullName || "";
          }
        });
      } else {
        const digits = raw.replace(/\D/g, "").slice(-11);
        const normBd =
          digits.length === 10 && digits.startsWith("1")
            ? "0" + digits
            : digits;
        rlSnap.forEach((docItem) => {
          if (foundRoll) return;
          const rd = docItem.data() || {};
          if (rd.deleted || !rd.roll) return;
          const pDigits = String(rd.phone || rd.mobile || "")
            .replace(/\D/g, "")
            .slice(-11);
          const pNorm =
            pDigits.length === 10 && pDigits.startsWith("1")
              ? "0" + pDigits
              : pDigits;
          if (normBd && pNorm && pNorm === normBd) {
            foundRoll = rd.roll || docItem.id || "";
            foundPhone = normBd;
            foundName = rd.name || rd.fullName || "";
          }
        });
      }
      if (!foundRoll) {
        throw new Error(
          "You don't have any account! Please create an account (নতুন অ্যাকাউন্ট তৈরি করুন)।",
        );
      }
      const norm = normalizeRollNumber(foundRoll);
      setIdentifier(norm);
      setFoundRollInfo({ roll: norm, name: foundName, phone: foundPhone });
      if (foundPhone) {
        setSmsHref(
          `sms:${foundPhone}?body=${encodeURIComponent("MedhaPulse Roll/Reg: " + norm)}`,
        );
      }
      setInfoMsg(`🎓 পাওয়া গেছে! আপনার রোল/রেজিস্ট্রেশন নম্বর: ${norm}`);
      setRollToast(`🎓 আপনার রোল/রেজিস্ট্রেশন নম্বর: ${norm}`);
      setTimeout(() => setRollToast(""), 10000);
    } catch (err) {
      setError(
        err?.message ||
          "You don't have any account! Please create an account (নতুন অ্যাকাউন্ট তৈরি করুন)।",
      );
    } finally {
      setLoading(false);
    }
  };
  const handleForgotPassword = async (rawIdentifier) => {
    setError("");
    setInfoMsg("");
    setResetTargetUser(null);
    const rawId = String(rawIdentifier || identifier || "").trim();
    if (!rawId || rawId.toLowerCase() === "admin") {
      setError("প্রথমে আপনার রোল / রেজিস্ট্রেশন নম্বর লিখুন।");
      return;
    }
    setLoading(true);
    try {
      const { normRoll, loginEmail } = await lookupRealEmailForRoll(rawId);
      if (!loginEmail) {
        setError(
          "You don't have any account! Please create an account (নতুন অ্যাকাউন্ট তৈরি করুন)।",
        );
        return;
      }
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      provider.setCustomParameters({ login_hint: loginEmail });
      const res = await signInWithPopup(auth, provider);
      const qDelPop = await getDoc(
        doc(db, "deletedAuthQueue", res.user.uid),
      ).catch(() => null);
      if (qDelPop && qDelPop.exists()) {
        await deleteDoc(doc(db, "deletedAuthQueue", res.user.uid)).catch(
          () => {},
        );
        await deleteUser(res.user).catch(async () => {
          await signOut(auth).catch(() => {});
        });
        setError(
          "আপনার আগের অ্যাকাউন্টটি অ্যাডমিন কর্তৃক ডিলিট করা হয়েছে। এখন নতুন করে অ্যাকাউন্ট তৈরি করতে পারবেন।",
        );
        return;
      }
      const signedEmail = String(res?.user?.email || "")
        .trim()
        .toLowerCase();
      const addInfo = getAdditionalUserInfo(res);
      const uDocCheck = await getDoc(doc(db, "users", res.user.uid)).catch(
        () => null,
      );
      if (addInfo?.isNewUser || !uDocCheck || !uDocCheck.exists()) {
        await deleteDoc(doc(db, "roll_lookup", normRoll)).catch(() => {});
        await deleteUser(res.user).catch(async () => {
          await signOut(auth).catch(() => {});
        });
        setError(
          "এই অ্যাকাউন্টটি ডিলিট করা হয়েছে বা নিবন্ধিত নয়। নতুন করে Create Account করুন।",
        );
        return;
      }
      if (signedEmail === loginEmail.toLowerCase()) {
        setResetTargetUser(res.user);
        setResetRollLabel(normRoll);
        setInfoMsg(
          `✓ Gmail যাচাই সফল (${signedEmail})! নিচে সরাসরি নতুন পাসওয়ার্ড সেট করুন।`,
        );
        return;
      }
      await sendPasswordResetEmail(auth, loginEmail);
      setInfoMsg(`পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে: ${loginEmail}`);
    } catch {
      try {
        const { loginEmail } = await lookupRealEmailForRoll(rawId);
        if (loginEmail) {
          await sendPasswordResetEmail(auth, loginEmail);
          setInfoMsg(`পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে: ${loginEmail}`);
        } else {
          setError(
            "You don't have any account! Please create an account (নতুন অ্যাকাউন্ট তৈরি করুন)।",
          );
        }
      } catch {
        setError("পাসওয়ার্ড রিসেট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e, overrideId, overridePass) => {
    if (e && e.preventDefault) e.preventDefault();
    setError("");
    setInfoMsg("");
    const rawId = String(overrideId ?? identifier ?? "").trim();
    const rawPass = String(overridePass ?? password ?? "");
    if (!rawId || !rawPass) {
      setError("রোল নম্বর এবং পাসওয়ার্ড দিন।");
      return;
    }
    setLoading(true);
    try {
      const { normRoll, loginEmail } = rawId.includes("@")
        ? { normRoll: "", loginEmail: rawId.toLowerCase() }
        : await lookupRealEmailForRoll(rawId);
      if (!loginEmail) throw new Error("Roll not found");
      const userCred = await signInWithEmailAndPassword(
        auth,
        loginEmail,
        rawPass,
      );
      const finalRoll = await ensureUnifiedUserDoc(userCred.user);
      const isAdm =
        loginEmail.toLowerCase() === FIXED_ADMIN_EMAIL ||
        loginEmail.toLowerCase() === "codeschool.bd23@gmail.com";
      try {
        localStorage.setItem("mp_saved_roll_id", finalRoll || normRoll);
      } catch {}
      if (isAdm) {
        navigate("/admin/quizzes");
        return;
      }
      let dest = "/";
      try {
        const r = localStorage.getItem("mp_post_login_redirect");
        if (r) {
          dest = r;
          localStorage.removeItem("mp_post_login_redirect");
        }
      } catch {}
      navigate(dest);
    } catch {
      setError("রোল/রেজিস্ট্রেশন নম্বর বা পাসওয়ার্ড সঠিক নয়।");
    } finally {
      setLoading(false);
    }
  };
  const [activeTab, setActiveTab] = useState("user");
  const handleDirectPasswordSave = async (
    newPass,
    confirmPass,
    customRollInput,
  ) => {
    clearMessages();
    if (!newPass || newPass.length < 6) {
      setError("কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।");
      return;
    }
    if (newPass !== confirmPass) {
      setError("দুটি পাসওয়ার্ড এক হয়নি। আবার দেখুন।");
      return;
    }
    setLoading(true);
    try {
      const uObj = resetTargetUser || auth.currentUser;
      try {
        await updatePassword(uObj, newPass);
      } catch {
        const cred = EmailAuthProvider.credential(uObj.email, newPass);
        await linkWithCredential(uObj, cred);
      }
      const isAdm =
        String(uObj?.email || "")
          .trim()
          .toLowerCase() === FIXED_ADMIN_EMAIL;
      const cleanCustomRoll = customRollInput
        ? normalizeRollNumber(customRollInput)
        : "";
      const finalRoll = await ensureUnifiedUserDoc(uObj, {
        ...(cleanCustomRoll
          ? {
              rollNumber: cleanCustomRoll,
              registrationNumber: cleanCustomRoll,
              roll: cleanCustomRoll,
            }
          : {}),
        passwordSetupCompleted: true,
        ...(isAdm ? { adminPasswordSet: true } : {}),
      });
      if (isAdm && finalRoll) {
        try {
          localStorage.setItem("mp_saved_admin_roll", finalRoll);
        } catch {}
      }
      setResetTargetUser(null);
      setInfoMsg(
        isAdm
          ? `✓ সফল! আপনার অ্যাডমিন রোল: ${finalRoll} এবং নতুন পাসওয়ার্ড সেট হয়েছে। এখন লগইন করুন।`
          : `✓ নতুন পাসওয়ার্ড সফলভাবে সেট হয়েছে! এখন লগইন করুন।`,
      );
    } catch (err) {
      setError(err?.message || "পাসওয়ার্ড আপডেট ব্যর্থ হয়েছে।");
    } finally {
      setLoading(false);
    }
  };
  const handleAdminForgotPassword = async (rawAdminId) => {
    setError("");
    setInfoMsg("");
    setResetTargetUser(null);
    const idTrim = String(rawAdminId || "").trim();
    if (!idTrim) {
      setError("প্রথমে আপনার অ্যাডমিন রোল নম্বর লিখুন।");
      return;
    }
    const looked = idTrim.includes("@")
      ? { normRoll: "", loginEmail: idTrim.toLowerCase() }
      : await lookupRealEmailForRoll(idTrim);
    const targetEmail = looked.loginEmail;
    if (!targetEmail || targetEmail.toLowerCase() !== FIXED_ADMIN_EMAIL) {
      setError("সঠিক অ্যাডমিন রোল নম্বর দিন।");
      return;
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ login_hint: targetEmail });
      const res = await signInWithPopup(auth, provider);
      const qDelPop = await getDoc(
        doc(db, "deletedAuthQueue", res.user.uid),
      ).catch(() => null);
      if (qDelPop && qDelPop.exists()) {
        await deleteDoc(doc(db, "deletedAuthQueue", res.user.uid)).catch(
          () => {},
        );
        await deleteUser(res.user).catch(async () => {
          await signOut(auth).catch(() => {});
        });
        setError(
          "আপনার আগের অ্যাকাউন্টটি অ্যাডমিন কর্তৃক ডিলিট করা হয়েছে। এখন নতুন করে অ্যাকাউন্ট তৈরি করতে পারবেন।",
        );
        return;
      }
      const signedEmail = String(res?.user?.email || "")
        .trim()
        .toLowerCase();
      const addInfo = getAdditionalUserInfo(res);
      const uDocCheck = await getDoc(doc(db, "users", res.user.uid)).catch(
        () => null,
      );
      if (addInfo?.isNewUser || !uDocCheck || !uDocCheck.exists()) {
        await deleteDoc(doc(db, "roll_lookup", normRoll)).catch(() => {});
        await deleteUser(res.user).catch(async () => {
          await signOut(auth).catch(() => {});
        });
        setError(
          "এই অ্যাকাউন্টটি ডিলিট করা হয়েছে বা নিবন্ধিত নয়। নতুন করে Create Account করুন।",
        );
        return;
      }
      if (signedEmail === targetEmail.toLowerCase()) {
        const aRoll = await ensureUnifiedUserDoc(res.user);
        setResetTargetUser(res.user);
        setResetRollLabel(aRoll || looked.normRoll || targetEmail);
        setInfoMsg(
          `✓ Admin Gmail যাচাই সফল! নিচে নতুন অ্যাডমিন রোল ও পাসওয়ার্ড সেট করুন।`,
        );
        return;
      }
      await sendPasswordResetEmail(auth, targetEmail);
      setInfoMsg(`অ্যাডমিন পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে: ${targetEmail}`);
    } catch {
      try {
        await sendPasswordResetEmail(auth, targetEmail);
        setInfoMsg(`অ্যাডমিন পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে: ${targetEmail}`);
      } catch {
        setError("অ্যাডমিন পাসওয়ার্ড রিসেট করতে সমস্যা হয়েছে।");
      }
    } finally {
      setLoading(false);
    }
  };
  const handleUserSubmit = (rawId, userPass) => {
    setIdentifier(rawId);
    setPassword(userPass);
    handleLoginSubmit(null, rawId, userPass);
  };
  const handleAdminSubmit = (aId, aPass) => {
    setIdentifier(aId);
    setPassword(aPass);
    handleLoginSubmit(null, aId, aPass);
  };
  const clearMessages = () => {
    setError("");
    setInfoMsg("");
  };
  return (
    <div className="bg-base-200 flex min-h-screen items-center justify-center px-3 py-8">
      {rollToast && (
        <div className="toast toast-top toast-center z-[9999] mt-4">
          <div
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="flex items-center gap-2 rounded-2xl border-2 border-amber-400 px-5 py-3 text-sm font-bold text-white shadow-2xl"
          >
            <span className="badge badge-warning badge-sm font-bold">
              FOUND
            </span>
            <span>{rollToast}</span>
          </div>
        </div>
      )}
      <div className="card bg-base-100 border-primary/20 w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl">
        <div
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="flex flex-col items-center px-6 py-5 text-center text-white"
        >
          <MedhaPulseLogo />
          <p className="mt-1.5 text-xs font-bold text-amber-200">
            {activeTab === "admin"
              ? "অ্যাডমিন প্যানেল লগইন"
              : activeTab === "register"
                ? "নতুন শিক্ষার্থী অ্যাকাউন্ট তৈরি করুন"
                : "রোল / রেজিস্ট্রেশন নম্বর ও পাসওয়ার্ড দিয়ে লগইন করুন"}
          </p>
        </div>
        <LoginForm
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          clearMessages={clearMessages}
          error={error}
          infoMsg={infoMsg}
          identifier={identifier}
          setIdentifier={setIdentifier}
          loading={loading}
          smsHref={smsHref}
          onUserSubmit={handleUserSubmit}
          onAdminSubmit={handleAdminSubmit}
          onAdminForgotPassword={handleAdminForgotPassword}
          onFindAdminRoll={handleFindRoll}
          foundRollInfo={foundRollInfo}
          onFindRoll={handleFindRoll}
          foundRollInfo={foundRollInfo}
          onForgotPassword={handleForgotPassword}
          resetTargetUser={resetTargetUser}
          resetRollLabel={resetRollLabel}
          onDirectPasswordSave={handleDirectPasswordSave}
          resetRollLabel={resetRollLabel}
          onCancelReset={() => setResetTargetUser(null)}
          onGoogleStart={handleGoogleStart}
          onGoogleAdmin={handleGoogleStart}
          pendingGoogleUser={pendingGoogleUser}
          setPendingGoogleUser={setPendingGoogleUser}
          generatedAutoRoll={generatedAutoRoll}
          regName={regName}
          setRegName={setRegName}
          regInstitution={regInstitution}
          setRegInstitution={setRegInstitution}
          regClassSection={regClassSection}
          setRegClassSection={setRegClassSection}
          regPhone={regPhone}
          setRegPhone={setRegPhone}
          regPassword={regPassword}
          setRegPassword={setRegPassword}
          onCompleteRegistration={handleCompleteGoogleProfile}
        />
      </div>
    </div>
  );
}
