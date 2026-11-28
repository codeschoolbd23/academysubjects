import { useState, useEffect, useRef } from "react";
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
import StudentPdfList from "../Pdf/StudentPdfList";
import QuizNotificationBell from "./QuizNotificationBell";
import StudentSupportChat from "../chat/StudentSupportChat";
import { CLASS_OPTIONS } from "../constants/classes";
import MathText from "../json/MathText";
import StudentVideoGallery from "./StudentVideoGallery";

export default function QuizPage() {
  const [subjects, setSubjects] = useState([]);
  const [quizBanks, setQuizBanks] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [subjectPdfs, setSubjectPdfs] = useState([]);
  const [mobileSubjectDropdownOpen, setMobileSubjectDropdownOpen] =useState(false);

  const [loading, setLoading] = useState(true);

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedQuizBank, setSelectedQuizBank] = useState(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [userAnswers, setUserAnswers] = useState([]);

  const [isFinished, setIsFinished] = useState(false);

  const navigate = useNavigate();
  const currentUser = auth.currentUser;
  const isAdmin = currentUser?.email === ADMIN_EMAIL;
  const userIdentifier =
    currentUser?.email || currentUser?.phoneNumber || "Unknown";
  // শিক্ষার্থীর নাম ও রোল সেভ করা আছে কি না তা যাচাই করা
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [reqName, setReqName] = useState("");
  const [reqClass, setReqClass] = useState("");
  const [reqRoll, setReqRoll] = useState("");
  const [reqPhone, setReqPhone] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userClass, setUserClass] = useState("");
  const [subjectDropdownOpen, setSubjectDropdownOpen] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [checkingApproval, setCheckingApproval] = useState(true);
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const unsubVideos = onSnapshot(
      collection(db, "subjectVideos"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setVideos(list);
      },
    );
    return () => unsubVideos();
  }, []);
  
  useEffect(() => {
    let unsubDoc = null;

    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      // আগের কোনো লিসেনার চালু থাকলে বন্ধ করা
      if (unsubDoc) {
        unsubDoc();
        unsubDoc = null;
      }

      if (!currentUser) {
        setCheckingApproval(false);
        navigate("/");
        return;
      }

      // অভেরিফাইড ইমেইল হলে লগআউট করে হোম পেজে ফেরত পাঠানো
      if (
        currentUser.email &&
        currentUser.email !== ADMIN_EMAIL &&
        !currentUser.emailVerified
      ) {
        setCheckingApproval(false);
        await signOut(auth);
        navigate("/");
        return;
      }

      // অ্যাডমিন হলে সরাসরি অনুমোদিত
      if (currentUser.email === ADMIN_EMAIL) {
        setIsApproved(true);
        setCheckingApproval(false);
        return;
      }

      // শিক্ষার্থীর অনুমোদন স্ট্যাটাস রিয়েল-টাইমে শোনা (অ্যাডমিন অনুমতি দিলেই সাথে সাথে আনলক হবে!)
      unsubDoc = onSnapshot(doc(db, "users", currentUser.uid), (snap) => {
        if (snap.exists()) {
          setIsApproved(Boolean(snap.data().isApproved));
        } else {
          setIsApproved(false);
        }
        setCheckingApproval(false);
      });
    });

    return () => {
      unsubAuth();
      if (unsubDoc) unsubDoc();
    };
  }, [navigate]);


  const dropdownRef = useRef(null);
  // ড্রপডাউনের বাইরে ক্লিক করলে মেনু বন্ধ করার জন্য:
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSubjectDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    let unsubUserDoc = null;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) return;

      unsubUserDoc = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
        const data = docSnap.exists() ? docSnap.data() : {};
        setUserClass(data.studentClass || "");

        if (user.email !== ADMIN_EMAIL && (!data.name || !data.name.trim())) {
          setReqName(user.displayName || "");
          setReqPhone(user.phoneNumber || "");
          setShowProfileModal(true);
        }
      });
    });

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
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

  useEffect(() => {
    const q = query(collection(db, "subjects"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubjects(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, "quizBanks"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setQuizBanks(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, []);
  useEffect(() => {
    const q = query(
      collection(db, "subjectPdfs"),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubjectPdfs(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, "quizzes"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAllQuestions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, []);

  // শুধুমাত্র প্রশ্নযুক্ত কুইজ সেট এবং বিষয় ফিল্টার করা
  const validQuizBanks = quizBanks.filter((qb) =>
    allQuestions.some((q) => q.quizId === qb.id),
  );
  const isNewQuiz = (createdAt) => {
    if (!createdAt?.toMillis) return false;
    return Date.now() - createdAt.toMillis() <= 3 * 24 * 60 * 60 * 1000;
  };
  const validSubjects = subjects.filter((sub) => {
    const hasContent =
      validQuizBanks.some((qb) => qb.subjectId === sub.id) ||
      subjectPdfs.some((pdf) => pdf.subjectId === sub.id);
    if (!hasContent) return false;

    if (isAdmin) return true;

    if (sub.targetClass === "all") return true;

    // একাদশ-দ্বাদশ (সকল বিভাগ) সিলেক্ট করা থাকলে বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা—তিন বিভাগের শিক্ষার্থীরাই দেখবে
    if (
      sub.targetClass === "একাদশ-দ্বাদশ (সকল বিভাগ)" &&
      userClass.startsWith("একাদশ-দ্বাদশ")
    ) {
      return true;
    }

    return sub.targetClass && sub.targetClass === userClass;
  });
  // শিক্ষার্থীর শ্রেণির সাথে মিলে যাওয়া বিষয়গুলোর আইডি তালিকা
  const allowedSubjectIds = validSubjects.map((sub) => sub.id);

  // কেবল নিজ শ্রেণির কুইজ ও PDF নোটিফিকেশনের জন্য ফিল্টার করা
  const allowedQuizBanksForNotif = validQuizBanks.filter((qb) =>
    allowedSubjectIds.includes(qb.subjectId),
  );
  const allowedPdfsForNotif = subjectPdfs.filter((pdf) =>
    allowedSubjectIds.includes(pdf.subjectId),
  );

  const activeQuestions = selectedQuizBank
    ? allQuestions.filter((q) => q.quizId === selectedQuizBank.id)
    : [];

  const currentQuestion = activeQuestions[currentIndex];
  const timeLimit = selectedQuizBank?.timeLimit || 30;

  const handleStartQuizBank = (quizBank) => {
    const qList = allQuestions.filter((q) => q.quizId === quizBank.id);
    if (qList.length === 0) return;
    setSelectedQuizBank(quizBank);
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
      isCorrect: isCorrect,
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

        // Firestore-এর users কালেকশন থেকে শিক্ষার্থীর প্রোফাইল তথ্য (নাম, রোল, ফোন) আনা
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
          studentRoll: studentRoll,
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

  const resetAll = () => {
    setSelectedSubject(null);
    setSelectedQuizBank(null);
    setIsFinished(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-gray-600 font-medium">কুইজ লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Responsive Navbar with Three-Line Hamburger Menu */}
      <header className="fixed top-0 left-0 right-0 z-40 w-full bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          {/* ব্র্যান্ড নাম ও শিক্ষার্থীর শ্রেণি ব্যাজ */}
          <div
            onClick={() => {
              resetAll();
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5  min-w-0"
          >
            {/* <div className="w-1.5 h-8 sm:h-9 rounded-full bg-linear-to-b from-amber-300 via-amber-400 to-orange-500 shrink-0" /> */}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-white font-extrabold text-base sm:text-lg lg:text-xl tracking-wide leading-tight">
                  একাডেমিক-সমাধান
                </span>

                {/* শিক্ষার্থীর শ্রেণি ব্যাজ */}
                {userClass && !isAdmin && (
                  <span className="inline-flex items-center gap-1 bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full shadow-2xs">
                    <span>🎓</span>
                    <span>{userClass}</span>
                  </span>
                )}
              </div>

              <span className="hidden sm:block text-[10px] text-amber-300/80 font-semibold uppercase tracking-[0.18em] mt-0.5">
                স্মার্ট লার্নিং পোর্টাল
              </span>
            </div>
          </div>

          {/* ডেস্কটপ ও ট্যাবলেট বাটনসমূহ (md স্ক্রিন থেকে বড় ডিভাইসে দেখাবে) */}
          <div className="hidden md:flex items-center gap-2.5">
            {isAdmin && (
              <button
                onClick={() => navigate("/admin")}
                className="inline-flex items-center gap-1.5 text-sm bg-emerald-500/90 hover:bg-emerald-500 text-white font-semibold px-3.5 py-2 rounded-xl transition "
              >
                <span>⚙️</span>
                <span>অ্যাডমিন প্যানেল</span>
              </button>
            )}

            <button
              onClick={() => navigate("/student/results")}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-amber-300 border border-amber-400/30 font-bold px-3.5 py-2 rounded-xl transition "
            >
              <span>📊</span>
              <span className="hidden sm:inline">ফলাফল ও উত্তরপত্র</span>
            </button>
            {/* স্মার্ট বিষয় তালিকা ড্রপডাউন মেনু */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setSubjectDropdownOpen(!subjectDropdownOpen)}
                className="inline-flex items-center gap-1.5 text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 font-medium px-3.5 py-2 rounded-xl transition "
              >
                <span>📚</span>
                <span>
                  {selectedSubject ? selectedSubject.title : "বিষয় তালিকা"}
                </span>
                <svg
                  xmlns="http://w3.org"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`w-3.5 h-3.5 text-amber-300 transition-transform duration-200 ${
                    subjectDropdownOpen ? "rotate-180" : ""
                  }`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {/* ড্রপডাউন তালিকা */}
              {subjectDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-64 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50">
                  <div className="bg-[#000080] text-white px-4 py-2.5 flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wide">
                      বিষয় নির্বাচন করুন
                    </span>
                    <span className="text-[10px] bg-amber-400 text-gray-900 font-bold px-2 py-0.5 rounded-full">
                      {validSubjects.length}টি
                    </span>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-gray-100">
                    {/* সব বিষয়ের মূল পাতায় ফেরার অপশন */}
                    <button
                      type="button"
                      onClick={() => {
                        resetAll();
                        setSubjectDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-bold text-[#16697a] hover:bg-slate-50 flex items-center justify-between "
                    >
                      <span>🏠 সকল বিষয়ের মূল পাতা</span>
                    </button>

                    {validSubjects.length === 0 ? (
                      <p className="text-center text-xs text-gray-500 py-6">
                        কোনো বিষয় পাওয়া যায়নি
                      </p>
                    ) : (
                      validSubjects.map((sub) => {
                        const isCurrent = selectedSubject?.id === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => {
                              setSelectedQuizBank(null);
                              setSelectedSubject(sub);
                              setSubjectDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between transition  ${
                              isCurrent
                                ? "bg-amber-50 text-[#000080] font-bold"
                                : "text-gray-800 hover:bg-slate-50 font-medium"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 truncate">
                              <span className="w-6 h-6 rounded-lg bg-linear-to-br from-blue-400 to-orange-500 text-gray-950 font-extrabold text-xs flex items-center justify-center shrink-0">
                                {sub.badge}
                              </span>
                              <span className="truncate">{sub.title}</span>
                            </div>
                            <span className="text-xs text-gray-400">→</span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
            {/* শুধু প্রোফাইল আইকন বাটন (ভেক্টর SVG আইকন) */}
            <button
              type="button"
              onClick={() =>
                navigate(isAdmin ? "/admin/profile" : "/student/profile")
              }
              title="প্রোফাইল"
              aria-label="প্রোফাইল"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-amber-400/20 border border-white/20 hover:border-amber-300/60 text-amber-300 flex items-center justify-center shadow-xs active:scale-95 transition-all  group"
            >
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 group-hover:scale-110 transition-transform"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            <QuizNotificationBell
              validQuizBanks={allowedQuizBanksForNotif}
              subjectPdfs={allowedPdfsForNotif}
              subjects={validSubjects}
              onSelectQuiz={(sub, qb) => {
                if (sub) setSelectedSubject(sub);
                handleStartQuizBank(qb);
              }}
              onSelectPdfSubject={(sub) => {
                setSelectedQuizBank(null);
                setSelectedSubject(sub);
              }}
            />
            {/* শুধু লগআউট আইকন বাটন (ভেক্টর SVG আইকন) */}
            <button
              type="button"
              onClick={handleLogout}
              title="লগআউট"
              aria-label="লগআউট"
              className="w-10 h-10 rounded-full bg-linear-to-r from-blue-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 flex items-center justify-center shadow-md shadow-amber-500/20 active:scale-95 transition-all  group"
            >
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 group-hover:translate-x-0.5 transition-transform"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>

          {/* মোবাইল স্ক্রিনে নোটিফিকেশন বেল ও থ্রি-লাইন (Hamburger) বাটন */}
          <div className="flex md:hidden items-center gap-2">
            <QuizNotificationBell
              validQuizBanks={allowedQuizBanksForNotif}
              subjectPdfs={allowedPdfsForNotif}
              subjects={validSubjects}
              onSelectQuiz={(sub, qb) => {
                if (sub) setSelectedSubject(sub);
                handleStartQuizBank(qb);
              }}
              onSelectPdfSubject={(sub) => {
                setSelectedQuizBank(null);
                setSelectedSubject(sub);
              }}
            />

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="মেনু খুলুন"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition "
            >
              {mobileMenuOpen ? (
                /* ক্লোজ আইকন (X) */
                <svg
                  xmlns="http://w3.org"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6 text-amber-300"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                /* থ্রি-লাইন আইকন (☰) */
                <svg
                  xmlns="http://w3.org"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6 text-amber-300"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* মোবাইল ড্রপডাউন মেনু তালিকা */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#000066] border-t border-white/15 px-4 pt-3 pb-4 space-y-2 shadow-xl">
            {isAdmin && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/admin");
                }}
                className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-semibold text-sm"
              >
                <span>⚙️</span>
                <span>অ্যাডমিন প্যানেল</span>
              </button>
            )}

            <button
              onClick={() => navigate("/student/results")}
              className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm"
            >
              <span>📊</span>
              <span>ফলাফল ও উত্তরপত্র</span>
            </button>
            {/* মোবাইল রেসপন্সিভ "বিষয় তালিকা" ড্রপডাউন মেনু */}
            <div className="bg-white/5 rounded-xl overflow-hidden border border-white/10">
              <button
                type="button"
                onClick={() =>
                  setMobileSubjectDropdownOpen(!mobileSubjectDropdownOpen)
                }
                className="w-full text-left flex items-center justify-between px-4 py-2.5 hover:bg-white/15 text-white font-medium text-sm  transition"
              >
                <div className="flex items-center gap-2.5">
                  <span>📚</span>
                  <span>
                    {selectedSubject ? selectedSubject.title : "বিষয় তালিকা"}
                  </span>
                </div>

                <svg
                  xmlns="http://w3.org"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`w-4 h-4 text-amber-300 transition-transform duration-200 ${
                    mobileSubjectDropdownOpen ? "rotate-180" : ""
                  }`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {/* ড্রপডাউন ভেতরের বিষয়সমূহ */}
              {mobileSubjectDropdownOpen && (
                <div className="bg-[#000055] border-t border-white/10 px-2 py-2 space-y-1 max-h-60 overflow-y-auto">
                  {/* সকল বিষয়ের মূল পাতায় ফেরার বাটন */}
                  <button
                    type="button"
                    onClick={() => {
                      resetAll();
                      setMobileSubjectDropdownOpen(false);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-amber-300 hover:bg-white/10 text-xs font-bold "
                  >
                    <span>🏠</span>
                    <span>সকল বিষয়ের মূল পাতা</span>
                  </button>

                  {validSubjects.length === 0 ? (
                    <p className="text-center text-xs text-blue-200/70 py-3">
                      কোনো বিষয় পাওয়া যায়নি
                    </p>
                  ) : (
                    validSubjects.map((sub) => {
                      const isCurrent = selectedSubject?.id === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            setSelectedQuizBank(null);
                            setSelectedSubject(sub);
                            setMobileSubjectDropdownOpen(false);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm transition  ${
                            isCurrent
                              ? "bg-amber-400 text-gray-950 font-bold"
                              : "text-slate-100 hover:bg-white/10 font-medium"
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-extrabold shrink-0 ${
                                isCurrent
                                  ? "bg-[#000080] text-amber-300"
                                  : "bg-amber-400/20 text-amber-300"
                              }`}
                            >
                              {sub.badge}
                            </span>
                            <span className="truncate">{sub.title}</span>
                          </div>
                          <span className="text-xs opacity-75">→</span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(isAdmin ? "/admin/profile" : "/student/profile");
              }}
              className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm"
            >
              <span>👤</span>
              <span>আমার প্রোফাইল</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-blue-400 to-orange-500 text-gray-950 font-bold text-sm mt-2"
            >
              <span>লগআউট</span>
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="pt-20 sm:pt-24 flex-1 flex items-center justify-center p-4 sm:p-6">
        {/* অনুমোদন যাচাই ও লক স্ক্রিন */}
        {checkingApproval ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 max-w-md w-full">
            <p className="text-sm font-semibold text-gray-600">
              অ্যাকাউন্টের অনুমতি যাচাই হচ্ছে...
            </p>
          </div>
        ) : !isApproved && !isAdmin ? (
          <div className="bg-white rounded-3xl p-8 sm:p-10 text-center border border-amber-300 shadow-lg max-w-lg w-full space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-3xl mx-auto">
              🔒
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#000080]">
              অ্যাডমিনের অনুমোদনের অপেক্ষায়
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              আপনার অ্যাকাউন্টটি সফলভাবে নিবন্ধিত হয়েছে। মারুফ স্যার (Admin)
              আপনার অ্যাকাউন্টে অনুমতি দেওয়ার সাথে সাথেই আপনি সকল বিষয়ের কুইজ
              ও লেকচার শিট PDF দেখতে পারবেন।
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold bg-blue-50 text-[#000080] px-4 py-2 rounded-full">
                💬 প্রয়োজনে নিচের ডান কোণার চ্যাট বাটনে মেসেজ দিন
              </span>
            </div>
          </div>
        ) : (
          <>
            {/* 👉 আপনার আগের ধাপ ১, ধাপ ২, ধাপ ৩ এবং ধাপ ৪-এর সব কোড এই ব্লকের ভেতরে থাকবে */}{" "}
            {/* ধাপ ১: সকল বিষয়ের মূল পাতা (Smart & Luxury Dashboard Look) */}
            {!selectedSubject && (
              <div className="w-full max-w-5xl py-4 space-y-8">
                {/* ১. প্রিমিয়াম হিরো হেডার কার্ড */}
                <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#000070] via-[#000080] to-[#16697a] p-6 sm:p-10 text-white shadow-xl border border-amber-400/20">
                  {/* ডেকোরেটিভ ব্যাকগ্রাউন্ড গ্লো */}
                  <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-teal-400/15 blur-3xl pointer-events-none" />

                  <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div className="space-y-3 text-left max-w-xl">
                      <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 backdrop-blur-xs px-3.5 py-1 rounded-full">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                        <span className="text-[11px] sm:text-xs font-bold text-amber-300 tracking-wide">
                          {userClass
                            ? `🎓 শ্রেণি: ${userClass}`
                            : "📚 একাডেমিক স্টাডি ও কুইজ পোর্টাল"}
                        </span>
                      </div>

                      <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-snug">
                        আপনার কাঙ্ক্ষিত{" "}
                        <span className="bg-linear-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                          বিষয় নির্বাচন
                        </span>{" "}
                        করুন
                      </h1>

                      <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                        অধ্যায়ভিত্তিক লেকচার শিট PDF ডাউনলোড করুন এবং
                        সময়সীমাভিত্তিক অনলাইন মডেল টেস্ট দিয়ে নিজের প্রস্তুতি
                        যাচাই করুন।
                      </p>
                    </div>

                    {/* ডানপাশের কুইক স্ট্যাটাস বক্স */}
                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
                      <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3 sm:p-4 text-center">
                        <p className="text-lg sm:text-2xl font-black text-amber-300">
                          {validSubjects.length}
                        </p>
                        <p className="text-[10px] sm:text-xs text-blue-100 mt-0.5 font-medium">
                          মোট বিষয়
                        </p>
                      </div>

                      <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3 sm:p-4 text-center">
                        <p className="text-lg sm:text-2xl font-black text-emerald-300">
                          {
                            validQuizBanks.filter((qb) =>
                              validSubjects.some((s) => s.id === qb.subjectId),
                            ).length
                          }
                        </p>
                        <p className="text-[10px] sm:text-xs text-blue-100 mt-0.5 font-medium">
                          কুইজ সেট
                        </p>
                      </div>

                      <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3 sm:p-4 text-center">
                        <p className="text-lg sm:text-2xl font-black text-orange-300">
                          {
                            subjectPdfs.filter((p) =>
                              validSubjects.some((s) => s.id === p.subjectId),
                            ).length
                          }
                        </p>
                        <p className="text-[10px] sm:text-xs text-blue-100 mt-0.5 font-medium">
                          লেকচার PDF
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ২. বিষয়সমূহের স্মার্ট কার্ড গ্রিড */}
                {validSubjects.length === 0 ? (
                  <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                    <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl mx-auto mb-3">
                      📭
                    </div>
                    <h3 className="text-base font-bold text-gray-900">
                      কোনো সক্রিয় বিষয় পাওয়া যায়নি
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                      আপনার শ্রেণির জন্য এখনো কোনো কুইজ বা PDF যুক্ত করা হয়নি।
                      অনুগ্রহ করে পরে আবার চেষ্টা করুন।
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
                    {validSubjects.map((sub) => {
                      const subBanksCount = validQuizBanks.filter(
                        (qb) => qb.subjectId === sub.id,
                      ).length;
                      const subPdfCount = subjectPdfs.filter(
                        (p) => p.subjectId === sub.id,
                      ).length;
                      const hasNewUpdate =
                        validQuizBanks.some(
                          (qb) =>
                            qb.subjectId === sub.id && isNewQuiz(qb.createdAt),
                        ) ||
                        subjectPdfs.some(
                          (pdf) =>
                            pdf.subjectId === sub.id &&
                            isNewQuiz(pdf.createdAt),
                        );

                      return (
                        <div
                          key={sub.id}
                          onClick={() => setSelectedSubject(sub)}
                          className="group relative bg-white rounded-[28px] p-6 sm:p-8 border border-slate-200/90 shadow-[0_10px_35px_-10px_rgba(0,0,128,0.08)] hover:shadow-[0_25px_55px_-12px_rgba(0,0,128,0.22)] hover:border-amber-400/80 hover:-translate-y-2 transition-all duration-300  flex flex-col justify-between overflow-hidden"
                        >
                          {/* ১. কার্ডের একদম ওপরে প্রিমিয়াম গ্রেডিয়েন্ট বর্ডার লাইন */}
                          <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-[#000080] via-[#16697a] to-amber-400 opacity-80 group-hover:opacity-100 transition-opacity" />

                          {/* ২. ডেকোরেটিভ ব্যাকগ্রাউন্ড ওয়াটারমার্ক অক্ষর ও গ্লো */}
                          <div className="absolute -right-6 -bottom-8 text-[130px] font-black text-slate-900/[0.03] group-hover:text-amber-500/[0.08] select-none pointer-events-none transition-colors duration-500 leading-none">
                            {sub.badge}
                          </div>
                          <div className="absolute -right-12 -top-12 w-36 h-36 rounded-full bg-linear-to-br from-blue-400/15 to-[#000080]/10 blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />

                          <div className="relative z-10">
                            {/* ৩. ওপরের রো: 3D ডুয়াল-লেয়ার আইকন এবং লাইভ ব্যাজ */}
                            <div className="flex items-start justify-between gap-3 mb-6">
                              <div className="relative">
                                {/* পেছনের টিল্টেড গোল্ডেন লেয়ার */}
                                <div className="absolute inset-0 rounded-2xl bg-amber-400/40 rotate-6 group-hover:rotate-12 transition-transform duration-300" />
                                {/* মূল আইকন বক্স */}
                                <div className="relative w-14 h-14 rounded-2xl bg-linear-to-br from-[#000080] via-[#0a1960] to-[#16697a] flex items-center justify-center text-amber-300 font-black text-2xl shadow-lg shadow-blue-950/25 group-hover:scale-105 transition-transform">
                                  {sub.badge}
                                </div>
                              </div>

                              {hasNewUpdate ? (
                                <span className="inline-flex items-center gap-1.5 bg-linear-to-r from-rose-500 via-red-500 to-orange-500 text-white text-[11px] font-extrabold px-3.5 py-1.5 rounded-full shadow-md shadow-red-500/25 animate-pulse">
                                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                  <span>নতুন আপডেট</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-500 text-[11px] font-bold px-3 py-1 rounded-full">
                                  সক্রিয় কোর্স
                                </span>
                              )}
                            </div>

                            {/* ৪. বিষয়ের নাম ও ইংরেজি সাবটাইটেল */}
                            <div className="text-left">
                              <h2 className="text-2xl sm:text-[26px] font-black text-slate-900 group-hover:text-[#000080] tracking-tight transition-colors">
                                {sub.title}
                              </h2>
                              <p className="text-xs font-extrabold text-amber-600/90 uppercase tracking-[0.22em] mt-1">
                                {sub.subtitle}
                              </p>
                            </div>

                            {/* ৫. প্রিমিয়াম মিনি স্ট্যাটাস বক্স (কুইজ ও PDF) */}
                            <div className="grid grid-cols-2 gap-3 mt-6">
                              <div className="flex items-center gap-2.5 bg-slate-50/90 group-hover:bg-teal-50/60 border border-slate-200/70 group-hover:border-teal-200 rounded-2xl p-3 transition-colors">
                                <div className="w-9 h-9 rounded-xl bg-teal-500/15 text-[#16697a] flex items-center justify-center text-base shrink-0">
                                  📝
                                </div>
                                <div className="text-left">
                                  <p className="text-[11px] text-slate-500 font-medium">
                                    কুইজ সেট
                                  </p>
                                  <p className="text-sm font-extrabold text-slate-900">
                                    {subBanksCount}টি সেট
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5 bg-slate-50/90 group-hover:bg-amber-50/60 border border-slate-200/70 group-hover:border-amber-200 rounded-2xl p-3 transition-colors">
                                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center text-base shrink-0">
                                  📄
                                </div>
                                <div className="text-left">
                                  <p className="text-[11px] text-slate-500 font-medium">
                                    লেকচার শিট
                                  </p>
                                  <p className="text-sm font-extrabold text-slate-900">
                                    {subPdfCount}টি PDF
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* ৬. নিচের লাক্সারি অ্যাকশন বাটন বার */}
                          <div className="relative z-10 mt-7 pt-4 border-t border-slate-100">
                            <div className="w-full py-3 px-4 rounded-2xl bg-slate-100/80 group-hover:bg-linear-to-r group-hover:from-[#000080] group-hover:to-[#16697a] text-slate-800 group-hover:text-white font-bold text-xs sm:text-sm flex items-center justify-between transition-all duration-300 shadow-2xs group-hover:shadow-md">
                              <span>অধ্যায় ও কুইজ দেখুন</span>
                              <span className="w-7 h-7 rounded-xl bg-white group-hover:bg-amber-400 text-[#000080] group-hover:text-gray-950 flex items-center justify-center text-xs font-black transition-all group-hover:translate-x-1">
                                →
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            {/* ধাপ ২: নির্বাচিত বিষয়ের স্টাডি ম্যাটেরিয়াল ও কুইজ সেটসমূহ (প্রিমিয়াম ডিজাইন) */}
            {selectedSubject && !selectedQuizBank && (
              <div className="w-full max-w-4xl py-2 space-y-8">
                {/* প্রিমিয়াম সাবজেক্ট হেডার ব্যানার */}
                    <StudentVideoGallery
                      videos={videos.filter(
                        (v) => v.subjectId === selectedSubject.id,
                      )}
                    />
                <div className="bg-linear-to-r from-[#000080] via-[#000066] to-[#16697a] rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">

                    <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-amber-300 to-orange-500 text-gray-950 font-extrabold text-2xl flex items-center justify-center shadow-md shrink-0">
                      {selectedSubject.badge}
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                        {selectedSubject.subtitle}
                      </span>
                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">
                        {selectedSubject.title}
                      </h1>
                      <p className="text-xs sm:text-sm text-blue-100 mt-1">
                        নিচ থেকে লেকচার শিট PDF পড়ুন অথবা অনলাইন কুইজ সেট
                        নির্বাচন করুন।
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedSubject(null)}
                    className="bg-white/15 hover:bg-white/25 text-white border border-white/20 text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl backdrop-blur-xs transition  shrink-0"
                  >
                    ← বিষয় তালিকায় ফিরুন
                  </button>
                </div>

                {/* লেকচার শিট ও PDF সেকশন */}
                <StudentPdfList
                  subjectId={selectedSubject.id}
                  subjectPdfs={subjectPdfs}
                />

                {/* অনলাইন কুইজ ব্যাংক সেকশন */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-sm font-bold">
                        📝
                      </span>
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">
                          অনলাইন কুইজ ব্যাংক
                        </h2>
                        <p className="text-xs text-gray-500">
                          যেকোনো একটি কুইজ সেটে ক্লিক করে পরীক্ষা শুরু করুন।
                        </p>
                      </div>
                    </div>
                  </div>

                  {validQuizBanks.filter(
                    (qb) => qb.subjectId === selectedSubject.id,
                  ).length === 0 ? (
                    <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-xs">
                      <p className="text-sm text-gray-500 font-medium">
                        এই বিষয়ে এখনো কোনো অনলাইন কুইজ সেট যুক্ত করা হয়নি।
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {validQuizBanks
                        .filter((qb) => qb.subjectId === selectedSubject.id)
                        .map((qb, idx) => {
                          const qCount = allQuestions.filter(
                            (q) => q.quizId === qb.id,
                          ).length;
                          const isRecent = isNewQuiz(qb.createdAt);

                          return (
                            <div
                              key={qb.id}
                              onClick={() => handleStartQuizBank(qb)}
                              className="group bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_6px_25px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_35px_rgb(0,0,0,0.09)] hover:border-amber-400 hover:-translate-y-1 transition-all duration-300  flex flex-col justify-between"
                            >
                              <div>
                                {/* ওপরের ব্যাজ সারি */}
                                <div className="flex items-center justify-between gap-2 mb-3">
                                  <span className="inline-block bg-slate-100 text-gray-800 text-xs font-bold px-3 py-1 rounded-lg">
                                    কুইজ সেট #{idx + 1}
                                  </span>

                                  {isRecent && (
                                    <span className="inline-flex items-center gap-1 bg-linear-to-r from-red-500 to-orange-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs animate-pulse">
                                      ✨ NEW
                                    </span>
                                  )}
                                </div>

                                {/* কুইজ সেটের শিরোনাম */}
                                <h3 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-[#000080] transition-colors">
                                  {qb.title}
                                </h3>

                                {/* প্রশ্ন সংখ্যা ও সময়সীমা ব্যাজ */}
                                <div className="flex flex-wrap items-center gap-2 mt-4">
                                  <span className="text-xs bg-teal-50 text-[#16697a] font-semibold px-2.5 py-1 rounded-lg">
                                    ❓ {qCount}টি প্রশ্ন
                                  </span>
                                  <span className="text-xs bg-amber-50 text-amber-900 font-semibold px-2.5 py-1 rounded-lg">
                                    ⏱ {qb.timeLimit || 30} সেকেন্ড/প্রশ্ন
                                  </span>
                                </div>
                              </div>

                              {/* নিচের অ্যাকশন বার */}
                              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                                <span className="text-xs font-bold text-[#16697a] group-hover:translate-x-1 transition-transform">
                                  কুইজ শুরু করুন →
                                </span>
                                <span className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#16697a] text-gray-600 group-hover:text-white flex items-center justify-center text-xs font-bold transition-colors">
                                  ▶
                                </span>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            )}
            {/* ধাপ ৩: সক্রিয় কুইজ প্রশ্নোত্তর (LaTeX সাপোর্টসহ) */}
            {selectedQuizBank && !isFinished && currentQuestion && (
              <div className="w-full max-w-xl bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 p-6 sm:p-8">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                  <div>
                    <span className="text-xs font-semibold text-orange-600">
                      {selectedSubject.title} • {selectedQuizBank.title}
                    </span>
                    <h2 className="text-sm font-bold text-gray-700 mt-0.5">
                      প্রশ্ন {currentIndex + 1} / {activeQuestions.length}
                    </h2>
                  </div>

                  <div
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                      timeLeft <= 10
                        ? "bg-red-100 text-red-600 animate-pulse"
                        : "bg-slate-100 text-gray-800"
                    }`}
                  >
                    ⏱ {timeLeft} সেকেন্ড
                  </div>
                </div>

                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-6">
                  <div
                    className={`h-full transition-all duration-1000 ${
                      timeLeft <= 10 ? "bg-red-500" : "bg-[#16697a]"
                    }`}
                    style={{ width: `${(timeLeft / timeLimit) * 100}%` }}
                  />
                </div>

                {/* 👉 ১. প্রশ্নে LaTeX রেন্ডার */}
                <h3 className="text-lg font-semibold text-gray-900 mb-5 leading-relaxed">
                  {currentIndex + 1}.{" "}
                  <MathText text={currentQuestion.question} />
                </h3>

                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedOption(idx)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition flex items-center gap-3  ${
                          isSelected
                            ? "bg-[#16697a]/10 border-[#16697a] text-[#16697a]"
                            : "bg-slate-50 border-gray-200 text-gray-800 hover:bg-slate-100"
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected
                              ? "bg-[#16697a] text-white"
                              : "bg-white border border-gray-300 text-gray-600"
                          }`}
                        >
                          {["ক", "খ", "গ", "ঘ"][idx]}
                        </span>
                        {/* 👉 ২. অপশনে LaTeX রেন্ডার */}
                        <span>
                          <MathText text={option} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between mt-7 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setSelectedQuizBank(null)}
                    className="text-sm text-gray-500 hover:text-gray-800 "
                  >
                    ← কুইজ সেটে ফিরুন
                  </button>

                  <button
                    type="button"
                    disabled={selectedOption === null}
                    onClick={() => handleNextQuestion(false)}
                    className="bg-[#16697a] hover:bg-[#115361] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium text-sm px-6 py-2.5 rounded-xl shadow-sm transition "
                  >
                    {currentIndex + 1 === activeQuestions.length
                      ? "ফলাফল দেখুন"
                      : "পরবর্তী প্রশ্ন"}
                  </button>
                </div>
              </div>
            )}
            {/* ধাপ ৪: ফলাফল স্ক্রিন */}
            {selectedQuizBank && isFinished && (
              <div className="w-full max-w-md bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 p-8 text-center">
                <div className="w-full h-14 rounded-xl bg-linear-to-r from-blue-400 to-orange-500 flex items-center justify-center mb-6">
                  <span className="text-gray-900 font-bold text-lg">
                    কুইজ সম্পন্ন হয়েছে!
                  </span>
                </div>

                <h2 className="text-xl font-bold text-gray-900">
                  {selectedSubject.title} ({selectedQuizBank.title})
                </h2>
                <p className="text-sm text-gray-500 mt-1">আপনার অর্জিত স্কোর</p>

                <div className="my-6 py-5 bg-slate-100 rounded-2xl">
                  <span className="text-4xl font-extrabold text-[#16697a]">
                    {score}
                  </span>
                  <span className="text-xl font-semibold text-gray-500">
                    {" "}
                    / {activeQuestions.length}
                  </span>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => handleStartQuizBank(selectedQuizBank)}
                    className="bg-[#16697a] hover:bg-[#115361] text-white font-medium text-sm px-5 py-2.5 rounded-xl "
                  >
                    আবার দিন
                  </button>
                  <button
                    onClick={() =>
                      navigate(isAdmin ? "/admin/profile" : "/student/profile")
                    }
                    className="bg-amber-400 hover:bg-amber-500 text-gray-900 font-semibold text-sm px-5 py-2.5 rounded-xl "
                  >
                    প্রোফাইলে ফলাফল দেখুন
                  </button>
                  <button
                    onClick={() => setSelectedQuizBank(null)}
                    className="bg-white hover:bg-gray-50 text-gray-800 font-medium text-sm px-5 py-2.5 rounded-xl border border-gray-200 "
                  >
                    অন্য কুইজ সেট বেছে নিন
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      {/* নাম ও রোল বাধ্যতামূলক পূরণের মডাল */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="bg-amber-100 text-amber-900 text-xs font-bold px-3 py-1.5 rounded-lg inline-block mb-2">
              প্রোফাইল তথ্য আবশ্যক
            </div>
            <h3 className="text-xl font-bold text-gray-900">
              আপনার নাম ও পরিচয় দিন
            </h3>
            <p className="text-xs text-gray-500 mt-1 mb-4">
              কুইজে অংশগ্রহণ করার আগে নিচের তথ্যগুলো পূরণ করা বাধ্যতামূলক।
            </p>

            <form onSubmit={handleSaveRequiredProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  শিক্ষার্থীর পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  placeholder="যেমন: তানভীর আহমেদ"
                  required
                  className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    শ্রেণি / বিভাগ *
                  </label>

                  <select
                    value={reqClass}
                    onChange={(e) => setReqClass(e.target.value)}
                    required
                    className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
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
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    রোল নম্বর *
                  </label>
                  <input
                    type="text"
                    value={reqRoll}
                    onChange={(e) => setReqRoll(e.target.value)}
                    placeholder="যেমন: ১০৫"
                    required
                    className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  value={reqPhone}
                  onChange={(e) => setReqPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  required
                  className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#16697a] hover:bg-[#115361] text-white font-semibold text-sm py-3 rounded-xl shadow-md transition  mt-2"
              >
                তথ্য সংরক্ষণ করুন ও কুইজ দেখুন
              </button>
            </form>
          </div>
        </div>
      )}
      <Footer />
      <StudentSupportChat />
    </div>
  );
}
