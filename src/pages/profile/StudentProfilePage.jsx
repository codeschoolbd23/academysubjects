import {
  PORTAL_SECTIONS,
  subjectMatchesSection,
} from "../../constants/portalSections";
import {
  buildStudentDisplayCourses,
  resolveCourseRouteAndPermissions,
} from "../../utils/courseAccessHelper";
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, sendPasswordResetEmail } from "firebase/auth";
import {
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDoc,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import { CLASS_OPTIONS } from "../../utils/classes";
import Footer from "../../components/shared/Footer";
import PremiumPaymentModal from "../../features/modals/PremiumPaymentModal";
import SmartMessageModal from "../../features/chat/SmartMessageModal";

const normalizeBdPhone = (raw = "") => {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("8801") && digits.length === 13)
    return "0" + digits.slice(2);
  if (digits.startsWith("1") && digits.length === 10) return "0" + digits;
  return digits;
};

const isValidBdPhone = (raw = "") =>
  /^01[3-9]\d{8}$/.test(normalizeBdPhone(raw));

export default function StudentProfilePage() {
  const [user, setUser] = useState(() => auth.currentUser);
  const [name, setName] = useState(() => auth.currentUser?.displayName || "");
  const [studentClass, setStudentClass] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [institution, setInstitution] = useState("");
  const [studyVersion, setStudyVersion] = useState("bn");
  const [phone, setPhone] = useState(() => auth.currentUser?.phoneNumber || "");
  const [phoneError, setPhoneError] = useState("");
  const [rollPassInput, setRollPassInput] = useState("");
  const [showRollPass, setShowRollPass] = useState(false);
  const [rollPassSaving, setRollPassSaving] = useState(false);
  const [rollPassMsg, setRollPassMsg] = useState("");

  const handleSetRollLoginPassword = async (e) => {
    e.preventDefault();
    setRollPassMsg("");
    const cleanPass = String(rollPassInput || "").trim();
    if (cleanPass.length < 6) {
      setRollPassMsg("❌ পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (!user) return;
    setRollPassSaving(true);
    try {
      const rawRoll = String(
        profile?.registrationNumber || profile?.rollNumber || rollNumber || "",
      )
        .trim()
        .toUpperCase();
      const finalRoll = rawRoll
        ? rawRoll.startsWith("MP-")
          ? rawRoll
          : `MP-${rawRoll.replace(/^MP-?/, "")}`
        : `MP-${String(new Date().getFullYear()).slice(-2)}${Math.floor(1000 + Math.random() * 9000)}`;

      const realEmail = String(
        user?.email && !user.email.endsWith(".local")
          ? user.email
          : profile?.email || "",
      )
        .trim()
        .toLowerCase();
      if (realEmail && cleanPass) {
        const { EmailAuthProvider, linkWithCredential, updatePassword } =
          await import("firebase/auth");
        try {
          await linkWithCredential(
            user,
            EmailAuthProvider.credential(realEmail, cleanPass),
          );
        } catch {
          await updatePassword(user, cleanPass).catch(() => {});
        }
      }

      await setDoc(
        doc(db, "users", user.uid),
        {
          rollNumber: finalRoll,
          registrationNumber: finalRoll,
          roll: finalRoll,
          email: realEmail,
          hasPasswordSet: true,
          passwordSetupCompleted: true,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      await setDoc(
        doc(db, "roll_lookup", finalRoll),
        {
          rollNumber: finalRoll,
          roll: finalRoll,
          email: realEmail,
          authLoginEmail: realEmail,
          phone: profile?.phone || phone || "",
          name: profile?.name || name || "",
          uid: user.uid,
        },
        { merge: true },
      );

      setRollNumber(finalRoll);
      setRollPassInput("");
      setRollPassMsg(
        `✅ সফল! এখন যেকোনো ডিভাইস থেকে ${finalRoll} এবং এই পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।`,
      );
    } catch (err) {
      setRollPassMsg("❌ " + (err?.message || "Failed to set roll password."));
    } finally {
      setRollPassSaving(false);
    }
  };
  const [isNameLocked, setIsNameLocked] = useState(false);
  const [isClassLocked, setIsClassLocked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [allPlatformSubjects, setAllPlatformSubjects] = useState([]);
  const [profile, setProfile] = useState(null);
  const [activePanel, setActivePanel] = useState("none");
  const location = useLocation();
  const paymentModalOpen = location.pathname === "/profile/payment";
  const [isPremium, setIsPremium] = useState(false);
  const [profileSwState, setProfileSwState] = useState({
    classPermissionRequired: true,
    admissionPermissionRequired: true,
    jobPermissionRequired: true,
  });
  useEffect(() => {
    return onSnapshot(
      doc(db, "portalSettings", "courseAccessSwitches"),
      (snap) => {
        if (snap.exists())
          setProfileSwState((prev) => ({ ...prev, ...snap.data() }));
      },
    );
  }, []);
  const navigate = useNavigate();
  const [selectedCourseFilter, setSelectedCourseFilter] = useState(() => {
    try {
      const raw = localStorage.getItem("mp_active_course_layout");
      if (raw) return JSON.parse(raw)?.title || "";
    } catch {}
    return "";
  });

  const handleSelectAndSyncCourseLayout = async (
    courseTitle,
    shouldNavigate = false,
  ) => {
    if (!courseTitle) return;
    setSelectedCourseFilter(courseTitle);
    const meta = resolveCourseRouteAndPermissions(courseTitle);
    try {
      localStorage.setItem(
        "mp_active_course_layout",
        JSON.stringify({ ...meta, title: courseTitle }),
      );
      if (meta.profileClassLabel) {
        localStorage.setItem(
          "medhapulse_student_class",
          meta.profileClassLabel,
        );
      }
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("mp_course_layout_changed"));
      const uid = auth?.currentUser?.uid;
      if (uid) {
        const nextClassLabel = meta.profileClassLabel || courseTitle;
        if (typeof setStudentClass === "function")
          setStudentClass(nextClassLabel);
        if (typeof setProfile === "function") {
          setProfile((prev) =>
            prev
              ? {
                  ...prev,
                  studentClass: nextClassLabel,
                  activeCourseTitle: courseTitle,
                }
              : prev,
          );
        }
        await updateDoc(doc(db, "users", uid), {
          studentClass: nextClassLabel,
          activeCourseTitle: courseTitle,
        }).catch(() => {});
      }
    } catch {}
    if (shouldNavigate && meta.route) {
      navigate(meta.route);
    }
  };

  const isStrictSubjectAllowedForCourse = (subObj, courseTitle) =>
    doesSubjectMatchCourse(subObj, courseTitle);
  const doesSubjectMatchCourse = (subObj, courseTitle) => {
    if (!courseTitle || courseTitle === "all") return true;
    const raw = String(courseTitle || "").toLowerCase();
    const targetStr = (
      Array.isArray(subObj?.targetClasses)
        ? subObj.targetClasses.join(" ")
        : String(subObj?.targetClass || "")
    ).toLowerCase();

    // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
    const hasAny = (str, words) => words.some((w) => str.includes(w));
    if (hasAny(raw, ["medical", "মেডিকেল"])) {
      return hasAny(targetStr, ["medical", "মেডিকেল"]);
    }
    if (hasAny(raw, ["engineering", "ইঞ্জিনিয়ারিং"])) {
      return hasAny(targetStr, ["engineering", "ইঞ্জিনিয়ারিং"]);
    }
    if (hasAny(raw, ["university", "বিশ্ববিদ্যালয়", "gst"])) {
      return hasAny(targetStr, ["university", "বিশ্ববিদ্যালয়", "gst"]);
    }
    if (hasAny(raw, ["bcs", "বিসিএস"])) {
      return hasAny(targetStr, ["bcs", "বিসিএস"]);
    }
    if (hasAny(raw, ["bank", "ব্যাংক"])) {
      return hasAny(targetStr, ["bank", "ব্যাংক"]);
    }
    if (hasAny(raw, ["ntrca", "নিবন্ধন"])) {
      return hasAny(targetStr, ["ntrca", "নিবন্ধন"]);
    }
    if (hasAny(raw, ["primary", "প্রাইমারি"])) {
      return hasAny(targetStr, ["primary", "প্রাইমারি"]);
    }
    if (hasAny(raw, ["একাদশ", "দ্বাদশ", "hsc"])) {
      return (
        hasAny(targetStr, ["একাদশ", "দ্বাদশ", "hsc"]) &&
        !hasAny(targetStr, [
          "admission",
          "medical",
          "engineering",
          "university",
        ])
      );
    }
    if (hasAny(raw, ["নবম", "দশম", "ssc"])) {
      return hasAny(targetStr, ["নবম", "দশম", "ssc"]);
    }
    if (hasAny(raw, ["অষ্টম", "class 8"])) {
      return hasAny(targetStr, ["অষ্টম", "class 8"]);
    }
    if (hasAny(raw, ["সপ্তম", "class 7"])) {
      return hasAny(targetStr, ["সপ্তম", "class 7"]);
    }
    if (hasAny(raw, ["ষষ্ঠ", "class 6"])) {
      return hasAny(targetStr, ["ষষ্ঠ", "class 6"]);
    }

    return targetStr.includes(raw) || raw.includes(targetStr);
  };

  useEffect(() => {
    let unsubUserDoc = null;

    const applyDocData = (data, currentUser) => {
      if (!data) return;
      const savedName =
        data.name || data.fullName || currentUser?.displayName || "";
      const cls = data.studentClass || "";
      if (savedName) setName(savedName);
      setStudentClass(
        data.studentClass ||
          data.class ||
          data.className ||
          data.targetClass ||
          data.activeCourseScope ||
          data.section ||
          localStorage.getItem("mp_active_course_scope") ||
          "",
      );
      setRollNumber(data.rollNumber || data.roll || "");
      setInstitution(data.institution || data.college || "");
      setStudyVersion(data.version || data.medium || "bn");
      const loadedPhone =
        data.phone || data.mobile || currentUser?.phoneNumber || "";
      setPhone(loadedPhone);
      if (!isValidBdPhone(loadedPhone)) {
        setActivePanel("edit");
      }
      setIsPremium(Boolean(data.isPremium || data.premiumMember));
      setIsNameLocked(Boolean(data.isNameLocked));
      setIsClassLocked(Boolean(data.isClassLocked || cls));
    };

    getDocs(collection(db, "subjects"))
      .then((snap) =>
        setAllPlatformSubjects(
          snap.docs.map((d) => ({ id: d.id, ...d.data() })),
        ),
      )
      .catch(() => {});

    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubUserDoc) unsubUserDoc();
      if (!currentUser) {
        navigate("/login");
        return;
      }
      setUser(currentUser);
      if (currentUser.displayName)
        setName((prev) => prev || currentUser.displayName);

      unsubUserDoc = onSnapshot(
        doc(db, "users", currentUser.uid),
        async (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data());
            applyDocData(docSnap.data(), currentUser);
          } else if (
            currentUser.email &&
            currentUser.email.endsWith("@roll.medhapulse.local")
          ) {
            const aliasRoll = currentUser.email.split("@")[0].toUpperCase();
            const lk = await getDoc(doc(db, "roll_lookup", aliasRoll)).catch(
              () => null,
            );
            const realEmail = lk?.exists() ? lk.data().email : "";
            const qEmail = realEmail
              ? query(collection(db, "users"), where("email", "==", realEmail))
              : query(
                  collection(db, "users"),
                  where("rollNumber", "==", aliasRoll),
                );
            const qSnap = await getDocs(qEmail).catch(() => null);
            if (qSnap && !qSnap.empty) {
              const docFound = qSnap.docs[0];
              setProfile({
                id: docFound.id,
                ...docFound.data(),
                rollNumber: aliasRoll,
              });
            }
          } else if (currentUser.email) {
            try {
              const q = query(
                collection(db, "users"),
                where("email", "==", currentUser.email),
              );
              const qSnap = await getDocs(q);
              if (!qSnap.empty) {
                setProfile(qSnap.docs[0].data());
                applyDocData(qSnap.docs[0].data(), currentUser);
              }
            } catch {}
          }
        },
      );
    });

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
    };
  }, [navigate]);

  useEffect(() => {
    if (!profile) return;
    const list = buildStudentDisplayCourses(profile);
    if (list.length === 0) return;
    const firstTitle = list[0]?.title || "";
    if (!firstTitle) return;
    if (
      !selectedCourseFilter ||
      !list.some((x) => x.title === selectedCourseFilter)
    ) {
      setSelectedCourseFilter(firstTitle);
      try {
        const resolved = resolveCourseRouteAndPermissions(
          firstTitle,
          firstTitle,
        );
        localStorage.setItem(
          "mp_active_course_layout",
          JSON.stringify({
            ...resolved,
            title: firstTitle,
            courseTitle: firstTitle,
          }),
        );
      } catch {}
    }
  }, [profile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setPhoneError("");
    if (!user || !name.trim()) return;

    const cleanPhone = normalizeBdPhone(phone);
    if (!cleanPhone) {
      setPhoneError("মোবাইল নম্বর দেওয়া বাধ্যতামূলক (Required)।");
      return;
    }
    if (!isValidBdPhone(cleanPhone)) {
      setPhoneError(
        "অনুগ্রহ করে সঠিক ১১ ডিজিটের ভ্যালিড বাংলাদেশি মোবাইল নম্বর (013-019) দিন।",
      );
      return;
    }

    setSaving(true);
    try {
      // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
      const [snapPhone, snapMobile] = await Promise.all([
        getDocs(
          query(collection(db, "users"), where("phone", "==", cleanPhone)),
        ),
        getDocs(
          query(collection(db, "users"), where("mobile", "==", cleanPhone)),
        ),
      ]);

      let usedByOther = false;
      snapPhone.forEach((d) => {
        if (d.id !== user.uid) usedByOther = true;
      });
      snapMobile.forEach((d) => {
        if (d.id !== user.uid) usedByOther = true;
      });

      if (usedByOther) {
        setPhoneError(
          "⚠️ এই মোবাইল নম্বরটি ইতিমধ্যে অন্য প্রোফাইলে ব্যবহৃত হয়েছে, অনুগ্রহ করে অন্য একটি নম্বর দিন। (Already used, give another)",
        );
        setSaving(false);
        return;
      }

      const payload = {
        rollNumber: rollNumber.trim(),
        roll: rollNumber.trim(),
        institution: institution.trim(),
        version: studyVersion,
        medium: studyVersion === "en" ? "English Version" : "Bangla Version",
        phone: cleanPhone,
        mobile: cleanPhone,
        isPhoneVerified: true,
        email: user.email || "",
        updatedAt: serverTimestamp(),
      };
      if (!isNameLocked && name.trim()) {
        payload.name = name.trim();
        payload.fullName = name.trim();
        payload.isNameLocked = true;
      }
      if (!isClassLocked && studentClass.trim()) {
        payload.studentClass = studentClass.trim();
        payload.allowedSubjects = [];
        payload.isClassLocked = true;
      }
      await setDoc(doc(db, "users", user.uid), payload, { merge: true });
      setPhone(cleanPhone);
      setActivePanel("none");
      alert("✅ আপনার প্রোফাইল ও ভ্যালিড মোবাইল নম্বর সফলভাবে সেভ হয়েছে!");
    } catch (err) {
      alert("প্রোফাইল সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const [smartMsg, setSmartMsg] = useState({
    open: false,
    title: "",
    message: "",
    email: "",
    type: "success",
  });

  const handlePasswordReset = async () => {
    if (!user?.email) {
      setSmartMsg({
        open: true,
        title: "ইমেইল পাওয়া যায়নি",
        message: "পাসওয়ার্ড রিসেটের জন্য আপনার অ্যাকাউন্টে ইমেইল যুক্ত থাকতে হবে।",
        email: "",
        type: "error",
      });
      return;
    }
    try {
      const targetResetEmail =
        profile?.email && !String(profile.email).endsWith(".local")
          ? profile.email
          : user.email;
      await sendPasswordResetEmail(auth, targetResetEmail, {
        url: window.location.origin + "/auth-action",
        handleCodeInApp: false,
      });
      setSmartMsg({
        open: true,
        title: "পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে",
        message: "আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।",
        email: user.email,
        type: "success",
      });
    } catch (err) {
      setSmartMsg({
        open: true,
        title: "ইমেইল পাঠাতে সমস্যা হয়েছে",
        message: err.message,
        email: "",
        type: "error",
      });
    }
  };

  const quickLinks = [
    {
      icon: "📚",
      title: "পাঠ্যবই ও গাইড বই",
      desc: "সকল শ্রেণির একাডেমিক বই ও গাইড PDF পড়ুন।",
      btn: "বই দেখুন →",
      path: "/books",
      btnClass: "btn-primary",
    },
    {
      icon: "▶️",
      title: "ক্লাস স্মার্ট ক্লাসরুম",
      desc: "YouTube থিয়েটার মোডে রেকর্ডেড ক্লাস ভিডিও দেখুন।",
      btn: "দেখুন →",
      path: "/videos",
      btnClass: "btn-error",
    },
    {
      icon: "📄",
      title: "লেকচার শিট ও PDF",
      desc: "PDF নোটস পড়ুন ও ডাউনলোড করুন।",
      btn: "পড়ুন →",
      path: "/lecture-pdfs",
      btnClass: "btn-secondary",
    },
    {
      icon: "📊",
      title: "কুইজ ফলাফল ও চার্ট",
      desc: "বার চার্ট এবং সঠিক উত্তরসহ উত্তরপত্র দেখুন।",
      btn: "ফলাফল →",
      path: "/results",
      btnClass: "btn-success",
    },
  ];

  const infoItems = [
    {
      icon: "👤",
      label: "পূর্ণ নাম",
      value: name || user?.displayName || "দেওয়া হয়নি",
      upper: true,
    },
    {
      icon: "✉️",
      label: "ইমেইল ঠিকানা",
      value:
        profile?.email && !String(profile.email).endsWith(".local")
          ? profile.email
          : user?.email && !user.email.endsWith(".local")
            ? user.email
            : "Gmail যুক্ত হয়নি",
      upper: false,
    },
    {
      icon: "🏛️",
      label: "কলেজ / শিক্ষাপ্রতিষ্ঠান",
      value: institution || "দেওয়া হয়নি",
      upper: true,
    },
    {
      icon: "📞",
      label: "মোবাইল নম্বর",
      value: phone || "দেওয়া হয়নি",
      upper: false,
    },
  ];

  const showPremiumBanner = Boolean(
    isPremium ||
    profile?.isPremium ||
    profile?.premiumMember ||
    (Array.isArray(profile?.enrolledCourses) &&
      profile.enrolledCourses.length > 0),
  );

  return (
    <div className="bg-base-200/50 flex min-h-screen flex-col font-sans">
      {!paymentModalOpen && (
        <>
          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          {showPremiumBanner && (
            <div
              style={{
                background:
                  "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="w-full overflow-hidden rounded-none border-b-2 border-amber-400 px-4 py-3.5 text-left text-white shadow-md sm:px-6 sm:py-4"
            >
              <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/90 bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-500 text-xl shadow-lg shadow-amber-500/30 transition-transform duration-300 hover:scale-105">
                    <span className="animate-bounce">👑</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="badge badge-warning badge-sm text-neutral font-semibold tracking-wide uppercase shadow-xs">
                        ✨ PREMIUM MEMBER
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/60 bg-emerald-500/25 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-300" />
                        ACTIVE
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm leading-snug font-semibold tracking-tight text-white sm:text-lg">
                      মেধাপালস প্রিমিয়াম মেম্বারশিপ সক্রিয় আছে
                    </h3>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 space-y-3 border-t border-white/15 pt-3">
                {(() => {
                  const activeCourses = buildStudentDisplayCourses(
                    profile || {},
                  );
                  const autoOpenCourses = [
                    ...(!profileSwState.classPermissionRequired
                      ? PORTAL_SECTIONS.class
                      : []),
                    ...(!profileSwState.admissionPermissionRequired
                      ? PORTAL_SECTIONS.admission
                      : []),
                    ...(!profileSwState.jobPermissionRequired
                      ? PORTAL_SECTIONS.job
                      : []),
                  ].map((t) => ({ title: t }));
                  const mergedActiveCourses =
                    activeCourses.length > 0 ? activeCourses : autoOpenCourses;
                  const preferredClass = String(
                    studentClass ||
                      profile?.studentClass ||
                      profile?.class ||
                      profile?.activeCourseScope ||
                      "",
                  ).trim();
                  const effectiveCourse =
                    selectedCourseFilter &&
                    mergedActiveCourses.some(
                      (ac) => ac.title === selectedCourseFilter,
                    )
                      ? selectedCourseFilter
                      : preferredClass || mergedActiveCourses[0]?.title || "";

                  const rawAllowedIds = Array.isArray(profile?.allowedSubjects)
                    ? profile.allowedSubjects
                    : [];

                  const sectionSubIds = effectiveCourse
                    ? allPlatformSubjects
                        .filter((s) =>
                          subjectMatchesSection(s, effectiveCourse),
                        )
                        .map((s) => s.id)
                    : [];
                  const visibleSubjectIds = effectiveCourse
                    ? Array.from(
                        new Set([
                          ...sectionSubIds,
                          ...rawAllowedIds.filter((subId) => {
                            const subObj = allPlatformSubjects.find(
                              (s) => s.id === subId,
                            );
                            return (
                              subObj &&
                              subjectMatchesSection(subObj, effectiveCourse)
                            );
                          }),
                        ]),
                      )
                    : [];

                  return (
                    <>
                      {activeCourses.length > 0 && (
                        <div className="rounded-2xl border border-white/15 bg-black/20 p-2.5 backdrop-blur-xs sm:p-3">
                          <span className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                            <span>📚</span>
                            <span>সক্রিয় কোর্সসমূহ (ট্যাপ করে বিষয় দেখুন):</span>
                          </span>

                          <div className="flex flex-wrap gap-2">
                            {activeCourses.map((cItem, idx) => {
                              const isSel = effectiveCourse === cItem.title;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    handleSelectAndSyncCourseLayout(
                                      cItem.title,
                                      true,
                                    )
                                  }
                                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                                    isSel
                                      ? "scale-[1.03] border border-emerald-200 bg-emerald-500 text-white shadow-lg ring-2 shadow-emerald-500/40 ring-emerald-300/70"
                                      : "border border-emerald-400/50 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/30"
                                  }`}
                                >
                                  {isSel ? "◉ " : "✓ "}
                                  {cItem.title}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {effectiveCourse && (
                        <div className="rounded-2xl border border-white/15 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-[11px] font-semibold text-sky-300">
                              📘 "{effectiveCourse}" কোর্সের বিষয়সমূহ
                            </span>
                            <span className="badge badge-warning badge-xs text-neutral font-semibold">
                              {visibleSubjectIds.length}টি বিষয়
                            </span>
                          </div>

                          {visibleSubjectIds.length === 0 ? (
                            <p className="text-xs font-bold text-white/80">
                              এই কোর্সের অধীনে এখনো কোনো বিষয় যুক্ত করা হয়নি।
                            </p>
                          ) : (
                            <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                              {visibleSubjectIds.map((subId) => {
                                const subObj = allPlatformSubjects.find(
                                  (s) => s.id === subId,
                                );
                                return (
                                  <span
                                    key={subId}
                                    className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/12 px-2.5 py-2 text-[11px] leading-tight font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/80 hover:bg-white/20 active:scale-95 sm:rounded-full sm:px-3 sm:py-1.5 sm:text-xs"
                                  >
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                                    <span className="line-clamp-1">
                                      {subObj ? subObj.title : subId}
                                    </span>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          <main className="mx-auto w-full max-w-7xl flex-1 px-3 pt-4 pb-20 text-left sm:px-5">
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              <div className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-lg lg:col-span-4">
                <div className="flex h-1.5 w-full">
                  <div className="bg-primary flex-1" />
                  <div className="bg-secondary flex-1" />
                  <div className="bg-accent flex-1" />
                </div>

                <div className="p-4">
                  <div className="border-base-200 flex items-center gap-3 border-b pb-3.5">
                    {user?.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={name || "Profile"}
                        referrerPolicy="no-referrer"
                        className="border-secondary h-14 w-14 shrink-0 rounded-full border-2 object-cover shadow-sm"
                      />
                    ) : (
                      <div className="bg-primary flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-semibold text-white shadow-sm">
                        👤
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-primary truncate text-base font-semibold tracking-wide uppercase sm:text-lg">
                          {name || user?.displayName || "নাম সেট করা হয়নি"}
                        </span>
                        <span
                          title="Verified"
                          className="badge badge-success badge-xs font-semibold text-white"
                        >
                          ✓
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="badge badge-primary badge-sm font-semibold text-white">
                          🎓 {studentClass || "শ্রেণি নির্ধারিত নয়"}
                        </span>
                        {showPremiumBanner && (
                          <span className="badge badge-warning badge-sm text-neutral font-semibold">
                            👑 PRO
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {infoItems.slice(0, 2).map((item, idx) => (
                      <div
                        key={idx}
                        className="border-base-300 bg-base-200/60 flex items-center gap-2.5 rounded-2xl border p-2.5"
                      >
                        <span className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold">
                          {item.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="text-base-content/65 block text-[10px] font-extrabold">
                            {item.label}
                          </span>
                          <span
                            className={`text-primary block truncate text-xs font-semibold sm:text-sm ${item.upper ? "uppercase" : ""}`}
                          >
                            {item.value}
                          </span>
                        </div>
                      </div>
                    ))}

                    <div className="grid grid-cols-2 gap-2">
                      <div className="border-base-300 bg-base-200/60 flex items-center gap-2 rounded-2xl border p-2.5">
                        <span className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-semibold">
                          🎓
                        </span>
                        <div className="min-w-0">
                          <span className="text-base-content/65 block text-[10px] font-extrabold">
                            শ্রেণি / বিভাগ
                          </span>
                          <span className="text-primary block truncate text-xs font-semibold">
                            {studentClass || "দেওয়া হয়নি"}
                          </span>
                        </div>
                      </div>

                      <div className="border-base-300 bg-base-200/60 flex items-center gap-2 rounded-2xl border p-2.5">
                        <span className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-semibold">
                          🆔
                        </span>
                        <div className="min-w-0">
                          <span className="text-base-content/65 block text-[10px] font-extrabold">
                            রোল নম্বর
                          </span>
                          <span className="text-primary block truncate text-xs font-semibold">
                            {rollNumber || "দেওয়া হয়নি"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {infoItems.slice(2).map((item, idx) => (
                      <div
                        key={idx}
                        className="border-base-300 bg-base-200/60 flex items-center gap-2.5 rounded-2xl border p-2.5"
                      >
                        <span className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold">
                          {item.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="text-base-content/65 block text-[10px] font-extrabold">
                            {item.label}
                          </span>
                          <span
                            className={`text-primary block truncate text-xs font-semibold sm:text-sm ${item.upper ? "uppercase" : ""}`}
                          >
                            {item.value}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              <div className="space-y-4 lg:col-span-8">
                <div className="card border-primary/15 bg-base-100 space-y-3 rounded-3xl border p-4 shadow-lg sm:p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-primary flex items-center gap-2 text-base font-semibold uppercase sm:text-lg">
                        <span>⚙️</span>
                        <span>অ্যাকাউন্ট সেটিংস</span>
                      </h2>
                      <p className="text-base-content/70 mt-0.5 text-xs font-semibold">
                        প্রোফাইল তথ্য বা পাসওয়ার্ড আপডেট করতে বাটনে ক্লিক করুন
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {!showPremiumBanner ? (
                        <button
                          type="button"
                          onClick={() => navigate("/profile/payment")}
                          className="btn btn-xs sm:btn-sm btn-secondary rounded-full font-semibold text-white shadow-xs"
                        >
                          💳 প্রিমিয়াম আনলক
                        </button>
                      ) : (
                        <span className="badge badge-warning badge-lg text-neutral font-semibold shadow-xs">
                          👑 প্রিমিয়াম সদস্য
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setActivePanel(
                            activePanel === "edit" ? "none" : "edit",
                          )
                        }
                        className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${activePanel === "edit" ? "btn-primary text-white" : "btn-outline btn-primary"}`}
                      >
                        {activePanel === "edit"
                          ? "✕ বন্ধ করুন"
                          : "✎ প্রোফাইল এডিট"}
                      </button>
                      <button
                        type="button"
                        onClick={handlePasswordReset}
                        className="btn btn-xs sm:btn-sm btn-outline btn-secondary rounded-full font-semibold"
                      >
                        🔒 পাসওয়ার্ড
                      </button>
                    </div>
                  </div>

                  {activePanel === "edit" && (
                    <form
                      onSubmit={handleSaveProfile}
                      className="border-base-200 space-y-3 border-t pt-3"
                    >
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="text-primary mb-1 block text-xs font-semibold">
                            পূর্ণ নাম *
                          </label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isNameLocked}
                            required
                            className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-primary mb-1 block text-xs font-semibold">
                            শ্রেণি / বিভাগ *
                          </label>
                          <select
                            value={studentClass}
                            onChange={(e) => setStudentClass(e.target.value)}
                            disabled={isClassLocked}
                            required
                            className="select select-bordered select-sm sm:select-md border-primary/25 text-primary w-full rounded-xl font-bold"
                          >
                            <option value="">শ্রেণি নির্বাচন করুন</option>
                            {CLASS_OPTIONS.map((cls) => (
                              <option key={cls} value={cls}>
                                {cls}
                              </option>
                            ))}
                            {studentClass &&
                              !CLASS_OPTIONS.includes(studentClass) && (
                                <option value={studentClass}>
                                  {studentClass}
                                </option>
                              )}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <input
                          type="text"
                          value={rollNumber}
                          onChange={(e) => setRollNumber(e.target.value)}
                          placeholder="রোল নম্বর"
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                        <input
                          type="text"
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          placeholder="শিক্ষাপ্রতিষ্ঠানের নাম"
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="মোবাইল নম্বর"
                          className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                        />
                      </div>

                      <div className="flex flex-wrap items-end justify-between gap-2">
                        <div>
                          <label className="text-primary mb-1 block text-xs font-semibold">
                            পড়াশোনার মাধ্যম
                          </label>
                          <select
                            value={studyVersion}
                            onChange={(e) => setStudyVersion(e.target.value)}
                            className="select select-bordered select-sm border-primary/25 text-primary rounded-xl font-bold"
                          >
                            <option value="bn">বাংলা ভার্সন</option>
                            <option value="en">ইংরেজি ভার্সন</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActivePanel("none")}
                            className="btn btn-sm btn-ghost rounded-full font-bold"
                          >
                            বাতিল
                          </button>
                          <button
                            type="submit"
                            disabled={saving}
                            className="btn btn-sm btn-success rounded-full px-5 font-semibold text-white"
                          >
                            {saving ? "সেভ হচ্ছে..." : "💾 আপডেট সেভ করুন"}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>

                {/* সেকশন ও কম্পোনেন্ট অংশ */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {quickLinks.map((item, idx) => (
                    <div
                      key={idx}
                      className="card group border-primary/15 bg-base-100 flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl shadow-2xs">
                          {item.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-primary text-sm font-semibold sm:text-base">
                            {item.title}
                          </h3>
                          <p className="text-base-content/75 mt-1 text-xs leading-snug font-semibold">
                            {item.desc}
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => navigate(item.path)}
                          className={`btn btn-xs sm:btn-sm rounded-full font-semibold text-white shadow-xs ${item.btnClass}`}
                        >
                          {item.btn}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </main>
        </>
      )}

      <PremiumPaymentModal
        isOpen={paymentModalOpen}
        onClose={() => navigate("/profile")}
        courseTitle="সকল প্রিমিয়াম কোর্স ও মডেল টেস্ট (All-Access)"
        courseAmount={299}
        studentProfile={{ name, studentClass }}
      />

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      {(() => {
        const displayCourses = buildStudentDisplayCourses(profile || {});

        return (
          <div className="card bg-base-100 overflow-hidden rounded-3xl border-2 border-amber-400/75 text-left shadow-lg">
            <div
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/75 px-4 py-3 text-white"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">🎓</span>
                <div>
                  <h3 className="text-xs font-semibold sm:text-sm">
                    আমার কোর্সসমূহ (My Active &amp; Free Courses)
                  </h3>
                  <p className="text-[10px] font-bold text-amber-200">
                    কোর্সে ক্লিক করে সরাসরি ক্লাস, Admission বা Job প্রস্তুতি শুরু করুন
                  </p>
                </div>
              </div>

              <Link
                to="/"
                className="btn btn-xs btn-warning text-neutral rounded-full px-3 font-semibold shadow-xs"
              >
                + নতুন কোর্স কিনুন
              </Link>
            </div>

            <div className="p-3.5 sm:p-4">
              {displayCourses.length === 0 ? (
                <div className="border-primary/25 bg-base-200/50 flex flex-col items-center justify-between gap-2 rounded-2xl border border-dashed p-4 text-center sm:flex-row sm:text-left">
                  <p className="text-base-content/75 text-xs font-bold">
                    প্রোফাইলে শ্রেণি সেট করলে ফ্রি কোর্স হিসেবে ক্লাস দেখাবে অথবা
                    Admission/Job কোর্স কিনতে পারবেন।
                  </p>
                  <Link
                    to="/"
                    style={{
                      background:
                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="btn btn-xs sm:btn-sm shrink-0 rounded-full border border-amber-400 font-semibold text-white"
                  >
                    🚀 কোর্স দেখুন
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {displayCourses.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => navigate(item.route)}
                      className="card border-primary/15 bg-base-200/45 cursor-pointer justify-between gap-2.5 rounded-2xl border-2 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`badge badge-xs font-semibold ${
                            item.isFree
                              ? "badge-info text-white"
                              : "badge-warning text-neutral"
                          }`}
                        >
                          {item.badge}
                        </span>
                        <span className="badge badge-success badge-xs font-semibold text-white">
                          ✓ ACTIVE
                        </span>
                      </div>

                      <h4 className="text-primary text-sm leading-snug font-semibold">
                        {item.title}
                      </h4>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(item.route);
                        }}
                        style={{
                          background:
                            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }}
                        className="btn btn-xs w-full rounded-full border border-amber-400/80 font-semibold text-white shadow-2xs"
                      >
                        {item.isFree
                          ? "🚀 ফ্রি ক্লাসে প্রবেশ করুন →"
                          : `🚀 কোর্সে প্রবেশ করুন (${item.route}) →`}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      <SmartMessageModal
        isOpen={smartMsg.open}
        onClose={() => setSmartMsg((prev) => ({ ...prev, open: false }))}
        title={smartMsg.title}
        message={smartMsg.message}
        email={smartMsg.email}
        type={smartMsg.type}
      />
      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div className="mx-auto w-full max-w-7xl px-3 pb-8 sm:px-5">
        <div className="border-primary/15 bg-base-100 overflow-hidden rounded-3xl border-2 text-left shadow-lg">
          {/* টপ রয়্যাল অ্যাকসেন্ট বার */}
          <div className="flex h-1.5 w-full">
            <div className="bg-primary flex-1" />
            <div className="bg-secondary flex-1" />
            <div className="flex-1 bg-amber-400" />
          </div>

          <div className="p-4 sm:p-5">
            {/* স্মার্ট হেডার ও রোল কপি পিল */}
            <div className="border-base-200 flex flex-wrap items-center justify-between gap-2.5 border-b pb-3">
              <div className="flex items-center gap-2.5">
                <span
                  style={{
                    background:
                      "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-400/80 text-base text-amber-300 shadow-sm"
                >
                  🔑
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge badge-warning badge-xs text-neutral font-semibold uppercase">
                      ROLL LOGIN ACCESS
                    </span>
                    {profile?.hasPasswordSet && (
                      <span className="badge badge-success badge-xs font-semibold text-white">
                        ✓ ACTIVE
                      </span>
                    )}
                  </div>
                  <h3 className="text-primary mt-0.5 text-sm font-semibold sm:text-base">
                    রোল নম্বর দিয়ে লগইন পাসওয়ার্ড
                  </h3>
                </div>
              </div>

              {/* এক-ক্লিক রোল কপি ব্যাজ */}
              {(() => {
                const displayRoll =
                  profile?.registrationNumber ||
                  profile?.rollNumber ||
                  rollNumber ||
                  "MP-AUTO";
                return (
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator?.clipboard) {
                        navigator.clipboard.writeText(displayRoll);
                        setRollPassMsg(
                          `✅ রোল নম্বর (${displayRoll}) কপি হয়েছে!`,
                        );
                      }
                    }}
                    title="রোল নম্বর কপি করুন"
                    className="border-primary/20 bg-base-200/70 hover:bg-primary group flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all hover:border-amber-400 hover:text-white"
                  >
                    <span className="font-mono tracking-wider">
                      {displayRoll}
                    </span>
                    <span className="badge badge-warning badge-xs text-neutral font-semibold">
                      📋 কপি
                    </span>
                  </button>
                );
              })()}
            </div>

            {/* স্মার্ট পাসওয়ার্ড ইনপুট ও সেভ ফর্ম */}
            <form
              onSubmit={handleSetRollLoginPassword}
              className="mt-3.5 space-y-2.5"
            >
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <input
                    type={showRollPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={rollPassInput}
                    onChange={(e) => setRollPassInput(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড..."
                    className="input input-bordered border-primary/25 bg-base-200/40 text-primary focus:bg-base-100 h-11 w-full rounded-2xl pr-11 text-xs font-bold focus:border-amber-400 sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRollPass((p) => !p)}
                    aria-label="Toggle Password Visibility"
                    className="btn btn-xs btn-circle btn-ghost text-primary/70 hover:text-primary absolute top-2.5 right-2.5"
                  >
                    {showRollPass ? (
                      <svg
                        xmlns="http://w3.org"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="currentColor"
                        className="h-4 w-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
                        />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://w3.org"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="currentColor"
                        className="h-4 w-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                        />
                      </svg>
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={rollPassSaving}
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="btn btn-primary h-11 shrink-0 rounded-full border-amber-400 px-6 text-xs font-semibold text-white shadow-md transition-transform hover:scale-[1.02] sm:text-sm"
                >
                  {rollPassSaving ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    "✓ পাসওয়ার্ড সেট করুন"
                  )}
                </button>
              </div>

              {/* লাইভ পাসওয়ার্ড স্ট্রেংথ ইন্ডিকেটর */}
              {rollPassInput.length > 0 && (
                <div className="flex items-center gap-2 px-1">
                  <div className="bg-base-200 h-1.5 flex-1 overflow-hidden rounded-full">
                    <div
                      className={`h-full transition-all duration-300 ${
                        rollPassInput.length >= 8
                          ? "bg-success w-full"
                          : rollPassInput.length >= 6
                            ? "bg-warning w-2/3"
                            : "bg-error w-1/3"
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-semibold ${
                      rollPassInput.length >= 8
                        ? "text-success"
                        : rollPassInput.length >= 6
                          ? "text-warning"
                          : "text-error"
                    }`}
                  >
                    {rollPassInput.length >= 8
                      ? "শক্তিশালী"
                      : rollPassInput.length >= 6
                        ? "ভালো (Ready)"
                        : `আরও ${6 - rollPassInput.length}টি অক্ষর দিন`}
                  </span>
                </div>
              )}
            </form>

            {rollPassMsg && (
              <div className="alert alert-success mt-3 rounded-2xl py-2 text-xs font-semibold text-white shadow-xs">
                <span>{rollPassMsg}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
