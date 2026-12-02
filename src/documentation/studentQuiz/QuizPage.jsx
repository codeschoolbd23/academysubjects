import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import Footer from "../footer/Footer";
import StudentSupportChat from "../chat/StudentSupportChat";
import { CLASS_OPTIONS } from "../constants/classes";
import PremiumPaymentModal from "../payment/PremiumPaymentModal";
import StudentQuizNavbar from "./StudentQuizNavbar";
import StudentSubjectDashboard from "./StudentSubjectDashboard";
import ActiveQuizRunner from "./ActiveQuizRunner";
import MedhaPulseLoader from "../brand/MedhaPulseLoader";
export default function QuizPage() {
  const [subjects, setSubjects] = useState([]);
  const [quizBanks, setQuizBanks] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [subjectPdfs, setSubjectPdfs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedQuizBank, setSelectedQuizBank] = useState(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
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

  const navigate = useNavigate();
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
          const cls = data.studentClass || "";
          setUserClass(cls);
          setAllowedSubjects(
            Array.isArray(data.allowedSubjects) ? data.allowedSubjects : [],
          );
          if (user.email !== ADMIN_EMAIL) {
            setIsApproved(Boolean(data.isApproved));
          }

          const clsLower = String(cls || data.track || "").toLowerCase();
          if (
            user.email !== ADMIN_EMAIL &&
            (clsLower.includes("job") ||
              clsLower.includes("চাকরি") ||
              clsLower.includes("bcs"))
          ) {
            navigate("/job", { replace: true });
            return;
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
        roll: reqRoll.trim(),
        role: "student",
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    setShowProfileModal(false);
  };

  const validQuizBanks = quizBanks.filter((qb) =>
    allQuestions.some((q) => q.quizId === qb.id),
  );

  const validSubjects = subjects.filter((sub) => {
    if (isAdmin) return true;
    if (!Array.isArray(allowedSubjects) || allowedSubjects.length === 0) {
      return false;
    }
    return allowedSubjects.includes(sub.id);
  });

  const allowedSubjectIds = validSubjects.map((sub) => sub.id);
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
  if (loading) {
    return <MedhaPulseLoader text="কুইজ ও পাঠ্যবিষয় লোড হচ্ছে..." />;
  }


  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <StudentQuizNavbar
        userClass={userClass}
        isAdmin={isAdmin}
        subjects={subjects}
        validSubjects={validSubjects}
        allowedSubjects={allowedSubjects}
        selectedSubject={selectedSubject}
        onSelectSubject={(sub) => {
          setSelectedQuizBank(null);
          setSelectedSubject(sub);
        }}
        onResetAll={() => {
          setSelectedSubject(null);
          setSelectedQuizBank(null);
          setIsFinished(false);
        }}
        allowedQuizBanksForNotif={allowedQuizBanksForNotif}
        allowedPdfsForNotif={allowedPdfsForNotif}
        onStartQuizBank={handleStartQuizBank}
        onOpenPayment={() => setShowPaymentModal(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1 pt-20 max-w-6xl w-full mx-auto px-3 sm:px-4 pb-6 flex flex-col items-center">
        {checkingApproval ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 max-w-md w-full">
            <p className="text-sm font-semibold text-gray-600">
              অ্যাকাউন্টের অনুমতি যাচাই হচ্ছে...
            </p>
          </div>
        ) : !isApproved && !isAdmin ? (
          <div className="bg-white rounded-3xl p-8 sm:p-10 text-center border-2 border-[#000080] border-b-4 border-b-red-600 shadow-lg max-w-lg w-full space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-3xl mx-auto">
              🔒
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#000080]">
              অ্যাডমিনের অনুমোদনের অপেক্ষায়
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              আপনার অ্যাকাউন্টটি সফলভাবে নিবন্ধিত হয়েছে। প্রিমিয়াম কোর্স আনলক
              করতে নিচের বাটনে ক্লিক করে পেমেন্ট সম্পন্ন করুন অথবা অ্যাডমিনের
              অনুমতির জন্য অপেক্ষা করুন।
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowPaymentModal(true)}
                className="px-4 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-[#000080] hover:to-indigo-900 text-[#000080] hover:text-yellow-300 font-black text-xs sm:text-sm border-b-2 border-red-600 cursor-pointer transition shadow-sm"
              >
                💎 প্রিমিয়াম কোর্স কিনুন (৳২৯৯)
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-black border-b-2 border-yellow-400 cursor-pointer transition"
              >
                লগআউট করুন
              </button>
            </div>
          </div>
        ) : selectedQuizBank ? (
          <ActiveQuizRunner
            selectedSubject={selectedSubject}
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
        ) : (
          <StudentSubjectDashboard
            userClass={userClass}
            validSubjects={validSubjects}
            validQuizBanks={validQuizBanks}
            subjectPdfs={subjectPdfs}
            allQuestions={allQuestions}
            selectedSubject={selectedSubject}
            onSelectSubject={setSelectedSubject}
            onStartQuizBank={handleStartQuizBank}
          />
        )}
      </main>

      {showProfileModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 text-left">
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              আপনার নাম ও পরিচয় দিন
            </h3>
            <form onSubmit={handleSaveRequiredProfile} className="space-y-3.5">
              <input
                type="text"
                value={reqName}
                onChange={(e) => setReqName(e.target.value)}
                placeholder="শিক্ষার্থীর পূর্ণ নাম *"
                required
                className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={reqClass}
                  onChange={(e) => setReqClass(e.target.value)}
                  required
                  className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm"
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
                  className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <input
                type="tel"
                value={reqPhone}
                onChange={(e) => setReqPhone(e.target.value)}
                placeholder="মোবাইল নম্বর *"
                required
                className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full bg-[#16697a] text-white font-semibold text-sm py-3 rounded-xl cursor-pointer"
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
