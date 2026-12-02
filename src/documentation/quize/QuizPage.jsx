// import { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { signOut, onAuthStateChanged } from "firebase/auth";
// import {
//   collection,
//   onSnapshot,
//   query,
//   orderBy,
//   addDoc,
//   doc,
//   getDoc,
//   setDoc,
//   serverTimestamp,
// } from "firebase/firestore";
// import { auth, db } from "../../firebase";
// import { ADMIN_EMAIL } from "../../config";
// import Footer from "../footer/Footer";
// import StudentPdfList from "../Pdf/StudentPdfList";
// import QuizNotificationBell from "./homeNotificationBell";
// import StudentSupportChat from "../chat/StudentSupportChat";
// import { CLASS_OPTIONS } from "../constants/classes";
// import MathText from "../json/MathText";
// import TopicWiseQuizSelector from "./TopicWiseQuizSelector";

// export default function QuizPage() {
//   const [subjects, setSubjects] = useState([]);
//   const [quizBanks, setQuizBanks] = useState([]);
//   const [allQuestions, setAllQuestions] = useState([]);
//   const [subjectPdfs, setSubjectPdfs] = useState([]);
//   const [mobileSubjectDropdownOpen, setMobileSubjectDropdownOpen] =
//     useState(false);
//   const [questionBank, setQuestionBank] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const [selectedSubject, setSelectedSubject] = useState(null);
//   const [selectedQuizBank, setSelectedQuizBank] = useState(null);

//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [selectedOption, setSelectedOption] = useState(null);
//   const [score, setScore] = useState(0);
//   const [timeLeft, setTimeLeft] = useState(30);
//   const [userAnswers, setUserAnswers] = useState([]);

//   const [isFinished, setIsFinished] = useState(false);

//   const navigate = useNavigate();
//   const currentUser = auth.currentUser;
//   const isAdmin = currentUser?.email === ADMIN_EMAIL;
//   const userIdentifier =
//     currentUser?.email || currentUser?.phoneNumber || "Unknown";
//   // শিক্ষার্থীর নাম ও রোল সেভ করা আছে কি না তা যাচাই করা
//   const [showProfileModal, setShowProfileModal] = useState(false);
//   const [reqName, setReqName] = useState("");
//   const [reqClass, setReqClass] = useState("");
//   const [reqRoll, setReqRoll] = useState("");
//   const [reqPhone, setReqPhone] = useState("");
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [userClass, setUserClass] = useState("");
//   const [allowedSubjects, setAllowedSubjects] = useState([]);
//   const [subjectDropdownOpen, setSubjectDropdownOpen] = useState(false);
//   const [isApproved, setIsApproved] = useState(false);
//   const [checkingApproval, setCheckingApproval] = useState(true);
//   const [videos, setVideos] = useState([]);

//   useEffect(() => {
//     let unsubSubjects = null;
//     let unsubQuizBanks = null;
//     let unsubQuestions = null; // ১. এখানে ভ্যারিয়েবল ডিক্লেয়ার করুন

//     const unsubAuth = onAuthStateChanged(auth, async (user) => {
//       if (!user) {
//         navigate("/");
//         return;
//       }

//       // ... আপনার আগের ইউজার চেক করার কোড এখানে থাকবে ...

//       // আগে থেকে থাকা subjects লিসেনার
//       unsubSubjects = onSnapshot(collection(db, "subjects"), (snap) => {
//         setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
//       });

//       // আগে থেকে থাকা quizBanks লিসেনার
//       unsubQuizBanks = onSnapshot(collection(db, "quizBanks"), (snap) => {
//         setQuizBanks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
//       });

//       // ২. ঠিক এর নিচেই নতুন questionBank লিসেনারটি বসিয়ে দিন
//       unsubQuestions = onSnapshot(collection(db, "questionBank"), (snap) => {
//         setQuestionBank(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
//       });
//     });

//     // ৩. একদম নিচের return () => { ... } এর ভেতরে আনসাবস্ক্রাইব যুক্ত করুন
//     return () => {
//       unsubAuth();
//       if (unsubSubjects) unsubSubjects();
//       if (unsubQuizBanks) unsubQuizBanks();
//       if (unsubQuestions) unsubQuestions();
//     };
//   }, [navigate]);

//   useEffect(() => {
//     const unsubVideos = onSnapshot(
//       collection(db, "subjectVideos"),
//       (snapshot) => {
//         const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
//         setVideos(list);
//       },
//     );
//     return () => unsubVideos();
//   }, []);

//   useEffect(() => {
//     let unsubDoc = null;

//     const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
//       // আগের কোনো লিসেনার চালু থাকলে বন্ধ করা
//       if (unsubDoc) {
//         unsubDoc();
//         unsubDoc = null;
//       }

//       if (!currentUser) {
//         setCheckingApproval(false);
//         navigate("/");
//         return;
//       }

//       // অভেরিফাইড ইমেইল হলে লগআউট করে হোম পেজে ফেরত পাঠানো
//       if (
//         currentUser.email &&
//         currentUser.email !== ADMIN_EMAIL &&
//         !currentUser.emailVerified
//       ) {
//         setCheckingApproval(false);
//         await signOut(auth);
//         navigate("/");
//         return;
//       }

//       // অ্যাডমিন হলে সরাসরি অনুমোদিত
//       if (currentUser.email === ADMIN_EMAIL) {
//         setIsApproved(true);
//         setCheckingApproval(false);
//         return;
//       }

//       // শিক্ষার্থীর অনুমোদন স্ট্যাটাস রিয়েল-টাইমে শোনা (অ্যাডমিন অনুমতি দিলেই সাথে সাথে আনলক হবে!)
//       unsubDoc = onSnapshot(doc(db, "users", currentUser.uid), (snap) => {
//         if (snap.exists()) {
//           setIsApproved(Boolean(snap.data().isApproved));
//         } else {
//           setIsApproved(false);
//         }
//         setCheckingApproval(false);
//       });
//     });

//     return () => {
//       unsubAuth();
//       if (unsubDoc) unsubDoc();
//     };
//   }, [navigate]);

//   const dropdownRef = useRef(null);
//   // ড্রপডাউনের বাইরে ক্লিক করলে মেনু বন্ধ করার জন্য:
//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
//         setSubjectDropdownOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);
//   useEffect(() => {
//     let unsubUserDoc = null;

//     const unsubAuth = onAuthStateChanged(auth, (user) => {
//       if (!user) return;

//       unsubUserDoc = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
//         const data = docSnap.exists() ? docSnap.data() : {};
//         setUserClass(data.studentClass || "");
//         setAllowedSubjects(
//           Array.isArray(data.allowedSubjects) ? data.allowedSubjects : [],
//         );

//         if (user.email !== ADMIN_EMAIL && (!data.name || !data.name.trim())) {
//           setReqName(user.displayName || "");
//           setReqPhone(user.phoneNumber || "");
//           setShowProfileModal(true);
//         }
//       });
//     });

//     return () => {
//       unsubAuth();
//       if (unsubUserDoc) unsubUserDoc();
//     };
//   }, []);
//   // যদি শিক্ষার্থীর প্রোফাইলে Job / চাকরি সিলেক্ট করা থাকে তবে সরাসরি /job পেজে পাঠিয়ে দেবে

//   useEffect(() => {
//     const unsub = onAuthStateChanged(auth, async (currentUser) => {
//       if (!currentUser) return;
//       if (currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase())
//         return;

//       try {
//         const snap = await getDoc(doc(db, "users", currentUser.uid));
//         const data = snap.exists() ? snap.data() : {};
//         const cls = String(data.studentClass || data.track || "").toLowerCase();

//         if (
//           cls.includes("job") ||
//           cls.includes("চাকরি") ||
//           cls.includes("bcs")
//         ) {
//           navigate("/job", { replace: true });
//         }
//       } catch (err) {
//         console.error("Track redirect check error:", err);
//       }
//     });

//     return () => unsub();
//   }, [navigate]);

