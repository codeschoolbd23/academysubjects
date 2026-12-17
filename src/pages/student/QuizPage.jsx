const SMART_ICON_GRADIENTS = ["  ", "  ", "  ", "  ", "  ", "  "];
import { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  addDoc,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import Footer from "../../components/shared/Footer";
import StudentSupportChat from "../../features/chat/StudentSupportChat";
import { CLASS_OPTIONS } from "../../utils/classes";
import PremiumPaymentModal from "../../features/modals/PremiumPaymentModal";
import StudentQuizNavbar from "../../features/misc/StudentQuizNavbar";
import StudentSubjectDashboard from "../../features/misc/StudentSubjectDashboard";
import ActiveQuizRunner from "../../features/misc/ActiveQuizRunner";
import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader";
const isPureJobSubject = (sub) => {
  const targets = Array.isArray(sub?.targetClasses)
    ? sub.targetClasses
    : [sub?.targetClass || ""];
  const joined = targets.join(" ").toLowerCase();
  const titleLower = String(sub?.title || "").toLowerCase();

  const hasJobTag =
    joined.includes("bcs") ||
    joined.includes("বিসিএস") ||
    joined.includes("bank") ||
    joined.includes("ব্যাংক") ||
    joined.includes("primary") ||
    joined.includes("প্রাইমারি") ||
    joined.includes("ntrca") ||
    joined.includes("নিবন্ধন") ||
    joined.includes("job") ||
    joined.includes("চাকরি") ||
    joined.includes("gk") ||
    joined.includes("সাধারণ জ্ঞান") ||
    titleLower.includes("বাংলাদেশ বিষয়াবলি") ||
    titleLower.includes("আন্তর্জাতিক বিষয়াবলি") ||
    titleLower.includes("মানসিক দক্ষতা") ||
    titleLower.includes("নৈতিকতা") ||
    titleLower === "সাধারণ বিজ্ঞান";

  const hasAcademicTag =
    joined.includes("ষষ্ঠ") ||
    joined.includes("সপ্তম") ||
    joined.includes("অষ্টম") ||
    joined.includes("নবম") ||
    joined.includes("দশম") ||
    joined.includes("একাদশ") ||
    joined.includes("দ্বাদশ") ||
    joined.includes("class") ||
    joined.includes("ssc") ||
    joined.includes("hsc") ||
    joined.includes("admission") ||
    joined.includes("ভর্তি");

  return hasJobTag && !hasAcademicTag;
};

export default function QuizPage({ defaultTab = null }) {
  const [subjects, setSubjects] = useState([]);
  const [quizBanks, setQuizBanks] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [studentVersion, setStudentVersion] = useState("bn");
  const [subjectPdfs, setSubjectPdfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loaderDone, setLoaderDone] = useState(false);

  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedQuizBank, setSelectedQuizBank] = useState(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);

  // AUTO_SELECT_SUBJECT_FROM_ROUTE
  useEffect(() => {
    if (!subjectId) {
      if (selectedSubject !== null) setSelectedSubject(null);
      if (selectedQuizBank !== null) setSelectedQuizBank(null);
      return;
    }
    const list = typeof subjects !== "undefined" ? subjects : [];
    if (Array.isArray(list) && list.length > 0) {
      const found = list.find((s) => String(s.id) === String(subjectId));
      if (found && String(selectedSubject?.id) !== String(found.id)) {
        setSelectedSubject(found);
        setSelectedQuizBank(null);
      }
    }
  }, [subjectId, subjects]);

  const handleRouteSelectSubject = (sub) => {
    setSelectedQuizBank(null);
    if (sub && sub.id) {
      setSelectedSubject(sub);
      navigate(`/quiz/subject/${sub.id}`);
    } else {
      setSelectedSubject(null);
      navigate("/quiz");
    }
  };

  const [timeLeft, setTimeLeft] = useState(30);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isFinished, setIsFinished] = useState(false);
  const [isTimerOff, setIsTimerOff] = useState(false);
  const [isFullSetView, setIsFullSetView] = useState(false);
  const [isAutoSubmitted, setIsAutoSubmitted] = useState(false);
  const QUIZ_SESSION_STORAGE_KEY = "mp_active_quiz_session_v1";
  const [studentProfileInfo, setStudentProfileInfo] = useState({
    name: "",
    college: "",
    studentClass: "",
    roll: "",
  });

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [reqName, setReqName] = useState("");
  const [reqClass, setReqClass] = useState("");
  const [reqRoll, setReqRoll] = useState("");
  const [reqPhone, setReqPhone] = useState("");

  const [userClass, setUserClass] = useState("");
  const [allowedSubjects, setAllowedSubjects] = useState([]);
  const [isApproved, setIsApproved] = useState(false);
  const [checkingApproval, setCheckingApproval] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const location = useLocation();
  const currentUser = auth.currentUser;
  const isAdmin = currentUser?.email === ADMIN_EMAIL;

  // ইউজার অনুমোদন ও প্রোফাইল রিয়েল-টাইম সিঙ্ক
  useEffect(() => {
    let unsubUserDoc = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubUserDoc) {
        unsubUserDoc();
        unsubUserDoc = null;
      }

      if (!user) {
        if (subjectId) {
          setIsApproved(true);
          setAllowedSubjects([subjectId]);
          setCheckingApproval(false);
          return;
        }
        const hasRollSession = Boolean(
          localStorage.getItem("medhapulse_roll_session") ||
          localStorage.getItem("mp_roll_user") ||
          localStorage.getItem("medhapulse_student_roll"),
        );
        if (hasRollSession) {
          setIsApproved(true);
          setCheckingApproval(false);
          return;
        }
        setCheckingApproval(false);
        navigate("/");
        return;
      }

      if (
        user.email &&
        user.email !== ADMIN_EMAIL &&
        !user.email.endsWith("@roll.medhapulse.local") &&
        !user.emailVerified
      ) {
        setCheckingApproval(false);
        await signOut(auth);
        navigate("/");
        return;
      }

      if (user.email === ADMIN_EMAIL) {
        setIsApproved(true);
        setCheckingApproval(false);
      }

      unsubUserDoc = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const hasPerm = Boolean(
            data.isApproved ||
            data.isPremium ||
            data.premiumMember ||
            (Array.isArray(data.allowedSubjects) &&
              data.allowedSubjects.length > 0),
          );
          setIsApproved(hasPerm);
          setCheckingApproval(false);
          const cls = data.studentClass || "";
          setUserClass(cls);
          setAllowedSubjects(
            Array.isArray(data.allowedSubjects) ? data.allowedSubjects : [],
          );
          if (user.email !== ADMIN_EMAIL) {
            const hasPerm = Boolean(
              data.isApproved ||
              data.isPremium ||
              data.premiumMember ||
              (Array.isArray(data.allowedSubjects) &&
                data.allowedSubjects.length > 0),
            );
            setIsApproved(hasPerm);
          }

          const clsLower = String(cls || data.track || "").toLowerCase();
          if (
            user.email !== ADMIN_EMAIL &&
            (clsLower.includes("job") ||
              clsLower.includes("চাকরি") ||
              clsLower.includes("bcs"))
          ) {
          }

          if (user.email !== ADMIN_EMAIL && (!data.name || !data.name.trim())) {
            setReqName(user.displayName || "");
            setReqPhone(user.phoneNumber || "");
            setShowProfileModal(true);
          }
        } else if (user.email !== ADMIN_EMAIL) {
          setIsApproved(false);
        }
        setCheckingApproval(false);
      });
    });

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
    };
  }, [navigate]);
  // বিষয়, কুইজ সেট, PDF এবং প্রশ্ন লোড
  useEffect(() => {
    const unsubSub = onSnapshot(
      query(collection(db, "subjects"), orderBy("createdAt", "asc")),
      (snap) => {
        setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error("Subjects load error:", err);
        setLoading(false);
      },
    );
    const unsubBanks = onSnapshot(
      query(collection(db, "quizBanks"), orderBy("createdAt", "asc")),
      (snap) => setQuizBanks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubPdfs = onSnapshot(
      query(collection(db, "subjectPdfs"), orderBy("createdAt", "desc")),
      (snap) =>
        setSubjectPdfs(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubQs = onSnapshot(
      query(collection(db, "quizzes"), orderBy("createdAt", "asc")),
      (snap) =>
        setAllQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );

    return () => {
      unsubSub();
      unsubBanks();
      unsubPdfs();
      unsubQs();
    };
  }, []);

  const handleSaveRequiredProfile = async (e) => {
    e.preventDefault();
    if (!reqName.trim() || !reqRoll.trim()) return;

    const user = auth.currentUser;
    await setDoc(
      doc(db, "users", user.uid),
      {
        name: reqName.trim(),
        email: user.email || "",
        phone: reqPhone.trim() || user.phoneNumber || "",
        studentClass: reqClass.trim(),
        allowedSubjects: [],
        roll: reqRoll.trim(),
        role: "student",
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    setShowProfileModal(false);
  };

  const validQuizBanks = quizBanks.filter((qb) => {
    const _qCnt = (
      typeof allQuestions !== "undefined" ? allQuestions : []
    ).filter(
      (q) =>
        q.quizBankId === qb.id ||
        q.chapterId === qb.id ||
        q.topicName === qb.title,
    ).length;
    const _mCnt = Number(
      qb.questionsCount ??
        qb.questionCount ??
        (Array.isArray(qb.questions) ? qb.questions.length : 0),
    );
    if (_qCnt === 0 && _mCnt === 0) return false;
    return allQuestions.some((q) => q.quizId === qb.id);
  });

  const validSubjects = subjects.filter((sub) => {
    const rawTargets = Array.isArray(sub.targetClasses)
      ? sub.targetClasses
      : [sub.targetClass || sub.studentClass || ""];
    const joinedTargets = rawTargets.join(" ").trim();
    const curCls = String(userClass || "").trim();

    // বর্তমান শ্রেণির সাথে মিল আছে কি না তা যাচাই
    let matchesCurrentClass = true;
    if (curCls && joinedTargets && joinedTargets !== "all") {
      const baseCur = curCls.split("(")[0].trim();
      const isAllTag = rawTargets.some(
        (t) =>
          String(t).trim().toLowerCase() === "all" ||
          String(t).includes("সকল শ্রেণি"),
      );
      const isExactMatch = rawTargets.some((t) => String(t).trim() === curCls);
      const isCommonDivision =
        joinedTargets.includes(baseCur) && joinedTargets.includes("সকল বিভাগ");

      if (!isAllTag && !isExactMatch && !isCommonDivision) {
        matchesCurrentClass = false;
      }
    }

    if (isAdmin) {
      return curCls ? matchesCurrentClass : true;
    }

    if (!Array.isArray(allowedSubjects) || allowedSubjects.length === 0) {
      return false;
    }

    return matchesCurrentClass && allowedSubjects.includes(sub.id);
  });

  const allowedSubjectIds = validSubjects.map((sub, idx) => sub.id);
  const allowedQuizBanksForNotif = validQuizBanks.filter((qb) =>
    allowedSubjectIds.includes(qb.subjectId),
  );
  const allowedPdfsForNotif = subjectPdfs.filter((pdf) =>
    allowedSubjectIds.includes(pdf.subjectId),
  );

  const filterQuestionsByVersion = (list) => {
    const targetVer = studentVersion === "en" ? "en" : "bn";
    const matched = list.filter((q) => {
      if (targetVer === "en") {
        return (
          q.version === "en" || Boolean(q.questionEn && q.questionEn.trim())
        );
      }
      return q.version !== "en";
    });
    const finalPool = matched.length > 0 ? matched : list;
    return finalPool.map((q) => {
      if (targetVer === "en") {
        return {
          ...q,
          question:
            q.questionEn && q.questionEn.trim() ? q.questionEn : q.question,
          options:
            Array.isArray(q.optionsEn) && q.optionsEn.length > 0
              ? q.optionsEn
              : q.options,
        };
      }
      return q;
    });
  };

  const activeQuestions = selectedQuizBank
    ? selectedQuizBank.activeQuestions ||
      filterQuestionsByVersion(
        allQuestions.filter((q) => q.quizId === selectedQuizBank.id),
      )
    : [];

  const currentQuestion = activeQuestions[currentIndex];
  const timeLimit = selectedQuizBank?.timeLimit || 30;

  const handleStartQuizBank = (quizBank) => {
    const qList =
      quizBank.customQuestions && quizBank.customQuestions.length > 0
        ? quizBank.customQuestions
        : filterQuestionsByVersion(
            allQuestions.filter((q) => q.quizId === quizBank.id),
          );

    if (qList.length === 0) return;

    setSelectedQuizBank({ ...quizBank, activeQuestions: qList });
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setUserAnswers([]);
    setTimeLeft(quizBank.timeLimit || 30);
    setIsFinished(false);
    setIsTimerOff(false);
    try {
      localStorage.removeItem("mp_quiz_answers_" + quizBank.id);
    } catch {}
  };

  const handleNextQuestion = async (isTimeUp = false) => {
    const chosenOption = isTimeUp ? null : selectedOption;
    const isCorrect = !isTimeUp && chosenOption === currentQuestion?.answer;

    let updatedScore = score;
    if (isCorrect) {
      updatedScore = score + 1;
      setScore(updatedScore);
    }

    const answerRecord = {
      question: currentQuestion.question,
      options: currentQuestion.options,
      selectedOption: chosenOption,
      correctAnswer: currentQuestion.answer,
      isCorrect,
    };
    const updatedAnswers = [...userAnswers, answerRecord];
    setUserAnswers(updatedAnswers);

    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTimeLeft(timeLimit);
    } else {
      setIsFinished(true);
      try {
        const user = auth.currentUser;
        let studentName = user?.displayName || "";
        let studentRoll = "";
        let studentPhone = user?.phoneNumber || "";

        if (user?.uid) {
          const userSnap = await getDoc(doc(db, "users", user.uid));
          if (userSnap.exists()) {
            const p = userSnap.data();
            setStudentProfileInfo({
              name:
                p.name ||
                p.fullName ||
                p.displayName ||
                auth.currentUser?.displayName ||
                "",
              college:
                p.college || p.institution || p.school || p.institute || "",
              studentClass: p.studentClass || p.class || p.selectedClass || "",
              roll: p.roll || p.studentRoll || "",
            });
            const uData = userSnap.data();
            studentName = uData.name || studentName;
            studentRoll = uData.roll || "";
            studentPhone = uData.phone || studentPhone;
          }
        }

        await addDoc(collection(db, "results"), {
          userId: user?.uid || "",
          studentName: studentName || "নাম যুক্ত করা হয়নি",
          studentRoll,
          userEmail: user?.email || "",
          userPhone: studentPhone,
          subjectId: selectedSubject.id,
          subjectTitle: selectedSubject.title,
          quizId: selectedQuizBank.id,
          quizTitle: selectedQuizBank.title,
          score: updatedScore,
          total: activeQuestions.length,
          answers: updatedAnswers,
          isBasicStudent: Boolean(isTimerOff),
          examMode: isTimerOff ? "Basic Student" : "Timed Exam",
          submittedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Result save error:", err);
      }
    }
  };

  useEffect(() => {
    if (
      !selectedQuizBank ||
      isFinished ||
      isTimerOff ||
      activeQuestions.length === 0
    )
      return;

    if (timeLeft <= 0) {
      setIsAutoSubmitted(true);
      if (isFullSetView && typeof handleSubmitFullSet === "function") {
        let latestMap = {};
        try {
          const rawAns = localStorage.getItem(
            "mp_quiz_answers_" + selectedQuizBank.id,
          );
          if (rawAns) latestMap = JSON.parse(rawAns).fullAnswers || {};
        } catch {}
        handleSubmitFullSet(latestMap);
      } else if (typeof handleNextPair === "function") {
        handleNextPair({});
      } else {
        handleNextQuestion(true);
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, selectedQuizBank, isFinished, currentIndex]);

  const handleSubmitFullSet = async (fullSelectionMap = {}) => {
    let totalScore = 0;
    const updatedAnswers = activeQuestions.map((qItem, idx) => {
      const chosen =
        fullSelectionMap[idx] !== undefined ? fullSelectionMap[idx] : null;
      const isCorrect = chosen !== null && chosen === qItem.answer;
      if (isCorrect) totalScore += 1;
      return {
        question: qItem.question,
        options: qItem.options,
        selectedOption: chosen,
        correctAnswer: qItem.answer,
        isCorrect,
      };
    });

    setScore(totalScore);
    setUserAnswers(updatedAnswers);
    setIsFinished(true);

    try {
      const user = auth.currentUser;
      let studentName = user?.displayName || "";
      let studentRoll = "";
      let studentPhone = user?.phoneNumber || "";

      if (user?.uid) {
        const userSnap = await getDoc(doc(db, "users", user.uid));
        if (userSnap.exists()) {
          const uData = userSnap.data();
          studentName = uData.name || studentName;
          studentRoll = uData.roll || "";
          studentPhone = uData.phone || studentPhone;
        }
      }

      await addDoc(collection(db, "results"), {
        userId: user?.uid || "",
        studentName: studentName || "নাম যুক্ত করা হয়নি",
        studentRoll,
        userEmail: user?.email || "",
        userPhone: studentPhone,
        subjectId: selectedSubject.id,
        subjectTitle: selectedSubject.title,
        quizId: selectedQuizBank.id,
        quizTitle: selectedQuizBank.title,
        score: totalScore,
        total: activeQuestions.length,
        answers: updatedAnswers,
        isBasicStudent: true,
        examMode: "Basic Student",
        submittedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Full set result save error:", err);
    }
  };

  // LOAD_STUDENT_EXAM_HEADER_INFO
  useEffect(() => {
    const u = auth.currentUser;
    if (!u) return;
    getDoc(doc(db, "users", u.uid))
      .then((snap) => {
        if (snap.exists()) {
          const p = snap.data();
          setStudentProfileInfo({
            name: p.name || p.fullName || p.displayName || u.displayName || "",
            college:
              p.college || p.institution || p.school || p.institute || "",
            studentClass: p.studentClass || p.class || p.selectedClass || "",
            roll: p.roll || p.studentRoll || "",
          });
        }
      })
      .catch(() => {});
  }, [selectedQuizBank]);

  const handleNextPair = async (pairSelections = {}) => {
    const q1 = activeQuestions[currentIndex];
    const q2 = activeQuestions[currentIndex + 1];
    const newRecords = [];
    let addedScore = 0;

    if (q1) {
      const c1 = pairSelections[0] !== undefined ? pairSelections[0] : null;
      const ok1 = c1 !== null && c1 === q1.answer;
      if (ok1) addedScore += 1;
      newRecords.push({
        question: q1.question,
        options: q1.options,
        selectedOption: c1,
        correctAnswer: q1.answer,
        isCorrect: ok1,
      });
    }

    if (q2) {
      const c2 = pairSelections[1] !== undefined ? pairSelections[1] : null;
      const ok2 = c2 !== null && c2 === q2.answer;
      if (ok2) addedScore += 1;
      newRecords.push({
        question: q2.question,
        options: q2.options,
        selectedOption: c2,
        correctAnswer: q2.answer,
        isCorrect: ok2,
      });
    }

    const updatedScore = score + addedScore;
    setScore(updatedScore);
    const updatedAnswers = [...userAnswers, ...newRecords];
    setUserAnswers(updatedAnswers);

    if (currentIndex + 2 < activeQuestions.length) {
      setCurrentIndex((prev) => prev + 2);
      setSelectedOption(null);
      setTimeLeft(timeLimit);
    } else {
      setIsFinished(true);
      try {
        const user = auth.currentUser;
        let studentName = user?.displayName || "";
        let studentRoll = "";
        let studentPhone = user?.phoneNumber || "";

        if (user?.uid) {
          const userSnap = await getDoc(doc(db, "users", user.uid));
          if (userSnap.exists()) {
            const uData = userSnap.data();
            studentName = uData.name || studentName;
            studentRoll = uData.roll || "";
            studentPhone = uData.phone || studentPhone;
          }
        }

        await addDoc(collection(db, "results"), {
          userId: user?.uid || "",
          studentName: studentName || "নাম যুক্ত করা হয়নি",
          studentRoll,
          userEmail: user?.email || "",
          userPhone: studentPhone,
          subjectId: selectedSubject.id,
          subjectTitle: selectedSubject.title,
          quizId: selectedQuizBank.id,
          quizTitle: selectedQuizBank.title,
          score: updatedScore,
          total: activeQuestions.length,
          answers: updatedAnswers,
          isBasicStudent: Boolean(isTimerOff),
          examMode: isTimerOff ? "Basic Student" : "Timed Exam",
          submittedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Pair result save error:", err);
      }
    }
  };

  // RESTORE_ACTIVE_QUIZ_ON_REFRESH
  useEffect(() => {
    try {
      const raw = localStorage.getItem(QUIZ_SESSION_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || saved.isFinished || !saved.selectedQuizBank) return;
      if (
        subjectId &&
        saved.subjectId &&
        String(saved.subjectId) !== String(subjectId)
      ) {
        return;
      }
      if (saved.selectedSubject) setSelectedSubject(saved.selectedSubject);
      setSelectedQuizBank(saved.selectedQuizBank);
      if (typeof saved.currentIndex === "number")
        setCurrentIndex(saved.currentIndex);
      if (typeof saved.score === "number") setScore(saved.score);
      if (Array.isArray(saved.userAnswers)) setUserAnswers(saved.userAnswers);
      if (typeof saved.timeLeft === "number" && saved.timeLeft > 0)
        setTimeLeft(saved.timeLeft);
      if (typeof saved.isTimerOff === "boolean")
        setIsTimerOff(saved.isTimerOff);
      if (typeof saved.isFullSetView === "boolean")
        setIsFullSetView(saved.isFullSetView);
      setIsFinished(false);
    } catch {}
  }, [subjectId]);

  // SAVE_ACTIVE_QUIZ_SESSION
  useEffect(() => {
    try {
      if (isFinished) {
        localStorage.removeItem(QUIZ_SESSION_STORAGE_KEY);
        if (selectedQuizBank?.id) {
          localStorage.removeItem("mp_quiz_answers_" + selectedQuizBank.id);
        }
        return;
      }
      if (
        selectedQuizBank &&
        Array.isArray(activeQuestions) &&
        activeQuestions.length > 0
      ) {
        localStorage.setItem(
          QUIZ_SESSION_STORAGE_KEY,
          JSON.stringify({
            subjectId: selectedSubject?.id || subjectId || "",
            selectedSubject: selectedSubject || null,
            selectedQuizBank,
            currentIndex,
            score,
            userAnswers,
            timeLeft,
            isTimerOff,
            savedAt: Date.now(),
          }),
        );
      }
    } catch {}
  }, [
    selectedSubject,
    selectedQuizBank,
    currentIndex,
    score,
    userAnswers,
    timeLeft,
    isTimerOff,
    isFinished,
    subjectId,
  ]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  // যখন loading === true হবে:

  if (loading) {
    return (
      <div className="bg-base-200/50 min-h-[100dvh] w-full">
        <div className="mx-auto w-full max-w-7xl space-y-5 px-0 pt-2 pb-10 sm:px-6 lg:px-10">
          {/* ????????? ?????? ????? ??????? */}
          <div
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 52%, #86198f 100%)",
            }}
            className="card relative overflow-hidden rounded-none border-b-2 border-amber-400 p-4 text-white shadow-xl sm:rounded-3xl sm:border sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/80 bg-white/10 text-amber-300 shadow-md">
                  <span className="loading loading-spinner loading-md text-amber-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-black text-white sm:text-xl">
                      স্মার্ট কুইজ ও বিষয় লোড হচ্ছে...
                    </h2>
                    <span className="badge badge-warning badge-xs sm:badge-sm text-neutral animate-pulse font-black">
                      LIVE SYNC
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-amber-200/90">
                    অনুগ্রহ করে একটু অপেক্ষা করুন, আপনার জন্য প্রশ্নব্যাংক প্রস্তুত হচ্ছে
                  </p>
                </div>
              </div>
              <span className="badge badge-outline hidden border-amber-300/70 font-black text-amber-200 sm:inline-flex">
                ✨ MEDHAPULSE PRO
              </span>
            </div>
          </div>

          {/* ????????? ???????? ???? ????????? */}
          <div className="grid grid-cols-1 gap-4 px-2 sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-md"
              >
                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex items-center justify-between border-b-2 border-amber-400/60 px-4 py-2"
                >
                  <div className="skeleton h-3.5 w-20 bg-white/20" />
                  <div className="skeleton h-3.5 w-14 bg-white/20" />
                </div>
                <div className="space-y-4 p-5">
                  <div className="flex items-center gap-3">
                    <div className="skeleton bg-primary/15 h-12 w-12 shrink-0 rounded-2xl" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton bg-primary/15 h-4 w-3/4" />
                      <div className="skeleton bg-base-300 h-3 w-1/2" />
                    </div>
                  </div>
                  <div className="border-base-200 bg-base-200/50 flex justify-between gap-2 rounded-2xl border p-2.5">
                    <div className="skeleton bg-primary/10 h-4 w-20" />
                    <div className="skeleton bg-secondary/10 h-4 w-16" />
                  </div>
                  <div className="skeleton bg-primary/20 h-8 w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col rounded-none border-0 bg-transparent font-sans shadow-none">
      <main className="m-0 flex w-full max-w-full flex-1 flex-col items-center bg-transparent p-0 pt-0">
        {checkingApproval ? (
          <div className="w-full">
            <div className="mx-auto w-full max-w-7xl space-y-5 px-0 pt-2 pb-10 sm:px-6 lg:px-10">
              {/* ????????? ?????? ????? ??????? */}
              <div
                style={{
                  background:
                    "linear-gradient(125deg, #090d3a 0%, #3b0764 52%, #86198f 100%)",
                }}
                className="card relative overflow-hidden rounded-none border-b-2 border-amber-400 p-4 text-white shadow-xl sm:rounded-3xl sm:border sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/80 bg-white/10 text-amber-300 shadow-md">
                      <span className="loading loading-spinner loading-md text-amber-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-black text-white sm:text-xl">
                          স্মার্ট কুইজ ও বিষয় লোড হচ্ছে...
                        </h2>
                        <span className="badge badge-warning badge-xs sm:badge-sm text-neutral animate-pulse font-black">
                          LIVE SYNC
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-amber-200/90">
                        অনুগ্রহ করে একটু অপেক্ষা করুন, আপনার জন্য প্রশ্নব্যাংক প্রস্তুত হচ্ছে
                      </p>
                    </div>
                  </div>
                  <span className="badge badge-outline hidden border-amber-300/70 font-black text-amber-200 sm:inline-flex">
                    ✨ MEDHAPULSE PRO
                  </span>
                </div>
              </div>

              {/* ????????? ???????? ???? ????????? */}
              <div className="grid grid-cols-1 gap-4 px-2 sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-md"
                  >
                    <div
                      style={{
                        background:
                          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }}
                      className="flex items-center justify-between border-b-2 border-amber-400/60 px-4 py-2"
                    >
                      <div className="skeleton h-3.5 w-20 bg-white/20" />
                      <div className="skeleton h-3.5 w-14 bg-white/20" />
                    </div>
                    <div className="space-y-4 p-5">
                      <div className="flex items-center gap-3">
                        <div className="skeleton bg-primary/15 h-12 w-12 shrink-0 rounded-2xl" />
                        <div className="flex-1 space-y-2">
                          <div className="skeleton bg-primary/15 h-4 w-3/4" />
                          <div className="skeleton bg-base-300 h-3 w-1/2" />
                        </div>
                      </div>
                      <div className="border-base-200 bg-base-200/50 flex justify-between gap-2 rounded-2xl border p-2.5">
                        <div className="skeleton bg-primary/10 h-4 w-20" />
                        <div className="skeleton bg-secondary/10 h-4 w-16" />
                      </div>
                      <div className="skeleton bg-primary/20 h-8 w-full rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : !isApproved && !isAdmin ? (
          <div className="card border-primary/20 bg-base-100 my-8 w-full max-w-lg space-y-3 rounded-3xl border p-6 text-center shadow-xl">
            <div className="bg-error/10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-3xl">
              🔒
            </div>
            <h2 className="text-2xl text-xl font-semibold">
              অ্যাডমিনের অনুমোদনের অপেক্ষায়
            </h2>
            <p className="text-sm text-xs leading-relaxed">
              আপনার অ্যাকাউন্টটি সফলভাবে নিবন্ধিত হয়েছে। প্রিমিয়াম কোর্স আনলক করতে
              নিচের বাটনে ক্লিক করে পেমেন্ট সম্পন্ন করুন অথবা অ্যাডমিনের অনুমতির জন্য
              অপেক্ষা করুন।
            </p>

            <div className="mt-0 flex flex-wrap items-center justify-center gap-3 rounded-none border-0 bg-transparent pt-0 shadow-none">
              <button
                type="button"
                onClick={() => setShowPaymentModal(true)}
                className="btn btn-sm sm:btn-md btn-primary rounded-full font-black text-white shadow-md"
              >
                💎 প্রিমিয়াম কোর্স কিনুন (৳২৯৯)
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-sm sm:btn-md btn-outline btn-error rounded-full font-black"
              >
                লগআউট করুন
              </button>
            </div>
          </div>
        ) : selectedQuizBank ? (
          <ActiveQuizRunner
            selectedSubject={
              selectedSubject ||
              subjects.find((s) => String(s.id) === String(subjectId)) ||
              null
            }
            selectedQuizBank={selectedQuizBank}
            activeQuestions={activeQuestions}
            currentIndex={currentIndex}
            selectedOption={selectedOption}
            setSelectedOption={setSelectedOption}
            timeLeft={timeLeft}
            timeLimit={timeLimit}
            score={score}
            isFinished={isFinished}
            isAdmin={isAdmin}
            onNextQuestion={handleNextQuestion}
            onNextPair={handleNextPair}
            onExitQuiz={() => {
              try {
                localStorage.removeItem(QUIZ_SESSION_STORAGE_KEY);
                if (selectedQuizBank?.id) {
                  localStorage.removeItem(
                    "mp_quiz_answers_" + selectedQuizBank.id,
                  );
                }
              } catch {}
              setSelectedQuizBank(null);
            }}
            onRestartQuiz={handleStartQuizBank}
            isTimerOff={isTimerOff}
            isFullSetView={isFullSetView}
            isAutoSubmitted={isAutoSubmitted}
            onCloseAutoSubmitModal={() => setIsAutoSubmitted(false)}
            onOpenFullSet={() => {
              if (!isFullSetView) {
                setIsFullSetView(true);
                setTimeLeft(
                  activeQuestions.length * (selectedQuizBank?.timeLimit || 30),
                );
              }
            }}
            onTurnOffTimer={() => setIsTimerOff(true)}
            onSubmitFullSet={handleSubmitFullSet}
            studentProfile={studentProfileInfo}
          />
        ) : subjectId && loading ? (
          <div className="mx-auto w-full max-w-7xl space-y-5 px-0 pt-2 pb-10 sm:px-6 lg:px-10">
            {/* ????????? ?????? ????? ??????? */}
            <div
              style={{
                background:
                  "linear-gradient(125deg, #090d3a 0%, #3b0764 52%, #86198f 100%)",
              }}
              className="card relative overflow-hidden rounded-none border-b-2 border-amber-400 p-4 text-white shadow-xl sm:rounded-3xl sm:border sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/80 bg-white/10 text-amber-300 shadow-md">
                    <span className="loading loading-spinner loading-md text-amber-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-black text-white sm:text-xl">
                        স্মার্ট কুইজ ও বিষয় লোড হচ্ছে...
                      </h2>
                      <span className="badge badge-warning badge-xs sm:badge-sm text-neutral animate-pulse font-black">
                        LIVE SYNC
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-amber-200/90">
                      অনুগ্রহ করে একটু অপেক্ষা করুন, আপনার জন্য প্রশ্নব্যাংক প্রস্তুত হচ্ছে
                    </p>
                  </div>
                </div>
                <span className="badge badge-outline hidden border-amber-300/70 font-black text-amber-200 sm:inline-flex">
                  ✨ MEDHAPULSE PRO
                </span>
              </div>
            </div>

            {/* ????????? ???????? ???? ????????? */}
            <div className="grid grid-cols-1 gap-4 px-2 sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-md"
                >
                  <div
                    style={{
                      background:
                        "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="flex items-center justify-between border-b-2 border-amber-400/60 px-4 py-2"
                  >
                    <div className="skeleton h-3.5 w-20 bg-white/20" />
                    <div className="skeleton h-3.5 w-14 bg-white/20" />
                  </div>
                  <div className="space-y-4 p-5">
                    <div className="flex items-center gap-3">
                      <div className="skeleton bg-primary/15 h-12 w-12 shrink-0 rounded-2xl" />
                      <div className="flex-1 space-y-2">
                        <div className="skeleton bg-primary/15 h-4 w-3/4" />
                        <div className="skeleton bg-base-300 h-3 w-1/2" />
                      </div>
                    </div>
                    <div className="border-base-200 bg-base-200/50 flex justify-between gap-2 rounded-2xl border p-2.5">
                      <div className="skeleton bg-primary/10 h-4 w-20" />
                      <div className="skeleton bg-secondary/10 h-4 w-16" />
                    </div>
                    <div className="skeleton bg-primary/20 h-8 w-full rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <StudentSubjectDashboard
            userClass={userClass}
            validSubjects={validSubjects}
            validQuizBanks={validQuizBanks}
            subjectPdfs={subjectPdfs}
            allQuestions={allQuestions}
            selectedSubject={
              subjectId
                ? selectedSubject ||
                  subjects.find((s) => String(s.id) === String(subjectId)) ||
                  null
                : null
            }
            onSelectSubject={handleRouteSelectSubject}
            onStartQuizBank={handleStartQuizBank}
          />
        )}
      </main>

      {showProfileModal && (
        <div
          style={{ touchAction: "manipulation" }}
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#06092b]/75 p-3.5 backdrop-blur-xs"
        >
          <div className="card bg-base-100 w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-400/80 text-left shadow-2xl">
            <div className="flex h-1 w-full">
              <div className="bg-primary flex-1" />
              <div className="bg-secondary flex-1" />
              <div className="flex-1 bg-amber-400" />
            </div>

            <div
              style={{
                background:
                  "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="border-b-2 border-amber-400/80 px-5 py-3.5 text-white"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-black sm:text-lg">
                  🎓 আপনার নাম ও পরিচয় দিন
                </h3>
                <span className="badge badge-warning badge-xs text-neutral font-black">
                  STUDENT INFO
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-amber-200">
                নিচের তথ্যগুলো পূরণ করে কুইজ শুরু করুন
              </p>
            </div>

            <form
              onSubmit={handleSaveRequiredProfile}
              className="space-y-3.5 p-5"
            >
              <div>
                <label className="text-primary mb-1 block text-[11px] font-black">
                  শিক্ষার্থীর পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  placeholder="শিক্ষার্থীর পূর্ণ নাম *"
                  required
                  className="input input-bordered border-primary/30 bg-base-100 text-primary h-11 min-h-11 w-full rounded-2xl border-2 px-3.5 text-sm font-bold focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-primary mb-1 block text-[11px] font-black">
                    শ্রেণি নির্বাচন করুন *
                  </label>
                  <select
                    value={reqClass}
                    onChange={(e) => setReqClass(e.target.value)}
                    required
                    className="select select-bordered border-primary/30 bg-base-100 text-primary h-11 min-h-11 w-full rounded-2xl border-2 px-3 text-sm font-black focus:border-amber-400 focus:outline-none"
                  >
                    <option value="">শ্রেণি নির্বাচন করুন</option>
                    {CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-primary mb-1 block text-[11px] font-black">
                    রোল নম্বর *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={reqRoll}
                    onChange={(e) => setReqRoll(e.target.value)}
                    placeholder="রোল নম্বর *"
                    required
                    className="input input-bordered border-primary/30 bg-base-100 text-primary h-11 min-h-11 w-full rounded-2xl border-2 px-3.5 text-sm font-bold focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-primary mb-1 block text-[11px] font-black">
                  মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  value={reqPhone}
                  onChange={(e) => setReqPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  required
                  className="input input-bordered border-primary/30 bg-base-100 text-primary h-11 min-h-11 w-full rounded-2xl border-2 px-3.5 text-sm font-bold focus:border-amber-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                style={{
                  background:
                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn h-12 min-h-12 w-full rounded-2xl border-2 border-amber-400/80 text-sm font-black text-white shadow-lg transition-transform duration-150 active:scale-[0.98]"
              >
                ✓ তথ্য সংরক্ষণ করুন ও কুইজ দেখুন →
              </button>
            </form>
          </div>
        </div>
      )}

      <PremiumPaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        courseTitle="একাডেমিক প্রিমিয়াম অল-অ্যাক্সেস প্যাকেজ"
        courseAmount={299}
      />

      <Footer />
      <StudentSupportChat />
    </div>
  );
}
