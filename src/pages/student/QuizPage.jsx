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
        setCheckingApproval(false);
        navigate("/");
        return;
      }

      if (user.email && user.email !== ADMIN_EMAIL && !user.emailVerified) {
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

  const activeQuestions = selectedQuizBank
    ? selectedQuizBank.activeQuestions ||
      allQuestions.filter((q) => q.quizId === selectedQuizBank.id)
    : [];

  const currentQuestion = activeQuestions[currentIndex];
  const timeLimit = selectedQuizBank?.timeLimit || 30;

  const handleStartQuizBank = (quizBank) => {
    const qList =
      quizBank.customQuestions && quizBank.customQuestions.length > 0
        ? quizBank.customQuestions
        : allQuestions.filter((q) => q.quizId === quizBank.id);

    if (qList.length === 0) return;

    setSelectedQuizBank({ ...quizBank, activeQuestions: qList });
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setUserAnswers([]);
    setTimeLeft(quizBank.timeLimit || 30);
    setIsFinished(false);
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
          submittedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Result save error:", err);
      }
    }
  };

  useEffect(() => {
    if (!selectedQuizBank || isFinished || activeQuestions.length === 0) return;

    if (timeLeft <= 0) {
      handleNextQuestion(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, selectedQuizBank, isFinished, currentIndex]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  // যখন loading === true হবে:

  return (
    <div className="flex min-h-screen flex-col rounded-none border-0 bg-transparent font-sans shadow-none">
      <main className="m-0 flex w-full max-w-full flex-1 flex-col items-center bg-transparent p-0 pt-0">
        {checkingApproval ? (
          <div className="w-full max-w-md p-4 text-center">
            <MedhaPulseLoader />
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
            onExitQuiz={() => setSelectedQuizBank(null)}
            onRestartQuiz={handleStartQuizBank}
          />
        ) : subjectId && loading ? (
          <MedhaPulseLoader fullScreen={false} text="বিষয়ের কুইজ লোড হচ্ছে..." />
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
        <div className="bg-neutral/60 fixed inset-0 z-40 flex items-center justify-center p-3 backdrop-blur-xs">
          <div className="card border-primary/20 bg-base-100 w-full max-w-md rounded-3xl border p-5 text-left shadow-2xl">
            <h3 className="mb-1.5 text-xl font-semibold">
              আপনার নাম ও পরিচয় দিন
            </h3>
            <form onSubmit={handleSaveRequiredProfile} className="space-y-3">
              <input
                type="text"
                value={reqName}
                onChange={(e) => setReqName(e.target.value)}
                placeholder="শিক্ষার্থীর পূর্ণ নাম *"
                required
                className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={reqClass}
                  onChange={(e) => setReqClass(e.target.value)}
                  required
                  className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                >
                  <option value="">শ্রেণি নির্বাচন করুন</option>
                  {CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={reqRoll}
                  onChange={(e) => setReqRoll(e.target.value)}
                  placeholder="রোল নম্বর *"
                  required
                  className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                />
              </div>
              <input
                type="tel"
                value={reqPhone}
                onChange={(e) => setReqPhone(e.target.value)}
                placeholder="মোবাইল নম্বর *"
                required
                className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
              />
              <button
                type="submit"
                className="btn btn-sm sm:btn-md btn-primary w-full rounded-xl font-black text-white"
              >
                তথ্য সংরক্ষণ করুন ও কুইজ দেখুন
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