//   const handleSaveRequiredProfile = async (e) => {
//     e.preventDefault();
//     if (!reqName.trim() || !reqRoll.trim()) return;

//     const user = auth.currentUser;
//     await setDoc(
//       doc(db, "users", user.uid),
//       {
//         name: reqName.trim(),
//         email: user.email || "",
//         phone: reqPhone.trim() || user.phoneNumber || "",
//         studentClass: reqClass.trim(),
//         roll: reqRoll.trim(),
//         role: "student",
//         updatedAt: serverTimestamp(),
//       },
//       { merge: true },
//     );
//     setShowProfileModal(false);
//   };

//   useEffect(() => {
//     const q = query(collection(db, "subjects"), orderBy("createdAt", "asc"));
//     const unsubscribe = onSnapshot(q, (snapshot) => {
//       setSubjects(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
//       setLoading(false);
//     });
//     return () => unsubscribe();
//   }, []);

//   useEffect(() => {
//     const q = query(collection(db, "quizBanks"), orderBy("createdAt", "asc"));
//     const unsubscribe = onSnapshot(q, (snapshot) => {
//       setQuizBanks(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
//     });
//     return () => unsubscribe();
//   }, []);
//   useEffect(() => {
//     const q = query(
//       collection(db, "subjectPdfs"),
//       orderBy("createdAt", "desc"),
//     );
//     const unsubscribe = onSnapshot(q, (snapshot) => {
//       setSubjectPdfs(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
//     });
//     return () => unsubscribe();
//   }, []);

//   useEffect(() => {
//     const q = query(collection(db, "quizzes"), orderBy("createdAt", "asc"));
//     const unsubscribe = onSnapshot(q, (snapshot) => {
//       setAllQuestions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
//     });
//     return () => unsubscribe();
//   }, []);

//   // শুধুমাত্র প্রশ্নযুক্ত কুইজ সেট এবং বিষয় ফিল্টার করা
//   const validQuizBanks = quizBanks.filter((qb) =>
//     allQuestions.some((q) => q.quizId === qb.id),
//   );
//   const isNewQuiz = (createdAt) => {
//     if (!createdAt?.toMillis) return false;
//     return Date.now() - createdAt.toMillis() <= 3 * 24 * 60 * 60 * 1000;
//   };
//   const validSubjects = subjects.filter((sub) => {
//     if (isAdmin) return true;

//     // অ্যাডমিন যে যে বিষয় অ্যাক্সেস (allowedSubjects) দিয়েছেন, শুধু সেগুলোই দেখাবে
//     if (!Array.isArray(allowedSubjects) || allowedSubjects.length === 0) {
//       return false;
//     }

//     return allowedSubjects.includes(sub.id);
//   });




//   // শিক্ষার্থীর শ্রেণি বা অনুমোদিত বিষয়গুলোর আইডি তালিকা
//   const allowedSubjectIds = validSubjects.map((sub) => sub.id);

//   // কেবল নিজ শ্রেণির কুইজ ও PDF নোটিফিকেশনের জন্য ফিল্টার করা
//   const allowedQuizBanksForNotif = validQuizBanks.filter((qb) =>
//     allowedSubjectIds.includes(qb.subjectId),
//   );
//   const allowedPdfsForNotif = subjectPdfs.filter((pdf) =>
//     allowedSubjectIds.includes(pdf.subjectId),
//   );
//   const activeQuestions = selectedQuizBank
//     ? selectedQuizBank.activeQuestions ||
//       allQuestions.filter((q) => q.quizId === selectedQuizBank.id)
//     : [];

//   const currentQuestion = activeQuestions[currentIndex];
//   const timeLimit = selectedQuizBank?.timeLimit || 30;
//   const handleStartQuizBank = (quizBank) => {
//     // ১. যদি টপিকভিত্তিক র‍্যান্ডম কুইজ (Quiz-01, Quiz-02) হয়, তবে তার customQuestions নেবে
//     // ২. নতুবা আগের নিয়মে allQuestions থেকে quizId দিয়ে প্রশ্ন ফিল্টার করবে
//     const qList =
//       quizBank.customQuestions && quizBank.customQuestions.length > 0
//         ? quizBank.customQuestions
//         : allQuestions.filter((q) => q.quizId === quizBank.id);

//     if (qList.length === 0) return;

//     // কুইজ চলাকালীন প্রশ্নগুলো যেন সহজে পাওয়া যায় সেজন্য activeQuestions প্রপার্টিসহ সেট করা হলো
//     setSelectedQuizBank({
//       ...quizBank,
//       activeQuestions: qList,
//     });
//     setCurrentIndex(0);
//     setSelectedOption(null);
//     setScore(0);
//     setUserAnswers([]);
//     setTimeLeft(quizBank.timeLimit || 30);
//     setIsFinished(false);
//   };

//   const handleNextQuestion = async (isTimeUp = false) => {
//     const chosenOption = isTimeUp ? null : selectedOption;
//     const isCorrect = !isTimeUp && chosenOption === currentQuestion?.answer;

//     let updatedScore = score;
//     if (isCorrect) {
//       updatedScore = score + 1;
//       setScore(updatedScore);
//     }

//     const answerRecord = {
//       question: currentQuestion.question,
//       options: currentQuestion.options,
//       selectedOption: chosenOption,
//       correctAnswer: currentQuestion.answer,
//       isCorrect: isCorrect,
//     };
//     const updatedAnswers = [...userAnswers, answerRecord];
//     setUserAnswers(updatedAnswers);

//     if (currentIndex + 1 < activeQuestions.length) {
//       setCurrentIndex((prev) => prev + 1);
//       setSelectedOption(null);
//       setTimeLeft(timeLimit);
//     } else {
//       setIsFinished(true);
//       try {
//         const user = auth.currentUser;
//         let studentName = user?.displayName || "";
//         let studentRoll = "";
//         let studentPhone = user?.phoneNumber || "";

//         // Firestore-এর users কালেকশন থেকে শিক্ষার্থীর প্রোফাইল তথ্য (নাম, রোল, ফোন) আনা
//         if (user?.uid) {
//           const userSnap = await getDoc(doc(db, "users", user.uid));
//           if (userSnap.exists()) {
//             const uData = userSnap.data();
//             studentName = uData.name || studentName;
//             studentRoll = uData.roll || "";
//             studentPhone = uData.phone || studentPhone;
//           }
//         }

//         await addDoc(collection(db, "results"), {
//           userId: user?.uid || "",
//           studentName: studentName || "নাম যুক্ত করা হয়নি",
//           studentRoll: studentRoll,
//           userEmail: user?.email || "",
//           userPhone: studentPhone,
//           subjectId: selectedSubject.id,
//           subjectTitle: selectedSubject.title,
//           quizId: selectedQuizBank.id,
//           quizTitle: selectedQuizBank.title,
//           score: updatedScore,
//           total: activeQuestions.length,
//           answers: updatedAnswers,
//           submittedAt: serverTimestamp(),
//         });
//       } catch (err) {
//         console.error("Result save error:", err);
//       }
//     }
//   };

//   useEffect(() => {
//     if (!selectedQuizBank || isFinished || activeQuestions.length === 0) return;

//     if (timeLeft <= 0) {
//       handleNextQuestion(true);
//       return;
//     }

//     const timer = setInterval(() => {
//       setTimeLeft((prev) => prev - 1);
//     }, 1000);

//     return () => clearInterval(timer);
//   }, [timeLeft, selectedQuizBank, isFinished, currentIndex]);

//   const handleLogout = async () => {
//     await signOut(auth);
//     navigate("/");
//   };

