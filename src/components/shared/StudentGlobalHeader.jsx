import { createPortal } from "react-dom";
import {
  buildStudentDisplayCourses,
  resolveCourseRouteAndPermissions,
} from "../../utils/courseAccessHelper";
import HeaderHomeButton from "./HeaderHomeButton";
import ThemeModeToggle from "./ThemeModeToggle.jsx";
import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { auth, db } from "../../firebase";
import MedhaPulseLogo from "./MedhaPulseLogo";
import {
  DEFAULT_HUMAN_AVATAR,
  OFFLINE_HUMAN_AVATAR,
} from "../../utils/avatarHelper";
import { fetchUserNotifications } from "../../utils/notificationHelper";
import {
  getUserAccessState,
  isSubjectPermitted,
} from "../../utils/permissionHelper";

export default function StudentGlobalHeader() {
  const [myCoursesDropdownOpen, setMyCoursesDropdownOpen] = useState(false);
  const hoverCloseTimerRef = useRef(null);
  const handleHoverOpen = (menuKey) => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setOpenMenu(menuKey);
  };
  const handleHoverClose = () => {
    if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current);
    hoverCloseTimerRef.current = setTimeout(() => {
      setOpenMenu(null);
    }, 220);
  };

  const [headerEnrolledCourses, setHeaderEnrolledCourses] = useState([]);
  const [layoutSyncTick, setLayoutSyncTick] = useState(0);

  useEffect(() => {
    const onLayoutChange = () => setLayoutSyncTick((t) => t + 1);
    window.addEventListener("storage", onLayoutChange);
    window.addEventListener("mp_course_layout_changed", onLayoutChange);
    return () => {
      window.removeEventListener("storage", onLayoutChange);
      window.removeEventListener("mp_course_layout_changed", onLayoutChange);
    };
  }, []);
  const [courseCartItems, setCourseCartItems] = useState([]);

  useEffect(() => {
    try {
      if (!localStorage.getItem("mp_force_reauth_v1")) {
        localStorage.setItem("mp_force_reauth_v1", "done");
        if (auth?.currentUser) {
          signOut(auth)
            .then(() => {
              window.location.href = "/login";
            })
            .catch(() => {});
        }
      }
    } catch {}
  }, []);

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [missingPhoneModalOpen, setMissingPhoneModalOpen] = useState(false);
  const [modalPhoneInput, setModalPhoneInput] = useState("");
  const [modalNameInput, setModalNameInput] = useState("");
  const [modalInstInput, setModalInstInput] = useState("");
  const [modalPassInput, setModalPassInput] = useState("");
  const [assignedRollDisplay, setAssignedRollDisplay] = useState("");
  const [modalPhoneError, setModalPhoneError] = useState("");
  const [modalPhoneSaving, setModalPhoneSaving] = useState(false);

  const normalizeBdPhoneNum = (raw = "") => {
    const digits = String(raw || "").replace(/\D/g, "");
    if (digits.startsWith("8801") && digits.length === 13)
      return "0" + digits.slice(2);
    if (digits.startsWith("1") && digits.length === 10) return "0" + digits;
    return digits;
  };
  const isValidBdPhoneNum = (raw = "") =>
    /^01[3-9]\d{8}$/.test(normalizeBdPhoneNum(raw));

  const handleSaveModalMobileNumber = async (e) => {
    e.preventDefault();
    setModalPhoneError("");
    const cleanName = String(modalNameInput || "").trim();
    const cleanInst = String(modalInstInput || "").trim();
    const cleanPhone = normalizeBdPhoneNum(modalPhoneInput);
    const cleanPass = String(modalPassInput || "").trim();

    if (!cleanName) {
      setModalPhoneError("অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।");
      return;
    }
    if (!cleanInst) {
      setModalPhoneError("অনুগ্রহ করে আপনার প্রতিষ্ঠানের নাম লিখুন।");
      return;
    }
    if (!isValidBdPhoneNum(cleanPhone)) {
      setModalPhoneError(
        "❌ সঠিক ১১ ডিজিটের ভ্যালিড বাংলাদেশি মোবাইল নম্বর (013-019) দিন।",
      );
      return;
    }
    if (cleanPass && cleanPass.length < 6) {
      setModalPhoneError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    const uObj = auth?.currentUser;
    if (!uObj) return;

    setModalPhoneSaving(true);
    try {
      const {
        collection,
        query,
        where,
        getDocs,
        doc,
        setDoc,
        serverTimestamp,
      } = await import("firebase/firestore");
      const {
        updatePassword,
        updateProfile,
        EmailAuthProvider,
        linkWithCredential,
      } = await import("firebase/auth");
      const { db } = await import("../../firebase");

      const [snapP, snapM] = await Promise.all([
        getDocs(
          query(collection(db, "users"), where("phone", "==", cleanPhone)),
        ),
        getDocs(
          query(collection(db, "users"), where("mobile", "==", cleanPhone)),
        ),
      ]);

      let usedByOther = false;
      snapP.forEach((d) => {
        if (d.id !== uObj.uid) usedByOther = true;
      });
      snapM.forEach((d) => {
        if (d.id !== uObj.uid) usedByOther = true;
      });

      if (usedByOther) {
        setModalPhoneError(
          "⚠️ এই মোবাইল নম্বরটি ইতিমধ্যে অন্য প্রোফাইলে ব্যবহৃত হয়েছে, অনুগ্রহ করে অন্য একটি নম্বর দিন।",
        );
        setModalPhoneSaving(false);
        return;
      }

      if (cleanPass && uObj.email) {
        try {
          const cred = EmailAuthProvider.credential(uObj.email, cleanPass);
          await linkWithCredential(uObj, cred);
        } catch {
          await updatePassword(uObj, cleanPass).catch(() => {});
        }
      }
      await updateProfile(uObj, { displayName: cleanName }).catch(() => {});

      const finalRoll =
        assignedRollDisplay ||
        `MP-${String(new Date().getFullYear()).slice(-2)}${Math.floor(1000 + Math.random() * 9000)}`;

      await setDoc(
        doc(db, "users", uObj.uid),
        {
          name: cleanName,
          fullName: cleanName,
          institution: cleanInst,
          phone: cleanPhone,
          mobile: cleanPhone,
          isPhoneVerified: true,
          rollNumber: finalRoll,
          registrationNumber: finalRoll,
          roll: finalRoll,
          hasPasswordSet: Boolean(cleanPass),
          rollAuthProvisioned: Boolean(cleanPass),
          authLoginEmail: String(uObj.email || "").toLowerCase(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      await setDoc(
        doc(db, "roll_lookup", finalRoll),
        {
          roll: finalRoll,
          authLoginEmail: String(uObj.email || "")
            .trim()
            .toLowerCase(),
          uid: uObj.uid,
        },
        { merge: true },
      ).catch(() => {});
      try {
        localStorage.setItem(
          `mp_roll_email_${finalRoll}`,
          String(uObj.email || "")
            .trim()
            .toLowerCase(),
        );
      } catch {}
      try {
        const rollEmail = `${finalRoll.toLowerCase()}@roll.medhapulse.local`;
        localStorage.setItem(`mp_roll_email_${finalRoll}`, rollEmail);
        if (cleanPass) {
          const { initializeApp, deleteApp } = await import("firebase/app");
          const {
            getAuth,
            createUserWithEmailAndPassword,
            signInWithEmailAndPassword,
            updatePassword,
          } = await import("firebase/auth");
          const secApp = initializeApp(
            auth.app.options,
            "rollProvision_" + Date.now(),
          );
          const secAuth = getAuth(secApp);
          try {
            const rCred = await createUserWithEmailAndPassword(
              secAuth,
              rollEmail,
              cleanPass,
            );
            await setDoc(
              doc(db, "users", rCred.user.uid),
              {
                uid: rCred.user.uid,
                primaryProfileUid: uObj.uid,
                name: cleanName,
                fullName: cleanName,
                institution: cleanInst,
                phone: cleanPhone,
                mobile: cleanPhone,
                rollNumber: finalRoll,
                registrationNumber: finalRoll,
                roll: finalRoll,
                isPremium: true,
                role: "student",
              },
              { merge: true },
            ).catch(() => {});
          } catch {
            const sCred = await signInWithEmailAndPassword(
              secAuth,
              rollEmail,
              cleanPass,
            ).catch(() => null);
            if (sCred?.user)
              await updatePassword(sCred.user, cleanPass).catch(() => {});
          }
          await deleteApp(secApp).catch(() => {});
        }
      } catch {}
      setMissingPhoneModalOpen(false);
    } catch (err) {
      setModalPhoneError(err.message || "Failed to save profile details.");
    } finally {
      setModalPhoneSaving(false);
    }
  };
  const [selectedCourseDetail, setSelectedCourseDetail] = useState(null);
  const [payMethod, setPayMethod] = useState("bKash");
  const [paySenderNumber, setPaySenderNumber] = useState("");
  const [payTrxId, setPayTrxId] = useState("");
  const [submittingPay, setSubmittingPay] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState({
    bkash: "01700000000",
    nagad: "01800000000",
  });

  const PREMIUM_COURSE_CATALOG = [
    {
      id: "hsc-sci",
      title: "একাদশ-দ্বাদশ (বিজ্ঞান)",
      badge: "HSC SCIENCE",
      price: 399,
    },
    {
      id: "hsc-hum",
      title: "একাদশ-দ্বাদশ (মানবিক)",
      badge: "HSC HUMANITIES",
      price: 349,
    },
    {
      id: "hsc-bus",
      title: "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
      badge: "HSC BUSINESS",
      price: 349,
    },
    {
      id: "ssc-sci",
      title: "নবম-দশম (বিজ্ঞান)",
      badge: "SSC SCIENCE",
      price: 349,
    },
    {
      id: "ssc-hum",
      title: "নবম-দশম (মানবিক)",
      badge: "SSC HUMANITIES",
      price: 299,
    },
    {
      id: "ssc-bus",
      title: "নবম-দশম (ব্যবসায় শিক্ষা)",
      badge: "SSC BUSINESS",
      price: 299,
    },
    { id: "acad-c8", title: "অষ্টম শ্রেণি", badge: "CLASS 8", price: 249 },
    { id: "acad-c7", title: "সপ্তম শ্রেণি", badge: "CLASS 7", price: 199 },
    { id: "acad-c6", title: "ষষ্ঠ শ্রেণি", badge: "CLASS 6", price: 199 },
    {
      id: "adm-uni",
      title: "Admission — বিশ্ববিদ্যালয় (University)",
      badge: "UNIVERSITY",
      price: 499,
    },
    {
      id: "adm-med",
      title: "Admission — মেডিকেল (Medical)",
      badge: "MEDICAL",
      price: 599,
    },
    {
      id: "adm-eng",
      title: "Admission — ইঞ্জিনিয়ারিং (Engineering)",
      badge: "ENGINEERING",
      price: 599,
    },
    {
      id: "job-bcs",
      title: "Job — বিসিএস (BCS)",
      badge: "BCS PREP",
      price: 499,
    },
    {
      id: "job-bank",
      title: "Job — ব্যাংক (Bank)",
      badge: "BANK PREP",
      price: 449,
    },
    {
      id: "job-ntrca",
      title: "Job — NTRCA নিবন্ধন",
      badge: "NTRCA PREP",
      price: 399,
    },
    {
      id: "job-primary",
      title: "Job — প্রাইমারি শিক্ষক (Primary)",
      badge: "PRIMARY PREP",
      price: 399,
    },
  ];

  useEffect(() => {
    import("firebase/firestore").then(({ doc, getDoc }) => {
      import("../../firebase").then(({ db }) => {
        getDoc(doc(db, "siteConfig", "paymentSettings"))
          .then((snap) => {
            if (snap.exists()) {
              const d = snap.data();
              setPaymentConfig({
                bkash: d.bkashNumber || d.bkash || "01700000000",
                nagad: d.nagadNumber || d.nagad || "01800000000",
              });
            }
          })
          .catch(() => {});
      });
    });
  }, []);

  const isCourseActiveInProfile = (catalogTitle = "") => {
    const catLow = String(catalogTitle || "").toLowerCase();
    return headerEnrolledCourses.some((owned) => {
      const ownLow = String(owned?.title || owned || "")
        .trim()
        .toLowerCase();
      if (!ownLow) return false;
      if (
        ownLow === catLow ||
        catLow.includes(ownLow) ||
        ownLow.includes(catLow)
      )
        return true;
      if (
        (ownLow.includes("bcs") ||
          ownLow.includes("\u09AC\u09BF\u09B8\u09BF\u098F\u09B8")) &&
        catLow.includes("bcs")
      )
        return true;
      if (
        (ownLow.includes("bank") ||
          ownLow.includes("\u09AC\u09CD\u09AF\u09BE\u0982\u0995")) &&
        catLow.includes("bank")
      )
        return true;
      if (
        (ownLow.includes("ntrca") ||
          ownLow.includes("\u09A8\u09BF\u09AC\u09A8\u09CD\u09A7\u09A8")) &&
        catLow.includes("ntrca")
      )
        return true;
      if (
        (ownLow.includes("primary") ||
          ownLow.includes(
            "\u09AA\u09CD\u09B0\u09BE\u0987\u09AE\u09BE\u09B0\u09BF",
          )) &&
        catLow.includes("primary")
      )
        return true;
      if (
        (ownLow.includes("medical") ||
          ownLow.includes("\u09AE\u09C7\u09A1\u09BF\u0995\u09C7\u09B2")) &&
        catLow.includes("medical")
      )
        return true;
      if (
        (ownLow.includes("engineering") ||
          ownLow.includes(
            "\u0987\u099E\u09CD\u099C\u09BF\u09A8\u09BF\u09DF\u09BE\u09B0\u09BF\u0982",
          )) &&
        catLow.includes("engineering")
      )
        return true;
      if (
        (ownLow.includes("university") ||
          ownLow.includes(
            "\u09AC\u09BF\u09B6\u09CD\u09AC\u09AC\u09BF\u09A6\u09CD\u09AF\u09BE\u09B2\u09DF",
          ) ||
          ownLow.includes("gst")) &&
        catLow.includes("university")
      )
        return true;
      if (
        (ownLow.includes("\u098F\u0995\u09BE\u09A6\u09B6") ||
          ownLow.includes("\u09A6\u09CD\u09AC\u09BE\u09A6\u09B6") ||
          ownLow.includes("hsc")) &&
        catLow.includes("hsc")
      )
        return true;
      if (
        (ownLow.includes("\u09A8\u09AC\u09AE") ||
          ownLow.includes("\u09A6\u09B6\u09AE") ||
          ownLow.includes("ssc")) &&
        catLow.includes("ssc")
      )
        return true;
      if (
        (ownLow.includes("\u0985\u09B7\u09CD\u099F\u09AE") ||
          ownLow.includes("8")) &&
        catLow.includes("class 8")
      )
        return true;
      if (
        (ownLow.includes("\u09B8\u09AA\u09CD\u09A4\u09AE") ||
          ownLow.includes("7")) &&
        catLow.includes("class 7")
      )
        return true;
      if (
        (ownLow.includes("\u09B7\u09B7\u09CD\u09A0") || ownLow.includes("6")) &&
        catLow.includes("class 6")
      )
        return true;
      return false;
    });
  };

  const activateCourseLayoutAndNavigate = async (courseTitleOrItem) => {
    const title =
      typeof courseTitleOrItem === "string"
        ? courseTitleOrItem
        : courseTitleOrItem?.title || "";
    const meta = resolveCourseRouteAndPermissions(title);
    try {
      localStorage.setItem("mp_active_course_layout", JSON.stringify(meta));
      if (meta.profileClassLabel) {
        localStorage.setItem(
          "medhapulse_student_class",
          meta.profileClassLabel,
        );
      }
      const uid = auth?.currentUser?.uid;
      if (uid && meta.profileClassLabel) {
        const { doc, updateDoc } = await import("firebase/firestore");
        const { db } = await import("../../firebase");
        await updateDoc(doc(db, "users", uid), {
          activeCourseTitle: title,
        }).catch(() => {});
      }
    } catch {}
    setMyCoursesDropdownOpen(false);
    setOpenMenu(null);
    go(meta.route);
  };

  const getCoursePremiumDetails = (course) => {
    const id = String(course?.id || "");
    const common = [
      "সকল বিষয়ের অধ্যায়ভিত্তিক আনলিমিটেড MCQ প্র্যাকটিস ও লাইভ মডেল টেস্ট",
      "অ্যানিমেটেড স্মার্ট ভিডিও ক্লাস ও ডাউনলোডযোগ্য PDF লেকচার শিট",
      "পরীক্ষার পর তাৎক্ষণিক মেরিট লিস্ট ও প্রগ্রেস রিপোর্ট",
      "মারুফ স্যারের সাথে সরাসরি ২৪/৭ লাইভ চ্যাট সাপোর্ট",
    ];
    if (id.startsWith("adm-")) {
      return {
        tagline: "ভর্তি পরীক্ষায় শীর্ষ স্থান নিশ্চিত করার এক্সক্লুসিভ ব্যাচ",
        features: [
          "বিগত ১৫-২০ বছরের ভর্তি প্রশ্নব্যাংক ও শর্টকাট টেকনিক",
          "নেগেটিভ মার্কিংসহ ফুল মডেল টেস্ট",
          ...common,
        ],
      };
    }
    if (id.startsWith("job-")) {
      return {
        tagline: "সরকারি চাকরির স্বপ্ন পূরণে চূড়ান্ত প্রস্তুতি ব্যাচ",
        features: [
          "বিগত নিয়োগ পরীক্ষার প্রশ্নব্যাংক ও সাম্প্রতিক জিকে ডাইজেস্ট",
          ...common,
        ],
      };
    }
    return {
      tagline: "বোর্ড পরীক্ষায় A+ নিশ্চিত করার ডিজিটাল একাডেমিক ব্যাচ",
      features: common,
    };
  };

  const toggleCartCourse = (courseObj) => {
    setCourseCartItems((prev) => {
      const exists = prev.some((x) => x.id === courseObj.id);
      return exists
        ? prev.filter((x) => x.id !== courseObj.id)
        : [...prev, courseObj];
    });
  };

  const cartTotalAmount = courseCartItems.reduce(
    (sum, item) => sum + Number(item.price || 0),
    0,
  );

  const handleDirectPaySubmit = async (e) => {
    e.preventDefault();
    const userObj = auth?.currentUser;
    if (!userObj) {
      alert("পেমেন্ট করতে প্রথমে লগইন করুন।");
      return;
    }
    if (
      courseCartItems.length === 0 ||
      !paySenderNumber.trim() ||
      !payTrxId.trim()
    )
      return;
    setSubmittingPay(true);
    try {
      const { collection, addDoc, serverTimestamp } =
        await import("firebase/firestore");
      const { db } = await import("../../firebase");

      for (const item of courseCartItems) {
        await addDoc(collection(db, "paymentRequests"), {
          userId: userObj.uid,
          userEmail: userObj.email || "",
          studentName: userObj.displayName || userObj.email || "শিক্ষার্থী",
          courseId: item.id,
          courseTitle: item.title,
          amount: item.price,
          method: payMethod,
          senderNumber: paySenderNumber.trim(),
          trxId: payTrxId.trim(),
          status: "pending",
          createdAt: serverTimestamp(),
        });
      }

      setCourseCartItems([]);
      setPaySenderNumber("");
      setPayTrxId("");
      setPayModalOpen(false);
      setMyCoursesDropdownOpen(false);
      alert(
        `✅ ${payMethod} পেমেন্ট রিকয়েস্ট সফলভাবে পাঠানো হয়েছে! অ্যাডমিন Approve করলেই কোর্স চালু হয়ে যাবে।`,
      );
    } catch (err) {
      alert("Payment Error: " + err.message);
    } finally {
      setSubmittingPay(false);
    }
  };

  useEffect(() => {
    let unsubSnap = () => {};
    let unsubAuth = () => {};
    import("firebase/auth").then(({ onAuthStateChanged }) => {
      import("firebase/firestore").then(({ doc, onSnapshot }) => {
        import("../../firebase").then(({ db }) => {
          unsubAuth = onAuthStateChanged(auth, (uObj) => {
            unsubSnap();
            if (!uObj?.uid) {
              setHeaderEnrolledCourses([]);
              return;
            }
            unsubSnap = onSnapshot(doc(db, "users", uObj.uid), async (snap) => {
              if (!snap.exists()) return;
              let uData = snap.data() || {};
              if (
                uData?.primaryProfileUid &&
                uData.primaryProfileUid !== uObj.uid
              ) {
                try {
                  const { getDoc } = await import("firebase/firestore");
                  const pSnap = await getDoc(
                    doc(db, "users", uData.primaryProfileUid),
                  );
                  if (pSnap.exists()) {
                    uData = {
                      ...pSnap.data(),
                      ...uData,
                      allowedSubjects:
                        pSnap.data()?.allowedSubjects ||
                        uData.allowedSubjects ||
                        [],
                      enrolledCourses:
                        pSnap.data()?.enrolledCourses ||
                        uData.enrolledCourses ||
                        [],
                      sectionPermissions:
                        pSnap.data()?.sectionPermissions ||
                        uData.sectionPermissions ||
                        {},
                    };
                  }
                } catch {}
              }
              setHeaderEnrolledCourses(buildStudentDisplayCourses(uData));
              const savedPh = String(
                uData?.phone || uData?.mobile || uObj?.phoneNumber || "",
              ).trim();
              const isAdm =
                [
                  "codeschool.bd23@gmail.com",
                  "hossainmubarak477@gmail.com",
                ].includes(String(uObj?.email || "").toLowerCase()) ||
                uData?.role === "admin";
              const savedNm = String(
                uData?.name || uData?.fullName || uObj?.displayName || "",
              ).trim();
              const savedInst = String(uData?.institution || "").trim();
              const existingRoll = String(
                uData?.registrationNumber || uData?.rollNumber || "",
              ).trim();
              const isRollAuthUser = String(uObj?.email || "").endsWith(
                "@roll.medhapulse.local",
              );
              if (
                !isAdm &&
                !isRollAuthUser &&
                (!isValidBdPhoneNum(savedPh) ||
                  !savedNm ||
                  !savedInst ||
                  !existingRoll ||
                  !uData?.hasPasswordSet ||
                  !uData?.rollAuthProvisioned)
              ) {
                setModalNameInput(savedNm);
                setModalInstInput(savedInst);
                setAssignedRollDisplay(
                  existingRoll ||
                    `MP-${String(new Date().getFullYear()).slice(-2)}${Math.floor(1000 + Math.random() * 9000)}`,
                );
                const normSaved = normalizeBdPhoneNum(savedPh);
                setModalPhoneInput(normSaved || savedPh);
                if (savedPh && !isValidBdPhoneNum(savedPh)) {
                  setModalPhoneError(
                    "\u26A0\uFE0F \u0986\u09AA\u09A8\u09BE\u09B0 \u09AA\u09CD\u09B0\u09CB\u09AB\u09BE\u0987\u09B2\u09C7 \u09A5\u09BE\u0995\u09BE \u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0\u099F\u09BF \u09B8\u09A0\u09BF\u0995 \u09A8\u09DF\u0964 \u09A8\u09BF\u099A\u09C7 \u09AD\u09CD\u09AF\u09BE\u09B2\u09BF\u09A1 \u09E7\u09E7 \u09A1\u09BF\u099C\u09BF\u099F\u09C7\u09B0 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09A8\u0964",
                  );
                } else {
                  setModalPhoneError("");
                }
                setMissingPhoneModalOpen(true);
              } else {
                setMissingPhoneModalOpen(false);
              }
              if (uData?.activeCourseTitle) {
                try {
                  const meta = resolveCourseRouteAndPermissions(
                    uData.activeCourseTitle,
                  );
                  localStorage.setItem(
                    "mp_active_course_layout",
                    JSON.stringify({ ...meta, title: uData.activeCourseTitle }),
                  );
                  setLayoutSyncTick((t) => t + 1);
                } catch {}
              }
            });
          });
        });
      });
    });
    return () => {
      unsubSnap();
      unsubAuth();
    };
  }, []);

  const navigate = useNavigate();
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState(null);
  const [quizMenuSearch, setQuizMenuSearch] = useState("");
  const [hasAccess, setHasAccess] = useState(false);
  const [hasJobAccess, setHasJobAccess] = useState(false);
  const [hasAdmissionAccess, setHasAdmissionAccess] = useState(false);
  const [avatar, setAvatar] = useState(DEFAULT_HUMAN_AVATAR);
  const [userName, setUserName] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [seenIds, setSeenIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mp_seen_notifs") || "[]");
    } catch {
      return [];
    }
  });
  const navRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (navRef.current && !navRef.current.contains(e.target))
        setOpenMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (uState) => {
        if (!uState) {
          setHasAccess(false);
          setHasJobAccess(false);
          setHasAdmissionAccess(false);
          setAvatar(DEFAULT_HUMAN_AVATAR);
          setSubjects([]);
          setNotifs([]);
          return;
        }
        if (uState.photoURL) setAvatar(uState.photoURL);
        if (uState.displayName) setUserName(uState.displayName);
        const snap = await getDoc(doc(db, "users", uState.uid)).catch(
          () => null,
        );
        const d = snap?.exists() ? snap.data() : {};
        const uCls = String(
          d.studentClass || d.class || d.selectedClass || "",
        ).trim();
        const low = uCls.normalize("NFC").toLowerCase();
        const isAdmProfile =
          /medical|engineer|university|admission|মেডিকেল|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়|ভর্তি/.test(
            low,
          );
        setHasAdmissionAccess(isAdmProfile);
        if (d.name || d.fullName || d.displayName)
          setUserName(d.name || d.fullName || d.displayName);
        if (d.photoURL || d.avatar || d.profileImage)
          setAvatar(d.photoURL || d.avatar || d.profileImage);

        const isPaidOrPermitted = Boolean(
          d.isPremium ||
          d.premiumMember ||
          d.isApproved ||
          (Array.isArray(d.allowedSubjects) && d.allowedSubjects.length > 0),
        );
        const access = getUserAccessState(
          isPaidOrPermitted ? { ...d, isApproved: true } : d,
        );
        setHasAccess(Boolean(access.hasAccess || isPaidOrPermitted));

        if (access.hasAccess || isPaidOrPermitted) {
          const sSnap = await getDocs(collection(db, "subjects")).catch(
            () => null,
          );
          const permittedList = sSnap
            ? sSnap.docs
                .map((x) => ({ id: x.id, ...x.data() }))
                .filter((x) => isSubjectPermitted(x, access))
            : [];
          setSubjects(permittedList);

          const mpJob =
            Boolean(d?.sectionPermissions?.job) ||
            (Array.isArray(d?.sectionPermissions?.allowedJobSectors) &&
              d.sectionPermissions.allowedJobSectors.length > 0);
          const hasJobSub = permittedList.some((sub) =>
            /bcs|bank|ntrca|primary|job|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি|চাকরি/.test(
              (Array.isArray(sub.targetClasses)
                ? sub.targetClasses.join(" ")
                : String(sub.targetClass || "")
              ).toLowerCase(),
            ),
          );
          const finalJob = Boolean(mpJob || hasJobSub);
          setHasJobAccess(finalJob);

          const mpAdm =
            Boolean(d?.sectionPermissions?.admission) ||
            (Array.isArray(d?.sectionPermissions?.allowedAdmissionTracks) &&
              d.sectionPermissions.allowedAdmissionTracks.length > 0);
          const hasAdmSub = permittedList.some((sub) =>
            /medical|engineer|university|admission|মেডিকেল|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়|ভর্তি/.test(
              (Array.isArray(sub.targetClasses)
                ? sub.targetClasses.join(" ")
                : String(sub.targetClass || "")
              ).toLowerCase(),
            ),
          );
          setHasAdmissionAccess(Boolean(isAdmProfile || mpAdm || hasAdmSub));

          fetchUserNotifications(uCls, finalJob, access.allowedSet)
            .then(setNotifs)
            .catch(() => {});
        } else {
          setSubjects([]);
          setNotifs([]);
        }
      }),
    [],
  );

  const go = (p) => {
    setOpenMenu(null);
    navigate(p);
  };
  const act = (p) => location.pathname === p;
  const activeRouteContext = (() => {
    void layoutSyncTick;
    const p = String(location.pathname || "").toLowerCase();
    const sp = new URLSearchParams(location.search || "");
    const trackParam = String(sp.get("track") || "").toLowerCase();
    let cachedTitle = "";
    try {
      const rawCache = localStorage.getItem("mp_active_course_layout");
      if (rawCache) cachedTitle = JSON.parse(rawCache)?.title || "";
      if (!cachedTitle)
        cachedTitle = localStorage.getItem("medhapulse_student_class") || "";
    } catch {}

    const ctxStr = `${p} ${trackParam} ${cachedTitle}`.toLowerCase();

    // ?. Admission ??? ?? Admission ????? ?????? ?????
    if (
      p.startsWith("/admission") ||
      (!p.startsWith("/job") &&
        /medical|engineering|university|admission|মেডিকেল|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়|ভর্তি/.test(
          ctxStr,
        ))
    ) {
      if (/medical|মেডিকেল/.test(ctxStr)) {
        return {
          mode: "admission",
          trackKey: "medical",
          primaryLabel: "মেডিকেল ভর্তি",
          primaryPath: "/admission?track=medical",
          quizLabel: "মেডিকেল কুইজ",
          guideLabel: "মেডিকেল গাইড",
          lectureLabel: "মেডিকেল লেকচার",
          matchRegex:
            /medical|মেডিকেল|জীববিজ্ঞান|রসায়ন|পদার্থ|biology|chemistry|physics/i,
        };
      }
      if (/engineering|ইঞ্জিনিয়ারিং/.test(ctxStr)) {
        return {
          mode: "admission",
          trackKey: "engineering",
          primaryLabel: "ইঞ্জিনিয়ারিং ভর্তি",
          primaryPath: "/admission?track=engineering",
          quizLabel: "ইঞ্জিনিয়ারিং কুইজ",
          guideLabel: "ইঞ্জিনিয়ারিং গাইড",
          lectureLabel: "ইঞ্জিনিয়ারিং লেকচার",
          matchRegex:
            /engineering|ইঞ্জিনিয়ারিং|গণিত|রসায়ন|পদার্থ|math|chemistry|physics/i,
        };
      }
      return {
        mode: "admission",
        trackKey: "university",
        primaryLabel: "ভর্তি পরীক্ষা",
        primaryPath: "/admission?track=university",
        quizLabel: "ভর্তি কুইজ",
        guideLabel: "ভর্তি গাইড",
        lectureLabel: "ভর্তি লেকচার",
        matchRegex: /university|বিশ্ববিদ্যালয়|admission|ভর্তি/i,
      };
    }

    // ?. Job ??? ?? Job ????? ?????? ?????
    if (
      p.startsWith("/job") ||
      /bcs|bank|ntrca|primary|job|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি|চাকরি/.test(
        ctxStr,
      )
    ) {
      const jLabel = /bcs|বিসিএস/.test(ctxStr)
        ? "BCS"
        : /bank|ব্যাংক/.test(ctxStr)
          ? "Bank Job"
          : /ntrca|নিবন্ধন/.test(ctxStr)
            ? "NTRCA"
            : /primary|প্রাইমারি/.test(ctxStr)
              ? "Primary"
              : "Job";
      return {
        mode: "job",
        trackKey: jLabel.toLowerCase(),
        primaryLabel: `${jLabel} মডেল টেস্ট`,
        primaryPath: "/job/model-test",
        quizLabel: `${jLabel} কুইজ`,
        guideLabel: `${jLabel} গাইড`,
        lectureLabel: `${jLabel} লেকচার`,
        matchRegex:
          /bcs|bank|ntrca|primary|job|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি|চাকরি/i,
      };
    }

    // ?. ???????? ????? (HSC / SSC / Class 6-8)
    return {
      mode: "academic",
      trackKey: "academic",
      primaryLabel: "",
      primaryPath: "/home",
      quizLabel: "বিষয়ভিত্তিক কুইজ",
      guideLabel: "পাঠ্যবই ও গাইড",
      lectureLabel: "লেকচার",
      matchRegex: null,
    };
  })();

  const scopedHeaderSubjects = (() => {
    let cachedTitle = "";
    try {
      const rawCache = localStorage.getItem("mp_active_course_layout");
      if (rawCache) cachedTitle = JSON.parse(rawCache)?.title || "";
      if (!cachedTitle)
        cachedTitle = localStorage.getItem("medhapulse_student_class") || "";
    } catch {}

    const p = String(location.pathname || "").toLowerCase();
    const sp = new URLSearchParams(location.search || "");
    const trackParam = String(sp.get("track") || "").toLowerCase();
    const ctx = `${p} ${trackParam} ${cachedTitle}`.toLowerCase();

    const filtered = subjects.filter((sub) => {
      const title = String(sub.name || sub.title || "").toLowerCase();
      const target = (
        Array.isArray(sub.targetClasses)
          ? sub.targetClasses.join(" ")
          : String(sub.targetClass || "")
      ).toLowerCase();

      if (activeRouteContext.mode === "admission") {
        if (activeRouteContext.trackKey === "medical") {
          return /জীববিজ্ঞান|উদ্ভিদ|প্রাণি|রসায়ন|পদার্থ|ইংরেজি|সাধারণ জ্ঞান|biology|chemistry|physics|english|gk/.test(
            title,
          );
        }
        if (activeRouteContext.trackKey === "engineering") {
          return /গণিত|রসায়ন|পদার্থ|math|chemistry|physics/.test(title);
        }
        return (
          /university|বিশ্ববিদ্যালয়|admission|ভর্তি/.test(target) ||
          /বাংলা|ইংরেজি|সাধারণ জ্ঞান|পদার্থ|রসায়ন|জীববিজ্ঞান/.test(title)
        );
      }

      if (activeRouteContext.mode === "job") {
        if (/bcs|বিসিএস/.test(ctx))
          return /bcs|বিসিএস/.test(target) || /bcs|বিসিএস/.test(title);
        if (/bank|ব্যাংক/.test(ctx))
          return /bank|ব্যাংক/.test(target) || /bank|ব্যাংক/.test(title);
        if (/ntrca|নিবন্ধন/.test(ctx))
          return /ntrca|নিবন্ধন/.test(target) || /ntrca|নিবন্ধন/.test(title);
        if (/primary|প্রাইমারি/.test(ctx))
          return (
            /primary|প্রাইমারি/.test(target) || /primary|প্রাইমারি/.test(title)
          );
        return /bcs|bank|ntrca|primary|job|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি|চাকরি/.test(
          target,
        );
      }

      // ???????? ????? ??? (HSC / SSC / Class 6-8)
      if (cachedTitle) {
        const cLow = cachedTitle.toLowerCase();
        if (/একাদশ|দ্বাদশ|hsc/.test(cLow)) {
          return (
            /একাদশ|দ্বাদশ|hsc/.test(target) && !/admission|job/.test(target)
          );
        }
        if (/নবম|দশম|ssc/.test(cLow)) {
          return /নবম|দশম|ssc/.test(target);
        }
        if (/অষ্টম|8/.test(cLow)) return /অষ্টম|8/.test(target);
        if (/সপ্তম|7/.test(cLow)) return /সপ্তম|7/.test(target);
        if (/ষষ্ঠ|6/.test(cLow)) return /ষষ্ঠ|6/.test(target);
      }
      return true;
    });

    const baseList = filtered.length > 0 ? filtered : subjects;

    // ??? ????? ????????? ???? (???? ? ??? ?????????? ?? ? ??? ?????????????) ??? ???? ????? ?????? ????
    const seenNames = new Set();
    return baseList.filter((item) => {
      const key = String(item.name || item.title || "")
        .trim()
        .toLowerCase();
      if (!key || seenNames.has(key)) return false;
      seenNames.add(key);
      return true;
    });
  })();

  const pill = (active) =>
    `btn btn-xs h-7 rounded-full px-2.5 text-[11px] font-black whitespace-nowrap transition ${active ? "btn-warning text-neutral shadow-xs" : "border-white/25 bg-white/15 text-white hover:border-amber-400 hover:bg-white/25"}`;
  const unreadCount = notifs.filter((n) => !seenIds.includes(n.id)).length;

  const handleOpenNotif = () => {
    const next = openMenu === "notif" ? null : "notif";
    setOpenMenu(next);
    if (next === "notif" && notifs.length > 0) {
      const merged = Array.from(
        new Set([...seenIds, ...notifs.map((n) => n.id)]),
      );
      setSeenIds(merged);
      try {
        localStorage.setItem("mp_seen_notifs", JSON.stringify(merged));
      } catch {}
    }
  };

  return (
    <>
      <header
        ref={navRef}
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="navbar fixed top-0 right-0 left-0 z-[10030] h-[52px] min-h-[52px] w-full justify-between border-none px-2.5 py-1 text-white shadow-lg"
      >
        <div
          onClick={() => go("/home")}
          className="mr-auto flex shrink-0 cursor-pointer items-center transition-transform duration-200 hover:scale-[1.02]"
        >
          <MedhaPulseLogo size="sm" />
        </div>

        <div className="flex min-w-0 items-center justify-end gap-1 sm:gap-1.5">
          <div className="hidden md:block">
            <HeaderHomeButton targetPath="/home" />
          </div>
          {/* ??????? ?????????? ???????? */}
          <div className="hidden items-center gap-1.5 md:flex">
            {activeRouteContext.mode === "academic" && (
              <button
                type="button"
                onClick={() => go("/profile/payment")}
                className={pill(act("/profile/payment"))}
              >
                <span>◆</span>
                <span>প্রিমিয়াম কোর্স</span>
              </button>
            )}

            {(activeRouteContext.mode === "admission" ||
              (hasAdmissionAccess && activeRouteContext.mode !== "job")) && (
              <button
                type="button"
                onClick={() =>
                  go(
                    activeRouteContext.mode === "admission"
                      ? activeRouteContext.primaryPath
                      : "/admission",
                  )
                }
                className={pill(act("/admission"))}
              >
                <span>◎</span>
                <span>
                  {activeRouteContext.mode === "admission"
                    ? activeRouteContext.primaryLabel
                    : "ভর্তি পরীক্ষা"}
                </span>
              </button>
            )}

            {hasAccess && (
              <div
                className="relative"
                onMouseEnter={() => handleHoverOpen("quiz")}
                onMouseLeave={handleHoverClose}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu(openMenu === "quiz" ? null : "quiz")
                  }
                  className={pill(location.pathname.startsWith("/quiz"))}
                >
                  <span>◈</span>
                  <span>{activeRouteContext.quizLabel} ▾</span>
                </button>
                {openMenu === "quiz" &&
                  (() => {
                    const filteredSubs = scopedHeaderSubjects.filter((sub) =>
                      String(sub.name || sub.title || "")
                        .toLowerCase()
                        .includes(quizMenuSearch.trim().toLowerCase()),
                    );

                    const iconThemes = [
                      {
                        bg: "bg-indigo-100 text-indigo-800 border-indigo-200",
                        d: "M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25",
                      },
                      {
                        bg: "bg-emerald-100 text-emerald-800 border-emerald-200",
                        d: "M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23-.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5",
                      },
                      {
                        bg: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
                        d: "M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V13.5Zm0 2.25h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V18Zm2.498-6.75h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V13.5Zm0 2.25h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V18Zm2.504-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5Zm0 2.25h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V18Zm2.498-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5ZM8.25 6h7.5v2.25h-7.5V6ZM12 2.25c-1.892 0-3.758.11-5.593.322C5.307 2.7 4.5 3.65 4.5 4.757V19.5a2.25 2.25 0 0 0 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25V4.757c0-1.108-.806-2.057-1.907-2.185A48.507 48.507 0 0 0 12 2.25Z",
                      },
                      {
                        bg: "bg-sky-100 text-sky-800 border-sky-200",
                        d: "M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 0 0 2.25-2.25V6.75a2.25 2.25 0 0 0-2.25-2.25H6.75A2.25 2.25 0 0 0 4.5 6.75v10.5a2.25 2.25 0 0 0 2.25 2.25Zm.75-12h9v9h-9v-9Z",
                      },
                      {
                        bg: "bg-amber-100 text-amber-800 border-amber-200",
                        d: "M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5",
                      },
                      {
                        bg: "bg-rose-100 text-rose-800 border-rose-200",
                        d: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z",
                      },
                    ];

                    return (
                      <div className="bg-base-100 text-primary fixed top-[52px] left-0 z-[10045] max-h-[82dvh] w-full overflow-hidden overflow-y-auto rounded-none border-x-2 border-t-0 border-b-2 border-amber-400/85 text-left shadow-2xl backdrop-blur-md transition-all duration-150 lg:left-[12.5vw] lg:w-[75vw]">
                        {/* ?? ???? ?????? ??????? */}
                        <div className="flex h-1 w-full">
                          <div className="bg-primary flex-1" />
                          <div className="bg-secondary flex-1" />
                          <div className="flex-1 bg-amber-400" />
                        </div>

                        {/* ???????? ?????? ????? + ??????????? ????? ??? */}
                        <div
                          style={{
                            background:
                              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                          }}
                          className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-amber-400/80 px-4 py-3 text-white"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-300/60 bg-white/15 text-amber-300 shadow-xs">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="2.2"
                                stroke="currentColor"
                                className="h-4 w-4"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342"
                                />
                              </svg>
                            </div>
                            <div>
                              <span className="block text-xs font-black tracking-wide text-white uppercase">
                                বিষয় নির্বাচন (SUBJECT DIRECTORY)
                              </span>
                              <span className="text-[10px] font-bold text-amber-200/90">
                                যেকোনো বিষয়ে ক্লিক করে অধ্যায়ভিত্তিক কুইজ শুরু করুন
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={quizMenuSearch}
                              onChange={(e) =>
                                setQuizMenuSearch(e.target.value)
                              }
                              placeholder="🔍 বিষয় খুঁজুন..."
                              className="input input-xs h-7 w-36 rounded-full border-amber-300/50 bg-white/15 px-3 text-[11px] font-bold text-white placeholder:text-white/70 focus:border-amber-300 focus:outline-none sm:w-44"
                            />
                            <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-black shadow-2xs">
                              {scopedHeaderSubjects.length} টি
                            </span>
                          </div>
                        </div>

                        {/* ? ?????? ????????? ???? ????? */}
                        <div className="bg-base-200/35 grid grid-cols-1 gap-2.5 p-3.5 sm:grid-cols-2 lg:grid-cols-3">
                          {filteredSubs.length === 0 ? (
                            <div className="text-primary/70 col-span-full py-6 text-center text-xs font-black">
                              কোনো বিষয় খুঁজে পাওয়া যায়নি।
                            </div>
                          ) : (
                            filteredSubs.map((s, idx) => {
                              const theme = iconThemes[idx % iconThemes.length];
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    setQuizMenuSearch("");
                                    go(`/quiz/subject/${s.id}`);
                                  }}
                                  className="group border-primary/15 bg-base-100 relative flex h-full w-full cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-2xl border p-3 text-left shadow-2xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-amber-400 hover:bg-gradient-to-r hover:from-[#090d3a] hover:to-[#3b0764] hover:text-white hover:shadow-lg"
                                >
                                  <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

                                  <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                                    <span
                                      className={`group-hover:text-neutral flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 group-hover:scale-110 group-hover:border-amber-300 group-hover:bg-amber-400 ${theme.bg}`}
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="2"
                                        stroke="currentColor"
                                        className="h-4 w-4"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d={theme.d}
                                        />
                                      </svg>
                                    </span>

                                    <div className="min-w-0">
                                      <div className="line-clamp-1 text-xs leading-snug font-black">
                                        {s.name || s.title}
                                      </div>
                                      <div className="text-base-content/55 mt-0.5 truncate text-[10px] font-bold transition-colors group-hover:text-amber-200">
                                        অধ্যায়ভিত্তিক কুইজ
                                      </div>
                                    </div>
                                  </div>

                                  <span className="bg-primary/5 text-primary relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-white/15 group-hover:text-amber-300">
                                    →
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>

                        {/* ????? ????-??????? ????? ??? */}
                        <div className="border-base-200 bg-base-100 flex items-center justify-between border-t px-4 py-2 text-[11px]">
                          <span className="text-base-content/65 font-bold">
                            ✨ MedhaPulse Smart Quiz Bank
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setQuizMenuSearch("");
                              go("/quiz");
                            }}
                            className="text-secondary font-black hover:underline"
                          >
                            সব বিষয় দেখুন →
                          </button>
                        </div>
                      </div>
                    );
                  })()}
              </div>
            )}

            {hasAccess && (
              <button
                type="button"
                onClick={() => go("/books")}
                className={pill(act("/books"))}
              >
                <span>▣</span>
                <span>{activeRouteContext.guideLabel}</span>
              </button>
            )}

            {(activeRouteContext.mode === "admission" ||
              activeRouteContext.mode === "job" ||
              hasJobAccess) && (
              <button
                type="button"
                onClick={() =>
                  go(
                    activeRouteContext.mode === "admission"
                      ? `/admission/model-test?track=${activeRouteContext.trackKey}`
                      : "/job/model-test",
                  )
                }
                className={pill(
                  location.pathname.startsWith("/admission/model-test") ||
                    act("/job/model-test"),
                )}
              >
                <span>🎯</span>
                <span>
                  {activeRouteContext.mode === "admission"
                    ? activeRouteContext.trackKey === "medical"
                      ? "মেডিকেল মডেল টেস্ট"
                      : activeRouteContext.trackKey === "engineering"
                        ? "ইঞ্জিনিয়ারিং মডেল টেস্ট"
                        : "ভর্তি মডেল টেস্ট"
                    : activeRouteContext.mode === "job"
                      ? activeRouteContext.primaryLabel
                      : "মডেল টেস্ট"}
                </span>
              </button>
            )}

            {activeRouteContext.mode !== "admission" &&
              (activeRouteContext.mode === "job" || hasJobAccess) && (
                <button
                  type="button"
                  onClick={() => go("/job/circulars")}
                  className={pill(act("/job/circulars") || act("/job"))}
                >
                  <span>📢</span>
                  <span>নিয়োগ বিজ্ঞপ্তি</span>
                </button>
              )}

            {hasAccess && (
              <div
                className="relative"
                onMouseEnter={() => handleHoverOpen("lecture")}
                onMouseLeave={handleHoverClose}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu(openMenu === "lecture" ? null : "lecture")
                  }
                  className={pill(
                    act("/videos") ||
                      act("/lecture-pdfs") ||
                      act("/animated-lectures"),
                  )}
                >
                  <span>▶</span>
                  <span>{activeRouteContext.lectureLabel} ▾</span>
                </button>
                {openMenu === "lecture" && (
                  <div
                    onMouseEnter={() => handleHoverOpen("lecture")}
                    onMouseLeave={handleHoverClose}
                    className="card bg-base-100 text-primary fixed top-[54px] left-[2vw] z-[999] max-h-[82dvh] w-[96vw] overflow-hidden overflow-y-auto rounded-3xl border-2 border-amber-400/80 text-left shadow-2xl backdrop-blur-md transition-all duration-200 lg:left-[12.5vw] lg:w-[75vw]"
                  >
                    <div
                      style={{
                        background:
                          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }}
                      className="border-b border-amber-400/70 px-3.5 py-2 text-[11px] font-black tracking-wide text-white uppercase"
                    >
                      🎓 লেকচার ও নোটস
                    </div>
                    <ul className="menu grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">
                      <li>
                        <button
                          type="button"
                          onClick={() => go("/videos")}
                          className="group text-primary hover:bg-primary flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-black transition-all duration-200 hover:translate-x-1 hover:text-white"
                        >
                          <span className="bg-error/15 text-error flex h-6 w-6 items-center justify-center rounded-lg group-hover:bg-white/20 group-hover:text-white">
                            ▶
                          </span>
                          <span>ভিডিও লেকচার</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => go("/lecture-pdfs")}
                          className="group text-primary hover:bg-primary flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-black transition-all duration-200 hover:translate-x-1 hover:text-white"
                        >
                          <span className="bg-secondary/15 text-secondary flex h-6 w-6 items-center justify-center rounded-lg group-hover:bg-white/20 group-hover:text-white">
                            📄
                          </span>
                          <span>লেকচার শিট PDF</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => go("/animated-lectures")}
                          className="group text-primary hover:bg-primary flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-black transition-all duration-200 hover:translate-x-1 hover:text-white"
                        >
                          <span className="bg-warning/25 flex h-6 w-6 items-center justify-center rounded-lg text-amber-700 group-hover:bg-white/20 group-hover:text-white">
                            ✨
                          </span>
                          <span>অ্যানিমেটেড ক্লাস</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ??? ??? ???? */}
          <ThemeModeToggle />

          {/* ????? ????????? ????? ????? ???? ? ???????? */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "cart" ? null : "cart")}
              className="btn btn-xs btn-circle relative h-8 w-8 border-amber-400/75 bg-white/15 text-amber-300 transition-transform duration-200 hover:scale-105 hover:border-amber-300 hover:bg-white/25"
              title="Selected Courses Cart"
            >
              <span className="text-sm">🛒</span>
              {courseCartItems.length > 0 && (
                <span className="badge badge-warning badge-xs text-neutral absolute -top-1 -right-1 font-black shadow-xs">
                  {courseCartItems.length}
                </span>
              )}
            </button>

            {openMenu === "cart" && (
              <div className="card bg-base-100 text-primary fixed inset-x-2.5 top-14 z-[10040] mx-auto max-w-sm overflow-hidden rounded-3xl border-2 border-amber-400/80 text-left shadow-2xl sm:absolute sm:inset-x-auto sm:top-10 sm:right-0 sm:w-88 sm:max-w-none">
                <div className="flex h-1 w-full">
                  <div className="bg-primary flex-1" />
                  <div className="bg-secondary flex-1" />
                  <div className="flex-1 bg-amber-400" />
                </div>

                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex items-center justify-between border-b-2 border-amber-400/80 px-3.5 py-2.5 text-white"
                >
                  <span className="text-xs font-black">
                    🛒 কোর্স কার্ট (Selected Cart)
                  </span>
                  <span className="badge badge-warning badge-xs text-neutral font-black">
                    {courseCartItems.length} টি
                  </span>
                </div>

                <div className="space-y-2.5 p-3">
                  {courseCartItems.length === 0 ? (
                    <div className="space-y-2">
                      <div className="bg-base-200/70 flex items-center justify-between rounded-2xl border border-amber-400/50 px-3 py-2">
                        <span className="text-primary text-[11px] font-black">
                          🎓 কোর্স সিলেক্ট করে কার্টে নিন
                        </span>
                        <span className="badge badge-primary badge-xs font-black">
                          FREE / PAID
                        </span>
                      </div>

                      <div className="mp-sleek-scroll max-h-56 space-y-1.5 overflow-y-auto pr-0.5">
                        {PREMIUM_COURSE_CATALOG.map((course) => {
                          const alreadyOwned = isCourseActiveInProfile(
                            course.title,
                          );
                          return (
                            <div
                              key={course.id}
                              onClick={() => {
                                if (alreadyOwned) {
                                  activateCourseLayoutAndNavigate(course.title);
                                } else {
                                  toggleCartCourse(course);
                                }
                              }}
                              className="border-primary/15 bg-base-200/50 hover:bg-base-200 flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-2.5 transition-all hover:border-amber-400"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="badge badge-primary badge-outline badge-xs text-[8.5px] font-black">
                                    {course.badge}
                                  </span>
                                  <span className="text-secondary text-[11px] font-black">
                                    ৳{course.price}
                                  </span>
                                </div>
                                <div className="text-primary mt-0.5 text-xs leading-snug font-black">
                                  {course.title}
                                </div>
                              </div>

                              {alreadyOwned ? (
                                <span className="badge badge-success badge-xs shrink-0 font-black text-white">
                                  ✓ Active
                                </span>
                              ) : (
                                <span className="btn btn-xs btn-primary h-7 min-h-7 shrink-0 rounded-full px-2.5 text-[10px] font-black text-white">
                                  + Add
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="mp-sleek-scroll max-h-52 space-y-1.5 overflow-y-auto pr-0.5">
                        {courseCartItems.map((item) => (
                          <div
                            key={item.id}
                            style={{
                              background:
                                "linear-gradient(125deg, #090d3a 0%, #3b0764 60%, #86198f 100%)",
                            }}
                            className="flex items-center justify-between gap-2 rounded-2xl border border-amber-400/80 p-2.5 text-white shadow-xs"
                          >
                            <div className="min-w-0">
                              <span className="badge badge-warning badge-xs text-neutral text-[8.5px] font-black">
                                {item.badge}
                              </span>
                              <div className="mt-0.5 text-xs leading-snug font-black text-white">
                                {item.title}
                              </div>
                              <div className="text-[11px] font-black text-amber-300">
                                ৳{item.price}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleCartCourse(item)}
                              title="কার্ট থেকে সরান"
                              className="btn btn-xs btn-circle hover:bg-error border-white/25 bg-white/15 font-black text-white"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="text-primary flex items-center justify-between rounded-2xl border border-amber-400/70 bg-amber-400/15 px-3 py-2 text-xs font-black">
                        <span>সর্বমোট মূল্য:</span>
                        <span className="badge badge-warning badge-sm text-neutral font-black">
                          ৳{cartTotalAmount}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPayMethod("bKash");
                            setPayModalOpen(true);
                            setOpenMenu(null);
                          }}
                          style={{ backgroundColor: "#e2136e" }}
                          className="btn btn-xs h-8 min-h-8 rounded-full border-0 text-[11px] font-black text-white shadow-sm hover:brightness-110"
                        >
                          bKash Pay
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPayMethod("Nagad");
                            setPayModalOpen(true);
                            setOpenMenu(null);
                          }}
                          style={{ backgroundColor: "#f7941d" }}
                          className="btn btn-xs h-8 min-h-8 rounded-full border-0 text-[11px] font-black text-white shadow-sm hover:brightness-110"
                        >
                          Nagad Pay
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={handleOpenNotif}
              className="btn btn-xs btn-circle h-8 w-8 border-white/25 bg-white/15 text-white transition-transform duration-200 hover:scale-105 hover:border-amber-400 hover:bg-white/25"
              title="নোটিফিকেশন"
            >
              <span className="text-sm">🔔</span>
              {unreadCount > 0 && (
                <span className="badge badge-error badge-xs absolute -top-1 -right-1 animate-pulse font-black text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {openMenu === "notif" && (
              <div className="card border-primary/20 bg-base-100 text-primary absolute top-10 right-0 z-[999] w-72 overflow-hidden rounded-2xl border shadow-2xl sm:w-80">
                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex items-center justify-between border-b-2 border-amber-400/80 px-3.5 py-2.5 text-white"
                >
                  <span className="text-xs font-black">
                    🔔 সাম্প্রতিক নোটিফিকেশন
                  </span>
                  <span className="badge badge-warning badge-xs text-neutral font-black">
                    {notifs.length}
                  </span>
                </div>
                <div className="divide-base-200 max-h-72 divide-y overflow-y-auto p-1.5">
                  {notifs.length === 0 ? (
                    <p className="text-base-content/60 p-4 text-center text-xs font-bold">
                      এখনো কোনো নতুন নোটিফিকেশন নেই।
                    </p>
                  ) : (
                    notifs.slice(0, 12).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => go(n.path || "/home")}
                        className="group hover:bg-base-200/80 flex w-full flex-col gap-1 rounded-xl p-2.5 text-left transition-all duration-200 hover:translate-x-1"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`badge badge-xs font-black ${n.badgeColor || "badge-primary text-white"}`}
                          >
                            {n.type || "NEW"}
                          </span>
                          <span className="text-base-content/60 text-[10px] font-bold">
                            {n.timeLabel || ""}
                          </span>
                        </div>
                        <p className="text-primary group-hover:text-secondary line-clamp-2 text-xs font-extrabold">
                          {n.title}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ???????-????????? ???????? ????????? ? ??????????? ???????? ???? */}
          <div
            className="relative"
            onMouseEnter={() => handleHoverOpen("profile")}
            onMouseLeave={handleHoverClose}
          >
            <button
              type="button"
              onClick={() =>
                setOpenMenu(openMenu === "profile" ? null : "profile")
              }
              className="group flex aspect-square h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-amber-400/85 p-0 shadow-sm transition-all duration-200 hover:scale-105 hover:border-amber-300"
              title="প্রোফাইল মেনু"
            >
              <img
                src={avatar}
                alt="Profile"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                }}
                className="aspect-square h-full w-full shrink-0 rounded-full object-cover"
              />
            </button>

            {openMenu === "profile" && (
              <div
                onMouseEnter={() => handleHoverOpen("profile")}
                onMouseLeave={handleHoverClose}
                className="text-primary fixed top-[52px] left-0 z-[10045] max-h-[84dvh] w-full overflow-hidden overflow-y-auto rounded-none border-x-2 border-t-0 border-b-2 border-amber-400/85 bg-white pb-8 text-left shadow-2xl transition-all duration-200 sm:pb-4 lg:left-[12.5vw] lg:w-[75vw]"
              >
                {/* ?? ???? ??????? */}
                <div className="flex h-1 w-full">
                  <div className="bg-primary flex-1" />
                  <div className="bg-secondary flex-1" />
                  <div className="flex-1 bg-amber-400" />
                </div>

                {/* ?????? ???????? ????? ????? */}
                <div
                  style={{
                    background:
                      "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="relative overflow-hidden border-b-2 border-amber-400/80 p-3.5 text-white"
                >
                  <div className="pointer-events-none absolute -top-6 -right-6 h-20 w-20 rounded-full bg-amber-400/20 blur-xl" />
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="relative shrink-0">
                        <img
                          src={avatar}
                          alt="Avatar"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                          }}
                          className="h-10 w-10 rounded-full border-2 border-amber-300 object-cover shadow-md"
                        />
                        <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#090d3a] bg-emerald-400" />
                      </div>
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-black tracking-wide text-white">
                          {userName || "SMART PORTAL"}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-amber-200">
                          <span>
                            {hasAccess
                              ? "✨ Active Member"
                              : "🎓 Student Account"}
                          </span>
                        </span>
                      </div>
                    </div>

                    {hasAccess && (
                      <span className="badge badge-warning badge-xs sm:badge-sm text-neutral shrink-0 font-black shadow-xs">
                        👑 PRO
                      </span>
                    )}
                  </div>
                </div>

                {/* ???????-??????? ???? ????????? */}
                <div className="grid grid-cols-1 gap-2 bg-white p-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(() => {
                    const renderNavBtn = (item) => {
                      const active = act(item.path);
                      return (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => go(item.path)}
                          style={
                            active
                              ? {
                                  background:
                                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                }
                              : undefined
                          }
                          className={`group relative flex w-full cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-2xl px-3 py-2 text-left transition-all duration-200 ease-out ${
                            active
                              ? "border border-amber-400/70 text-white shadow-md"
                              : "border-primary/15 text-primary border bg-white shadow-2xs hover:-translate-y-0.5 hover:border-amber-400 hover:bg-gradient-to-r hover:from-[#090d3a] hover:via-[#3b0764] hover:to-[#86198f] hover:text-white hover:shadow-md active:scale-[0.98] active:bg-gradient-to-r active:from-[#090d3a] active:to-[#86198f] active:text-white"
                          }`}
                        >
                          <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

                          <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${
                                active
                                  ? "text-neutral bg-amber-400"
                                  : `${item.iconBg} group-hover:bg-white/20 group-hover:text-white`
                              }`}
                            >
                              <svg
                                xmlns="http://w3.org"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="2.1"
                                stroke="currentColor"
                                className="h-4 w-4"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d={item.svgPath}
                                />
                              </svg>
                            </span>

                            <div className="min-w-0">
                              <div className="truncate text-xs font-black">
                                {item.label}
                              </div>
                              <div
                                className={`truncate text-[9px] font-bold ${
                                  active
                                    ? "text-amber-200"
                                    : "text-base-content/55 group-hover:text-amber-200"
                                }`}
                              >
                                {item.sub}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    };

                    return (
                      <>
                        {!myCoursesDropdownOpen &&
                          renderNavBtn({
                            label: "প্রোফাইল",
                            sub: "My Account & Info",
                            path: "/profile",
                            iconBg: "bg-indigo-100 text-indigo-800",
                            svgPath:
                              "M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z",
                          })}

                        {/* DaisyUI Premium My Courses Dropdown */}
                        <div
                          className={`overflow-hidden rounded-none border border-amber-400/75 bg-white shadow-2xs transition-all ${myCoursesDropdownOpen ? "order-last col-span-full" : ""}`}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMyCoursesDropdownOpen((prev) => !prev);
                            }}
                            className="hover:bg-base-200 flex w-full cursor-pointer items-center justify-between gap-2.5 px-3 py-2 text-left transition-colors"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                style={{
                                  background:
                                    "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                }}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-400/80 text-sm text-amber-300 shadow-2xs"
                              >
                                🎓
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-primary truncate text-xs font-black">
                                    আমার কোর্সসমূহ
                                  </span>
                                  <span className="badge badge-warning badge-xs text-neutral font-black">
                                    {headerEnrolledCourses.length}
                                  </span>
                                </div>
                                <div className="text-base-content/60 truncate text-[9px] font-bold">
                                  My Courses &amp; Routes
                                </div>
                              </div>
                            </div>

                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth="2.6"
                              stroke="currentColor"
                              className={`text-secondary h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                                myCoursesDropdownOpen ? "rotate-180" : ""
                              }`}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="m19.5 8.25-7.5 7.5-7.5-7.5"
                              />
                            </svg>
                          </button>

                          {myCoursesDropdownOpen && (
                            <div className="mp-sleek-scroll max-h-[62dvh] space-y-2.5 overflow-y-auto border-t border-amber-400/50 bg-white p-2.5 pb-3 text-left">
                              {/* ১. অনুমোদিত ও অ্যাক্টিভ ক্লাসসমূহ (Desktop 3-Column Emerald Green) */}
                              {headerEnrolledCourses.length > 0 && (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-success text-[11px] font-black">
                                      ✓ অনুমোদিত ও অ্যাক্টিভ ক্লাস (
                                      {headerEnrolledCourses.length})
                                    </span>
                                    <span className="text-base-content/55 text-[10px] font-bold">
                                      ক্লিক করে প্রবেশ করুন
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                    {headerEnrolledCourses.map(
                                      (rawItem, cIdx) => {
                                        const cTitle =
                                          typeof rawItem === "string"
                                            ? rawItem
                                            : rawItem?.title || "";
                                        const meta =
                                          typeof rawItem === "object" &&
                                          rawItem?.route
                                            ? rawItem
                                            : resolveCourseRouteAndPermissions(
                                                cTitle,
                                              );
                                        const activeSavedTitle = (() => {
                                          try {
                                            const raw = localStorage.getItem(
                                              "mp_active_course_layout",
                                            );
                                            const parsed = raw
                                              ? JSON.parse(raw)
                                              : null;
                                            return String(
                                              parsed?.courseTitle || "",
                                            ).trim();
                                          } catch {
                                            return "";
                                          }
                                        })();
                                        const isCurrentActive = activeSavedTitle
                                          ? activeSavedTitle.toLowerCase() ===
                                            cTitle.trim().toLowerCase()
                                          : cIdx === 0;
                                        const isApprovedClass =
                                          String(meta?.badge || "").includes(
                                            "APPROVED",
                                          ) || Boolean(rawItem?.isApproved);

                                        return (
                                          <button
                                            key={cIdx}
                                            type="button"
                                            onClick={() =>
                                              activateCourseLayoutAndNavigate(
                                                cTitle,
                                              )
                                            }
                                            style={
                                              isCurrentActive
                                                ? {
                                                    background:
                                                      "linear-gradient(125deg, #064e3b 0%, #047857 55%, #059669 100%)",
                                                    boxShadow:
                                                      "0 8px 20px -4px rgba(16, 185, 129, 0.45)",
                                                  }
                                                : undefined
                                            }
                                            className={`group flex h-full w-full cursor-pointer items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left transition-all duration-200 ${
                                              isCurrentActive
                                                ? "border-2 border-emerald-300 text-white ring-2 ring-emerald-400/35"
                                                : "text-base-content border border-emerald-500/40 bg-emerald-500/10 hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-500/15 hover:shadow-sm"
                                            }`}
                                          >
                                            <div className="min-w-0 flex-1">
                                              <div className="mb-1 flex flex-wrap items-center gap-1">
                                                <span
                                                  className={`badge badge-xs text-[8px] font-black tracking-wide ${
                                                    isCurrentActive
                                                      ? "border-emerald-200 bg-white text-emerald-900"
                                                      : "badge-success text-white"
                                                  }`}
                                                >
                                                  {isApprovedClass
                                                    ? "✓ APPROVED CLASS"
                                                    : meta.badge}
                                                </span>
                                                {isCurrentActive && (
                                                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/70 bg-emerald-950/40 px-1.5 py-0.5 text-[8.5px] font-black text-emerald-100">
                                                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-300" />
                                                    সক্রিয়
                                                  </span>
                                                )}
                                              </div>
                                              <div
                                                className={`line-clamp-2 text-xs leading-snug font-black ${
                                                  isCurrentActive
                                                    ? "text-white"
                                                    : "text-emerald-900 dark:text-emerald-200"
                                                }`}
                                              >
                                                {cTitle}
                                              </div>
                                            </div>
                                            {isCurrentActive ? (
                                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-white text-[11px] font-black text-emerald-800 shadow-sm">
                                                ✓
                                              </span>
                                            ) : (
                                              <span className="badge badge-success badge-outline badge-xs shrink-0 px-2 py-2 text-[9.5px] font-black transition-transform group-hover:translate-x-0.5">
                                                প্রবেশ →
                                              </span>
                                            )}
                                          </button>
                                        );
                                      },
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* ?. ????????? ??????? ????? ? ?????? bKash / Nagad Pay */}
                              {courseCartItems.length > 0 && (
                                <div
                                  style={{
                                    background:
                                      "linear-gradient(135deg, rgba(9, 13, 58, 0.06) 0%, rgba(134, 25, 143, 0.1) 100%)",
                                  }}
                                  className="rounded-2xl border-2 border-amber-400 p-2.5 shadow-xs"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-primary text-xs font-black">
                                      🛒 সিলেক্টেড কার্ট ({courseCartItems.length}
                                      টি)
                                    </span>
                                    <span className="badge badge-warning badge-sm text-neutral font-black">
                                      মোট: ৳{cartTotalAmount}
                                    </span>
                                  </div>
                                  <div className="mt-2 grid grid-cols-2 gap-2">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setPayMethod("bKash");
                                        setPayModalOpen(true);
                                        setOpenMenu(null);
                                      }}
                                      style={{ backgroundColor: "#e2136e" }}
                                      className="btn btn-xs h-8 min-h-8 rounded-full border-0 text-[11px] font-black text-white shadow-sm hover:brightness-110"
                                    >
                                      bKash Pay
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setPayMethod("Nagad");
                                        setPayModalOpen(true);
                                        setOpenMenu(null);
                                      }}
                                      style={{ backgroundColor: "#f7941d" }}
                                      className="btn btn-xs h-8 min-h-8 rounded-full border-0 text-[11px] font-black text-white shadow-sm hover:brightness-110"
                                    >
                                      Nagad Pay
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* ?. ????????? Admission ? Job ????? ???????? */}
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between px-0.5">
                                  <span className="text-primary text-[11px] font-black">
                                    🎓 Admission &amp; Job কোর্সসমূহ
                                  </span>
                                  <span className="text-secondary text-[9.5px] font-bold">
                                    ট্যাপ করে কার্টে নিন
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                  {PREMIUM_COURSE_CATALOG.map((course) => {
                                    const alreadyOwned =
                                      isCourseActiveInProfile(course.title);
                                    const inCart = courseCartItems.some(
                                      (x) => x.id === course.id,
                                    );
                                    return (
                                      <div
                                        key={course.id}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (alreadyOwned) {
                                            activateCourseLayoutAndNavigate(
                                              course.title,
                                            );
                                          } else {
                                            toggleCartCourse(course);
                                          }
                                        }}
                                        style={
                                          inCart
                                            ? {
                                                background:
                                                  "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                              }
                                            : undefined
                                        }
                                        className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border p-2.5 transition-all duration-150 ${
                                          inCart
                                            ? "border-amber-400 text-white shadow-sm"
                                            : "border-primary/15 bg-base-200/55 text-primary hover:bg-base-200 hover:border-amber-400"
                                        }`}
                                      >
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center gap-1.5">
                                            <span
                                              className={`badge badge-xs text-[8.5px] font-black ${
                                                inCart
                                                  ? "badge-warning text-neutral"
                                                  : "badge-primary badge-outline"
                                              }`}
                                            >
                                              {course.badge}
                                            </span>
                                            <span
                                              className={`text-[11px] font-black ${
                                                inCart
                                                  ? "text-amber-300"
                                                  : "text-secondary"
                                              }`}
                                            >
                                              ৳{course.price}
                                            </span>
                                          </div>
                                          <div
                                            className={`mt-1 text-xs leading-snug font-black ${
                                              inCart
                                                ? "text-white"
                                                : "text-primary"
                                            }`}
                                          >
                                            {course.title}
                                          </div>
                                        </div>

                                        {alreadyOwned ? (
                                          <span className="badge badge-success badge-xs shrink-0 font-black text-white">
                                            ✓ Active
                                          </span>
                                        ) : (
                                          <span
                                            className={`btn btn-xs h-7 min-h-7 shrink-0 rounded-full px-2.5 text-[10px] font-black ${
                                              inCart
                                                ? "btn-warning text-neutral"
                                                : "btn-primary text-white"
                                            }`}
                                          >
                                            {inCart ? "✓ Added" : "+ Add"}
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {!myCoursesDropdownOpen && (
                          <>
                            {renderNavBtn({
                              label: "ফলাফল",
                              sub: "Results & Certificates",
                              path: "/results",
                              iconBg: "bg-emerald-100 text-emerald-700",
                              svgPath:
                                "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z",
                            })}

                            {renderNavBtn({
                              label: "লিডারবোর্ড",
                              sub: "Class Merit Ranking",
                              path: "/leaderboard",
                              iconBg: "bg-amber-100 text-amber-700",
                              svgPath:
                                "M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0",
                            })}

                            {renderNavBtn({
                              label: "স্টাডি লকার",
                              sub: "Saved Notes & Vault",
                              path: "/locker",
                              iconBg: "bg-fuchsia-100 text-fuchsia-700",
                              svgPath:
                                "M20.25 7.5l-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z",
                            })}
                          </>
                        )}
                      </>
                    );
                  })()}

                  {!myCoursesDropdownOpen && (
                    <div className="border-base-200 border-t pt-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          setOpenMenu(null);
                          await signOut(auth);
                          navigate("/");
                        }}
                        className="group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl border border-rose-200/80 bg-rose-50/70 px-3 py-2 text-left text-rose-600 transition-all duration-200 hover:translate-x-1 hover:bg-rose-600 hover:text-white hover:shadow-sm"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 transition-colors group-hover:bg-white/20 group-hover:text-white">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth="2.2"
                              stroke="currentColor"
                              className="h-4 w-4"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                              />
                            </svg>
                          </span>
                          <div>
                            <div className="text-xs font-black">লগআউট</div>

                            <div className="text-[9px] font-bold opacity-75">
                              Sign Out Safely
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-black">→</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ?????? ???: ?-???? ???? ???? (?) ? ???????? ??????? */}
          <div className="relative shrink-0 md:hidden">
            <button
              type="button"
              onClick={() =>
                setOpenMenu(openMenu === "mobileNav" ? null : "mobileNav")
              }
              aria-label="Mobile Menu"
              className={`btn btn-xs btn-circle aspect-square h-8 w-8 shrink-0 border transition-all duration-200 ${
                openMenu === "mobileNav"
                  ? "btn-warning text-neutral border-amber-300 shadow-md"
                  : "border-amber-400/80 bg-white/15 text-amber-300 hover:bg-white/25"
              }`}
            >
              {openMenu === "mobileNav" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2.5"
                  stroke="currentColor"
                  className="h-4 w-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18 18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2.5"
                  stroke="currentColor"
                  className="h-4 w-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                  />
                </svg>
              )}
            </button>

            {openMenu === "mobileNav" && (
              <>
                <div
                  onClick={() => setOpenMenu(null)}
                  className="fixed inset-0 top-[52px] z-[998] bg-[#06092b]/65 backdrop-blur-xs"
                />
                <div className="card bg-base-100 text-primary fixed top-[58px] right-2.5 left-2.5 z-[999] mx-auto flex max-h-[82dvh] max-w-md flex-col overflow-hidden rounded-3xl border border-amber-400/70 text-left shadow-2xl">
                  <div className="flex h-1 w-full shrink-0">
                    <div className="bg-primary flex-1" />
                    <div className="bg-secondary flex-1" />
                    <div className="flex-1 bg-amber-400" />
                  </div>
                  <div
                    style={{
                      background:
                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="flex shrink-0 items-center justify-between border-b-2 border-amber-400/80 px-4 py-2.5 text-white"
                  >
                    <span className="text-xs font-black tracking-wider uppercase">
                      MEDHAPULSE NAVIGATION
                    </span>
                    <span className="badge badge-warning badge-xs text-neutral font-black">
                      SMART MENU
                    </span>
                  </div>

                  <div className="space-y-3.5 overflow-y-auto p-3.5 pb-14">
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {
                          label: "প্রিমিয়াম কোর্স",
                          sub: "Course Access",
                          path: "/profile/payment",
                          show: activeRouteContext.mode === "academic",
                          badge: "PRO",
                        },
                        {
                          label:
                            activeRouteContext.mode === "admission"
                              ? activeRouteContext.primaryLabel
                              : "ভর্তি পরীক্ষা",
                          sub: "Admission Prep",
                          path:
                            activeRouteContext.mode === "admission"
                              ? activeRouteContext.primaryPath
                              : "/admission",
                          show:
                            activeRouteContext.mode === "admission" ||
                            (hasAdmissionAccess &&
                              activeRouteContext.mode !== "job"),
                          badge: "ADM",
                        },
                        {
                          label: activeRouteContext.quizLabel,
                          sub: "Live MCQ Exam",
                          path: "/quiz",
                          show: hasAccess,
                          badge: "MCQ",
                        },
                        {
                          label: activeRouteContext.guideLabel,
                          sub: "Study Guide",
                          path: "/books",
                          show: hasAccess,
                          badge: "GUIDE",
                        },
                        {
                          label:
                            activeRouteContext.mode === "job"
                              ? activeRouteContext.primaryLabel
                              : "মডেল টেস্ট",
                          sub: "Job Model Exam",
                          path: "/job/model-test",
                          show:
                            activeRouteContext.mode !== "admission" &&
                            (activeRouteContext.mode === "job" || hasJobAccess),
                          badge: "JOB",
                        },
                        {
                          label: "নিয়োগ বিজ্ঞপ্তি",
                          sub: "Govt & Bank Jobs",
                          path: "/job/circulars",
                          show:
                            activeRouteContext.mode !== "admission" &&
                            (activeRouteContext.mode === "job" || hasJobAccess),
                          badge: "NEW",
                        },
                      ]
                        .filter((x) => x.show)
                        .map((nav) => {
                          const isAct = location.pathname.startsWith(nav.path);
                          return (
                            <button
                              key={nav.path}
                              type="button"
                              onClick={() => go(nav.path)}
                              style={
                                isAct
                                  ? {
                                      background:
                                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                    }
                                  : undefined
                              }
                              className={`flex flex-col justify-between gap-1.5 rounded-2xl border p-3 text-left transition-all last:odd:col-span-2 ${
                                isAct
                                  ? "border-amber-400 text-white shadow-md"
                                  : "border-primary/15 bg-base-200/50 text-primary hover:border-amber-400"
                              }`}
                            >
                              <div className="flex w-full items-center justify-between">
                                <span className="text-xs font-black">
                                  {nav.label}
                                </span>
                                <span className="badge badge-warning badge-xs text-neutral text-[9px] font-black">
                                  {nav.badge}
                                </span>
                              </div>
                              <span
                                className={`text-[10px] font-bold ${isAct ? "text-amber-200" : "text-base-content/60"}`}
                              >
                                {nav.sub}
                              </span>
                            </button>
                          );
                        })}
                    </div>

                    {hasAccess && (
                      <div className="border-base-200 space-y-1.5 border-t pt-2.5">
                        <div className="text-secondary px-1 text-[10px] font-black tracking-wider uppercase">
                          🎓 লেকচার ও ডিজিটাল ক্লাস
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => go("/videos")}
                            className="rounded-2xl border border-rose-200 bg-rose-50 p-2.5 text-center text-[11px] font-black text-rose-700 transition-transform active:scale-95"
                          >
                            ▶ ভিডিও ক্লাস
                          </button>
                          <button
                            type="button"
                            onClick={() => go("/lecture-pdfs")}
                            className="rounded-2xl border border-indigo-200 bg-indigo-50 p-2.5 text-center text-[11px] font-black text-indigo-800 transition-transform active:scale-95"
                          >
                            📄 লেকচার PDF
                          </button>
                          <button
                            type="button"
                            onClick={() => go("/animated-lectures")}
                            className="rounded-2xl border border-amber-300 bg-amber-50 p-2.5 text-center text-[11px] font-black text-amber-800 transition-transform active:scale-95"
                          >
                            ✨ অ্যানিমেটেড
                          </button>
                        </div>
                      </div>
                    )}

                    {hasAccess && scopedHeaderSubjects.length > 0 && (
                      <div className="border-base-200 space-y-1.5 border-t pt-2.5">
                        <div className="flex items-center justify-between px-1">
                          <span className="text-primary text-[10px] font-black uppercase">
                            📘 বিষয়ভিত্তিক কুইজ ({scopedHeaderSubjects.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => go("/quiz")}
                            className="text-secondary text-[10px] font-black"
                          >
                            সব দেখুন →
                          </button>
                        </div>
                        {scopedHeaderSubjects.map((s, idx) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => go(`/quiz/subject/${s.id}`)}
                            className="border-primary/15 bg-base-200/45 text-primary hover:bg-primary flex w-full items-center justify-between rounded-2xl border px-3 py-2 text-left text-xs font-extrabold transition-all hover:border-amber-400 hover:text-white"
                          >
                            <span>
                              {idx + 1}. {s.name || s.title}
                            </span>
                            <span className="text-secondary font-black">→</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>
      <div
        style={{ height: "calc(52px + env(safe-area-inset-top, 0px))" }}
        className="w-full shrink-0"
      />

      {selectedCourseDetail &&
        typeof document !== "undefined" &&
        createPortal(
          (() => {
            const info = getCoursePremiumDetails(selectedCourseDetail);
            const owned = isCourseActiveInProfile(selectedCourseDetail.title);
            return (
              <div
                onClick={() => setSelectedCourseDetail(null)}
                className="fixed inset-0 z-[10095] flex items-center justify-center bg-[#090d3a]/75 p-3 text-left backdrop-blur-xs"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="card bg-base-100 max-h-[90dvh] w-full max-w-lg overflow-hidden rounded-3xl border-2 border-amber-400 shadow-2xl"
                >
                  <div
                    style={{
                      background:
                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="flex items-start justify-between gap-2 border-b-2 border-amber-400 p-4 text-white"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="badge badge-warning badge-xs text-neutral font-black">
                          {selectedCourseDetail.badge}
                        </span>
                        <span className="badge badge-success badge-xs font-black text-white">
                          PREMIUM BATCH
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base leading-snug font-black sm:text-lg">
                        {selectedCourseDetail.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-amber-200">
                        {info.tagline}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCourseDetail(null)}
                      className="btn btn-xs btn-circle hover:bg-error shrink-0 border-white/30 bg-white/15 font-black text-white"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="mp-sleek-scroll space-y-3 overflow-y-auto p-4">
                    <div className="flex items-center justify-between rounded-2xl border border-amber-400/70 bg-amber-400/15 px-3.5 py-2.5">
                      <div>
                        <div className="text-primary text-xs font-black">
                          ✨ সম্পূর্ণ কোর্স ফি
                        </div>
                        <div className="text-base-content/70 text-[10.5px] font-bold">
                          সব বিষয়, মডেল টেস্ট, PDF ও লাইভ সাপোর্ট
                        </div>
                      </div>
                      <span className="badge badge-warning badge-lg text-neutral font-black">
                        ৳{selectedCourseDetail.price}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-secondary text-xs font-black">
                        🚀 এই কোর্সে যা যা পাবেন (Premium Features):
                      </div>
                      {info.features.map((feat, fIdx) => (
                        <div
                          key={fIdx}
                          className="border-primary/10 bg-base-200/60 text-primary flex items-start gap-2 rounded-xl border p-2.5 text-xs font-bold"
                        >
                          <span className="badge badge-success badge-xs mt-0.5 shrink-0 font-black text-white">
                            ✓
                          </span>
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-base-200 bg-base-200/60 flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
                    {owned ? (
                      <button
                        type="button"
                        onClick={() => {
                          const meta = resolveCourseRouteAndPermissions(
                            selectedCourseDetail.title,
                          );
                          setSelectedCourseDetail(null);
                          go(meta.route);
                        }}
                        style={{
                          background:
                            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }}
                        className="btn btn-sm w-full rounded-full border border-amber-400 font-black text-white"
                      >
                        ✓ ইতিমধ্যে অ্যাক্টিভ — কোর্সে প্রবেশ করুন →
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            toggleCartCourse(selectedCourseDetail);
                            setSelectedCourseDetail(null);
                            setOpenMenu("cart");
                          }}
                          className="btn btn-xs sm:btn-sm btn-primary rounded-full font-black text-white"
                        >
                          🛒 Add Cart
                        </button>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setCourseCartItems((prev) =>
                                prev.some(
                                  (x) => x.id === selectedCourseDetail.id,
                                )
                                  ? prev
                                  : [...prev, selectedCourseDetail],
                              );
                              setSelectedCourseDetail(null);
                              setPayMethod("bKash");
                              setPayModalOpen(true);
                            }}
                            style={{ backgroundColor: "#e2136e" }}
                            className="btn btn-xs sm:btn-sm rounded-full border-0 font-black text-white"
                          >
                            bKash Pay
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCourseCartItems((prev) =>
                                prev.some(
                                  (x) => x.id === selectedCourseDetail.id,
                                )
                                  ? prev
                                  : [...prev, selectedCourseDetail],
                              );
                              setSelectedCourseDetail(null);
                              setPayMethod("Nagad");
                              setPayModalOpen(true);
                            }}
                            style={{ backgroundColor: "#f7941d" }}
                            className="btn btn-xs sm:btn-sm rounded-full border-0 font-black text-white"
                          >
                            Nagad Pay
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })(),
          document.body,
        )}

      {missingPhoneModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[10120] flex items-center justify-center bg-[#090d3a]/80 p-3 text-left backdrop-blur-sm">
            <div className="card bg-base-100 max-h-[92dvh] w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-400 shadow-2xl">
              <div className="flex h-1.5 w-full">
                <div className="bg-primary flex-1" />
                <div className="bg-secondary flex-1" />
                <div className="flex-1 bg-amber-400" />
              </div>

              <div
                style={{
                  background:
                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="border-b-2 border-amber-400/80 px-5 py-4 text-white"
              >
                <span className="badge badge-warning badge-xs text-neutral font-black uppercase">
                  📱 PROFILE VERIFICATION REQUIRED
                </span>
                <h3 className="mt-1.5 text-base font-black sm:text-lg">
                  প্রোফাইল ও রোল নম্বর সম্পূর্ণ করুন
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-amber-200">
                  আপনার প্রোফাইলে সঠিক মোবাইল নম্বর নেই বা নম্বরটি ভুল। কোর্স ও
                  রেজাল্ট সুরক্ষিত রাখতে ১১ ডিজিটের বাংলাদেশি নম্বর দিন।
                </p>
              </div>

              <form
                onSubmit={handleSaveModalMobileNumber}
                className="mp-sleek-scroll space-y-3 overflow-y-auto p-4 sm:p-5"
              >
                {modalPhoneError && (
                  <div className="alert alert-error rounded-2xl py-2.5 text-xs font-black text-white">
                    <span>{modalPhoneError}</span>
                  </div>
                )}

                <div
                  style={{
                    background:
                      "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex items-center justify-between rounded-2xl border border-amber-400 px-3.5 py-2.5 text-white"
                >
                  <div>
                    <div className="text-[10px] font-black text-amber-300 uppercase">
                      YOUR ROLL / REGISTRATION NO
                    </div>
                    <div className="font-mono text-lg font-black tracking-wider">
                      {assignedRollDisplay}
                    </div>
                  </div>
                  <span className="badge badge-warning badge-xs text-neutral font-black">
                    AUTO ASSIGNED
                  </span>
                </div>

                <div>
                  <label className="text-primary mb-1 block text-xs font-black">
                    শিক্ষার্থীর পূর্ণ নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={modalNameInput}
                    onChange={(e) => setModalNameInput(e.target.value)}
                    placeholder="আপনার নাম লিখুন"
                    className="input input-bordered border-primary/30 h-10 w-full rounded-xl text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="text-primary mb-1 block text-xs font-black">
                    প্রতিষ্ঠানের নাম (School / College / University) *
                  </label>
                  <input
                    type="text"
                    required
                    value={modalInstInput}
                    onChange={(e) => setModalInstInput(e.target.value)}
                    placeholder="প্রতিষ্ঠানের নাম"
                    className="input input-bordered border-primary/30 h-10 w-full rounded-xl text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="text-primary mb-1 block text-xs font-black">
                    পাসওয়ার্ড সেট করুন (রোল নম্বর দিয়ে লগইন করতে) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={modalPassInput}
                    onChange={(e) => setModalPassInput(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
                    className="input input-bordered border-primary/30 h-10 w-full rounded-xl text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="text-primary mb-1.5 block text-xs font-black">
                    মোবাইল নম্বর (013 - 019) *
                  </label>
                  <input
                    type="tel"
                    required
                    autoFocus
                    maxLength={14}
                    value={modalPhoneInput}
                    onChange={(e) => {
                      setModalPhoneInput(e.target.value);
                      if (modalPhoneError) setModalPhoneError("");
                    }}
                    placeholder="017XXXXXXXX"
                    className="input input-bordered border-primary/30 focus:border-primary text-primary h-11 w-full rounded-2xl font-mono text-base font-black"
                  />
                </div>

                <button
                  type="submit"
                  disabled={modalPhoneSaving}
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="btn btn-primary h-11 w-full rounded-full border-amber-400 text-xs font-black text-white shadow-md sm:text-sm"
                >
                  {modalPhoneSaving
                    ? "যাচাই করা হচ্ছে..."
                    : "✓ প্রোফাইল ও রোল সেভ করুন →"}
                </button>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {payModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            onClick={() => setPayModalOpen(false)}
            className="fixed inset-0 z-[10090] flex items-center justify-center bg-[#090d3a]/75 p-3 text-left backdrop-blur-xs"
          >
            <form
              onSubmit={handleDirectPaySubmit}
              onClick={(e) => e.stopPropagation()}
              className="card bg-base-100 w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-400 shadow-2xl"
            >
              <div
                style={{
                  backgroundColor:
                    payMethod === "bKash" ? "#e2136e" : "#f7941d",
                }}
                className="flex items-center justify-between px-4 py-3 text-white"
              >
                <div>
                  <h3 className="text-sm font-black sm:text-base">
                    {payMethod} Instant Checkout
                  </h3>
                  <p className="text-[11px] font-bold text-white/95">
                    {courseCartItems.length} Course(s) • Total: ৳
                    {cartTotalAmount}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPayModalOpen(false)}
                  className="btn btn-xs btn-circle border-white/30 bg-black/20 font-black text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 p-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayMethod("bKash")}
                    style={
                      payMethod === "bKash"
                        ? { backgroundColor: "#e2136e" }
                        : undefined
                    }
                    className={`btn btn-xs sm:btn-sm rounded-full font-black ${
                      payMethod === "bKash"
                        ? "border-0 text-white"
                        : "btn-outline"
                    }`}
                  >
                    bKash Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMethod("Nagad")}
                    style={
                      payMethod === "Nagad"
                        ? { backgroundColor: "#f7941d" }
                        : undefined
                    }
                    className={`btn btn-xs sm:btn-sm rounded-full font-black ${
                      payMethod === "Nagad"
                        ? "border-0 text-white"
                        : "btn-outline"
                    }`}
                  >
                    Nagad Pay
                  </button>
                </div>

                <div className="bg-base-200/70 rounded-2xl border border-amber-400/70 p-3 text-xs">
                  <div className="text-primary font-black">
                    নিচের {payMethod} নম্বরে ৳{cartTotalAmount} Send Money করুন:
                  </div>
                  <div className="bg-base-100 text-secondary mt-1 flex items-center justify-between rounded-xl px-3 py-2 font-mono text-sm font-black">
                    <span>
                      {payMethod === "bKash"
                        ? paymentConfig.bkash
                        : paymentConfig.nagad}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(
                          payMethod === "bKash"
                            ? paymentConfig.bkash
                            : paymentConfig.nagad,
                        );
                        alert("Number Copied!");
                      }}
                      className="btn btn-xs btn-warning text-neutral rounded-full font-black"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-primary mb-1 block text-xs font-black">
                    আপনার {payMethod} নম্বর *
                  </label>
                  <input
                    type="tel"
                    required
                    value={paySenderNumber}
                    onChange={(e) => setPaySenderNumber(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="input input-bordered input-sm border-primary/25 text-primary w-full rounded-xl font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-primary mb-1 block text-xs font-black">
                    Transaction ID (TrxID) *
                  </label>
                  <input
                    type="text"
                    required
                    value={payTrxId}
                    onChange={(e) => setPayTrxId(e.target.value)}
                    placeholder="e.g. 9H7K2L8P"
                    className="input input-bordered input-sm border-primary/25 text-primary w-full rounded-xl font-mono font-bold uppercase"
                  />
                </div>
              </div>

              <div className="border-base-200 bg-base-200/50 flex justify-end gap-2 border-t px-4 py-3">
                <button
                  type="button"
                  onClick={() => setPayModalOpen(false)}
                  className="btn btn-xs sm:btn-sm btn-ghost rounded-full font-black"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={submittingPay}
                  style={{
                    backgroundColor:
                      payMethod === "bKash" ? "#e2136e" : "#f7941d",
                  }}
                  className="btn btn-xs sm:btn-sm rounded-full border-0 px-5 font-black text-white shadow-md"
                >
                  {submittingPay
                    ? "পাঠানো হচ্ছে..."
                    : `✅ Confirm ${payMethod} Pay`}
                </button>
              </div>
            </form>
          </div>,
          document.body,
        )}
    </>
  );
}
