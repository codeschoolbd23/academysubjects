import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  EmailAuthProvider,
  linkWithCredential,
  updateProfile,
  sendPasswordResetEmail,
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
      return localStorage.getItem("mp_saved_roll_id") || "";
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

  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [generatedAutoRoll, setGeneratedAutoRoll] = useState("");
  const [regName, setRegName] = useState("");
  const [regInstitution, setRegInstitution] = useState("");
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

    const payload = {
      ...merged,
      uid,
      name: finalName,
      fullName: finalName,
      institution: finalInst,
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
        { roll: assignedRoll, authLoginEmail: realEmail, uid },
        { merge: true },
      ).catch(() => {});
      try {
        localStorage.setItem(`mp_roll_email_${assignedRoll}`, realEmail);
        if (!isAdminUser)
          localStorage.setItem("mp_saved_roll_id", assignedRoll);
      } catch {}
    }
    return assignedRoll;
  };
  useEffect(() => {
    return onAuthStateChanged(auth, async (uState) => {
      if (!uState || !uState.email || uState.email.endsWith(".local")) return;
      if (uState.email.toLowerCase() === FIXED_ADMIN_EMAIL.toLowerCase())
        return;
      const roll = await ensureUnifiedUserDoc(uState);
      const snap = await getDoc(doc(db, "users", uState.uid)).catch(() => null);
      const d = snap && snap.exists() ? snap.data() : {};
      if (d.passwordSetupCompleted !== true || !d.institution || !d.phone) {
        setGeneratedAutoRoll(roll || d.rollNumber || "");
        navigate("/home");
        return;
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
      const res = await signInWithPopup(auth, provider);
      // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
      await ensureUnifiedUserDoc(res.user);
      const em = String(res?.user?.email || "").toLowerCase();
      if (em === FIXED_ADMIN_EMAIL) {
        await ensureUnifiedUserDoc(res.user);

        navigate("/admin/quizzes");
        return;
      }
      const autoRoll = await ensureUnifiedUserDoc(res.user);
      const snap = await getDoc(doc(db, "users", res.user.uid)).catch(
        () => null,
      );
      const data = snap && snap.exists() ? snap.data() : {};
      if (
        data.passwordSetupCompleted === true &&
        data.institution &&
        data.phone
      ) {
        (() => {
          let dest = "/home";
          try {
            const r = localStorage.getItem("mp_post_login_redirect");
            if (r) {
              dest = r;
              localStorage.removeItem("mp_post_login_redirect");
            }
          } catch {}
          navigate(dest);
        })();
        return;
      }
      setGeneratedAutoRoll(autoRoll || data.rollNumber || "");
      setIsRegister(true);
      navigate("/home");
      return;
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
    setError("");
    if (
      !regName.trim() ||
      !regInstitution.trim() ||
      !regPhone.trim() ||
      regPassword.length < 6
    ) {
      setError(u("নাম, প্রতিষ্ঠান, মোবাইল এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।"));
      return;
    }
    setLoading(true);
    try {
      const uObj = pendingGoogleUser || auth.currentUser;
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
        phone: regPhone.trim(),
        passwordSetupCompleted: true,
      });
      setInfoMsg(
        `${u("সফলভাবে অ্যাকাউন্ট তৈরি হয়েছে! আপনার রোল নম্বর:")} ${roll}`,
      );
      setTimeout(
        () =>
          (() => {
            let dest = "/home";
            try {
              const r = localStorage.getItem("mp_post_login_redirect");
              if (r) {
                dest = r;
                localStorage.removeItem("mp_post_login_redirect");
              }
            } catch {}
            navigate(dest);
          })(),
        900,
      );
    } catch (err) {
      setError(err?.message || "Failed to save registration.");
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

  const handleFindRoll = async () => {
    setError("");
    setRollToast("");
    setSmsHref("");
    const raw = String(findRollQuery || "").trim();
    if (!raw) return;
    setLoading(true);
    try {
      let foundRoll = "";
      let foundPhone = "";
      if (raw.includes("@")) {
        const em = raw.toLowerCase();
        const sU = await getDocs(
          query(collection(db, "users"), where("email", "==", em)),
        ).catch(() => ({ forEach: () => {} }));
        sU.forEach((docItem) => {
          const ud = docItem.data();
          if (!foundRoll) {
            foundRoll = ud.rollNumber || ud.registrationNumber || ud.roll || "";
            foundPhone = ud.phone || ud.mobile || "";
          }
        });
      } else {
        const digits = raw.replace(/\D/g, "").slice(-11);
        const normBd =
          digits.length === 10 && digits.startsWith("1")
            ? "0" + digits
            : digits;
        const sU = await getDocs(
          query(collection(db, "users"), where("phone", "==", normBd)),
        ).catch(() => ({ forEach: () => {} }));
        sU.forEach((docItem) => {
          const ud = docItem.data();
          if (!foundRoll) {
            foundRoll = ud.rollNumber || ud.registrationNumber || ud.roll || "";
            foundPhone = normBd;
          }
        });
      }
      if (!foundRoll) {
        throw new Error("এই Gmail বা মোবাইল নম্বরে কোনো রোল পাওয়া যায়নি।");
      }
      const norm = normalizeRollNumber(foundRoll);
      setIdentifier(norm);
      if (foundPhone) {
        setSmsHref(
          `sms:${foundPhone}?body=${encodeURIComponent("MedhaPulse Roll/Reg: " + norm)}`,
        );
      }
      setRollToast(`🎓 আপনার রোল/রেজিস্ট্রেশন নম্বর: ${norm}`);
      setTimeout(() => setRollToast(""), 9000);
    } catch (err) {
      setError(err?.message || "রোল নম্বর খুঁজে পাওয়া যায়নি।");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfoMsg("");
    const rawId = identifier.trim();
    if (!rawId || rawId.toLowerCase() === "admin") {
      setError("প্রথমে আপনার রোল / রেজিস্ট্রেশন নম্বর লিখুন।");
      return;
    }
    setLoading(true);
    try {
      const { loginEmail } = await lookupRealEmailForRoll(rawId);
      if (!loginEmail) throw new Error("No Gmail");
      await sendPasswordResetEmail(auth, loginEmail);
      setInfoMsg(`পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে: ${loginEmail}`);
    } catch {
      setError("এই রোল নম্বরের সাথে কোনো Gmail যুক্ত নেই।");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    const rawId = identifier.trim();
    if (!rawId || !password) return;
    setLoading(true);
    try {
      if (rawId.toLowerCase() === "admin") {
        const cred = await signInWithEmailAndPassword(
          auth,
          FIXED_ADMIN_EMAIL,
          password,
        );
        await ensureUnifiedUserDoc(cred.user);
        navigate("/admin/quizzes");
        return;
      }
      const { normRoll, loginEmail } = await lookupRealEmailForRoll(rawId);
      if (!loginEmail) throw new Error("Roll not found");
      const userCred = await signInWithEmailAndPassword(
        auth,
        loginEmail,
        password,
      );
      await ensureUnifiedUserDoc(userCred.user);
      try {
        localStorage.setItem("mp_saved_roll_id", normRoll);
      } catch {}
      let dest = "/home";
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
  return (
    <div className="bg-base-200 flex min-h-screen items-center justify-center px-3 py-8">
      {rollToast && (
        <div className="toast toast-top toast-center z-[9999] mt-4">
          <div
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="flex items-center gap-2.5 rounded-2xl border-2 border-amber-400 px-5 py-3 text-sm font-semibold text-white shadow-2xl"
          >
            <span className="badge badge-warning badge-sm text-neutral font-semibold">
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
            {isRegister
              ? u("নতুন শিক্ষার্থী অ্যাকাউন্ট তৈরি করুন")
              : u("রোল / রেজিস্ট্রেশন নম্বর ও পাসওয়ার্ড দিয়ে লগইন করুন")}
          </p>
        </div>

        <div className="p-6">
          <div className="tabs tabs-boxed bg-base-200 mb-5 grid grid-cols-2 rounded-2xl p-1">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false);
                setPendingGoogleUser(null);
                setError("");
                setInfoMsg("");
              }}
              className={`tab rounded-xl text-xs font-semibold ${!isRegister ? "tab-active !bg-primary !text-white" : ""}`}
            >
              {u("লগইন (Login)")}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true);
                setError("");
                setInfoMsg("");
              }}
              className={`tab rounded-xl text-xs font-semibold ${isRegister ? "tab-active !bg-primary !text-white" : ""}`}
            >
              {u("অ্যাকাউন্ট তৈরি (Sign Up)")}
            </button>
          </div>

          {error && (
            <div className="alert alert-error mb-4 rounded-2xl py-2.5 text-xs font-semibold text-white">
              {error}
            </div>
          )}
          {infoMsg && (
            <div className="alert alert-success mb-4 rounded-2xl py-2.5 text-xs font-semibold text-white">
              {infoMsg}
            </div>
          )}

          {!isRegister ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="text-primary text-xs font-semibold">
                    রোল / রেজিস্ট্রেশন নম্বর
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFindRoll((v) => !v);
                      setError("");
                    }}
                    className="badge badge-sm cursor-pointer border-amber-400/80 bg-gradient-to-r from-[#090d3a] via-[#3b0764] to-[#86198f] px-2.5 py-2.5 text-[11px] font-semibold text-amber-200 shadow-sm hover:scale-[1.03]"
                  >
                    রোল/রেজিস্ট্রেশন ভুলে গেছেন?
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="MP-262153"
                  className="input input-bordered border-primary/25 w-full rounded-2xl font-bold focus:border-amber-400"
                />

                {showFindRoll && (
                  <div
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(9,13,58,0.06) 0%, rgba(134,25,143,0.09) 100%)",
                    }}
                    className="mt-2.5 space-y-2 rounded-2xl border-2 border-amber-400/70 p-3 shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-primary flex items-center gap-1.5 text-xs font-semibold">
                        <span className="badge badge-warning badge-xs font-semibold">
                          SMART
                        </span>
                        <span>মোবাইল বা Gmail দিন</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowFindRoll(false)}
                        className="btn btn-ghost btn-xs btn-circle text-xs font-semibold"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={findRollQuery}
                        onChange={(e) => setFindRollQuery(e.target.value)}
                        placeholder="01XXXXXXXXX / example@gmail.com"
                        className="input input-xs sm:input-sm input-bordered border-primary/30 bg-base-100 flex-1 rounded-xl font-bold"
                      />
                      <button
                        type="button"
                        disabled={loading}
                        onClick={handleFindRoll}
                        style={{
                          background:
                            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }}
                        className="btn btn-xs sm:btn-sm rounded-xl border border-amber-400/80 px-3.5 font-semibold text-white shadow"
                      >
                        খুঁজুন
                      </button>
                    </div>
                    {smsHref && (
                      <a
                        href={smsHref}
                        className="btn btn-xs btn-success w-full rounded-xl font-semibold text-white shadow-sm"
                      >
                        📲 মোবাইলে SMS পাঠান
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="text-primary text-xs font-semibold">
                    পাসওয়ার্ড
                  </label>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleForgotPassword}
                    className="text-primary text-xs font-semibold hover:underline"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="লোড হচ্ছে..."
                    className="input input-bordered border-primary/25 w-full rounded-2xl pr-14 font-bold focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="btn btn-xs btn-ghost absolute top-1/2 right-2 -translate-y-1/2 font-semibold"
                  >
                    {showPass ? u("লুকান") : u("দেখুন")}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  background:
                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn w-full rounded-full border-2 border-amber-400/80 font-semibold text-white shadow-lg"
              >
                {loading ? u("যাচাই হচ্ছে...") : u("লগইন করুন")}
              </button>
              <div className="divider my-1 text-[11px] font-bold opacity-60">
                অথবা
              </div>
              <button
                type="button"
                onClick={handleGoogleStart}
                disabled={loading}
                className="btn btn-outline border-primary/30 hover:bg-primary h-11 w-full rounded-full text-xs font-semibold shadow-xs hover:text-white"
              >
                <span className="text-base font-semibold text-rose-500">G</span>
                <span>Google দিয়ে সাইন-ইন / অ্যাকাউন্ট তৈরি করুন</span>
              </button>
            </form>
          ) : false && pendingGoogleUser ? (
            <form onSubmit={handleCompleteGoogleProfile} className="space-y-3">
              <div className="badge badge-success badge-sm w-full py-3 font-semibold text-white">
                {u("✓ Google যুক্ত হয়েছে:")} {pendingGoogleUser.email}
              </div>
              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  {u("শিক্ষার্থীর পূর্ণ নাম *")}
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder={u("আপনার পূর্ণ নাম")}
                  className="input input-sm input-bordered border-primary/25 w-full rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  {u("শিক্ষাপ্রতিষ্ঠানের নাম *")}
                </label>
                <input
                  type="text"
                  required
                  value={regInstitution}
                  onChange={(e) => setRegInstitution(e.target.value)}
                  placeholder={u("স্কুল / কলেজ / বিশ্ববিদ্যালয়ের নাম")}
                  className="input input-sm input-bordered border-primary/25 w-full rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  {u("মোবাইল নম্বর *")}
                </label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="input input-sm input-bordered border-primary/25 w-full rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  {u("পাসওয়ার্ড সেট করুন (কমপক্ষে ৬ অক্ষর) *")}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••"
                  className="input input-sm input-bordered border-primary/25 w-full rounded-xl font-bold"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{
                  background:
                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn btn-sm w-full rounded-full border-2 border-amber-400/80 font-semibold text-white shadow-lg"
              >
                {loading ? u("সেভ হচ্ছে...") : u("রেজিস্ট্রেশন সম্পূর্ণ করুন")}
              </button>
            </form>
          ) : (
            <div className="space-y-4 text-center">
              <div className="bg-base-200/70 border-primary/15 rounded-2xl border p-4 text-xs leading-relaxed font-bold">
                {u(
                  "প্রথমে Google দিয়ে যুক্ত হন। এরপর আপনার নাম, শিক্ষাপ্রতিষ্ঠান, মোবাইল ও পাসওয়ার্ড দিয়ে রেজিস্ট্রেশন সম্পূর্ণ করুন।",
                )}
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleStart}
                className="btn btn-outline border-primary/30 hover:bg-primary w-full rounded-full font-semibold hover:text-white"
              >
                <span className="text-base font-semibold text-amber-500">
                  G
                </span>
                <span>
                  {loading
                    ? u("যুক্ত হচ্ছে...")
                    : u("Google দিয়ে অ্যাকাউন্ট তৈরি করুন")}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