//   const resetAll = () => {
//     setSelectedSubject(null);
//     setSelectedQuizBank(null);
//     setIsFinished(false);
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-slate-50">
//         <p className="text-gray-600 font-medium">কুইজ লোড হচ্ছে...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
//       {/* Responsive Navbar with Three-Line Hamburger Menu */}
//       <header className="fixed top-0 left-0 right-0 z-50 w-full bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
//         <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2">
//           {/* বাম পাশ: ব্র্যান্ড নাম ও স্পষ্ট শ্রেণি ব্যাজ */}
//           <div className="flex items-center gap-2.5 min-w-0 shrink-0">
//             <div className="text-left">
//               <div className="flex items-center gap-2">
//                 <span className="text-white font-extrabold text-base sm:text-lg lg:text-xl tracking-wide leading-tight whitespace-nowrap">
//                   মেধাপালস
//                 </span>
//                 {userClass && !isAdmin && (
//                   <span className="hidden sm:inline-block bg-amber-400 text-gray-950 text-[10px] lg:text-xs font-extrabold px-2.5 py-0.5 rounded-full whitespace-nowrap shadow-2xs">
//                     {userClass}
//                   </span>
//                 )}
//               </div>
//               <span className="hidden lg:block text-[10px] text-amber-300/90 font-semibold tracking-wider">
//                 স্মার্ট লার্নিং পোর্টাল
//               </span>
//             </div>
//           </div>

//           {/* ডান পাশ: ডেস্কটপ ও ট্যাবলেট বাটনসমূহ (সব বাটন এক লাইনে থাকবে) */}
//           <div className="hidden md:flex items-center gap-2 lg:gap-2.5 shrink-0">
//             {/* ফলাফল ও উত্তরপত্র বাটন */}
//             <button
//               type="button"
//               onClick={() => navigate("/results")}
//               className="inline-flex items-center gap-1 text-xs lg:text-sm bg-white/10 hover:bg-white/20 text-white border border-white/15 font-semibold px-3 lg:px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap"
//             >
//               <svg
//                 xmlns="http://w3.org"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2.3"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 className="w-4 h-4 text-amber-300 shrink-0"
//               >
//                 <line x1="18" y1="20" x2="18" y2="10" />
//                 <line x1="12" y1="20" x2="12" y2="4" />
//                 <line x1="6" y1="20" x2="6" y2="14" />
//               </svg>
//               <span>ফলাফল ও উত্তরপত্র</span>
//             </button>
//             <button
//               type="button"
//               onClick={() => navigate("/leaderboard")}
//               className="inline-flex items-center gap-1 text-xs lg:text-sm bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 font-semibold px-3 lg:px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap"
//             >
//               🏆 লিডারবোর্ড
//             </button>

//             {/* বিষয় তালিকা ড্রপডাউন বাটন (শুধুমাত্র পারমিশন দেওয়া বিষয় দেখাবে) */}
//             {(() => {
//               const permittedSubjects =
//                 typeof isAdmin !== "undefined" && isAdmin
//                   ? subjects
//                   : typeof validSubjects !== "undefined"
//                     ? validSubjects
//                     : Array.isArray(
//                           typeof allowedSubjects !== "undefined"
//                             ? allowedSubjects
//                             : null,
//                         )
//                       ? subjects.filter((s) => allowedSubjects.includes(s.id))
//                       : [];

//               return (
//                 <div className="relative">
//                   <button
//                     type="button"
//                     onClick={() => setSubjectDropdownOpen(!subjectDropdownOpen)}
//                     className="inline-flex items-center gap-1 text-xs lg:text-sm bg-white/10 hover:bg-white/20 text-white border border-white/15 font-semibold px-3 lg:px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap"
//                   >
//                     <svg
//                       xmlns="http://w3.org"
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2.3"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       className="w-4 h-4 text-sky-300 shrink-0"
//                     >
//                       <rect x="3" y="3" width="7" height="7" rx="1.5" />
//                       <rect x="14" y="3" width="7" height="7" rx="1.5" />
//                       <rect x="14" y="14" width="7" height="7" rx="1.5" />
//                       <rect x="3" y="14" width="7" height="7" rx="1.5" />
//                     </svg>
//                     <span>বিষয় তালিকা</span>
//                     <span className="text-[10px] text-amber-300">▼</span>
//                   </button>

//                   {/* ড্রপডাউন তালিকা */}
//                   {subjectDropdownOpen && (
//                     <div className="absolute right-0 mt-2 w-76 sm:w-84 bg-white rounded-none border-2 border-[#000080] border-b-4 border-b-red-600 shadow-[0_22px_50px_-10px_rgba(0,0,128,0.45)] z-50 overflow-hidden text-left">
//                       {/* একদম ওপরে ৪ রঙের স্মার্ট স্ট্রিপ */}
//                       <div className="w-full h-1.5 flex">
//                         <div className="flex-1 bg-red-600" />
//                         <div className="flex-1 bg-yellow-400" />
//                         <div className="flex-1 bg-[#000080]" />
//                         <div className="flex-1 bg-orange-500" />
//                       </div>

//                       {/* হেডার বার */}
//                       <div className="bg-linear-to-r from-[#000080] via-blue-900 to-red-800 px-4 py-2.5 flex items-center justify-between border-b-2 border-yellow-400">
//                         <div className="flex items-center gap-2">
//                           <span className="w-2 h-5 bg-yellow-400 inline-block" />
//                           <span className="text-white font-black text-sm tracking-wide">
//                             বিষয় নির্বাচন করুন
//                           </span>
//                         </div>
//                         <span className="bg-orange-500 text-white text-xs font-black px-2.5 py-0.5 rounded-none border-b-2 border-yellow-300 shadow-xs">
//                           {permittedSubjects.length}টি
//                         </span>
//                       </div>

//                       {/* সকল বিষয়ের মূল পাতা বাটন */}
//                       <button
//                         type="button"
//                         onClick={() => {
//                           setSelectedSubject(null);
//                           setSelectedQuizBank(null);
//                           setSubjectDropdownOpen(false);
//                         }}
//                         className="group w-full px-4 py-2.5 bg-linear-to-r from-yellow-50 to-orange-50/80 hover:from-orange-500 hover:to-red-600 border-b-2 border-blue-100 flex items-center justify-between transition-all cursor-pointer"
//                       >
//                         <div className="flex items-center gap-2.5">
//                           <span className="w-8 h-8 rounded-none bg-[#000080] group-hover:bg-yellow-400 text-yellow-300 group-hover:text-gray-950 flex items-center justify-center text-sm font-bold shadow-2xs transition-colors">
//                             🏠
//                           </span>
//                           <span className="text-xs sm:text-sm font-black text-[#000080] group-hover:text-white transition-colors">
//                             সকল বিষয়ের মূল পাতা
//                           </span>
//                         </div>

//                         <span className="w-6 h-6 rounded-none bg-orange-500/15 group-hover:bg-white/20 text-orange-600 group-hover:text-white flex items-center justify-center transition-transform group-hover:rotate-90 duration-300">
//                           <svg
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="2.4"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             className="w-3.5 h-3.5"
//                           >
//                             <rect x="3" y="3" width="7" height="7" />
//                             <rect x="14" y="3" width="7" height="7" />
//                             <rect x="14" y="14" width="7" height="7" />
//                             <rect x="3" y="14" width="7" height="7" />
//                           </svg>
//                         </span>
//                       </button>
//                       {/* পারমিশন দেওয়া বিষয়সমূহের তালিকা */}
//                       <div className="max-h-[65vh] overflow-y-auto divide-y divide-blue-100 pb-4">
//                         {permittedSubjects.length === 0 ? (
//                           <div className="p-6 text-center text-xs font-bold text-slate-500">
//                             এখনো কোনো বিষয়ের অ্যাক্সেস দেওয়া হয়নি।
//                           </div>
//                         ) : (
//                           permittedSubjects.map((sub, idx) => {
//                             const isActive = selectedSubject?.id === sub.id;
//                             const badgeStyles = [
//                               "from-red-600 to-red-700 text-yellow-300 border-yellow-400",
//                               "from-[#000080] to-blue-700 text-yellow-300 border-orange-500",
//                               "from-orange-500 to-amber-500 text-white border-[#000080]",
//                               "from-yellow-400 to-amber-500 text-gray-950 border-red-600",
//                             ];
//                             const currentBadge =
//                               badgeStyles[idx % badgeStyles.length];

//                             return (
//                               <button
//                                 key={sub.id}
//                                 type="button"
//                                 onClick={() => {
//                                   setSelectedSubject(sub);
//                                   setSelectedQuizBank(null);
//                                   setSubjectDropdownOpen(false);
//                                 }}
//                                 className={`group w-full px-4 py-3 flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer text-left ${
//                                   isActive
//                                     ? "bg-yellow-50 border-l-4 border-l-red-600"
//                                     : "bg-white hover:bg-linear-to-r hover:from-blue-50/90 hover:via-yellow-50/70 hover:to-orange-50/70 hover:border-l-4 hover:border-l-orange-500"
//                                 }`}
//                               >
//                                 <div className="flex items-center gap-3 min-w-0 flex-1">
//                                   <span
//                                     className={`w-9 h-9 rounded-none bg-gradient-to-br ${currentBadge} font-black text-sm flex items-center justify-center border-b-2 shadow-sm shrink-0 group-hover:scale-105 transition-transform`}
//                                   >
//                                     {sub.badge ||
//                                       (sub.title || "S")
//                                         .charAt(0)
//                                         .toUpperCase()}
//                                   </span>

//                                   <div className="min-w-0 flex-1">
//                                     <span className="block text-sm font-extrabold text-[#000080] group-hover:text-red-600 transition-colors truncate">
//                                       {sub.title}
//                                     </span>
//                                     {sub.subtitle && (
//                                       <span className="block text-[10px] font-bold text-orange-600 uppercase tracking-wider truncate">
//                                         {sub.subtitle}
//                                       </span>
//                                     )}
//                                   </div>
//                                 </div>

//                                 <span className="w-6 h-6 rounded-none bg-blue-50 group-hover:bg-red-600 text-[#000080] group-hover:text-yellow-300 flex items-center justify-center transition-all group-hover:scale-110 shrink-0">
//                                   <svg
//                                     viewBox="0 0 24 24"
//                                     fill="none"
//                                     stroke="currentColor"
//                                     strokeWidth="2.5"
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                     className="w-3.5 h-3.5"
//                                   >
//                                     <polyline points="9 18 15 12 9 6" />
//                                   </svg>
//                                 </span>
//                               </button>
//                             );
//                           })
//                         )}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               );
//             })()}

//             {/* ডেস্কটপ ও ট্যাবলেট ভিউতে বই ও গাইড বাটন */}
//             {/* বই ও গাইড বাটন */}
//             <button
//               type="button"
//               onClick={() => navigate("/books")}
//               className="inline-flex items-center gap-1 text-xs lg:text-sm bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 font-semibold px-3 lg:px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap"
//             >
//               <svg
//                 xmlns="http://w3.org"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2.3"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 className="w-4 h-4 text-emerald-300 shrink-0"
//               >
//                 <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
//                 <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
//               </svg>
//               <span>বই ও গাইড</span>
//             </button>

//             <QuizNotificationBell
//               validQuizBanks={allowedQuizBanksForNotif}
//               subjectPdfs={allowedPdfsForNotif}
//               subjects={validSubjects}
//               onSelectQuiz={(sub, qb) => {
//                 if (sub) setSelectedSubject(sub);
//                 handleStartQuizBank(qb);
//               }}
//               onSelectPdfSubject={(sub) => {
//                 setSelectedQuizBank(null);
//                 setSelectedSubject(sub);
//               }}
//             />
//             {/* শুধু প্রোফাইল আইকন বাটন (ভেক্টর SVG আইকন) */}

//             {/* ২. প্রোফাইল আইকন বাটন */}
//             <button
//               type="button"
//               onClick={() => navigate(isAdmin ? "/admin/profile" : "/profile")}
//               title="আমার প্রোফাইল"
//               aria-label="আমার প্রোফাইল"
//               className="group w-10 h-10 bg-white/12 hover:bg-amber-400 border-2 border-white/25 hover:border-white text-amber-300 hover:text-[#000080] rounded-full flex items-center justify-center shadow-sm hover:shadow-[0_8px_20px_-4px_rgba(251,191,36,0.5)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
//             >
//               <svg
//                 viewBox="0 0 24 24"
//                 fill="currentColor"
//                 className="w-5 h-5 group-hover:scale-110 transition-transform"
//               >
//                 <path
//                   fillRule="evenodd"
//                   d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//             </button>

//             {/* ৩. লগআউট বাটন (তীর চিহ্নের বদলে আধুনিক Power Off আইকন) */}
//             <button
//               type="button"
//               onClick={handleLogout}
//               title="লগআউট"
//               aria-label="লগআউট"
//               className="group w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 hover:from-red-500 hover:to-rose-600 text-gray-950 hover:text-white border-2 border-white/40 hover:border-white rounded-full flex items-center justify-center shadow-md hover:shadow-[0_8px_20px_-4px_rgba(239,68,68,0.55)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
//             >
//               <svg
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2.6"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 className="w-5 h-5 group-hover:rotate-12 transition-transform"
//               >
//                 <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
//                 <line x1="12" y1="2" x2="12" y2="12" />
//               </svg>
//             </button>
//           </div>

//           {/* মোবাইল স্ক্রিনে নোটিফিকেশন বেল ও থ্রি-লাইন (Hamburger) বাটন */}
//           <div className="flex md:hidden items-center gap-2">
//             <QuizNotificationBell
//               validQuizBanks={allowedQuizBanksForNotif}
//               subjectPdfs={allowedPdfsForNotif}
//               subjects={validSubjects}
//               onSelectQuiz={(sub, qb) => {
//                 if (sub) setSelectedSubject(sub);
//                 handleStartQuizBank(qb);
//               }}
//               onSelectPdfSubject={(sub) => {
//                 setSelectedQuizBank(null);
//                 setSelectedSubject(sub);
//               }}
//             />

//             <button
//               type="button"
//               onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
//               aria-label="মেনু খুলুন"
//               className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition "
//             >
//               {mobileMenuOpen ? (
//                 /* ক্লোজ আইকন (X) */
//                 <svg
//                   xmlns="http://w3.org"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2.5"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   className="w-6 h-6 text-amber-300"
//                 >
//                   <line x1="18" y1="6" x2="6" y2="18" />
//                   <line x1="6" y1="6" x2="18" y2="18" />
//                 </svg>
//               ) : (
//                 /* থ্রি-লাইন আইকন (☰) */
//                 <svg
//                   xmlns="http://w3.org"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2.5"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   className="w-6 h-6 text-amber-300"
//                 >
//                   <line x1="3" y1="6" x2="21" y2="6" />
//                   <line x1="3" y1="12" x2="21" y2="12" />
//                   <line x1="3" y1="18" x2="21" y2="18" />
//                 </svg>
//               )}
//             </button>
//           </div>
//         </div>

//         {/* মোবাইল ড্রপডাউন মেনু তালিকা */}
//         {mobileMenuOpen && (
//           <div className="md:hidden bg-[#000066] border-t border-white/15 px-4 pt-3 pb-4 space-y-2 shadow-xl">
//             {isAdmin && (
//               <button
//                 onClick={() => {
//                   setMobileMenuOpen(false);
//                   navigate("/admin");
//                 }}
//                 className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-semibold text-sm"
//               >
//                 <span>⚙️</span>
//                 <span>অ্যাডমিন প্যানেল</span>
//               </button>
//             )}

//             {/* ১. ফলাফল ও উত্তরপত্র (উজ্জ্বল গোল্ডেন-অরেঞ্জ চার্ট আইকন) */}
//             <button
//               type="button"
//               onClick={() => {
//                 setMobileMenuOpen(false);
//                 navigate("/results");
//               }}
//               className="w-full text-left flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition cursor-pointer"
//             >
//               <span className="w-6 h-8 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
//                 <svg
//                   xmlns="http://w3.org"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2.2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   className="w-4.5 h-4.5"
//                 >
//                   <line x1="18" y1="20" x2="18" y2="10" />
//                   <line x1="12" y1="20" x2="12" y2="4" />
//                   <line x1="6" y1="20" x2="6" y2="14" />
//                 </svg>
//               </span>
//               <span>ফলাফল ও উত্তরপত্র</span>
//             </button>
//             <button
//               type="button"
//               onClick={() => navigate("/leaderboard")}
//               className="px-3.5 py-2 text-xs font-black text-yellow-300 hover:bg-white/10 cursor-pointer"
//             >
//               🏆 লিডারবোর্ড
//             </button>

//             {/* মোবাইল রেসপন্সিভ "বিষয় তালিকা" ড্রপডাউন মেনু */}
//             <div className="bg-white/5 rounded-2xl overflow-hidden border border-white/15">
//               {/* ২. বিষয় তালিকা বাটন (সঠিক স্টেট setMobileSubjectDropdownOpen যুক্ত) */}
//               <button
//                 type="button"
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   setMobileSubjectDropdownOpen((prev) => !prev);
//                 }}
//                 className="w-full text-left flex items-center justify-between px-4 py-3 bg-white/10 hover:bg-white/15 text-white font-bold text-sm transition cursor-pointer"
//               >
//                 <div className="flex items-center gap-3">
//                   <span className="w-8 h-8 rounded-2xl bg-sky-400/20 text-sky-300 flex items-center justify-center shrink-0">
//                     <svg
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2.2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       className="w-4.5 h-4.5"
//                     >
//                       <rect x="3" y="3" width="7" height="7" />
//                       <rect x="14" y="3" width="7" height="7" />
//                       <rect x="14" y="14" width="7" height="7" />
//                       <rect x="3" y="14" width="7" height="7" />
//                     </svg>
//                   </span>
//                   <span>বিষয় তালিকা</span>
//                 </div>
//                 <span
//                   className={`text-amber-300 text-xs transition-transform duration-200 ${
//                     mobileSubjectDropdownOpen ? "rotate-180" : ""
//                   }`}
//                 >
//                   ▼
//                 </span>
//               </button>

//               {/* ড্রপডাউন ভেতরের বিষয়সমূহ */}
//               {mobileSubjectDropdownOpen && (
//                 <div className="bg-[#000055] border-t border-white/15 px-2.5 py-2.5 space-y-1.5 max-h-64 overflow-y-auto">
//                   {/* সকল বিষয়ের মূল পাতায় ফেরার বাটন */}
//                   <button
//                     type="button"
//                     onClick={() => {
//                       resetAll();
//                       setMobileSubjectDropdownOpen(false);
//                       setMobileMenuOpen(false);
//                     }}
//                     className="w-full text-left flex items-center justify-between px-3 py-2.5 rounded-none bg-emerald-600/20 hover:bg-emerald-600 text-amber-300 hover:text-white border-l-4 border-emerald-400 text-xs font-extrabold transition cursor-pointer"
//                   >
//                     <div className="flex items-center gap-2">
//                       <span>🏠</span>
//                       <span>সকল বিষয়ের মূল পাতা</span>
//                     </div>
//                   </button>

//                   {validSubjects.length === 0 ? (
//                     <p className="text-center text-xs text-blue-200/70 py-3">
//                       কোনো বিষয় পাওয়া যায়নি
//                     </p>
//                   ) : (
//                     validSubjects.map((sub) => {
//                       const isCurrent = selectedSubject?.id === sub.id;
//                       return (
//                         <button
//                           key={sub.id}
//                           type="button"
//                           onClick={() => {
//                             setSelectedQuizBank(null);
//                             setSelectedSubject(sub);
//                             setMobileSubjectDropdownOpen(false);
//                             setMobileMenuOpen(false);
//                           }}
//                           className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded-none text-xs sm:text-sm transition cursor-pointer ${
//                             isCurrent
//                               ? "bg-amber-400 text-gray-950 font-black border-l-4 border-red-600"
//                               : "bg-white/5 hover:bg-white/15 text-slate-100 font-bold"
//                           }`}
//                         >
//                           <div className="flex items-center gap-2.5 truncate">
//                             <span
//                               className={`w-6 h-6 rounded-none flex items-center justify-center text-xs font-black shrink-0 ${
//                                 isCurrent
//                                   ? "bg-[#000080] text-amber-300"
//                                   : "bg-orange-500 text-white"
//                               }`}
//                             >
//                               {sub.badge}
//                             </span>
//                             <span className="truncate">{sub.title}</span>
//                           </div>
//                           <svg
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="2.8"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             className="w-3.5 h-3.5 opacity-80 shrink-0"
//                           >
//                             <polyline points="9 18 15 12 9 6" />
//                           </svg>
//                         </button>
//                       );
//                     })
//                   )}
//                 </div>
//               )}
//             </div>

//             {/* ৩. পাঠ্যবই ও গাইড বই (উজ্জ্বল এমারেল্ড-গ্রিন খোলা বই আইকন) */}
//             <button
//               type="button"
//               onClick={() => {
//                 setMobileMenuOpen(false);
//                 navigate("/books");
//               }}
//               className="w-full text-left flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition cursor-pointer"
//             >
//               <span className="w-8 h-8 rounded-xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0">
//                 <svg
//                   xmlns="http://w3.org"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2.2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   className="w-4.5 h-4.5"
//                 >
//                   <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
//                   <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
//                 </svg>
//               </span>
//               <span>পাঠ্যবই ও গাইড বই</span>
//             </button>
//             {/* ৪. আমার প্রোফাইল (উজ্জ্বল গোল্ডেন ইউজার প্রোফাইল আইকন) */}
//             <button
//               type="button"
//               onClick={() => {
//                 setMobileMenuOpen(false);
//                 navigate("/profile");
//               }}
//               className="w-full text-left flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition cursor-pointer"
//             >
//               <span className="w-8 h-8 rounded-xl bg-orange-400/25 text-amber-300 flex items-center justify-center shrink-0">
//                 <svg
//                   xmlns="http://w3.org"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2.2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   className="w-4.5 h-4.5"
//                 >
//                   <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
//                   <circle cx="12" cy="7" r="4" />
//                 </svg>
//               </span>
//               <span>আমার প্রোফাইল</span>
//             </button>

//             <button
//               onClick={() => {
//                 setMobileMenuOpen(false);
//                 handleLogout();
//               }}
//               className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-blue-400 to-orange-500 text-gray-950 font-semibold text-sm mt-2"
//             >
//               <span>লগআউট</span>
//               <svg
//                 xmlns="http://w3.org"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2.5"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 className="w-4 h-4"
//               >
//                 <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
//                 <polyline points="16 17 21 12 16 7" />
//                 <line x1="21" y1="12" x2="9" y2="12" />
//               </svg>
//             </button>
//           </div>
//         )}
//       </header>

//       {/* Main Content */}
//       <main className="flex-1 pt-15 sm:pt-20 max-w-6xl w-full mx-auto px-0 sm:px-2 pb-2 flex flex-col items-center">
//         {/* অনুমোদন যাচাই ও লক স্ক্রিন */}
//         {checkingApproval ? (
//           <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 max-w-md w-full">
//             <p className="text-sm font-semibold text-gray-600">
//               অ্যাকাউন্টের অনুমতি যাচাই হচ্ছে...
//             </p>
//           </div>
//         ) : !isApproved && !isAdmin ? (
//           <div className="bg-white rounded-3xl p-8 sm:p-10 text-center border border-amber-300 shadow-lg max-w-lg w-full space-y-4">
//             <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-3xl mx-auto">
//               🔒
//             </div>
//             <h2 className="text-xl sm:text-2xl font-black text-[#000080]">
//               অ্যাডমিনের অনুমোদনের অপেক্ষায়
//             </h2>
//             <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
//               আপনার অ্যাকাউন্টটি সফলভাবে নিবন্ধিত হয়েছে। মারুফ স্যার (Admin)
//               আপনার অ্যাকাউন্টে অনুমতি দেওয়ার সাথে সাথেই আপনি সকল বিষয়ের কুইজ
//               ও লেকচার শিট PDF দেখতে পারবেন।
//             </p>
//             <div className="pt-2">
//               <span className="inline-flex items-center gap-2 text-xs font-semibold bg-blue-50 text-[#000080] px-4 py-2 rounded-full">
//                 💬 প্রয়োজনে নিচের ডান কোণার চ্যাট বাটনে মেসেজ দিন
//               </span>
//             </div>
//           </div>
//         ) : (
//           <>
//             {/* ধাপ ১: সকল বিষয়ের মূল পাতা (Smart & Luxury Dashboard Look) */}
//             {!selectedSubject && (
//               <div className="w-full max-w-5xl space-y-5">
//                 {/* ১. প্রিমিয়াম হিরো হেডার কার্ড */}
//                 <div className="relative overflow-hidden SM:rounded-3xl bg-linear-to-br from-[#000070] via-[#000080] to-[#16697a] px-2 py-3 sm:p-8 text-white shadow-xl border border-amber-400/20">
//                   {/* ডেকোরেটিভ ব্যাকগ্রাউন্ড গ্লো */}
//                   <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
//                   <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-teal-400/15 blur-3xl pointer-events-none" />

//                   <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
//                     <div className="space-y-4 text-left max-w-xl">
//                       <div className="inline-flex items-center gap-1 bg-white/10 border border-white/15 backdrop-blur-xs px-2 py-1 rounded-full">
//                         <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
//                         <span className="text-[11px] sm:text-xs font-semibold text-amber-300 tracking-wide">
//                           {userClass
//                             ? `🎓 শ্রেণি: ${userClass}`
//                             : "📚 একাডেমিক স্টাডি ও কুইজ পোর্টাল"}
//                         </span>
//                       </div>

//                       <p className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-snug">
//                         <span className="bg-linear-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
//                           বিষয় নির্বাচন
//                         </span>{" "}
//                         করুন
//                       </p>

//                       <p className="text-xs  text-blue-100/90 leading-relaxed">
//                         অধ্যায়ভিত্তিক লেকচার শিট PDF ডাউনলোড করুন এবং
//                         সময়সীমাভিত্তিক অনলাইন মডেল টেস্ট দিয়ে নিজের প্রস্তুতি
//                         যাচাই করুন।
//                       </p>
//                     </div>

//                     {/* ডানপাশের কুইক স্ট্যাটাস বক্স */}
//                     <div className="grid grid-cols-3 gap-2.5 sm:gap-2 shrink-0">
//                       <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3 sm:p-4 text-center">
//                         <p className="text-lg sm:text-2xl font-black text-amber-300">
//                           {validSubjects.length}
//                         </p>
//                         <p className="text-[10px] sm:text-xs text-blue-100 mt-0.5 font-medium">
//                           মোট বিষয়
//                         </p>
//                       </div>

//                       <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3 sm:p-4 text-center">
//                         <p className="text-lg sm:text-2xl font-black text-emerald-300">
//                           {
//                             validQuizBanks.filter((qb) =>
//                               validSubjects.some((s) => s.id === qb.subjectId),
//                             ).length
//                           }
//                         </p>
//                         <p className="text-[10px] sm:text-xs text-blue-100 mt-0.5 font-medium">
//                           কুইজ সেট
//                         </p>
//                       </div>

//                       <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3 sm:p-4 text-center">
//                         <p className="text-lg sm:text-2xl font-black text-orange-300">
//                           {
//                             subjectPdfs.filter((p) =>
//                               validSubjects.some((s) => s.id === p.subjectId),
//                             ).length
//                           }
//                         </p>
//                         <p className="text-[10px] sm:text-xs text-blue-100 mt-0.5 font-medium">
//                           লেকচার PDF
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* ২. বিষয়সমূহের স্মার্ট কার্ড গ্রিড */}
//                 {validSubjects.length === 0 ? (
//                   <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
//                     <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl mx-auto mb-3">
//                       📭
//                     </div>
//                     <h3 className="text-base font-semibold text-gray-900">
//                       কোনো সক্রিয় বিষয় পাওয়া যায়নি
//                     </h3>
//                     <p className="text-xs sm:text-sm text-gray-500 mt-1">
//                       আপনার শ্রেণির জন্য এখনো কোনো কুইজ বা PDF যুক্ত করা হয়নি।
//                       অনুগ্রহ করে পরে আবার চেষ্টা করুন।
//                     </p>
//                   </div>
//                 ) : (
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
//                     {validSubjects.map((sub) => {
//                       const subBanksCount = validQuizBanks.filter(
//                         (qb) => qb.subjectId === sub.id,
//                       ).length;
//                       const subPdfCount = subjectPdfs.filter(
//                         (p) => p.subjectId === sub.id,
//                       ).length;
//                       const hasNewUpdate =
//                         validQuizBanks.some(
//                           (qb) =>
//                             qb.subjectId === sub.id && isNewQuiz(qb.createdAt),
//                         ) ||
//                         subjectPdfs.some(
//                           (pdf) =>
//                             pdf.subjectId === sub.id &&
//                             isNewQuiz(pdf.createdAt),
//                         );

//                       return (
//                         <div
//                           key={sub.id}
//                           onClick={() => setSelectedSubject(sub)}
//                           className="group relative bg-white rounded-none p-5 sm:p-7 border-2 border-[#000080]/20 shadow-[0_10px_30px_-10px_rgba(0,0,128,0.12)] hover:shadow-[0_20px_45px_-12px_rgba(0,0,128,0.25)] hover:border-[#000080] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
//                         >
//                           {/* ১. কার্ডের একদম ওপরে ৪ রঙের (Blue-Yellow-Red-Green) স্মার্ট বর্ডার বার */}
//                           <div className="absolute top-0 left-0 right-0 h-1.5 flex">
//                             <div className="flex-1 bg-[#000080]" />
//                             <div className="flex-1 bg-amber-400" />
//                             <div className="flex-1 bg-red-600" />
//                             <div className="flex-1 bg-emerald-600" />
//                           </div>

//                           {/* ২. ডেকোরেটিভ ব্যাকগ্রাউন্ড ওয়াটারমার্ক অক্ষর */}
//                           <div className="absolute -right-4 -bottom-6 text-[120px] font-black text-[#000080]/[0.04] group-hover:text-amber-500/[0.09] select-none pointer-events-none transition-colors duration-500 leading-none">
//                             {sub.badge}
//                           </div>

//                           <div className="relative z-10">
//                             {/* ৩. ওপরের রো: শার্প-এজ 3D ডুয়াল-লেয়ার আইকন এবং লাইভ ব্যাজ */}
//                             <div className="flex items-start justify-between gap-2 mb-5">
//                               <div className="relative">
//                                 {/* পেছনের টিল্টেড ইয়েলো লেয়ার */}
//                                 <div className="absolute inset-0 rounded-none bg-amber-400 rotate-6 group-hover:rotate-12 transition-transform duration-300" />
//                                 {/* মূল ব্লু-ইয়েলো আইকন বক্স */}
//                                 <div className="relative w-13 h-13 rounded-none bg-gradient-to-br from-[#000080] to-blue-700 flex items-center justify-center text-amber-300 font-black text-2xl shadow-md border-b-2 border-amber-400 group-hover:scale-105 transition-transform">
//                                   {sub.badge}
//                                 </div>
//                               </div>

//                               {hasNewUpdate ? (
//                                 <span className="inline-flex items-center gap-1 bg-red-600 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-none border-l-4 border-amber-300 shadow-sm animate-pulse">
//                                   <span className="w-1.5 h-1.5 bg-amber-300" />
//                                   <span>নতুন আপডেট</span>
//                                 </span>
//                               ) : (
//                                 <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-none border-l-4 border-amber-300">
//                                   সক্রিয় কোর্স
//                                 </span>
//                               )}
//                             </div>

//                             {/* ৪. বিষয়ের নাম ও ইংরেজি সাবটাইটেল */}
//                             <div className="text-left">
//                               <h2 className="text-2xl sm:text-[25px] font-black text-[#000080] group-hover:text-red-600 tracking-tight transition-colors">
//                                 {sub.title}
//                               </h2>
//                               <p className="text-xs font-extrabold text-emerald-700 uppercase tracking-[0.2em] mt-1">
//                                 {sub.subtitle}
//                               </p>
//                             </div>

//                             {/* ৫. শার্প-এজ স্ট্যাটাস বক্স (Blue & Green থিম) */}
//                             {/* ৫. পরিষ্কার গ্যাপসহ শার্প-এজ স্ট্যাটাস বক্স (Blue & Green থিম) */}
//                             <div className="grid grid-cols-2 gap-2.5 mt-5">
//                               {/* কুইজ সেট বক্স */}
//                               <div className="flex items-center gap-2.5 bg-blue-50/90 group-hover:bg-blue-100/70 border border-blue-200 border-t-3 border-t-[#000080] rounded-none px-3 py-2.5 transition-colors min-w-0">
//                                 <div className="w-6 h-8 rounded-none bg-[#000080] text-amber-300 flex items-center justify-center text-sm shrink-0">
//                                   📝
//                                 </div>
//                                 <div className="flex flex-col justify-center gap-1 text-left min-w-0 flex-1">
//                                   <span className="block text-[11px] text-slate-600 font-semibold leading-snug whitespace-nowrap">
//                                     কুইজ সেট
//                                   </span>
//                                   <span className="block text-xs sm:text-sm font-black text-[#000080] leading-snug whitespace-nowrap">
//                                     {subBanksCount}টি সেট
//                                   </span>
//                                 </div>
//                               </div>

//                               {/* লেকচার শিট বক্স */}
//                               <div className="flex items-center gap-2.5 bg-emerald-50/90 group-hover:bg-emerald-100/70 border border-emerald-200 border-t-3 border-t-emerald-600 rounded-none px-3 py-2.5 transition-colors min-w-0">
//                                 <div className="w-6 h-8 rounded-none bg-emerald-600 text-white flex items-center justify-center text-sm shrink-0">
//                                   📄
//                                 </div>
//                                 <div className="flex flex-col justify-center gap-1 text-left min-w-0 flex-1">
//                                   <span className="block text-[11px] text-slate-600 font-semibold leading-snug whitespace-nowrap">
//                                     লেকচার শিট
//                                   </span>
//                                   <span className="block text-xs sm:text-sm font-black text-emerald-800 leading-snug whitespace-nowrap">
//                                     {subPdfCount}টি PDF
//                                   </span>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>

//                           {/* ৬. নিচের শার্প-এজ অ্যাকশন বাটন বার (Yellow-Blue-Red কম্বিনেশন) */}
//                           <div className="relative z-10 mt-6 pt-4 border-t border-slate-200">
//                             <div className="w-full py-2.5 px-4 rounded-none bg-amber-50 border-2 border-amber-400 group-hover:bg-[#000080] group-hover:border-[#000080] text-[#000080] group-hover:text-white font-extrabold text-xs sm:text-sm flex items-center justify-between transition-all duration-300 shadow-2xs">
//                               <span>অধ্যায় ও কুইজ দেখুন</span>
//                               <span className="w-7 h-7 rounded-none bg-red-600 group-hover:bg-amber-400 text-white group-hover:text-gray-950 flex items-center justify-center text-xs font-black transition-all group-hover:translate-x-1">
//                                 →
//                               </span>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 )}
//               </div>
//             )}
//             {/* ধাপ ২: নির্বাচিত বিষয়ের স্টাডি ম্যাটেরিয়াল ও কুইজ সেটসমূহ (প্রিমিয়াম ডিজাইন) */}
//             {selectedSubject && !selectedQuizBank && (
//               <div className="w-full max-w-4xl py-2 space-y-6">
//                 {/* শার্প-এজ ও Blue-Violet-Green-Orange কালার ব্যানার */}
//                 <div className="relative w-full rounded-none overflow-hidden bg-linear-to-r from-[#000080] via-violet-800 to-emerald-800 border-2 border-[#000080] shadow-xl text-white">
//                   {/* একদম ওপরে ৪ রঙের (Blue-Violet-Green-Orange) স্মার্ট স্ট্রিপ */}
//                   <div className="w-full h-1.5 flex">
//                     <div className="flex-1 bg-blue-600" />
//                     <div className="flex-1 bg-violet-600" />
//                     <div className="flex-1 bg-emerald-500" />
//                     <div className="flex-1 bg-orange-500" />
//                   </div>

//                   <div className="p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4">
//                     <div className="flex items-center gap-4">
//                       {/* শার্প-এজ অরেঞ্জ-ভায়োলেট ব্যাজ আইকন */}
//                       <div className="w-14 h-14 rounded-none bg-gradient-to-br from-orange-500 to-violet-700 text-white font-black text-2xl flex items-center justify-center border-b-4 border-emerald-400 shadow-md shrink-0">
//                         {selectedSubject.badge}
//                       </div>

//                       <div className="text-left">
//                         <span className="text-xs font-extrabold uppercase tracking-widest text-orange-300">
//                           {selectedSubject.subtitle}
//                         </span>
//                         <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-0.5 text-white">
//                           {selectedSubject.title}
//                         </h1>
//                         <p className="text-xs sm:text-sm text-blue-100 mt-1">
//                           নিচ থেকে লেকচার শিট PDF পড়ুন অথবা অনলাইন কুইজ সেট
//                           নির্বাচন করুন।
//                         </p>
//                       </div>
//                     </div>

//                     {/* শার্প-এজ গ্রিন-অরেঞ্জ-ব্লু ব্যাক বাটন */}
//                     <button
//                       type="button"
//                       onClick={() => setSelectedSubject(null)}
//                       className="w-full sm:w-auto rounded-none bg-emerald-600 hover:bg-orange-500 text-white border-l-4 border-orange-400 text-xs sm:text-sm font-extrabold px-4 py-2.5 shadow-md transition-colors duration-200 cursor-pointer shrink-0"
//                     >
//                       ← বিষয় তালিকায় ফিরুন
//                     </button>
//                   </div>
//                 </div>

//                 {/* লেকচার শিট ও PDF সেকশন */}
//                 <StudentPdfList
//                   subjectId={selectedSubject.id}
//                   subjectPdfs={subjectPdfs}
//                 />

//                 {/* অধ্যায়ভিত্তিক অনলাইন কুইজ ব্যাংক (১ম অধ্যায়, ৩য় অধ্যায় ও র‍্যান্ডম Quiz-01, Quiz-02) */}
//                 <TopicWiseQuizSelector
//                   subjectTitle={selectedSubject.title}
//                   questionsPool={allQuestions.filter(
//                     (q) => q.subjectId === selectedSubject.id,
//                   )}
//                   quizBanks={validQuizBanks.filter(
//                     (qb) => qb.subjectId === selectedSubject.id,
//                   )}
//                   onStartGeneratedQuiz={(generatedQuiz) => {
//                     handleStartQuizBank({
//                       id: `chap_${selectedSubject.id}_${Date.now()}`,
//                       subjectId: selectedSubject.id,
//                       title: `${generatedQuiz.topicName} (${generatedQuiz.quizSetTitle})`,
//                       customQuestions: generatedQuiz.questions,
//                       timeLimit: generatedQuiz.timeLimit || 30,
//                     });
//                   }}
//                 />
//               </div>
//             )}
//             {/* ধাপ ৩: সক্রিয় কুইজ প্রশ্নোত্তর (LaTeX সাপোর্টসহ) */}
//             {selectedQuizBank && !isFinished && currentQuestion && (
//               <div className="w-full max-w-xl bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 p-6 sm:p-8">
//                 <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
//                   <div>
//                     <span className="text-xs font-semibold text-orange-600">
//                       {selectedSubject.title} • {selectedQuizBank.title}
//                     </span>
//                     <h2 className="text-sm font-semibold text-gray-700 mt-0.5">
//                       প্রশ্ন {currentIndex + 1} / {activeQuestions.length}
//                     </h2>
//                   </div>

//                   <div
//                     className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
//                       timeLeft <= 10
//                         ? "bg-red-100 text-red-600 animate-pulse"
//                         : "bg-slate-100 text-gray-800"
//                     }`}
//                   >
//                     ⏱ {timeLeft} সেকেন্ড
//                   </div>
//                 </div>

//                 <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-6">
//                   <div
//                     className={`h-full transition-all duration-1000 ${
//                       timeLeft <= 10 ? "bg-red-500" : "bg-[#16697a]"
//                     }`}
//                     style={{ width: `${(timeLeft / timeLimit) * 100}%` }}
//                   />
//                 </div>

//                 {/* 👉 ১. প্রশ্নে LaTeX রেন্ডার */}
//                 <h3 className="text-lg font-semibold text-gray-900 mb-5 leading-relaxed">
//                   {currentIndex + 1}.{" "}
//                   <MathText text={currentQuestion.question} />
//                 </h3>

//                 <div className="space-y-3">
//                   {currentQuestion.options.map((option, idx) => {
//                     const isSelected = selectedOption === idx;
//                     return (
//                       <button
//                         key={idx}
//                         type="button"
//                         onClick={() => setSelectedOption(idx)}
//                         className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition flex items-center gap-2  ${
//                           isSelected
//                             ? "bg-[#16697a]/10 border-[#16697a] text-[#16697a]"
//                             : "bg-slate-50 border-gray-200 text-gray-800 hover:bg-slate-100"
//                         }`}
//                       >
//                         <span
//                           className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
//                             isSelected
//                               ? "bg-[#16697a] text-white"
//                               : "bg-white border border-gray-300 text-gray-600"
//                           }`}
//                         >
//                           {["ক", "খ", "গ", "ঘ"][idx]}
//                         </span>
//                         {/* 👉 ২. অপশনে LaTeX রেন্ডার */}
//                         <span>
//                           <MathText text={option} />
//                         </span>
//                       </button>
//                     );
//                   })}
//                 </div>

//                 <div className="flex items-center justify-between mt-7 pt-4 border-t border-gray-100">
//                   <button
//                     type="button"
//                     onClick={() => setSelectedQuizBank(null)}
//                     className="text-sm text-gray-500 hover:text-gray-800 "
//                   >
//                     ← কুইজ সেটে ফিরুন
//                   </button>

//                   <button
//                     type="button"
//                     disabled={selectedOption === null}
//                     onClick={() => handleNextQuestion(false)}
//                     className="bg-[#16697a] hover:bg-[#115361] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium text-sm px-6 py-2.5 rounded-xl shadow-sm transition "
//                   >
//                     {currentIndex + 1 === activeQuestions.length
//                       ? "ফলাফল দেখুন"
//                       : "পরবর্তী প্রশ্ন"}
//                   </button>
//                 </div>
//               </div>
//             )}
//             {/* ধাপ ৪: ফলাফল স্ক্রিন */}
//             {selectedQuizBank && isFinished && (
//               <div className="w-full max-w-md bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 p-8 text-center">
//                 <div className="w-full h-14 rounded-xl bg-linear-to-r from-blue-400 to-orange-500 flex items-center justify-center mb-6">
//                   <span className="text-gray-900 font-semibold text-lg">
//                     কুইজ সম্পন্ন হয়েছে!
//                   </span>
//                 </div>

//                 <h2 className="text-xl font-semibold text-gray-900">
//                   {selectedSubject.title} ({selectedQuizBank.title})
//                 </h2>
//                 <p className="text-sm text-gray-500 mt-1">আপনার অর্জিত স্কোর</p>

//                 <div className="my-6 py-5 bg-slate-100 rounded-2xl">
//                   <span className="text-4xl font-extrabold text-[#16697a]">
//                     {score}
//                   </span>
//                   <span className="text-xl font-semibold text-gray-500">
//                     {" "}
//                     / {activeQuestions.length}
//                   </span>
//                 </div>

//                 <div className="flex flex-wrap justify-center gap-2">
//                   <button
//                     onClick={() => handleStartQuizBank(selectedQuizBank)}
//                     className="bg-[#16697a] hover:bg-[#115361] text-white font-medium text-sm px-5 py-2.5 rounded-xl "
//                   >
//                     আবার দিন
//                   </button>
//                   <button
//                     onClick={() =>
//                       navigate(isAdmin ? "/admin/profile" : "/profile")
//                     }
//                     className="bg-amber-400 hover:bg-amber-500 text-gray-900 font-semibold text-sm px-5 py-2.5 rounded-xl "
//                   >
//                     প্রোফাইলে ফলাফল দেখুন
//                   </button>
//                   <button
//                     onClick={() => setSelectedQuizBank(null)}
//                     className="bg-white hover:bg-gray-50 text-gray-800 font-medium text-sm px-5 py-2.5 rounded-xl border border-gray-200 "
//                   >
//                     অন্য কুইজ সেট বেছে নিন
//                   </button>
//                 </div>
//               </div>
//             )}
//           </>
//         )}
//       </main>
//       {/* নাম ও রোল বাধ্যতামূলক পূরণের মডাল */}
//       {showProfileModal && (
//         <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-40">
//           <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
//             <div className="bg-amber-100 text-amber-900 text-xs font-semibold px-3 py-1.5 rounded-lg inline-block mb-2">
//               প্রোফাইল তথ্য আবশ্যক
//             </div>
//             <h3 className="text-xl font-semibold text-gray-900">
//               আপনার নাম ও পরিচয় দিন
//             </h3>
//             <p className="text-xs text-gray-500 mt-1 mb-4">
//               কুইজে অংশগ্রহণ করার আগে নিচের তথ্যগুলো পূরণ করা বাধ্যতামূলক।
//             </p>

//             <form onSubmit={handleSaveRequiredProfile} className="space-y-3.5">
//               <div>
//                 <label className="block text-xs font-semibold text-gray-700 mb-1">
//                   শিক্ষার্থীর পূর্ণ নাম *
//                 </label>
//                 <input
//                   type="text"
//                   value={reqName}
//                   onChange={(e) => setReqName(e.target.value)}
//                   placeholder="যেমন: তানভীর আহমেদ"
//                   required
//                   className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-2">
//                 <div>
//                   <label className="block text-xs font-semibold text-gray-700 mb-1">
//                     শ্রেণি / বিভাগ *
//                   </label>

//                   <select
//                     value={reqClass}
//                     onChange={(e) => setReqClass(e.target.value)}
//                     required
//                     className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
//                   >
//                     <option value="">শ্রেণি নির্বাচন করুন</option>
//                     {CLASS_OPTIONS.map((cls) => (
//                       <option key={cls} value={cls}>
//                         {cls}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block text-xs font-semibold text-gray-700 mb-1">
//                     রোল নম্বর *
//                   </label>
//                   <input
//                     type="text"
//                     value={reqRoll}
//                     onChange={(e) => setReqRoll(e.target.value)}
//                     placeholder="যেমন: ১০৫"
//                     required
//                     className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-xs font-semibold text-gray-700 mb-1">
//                   মোবাইল নম্বর *
//                 </label>
//                 <input
//                   type="tel"
//                   value={reqPhone}
//                   onChange={(e) => setReqPhone(e.target.value)}
//                   placeholder="017XXXXXXXX"
//                   required
//                   className="w-full bg-slate-100 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 className="w-full bg-[#16697a] hover:bg-[#115361] text-white font-semibold text-sm py-3 rounded-xl shadow-md transition  mt-2"
//               >
//                 তথ্য সংরক্ষণ করুন ও কুইজ দেখুন
//               </button>
//             </form>
//           </div>
//         </div>
//       )}
//       <Footer />
//       <StudentSupportChat />
//     </div>
//   );
// }
