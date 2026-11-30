import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';

import {
  query,
  orderBy,
  writeBatch,
  getDocs,
  where,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from '../../firebase';
import { ADMIN_EMAIL } from '../../config';
import Footer from '../footer/Footer';
import AdminPdfSection from '../Pdf/AdminPdfSection';
import AnswerReviewModal from '../quize/AnswerReviewModal';
import AdminChatInbox from '../chat/AdminChatInbox';
import { ACADEMIC_CLASS_OPTIONS, ADMISSION_OPTIONS, CLASS_OPTIONS, JOB_OPTIONS } from '../constants/classes';
import AdminJsonQuizUpload from '../json/AdminJsonQuizUpload';
import MathText from '../json/MathText';
import EditSubjectModal from '../quize/EditSubjectModal';
import EditQuizBankModal from '../quize/EditQuizBankModal';
import AdminStudentApproval from './AdminApprovalPage';
import AdminVideoSection from '../quize/AdminVideoSection';
import AdminBookSection from '../book/AdminBookSection';
import AdminSubjectSelector from '../adminQuiz/AdminSubjectSelector';
import AdminQuizBankSection from '../adminQuiz/AdminQuizBankSection';
import AdminQuestionManagerSection from '../adminQuiz/AdminQuestionManagerSection';
import AdminNavbar from '../header/AdminNavbar';
import AdminJobManagerSection from '../job/AdminJobManagerSection';

const DEFAULT_SUBJECTS = [
  { id: 'physics', title: 'পদার্থবিজ্ঞান', subtitle: 'Physics', badge: 'P' },
  { id: 'chemistry', title: 'রসায়ন', subtitle: 'Chemistry', badge: 'C' },
  { id: 'math', title: 'গণিত', subtitle: 'Mathematics', badge: 'M' },
  { id: 'ict', title: 'তথ্য ও যোগাযোগ প্রযুক্তি', subtitle: 'ICT', badge: 'I' },
];

// ড্রপডাউনে দেখানোর জন্য একত্রিত লিস্ট (মূল CLASS_OPTIONS আলাদা থাকছে)
const ALL_TARGET_OPTIONS = [...CLASS_OPTIONS];
 // আপনার ফাইল পাথ অনুযায়ী ইমপোর্ট করুন

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("quizzes"); // 'quizzes' | 'results' | 'students'
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");

  // AdminPage()-এর ভেতরে:
  const [adminSector, setAdminSector] = useState("academic"); // "academic" | "admission" | "job"

  // সেক্টর অনুযায়ী ড্রপডাউনের অপশন নির্ধারণ
  const activeSectorOptions =
    adminSector === "job"
      ? JOB_OPTIONS
      : adminSector === "admission"
        ? ADMISSION_OPTIONS
        : ACADEMIC_CLASS_OPTIONS;

  // AdminPage কম্পোনেন্টের ভেতরে নতুন স্টেট:
  const [newSubClass, setNewSubClass] = useState(CLASS_OPTIONS[6]); // ডিফল্ট: একাদশ-দ্বাদশ (বিজ্ঞান)

  // প্রতিটি বিষয়ের অধীনে একাধিক কুইজ সেট (Quiz Banks)
  const [quizBanks, setQuizBanks] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState("");

  // সব প্রশ্ন, রেজাল্ট এবং শিক্ষার্থী প্রোফাইল
  const [questions, setQuestions] = useState([]);
  const [pdfs, setPdfs] = useState([]);

  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // নতুন বিষয় তৈরির স্টেট
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [newSubTitle, setNewSubTitle] = useState("");
  const [newSubSubtitle, setNewSubSubtitle] = useState("");
  const [newSubBadge, setNewSubBadge] = useState("");

  // নতুন কুইজ সেট (Quiz Bank) তৈরির স্টেট
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [newQuizTime, setNewQuizTime] = useState(30);

  // প্রশ্ন Add / Edit ফর্ম স্টেট
  const [editingId, setEditingId] = useState(null);
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // রেজাল্ট ফিল্টার ও শিক্ষার্থী সার্চ
  const [resultFilter, setResultFilter] = useState("all");
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedResultForReview, setSelectedResultForReview] = useState(null);
  // শিক্ষার্থী তথ্য এডিট করার মডাল স্টেট
  const [editingStudent, setEditingStudent] = useState(null);
  const [editStName, setEditStName] = useState("");
  const [editStClass, setEditStClass] = useState("");
  const [editStRoll, setEditStRoll] = useState("");
  const [editStInstitution, setEditStInstitution] = useState("");
  const [editStPhone, setEditStPhone] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminClassFilter, setAdminClassFilter] = useState("all");
  // ২. AdminPage কম্পোনেন্টের ভেতরে নিচের স্টেটগুলো যোগ করুন:
  const [editingSubject, setEditingSubject] = useState(null);
  const [editingQuizBank, setEditingQuizBank] = useState(null);
  const [books, setBooks] = useState([]);

  useEffect(() => {
    const unsubBooks = onSnapshot(
      collection(db, "academicBooks"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setBooks(list);
      },
    );
    return () => unsubBooks();
  }, []);

  const navigate = useNavigate();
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

  // ৩. বিষয় (Subject) আপডেট সেভ করার ফাংশন:
  const handleUpdateSubject = async (e) => {
    e.preventDefault();
    if (!editingSubject || !editingSubject.title.trim()) return;

    setIsSaving(true);
    try {
      await updateDoc(doc(db, "subjects", editingSubject.id), {
        title: editingSubject.title.trim(),
        subtitle: (editingSubject.subtitle || "").trim(),
        badge: (
          editingSubject.badge ||
          editingSubject.title.trim().charAt(0).toUpperCase()
        ).trim(),
        targetClass: editingSubject.targetClass || "all",
      });
      setEditingSubject(null);
      alert("বিষয়ের তথ্য সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("আপডেট করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // ৪. কুইজ সেট (Quiz Bank) আপডেট সেভ করার ফাংশন:
  const handleUpdateQuizBank = async (e) => {
    e.preventDefault();
    if (!editingQuizBank || !editingQuizBank.title.trim()) return;

    setIsSaving(true);
    try {
      await updateDoc(doc(db, "quizBanks", editingQuizBank.id), {
        title: editingQuizBank.title.trim(),
        timeLimit: Number(editingQuizBank.timeLimit) || 30,
      });
      setEditingQuizBank(null);
      alert("কুইজ সেটের নাম সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("আপডেট করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };
  const handleCreateSubject = async (e) => {
    e.preventDefault();
    if (!newSubTitle.trim()) return;
    setIsSaving(true);
    try {
      const docRef = await addDoc(collection(db, "subjects"), {
        title: newSubTitle.trim(),
        subtitle: newSubSubtitle.trim() || "Subject",
        badge: (newSubBadge.trim() || newSubTitle.trim()).toUpperCase(),
        targetClass: newSubClass, // নির্ধারিত শ্রেণি সেভ হচ্ছে
        createdAt: serverTimestamp(),
      });
      setSelectedSubjectId(docRef.id);
      setNewSubTitle("");
      setNewSubSubtitle("");
      setNewSubBadge("");
      setShowSubjectModal(false);
    } catch (err) {
      alert("বিষয় তৈরি করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // এডিট বাটনে ক্লিক করলে মডাল ওপেন ও আগের তথ্য লোড করা
  const handleOpenEditStudent = (st) => {
    setEditingStudent(st);
    setEditStName(st.name || st.fullName || st.displayName || "");
    setEditStClass(st.studentClass || "");
    setEditStRoll(st.rollNumber || st.roll || "");
    setEditStInstitution(st.institution || "");
    setEditStPhone(st.phone || "");
  };

  // আপডেট করা তথ্য Firestore-এ সেভ করা
  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    if (!editingStudent || !editStName.trim()) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, "users", editingStudent.id), {
        name: editStName.trim(),
        fullName: editStName.trim(),
        studentClass: editStClass.trim(),
        rollNumber: editStRoll.trim(),
        roll: editStRoll.trim(),
        institution: editStInstitution.trim(),
        phone: editStPhone.trim(),
        updatedAt: serverTimestamp(),
      });
      setEditingStudent(null);
    } catch (err) {
      alert("শিক্ষার্থীর তথ্য আপডেট করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };
  const handleUpdateSubjectClass = async (e, subId, newClass) => {
    e.stopPropagation(); // কার্ড সিলেক্ট হওয়া আটকাতে
    try {
      await updateDoc(doc(db, "subjects", subId), {
        targetClass: newClass,
      });
    } catch (err) {
      alert("শ্রেণি আপডেট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  useEffect(() => {
    const q = query(
      collection(db, "subjectPdfs"),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPdfs(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, []);
  // ১. বিষয়সমূহ লোড করা
  useEffect(() => {
    const q = query(collection(db, "subjects"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty) {
        const batch = writeBatch(db);
        DEFAULT_SUBJECTS.forEach((sub) => {
          const ref = doc(db, "subjects", sub.id);
          batch.set(ref, { ...sub, createdAt: serverTimestamp() });
        });
        await batch.commit();
      } else {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setSubjects(list);
        if (!selectedSubjectId && list.length > 0) {
          setSelectedSubjectId(list[0].id);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // ২. কুইজ সেট (Quiz Banks) লোড করা
  useEffect(() => {
    const q = query(collection(db, "quizBanks"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setQuizBanks(list);
    });
    return () => unsubscribe();
  }, []);

  // নির্বাচিত বিষয়ের কুইজ সেটগুলো ফিল্টার করা
  const subjectQuizBanks = quizBanks.filter(
    (qb) => qb.subjectId === selectedSubjectId,
  );

  // বিষয় পরিবর্তন হলে ওই বিষয়ের প্রথম কুইজ সেট অটো-সিলেক্ট করা
  useEffect(() => {
    if (subjectQuizBanks.length > 0) {
      const exists = subjectQuizBanks.some((qb) => qb.id === selectedQuizId);
      if (!exists) {
        setSelectedQuizId(subjectQuizBanks[0].id);
      }
    } else {
      setSelectedQuizId("");
    }
    resetQuestionForm();
  }, [selectedSubjectId, quizBanks]);

  // ৩. প্রশ্নসমূহ লোড করা
  useEffect(() => {
    const q = query(collection(db, "quizzes"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setQuestions(list);
    });
    return () => unsubscribe();
  }, []);

  // ৪. শিক্ষার্থীদের রেজাল্ট লোড করা
  useEffect(() => {
    const q = query(collection(db, "results"), orderBy("submittedAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setResults(list);
    });
    return () => unsubscribe();
  }, []);

  // ৫. নিবন্ধিত শিক্ষার্থীদের প্রোফাইল তালিকা লোড করা
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((u) => u.email !== ADMIN_EMAIL && u.role !== "admin");
      setStudents(list);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };
  // বিষয় ও এর ভেতরের সব কুইজ সেট, প্রশ্ন ও PDF ডিলিট করা
  const handleDeleteSubject = async (e, subId, subTitle) => {
    e.stopPropagation(); // কার্ড সিলেক্ট হওয়া আটকাতে
    if (
      !window.confirm(
        `আপনি কি "${subTitle}" বিষয়টি এবং এর ভেতরের সব কুইজ সেট, প্রশ্ন ও PDF স্থায়ীভাবে মুছে ফেলতে চান?`,
      )
    )
      return;

    try {
      const batch = writeBatch(db);

      // ১. ওই বিষয়ের সব কুইজ সেট ডিলিট
      const qbSnap = await getDocs(
        query(collection(db, "quizBanks"), where("subjectId", "==", subId)),
      );
      qbSnap.forEach((d) => batch.delete(d.ref));

      // ২. ওই বিষয়ের সব প্রশ্ন ডিলিট
      const qSnap = await getDocs(
        query(collection(db, "quizzes"), where("subjectId", "==", subId)),
      );
      qSnap.forEach((d) => batch.delete(d.ref));

      // ৩. ওই বিষয়ের সব PDF লিংক ডিলিট
      const pdfSnap = await getDocs(
        query(collection(db, "subjectPdfs"), where("subjectId", "==", subId)),
      );
      pdfSnap.forEach((d) => batch.delete(d.ref));

      // ৪. মূল বিষয়টি ডিলিট
      batch.delete(doc(db, "subjects", subId));

      await batch.commit();

      if (selectedSubjectId === subId) {
        setSelectedSubjectId("");
      }
    } catch (err) {
      alert("বিষয়টি মুছে ফেলতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // নির্বাচিত বিষয়ের অধীনে নতুন কুইজ সেট (Quiz Bank) তৈরি করা
  const handleCreateQuizBank = async (e) => {
    e.preventDefault();
    if (!newQuizTitle.trim() || !selectedSubjectId) return;
    setIsSaving(true);
    try {
      const docRef = await addDoc(collection(db, "quizBanks"), {
        subjectId: selectedSubjectId,
        title: newQuizTitle.trim(),
        timeLimit: Number(newQuizTime) || 30,
        createdAt: serverTimestamp(),
      });
      setSelectedQuizId(docRef.id);
      setNewQuizTitle("");
      setNewQuizTime(30);
      setShowQuizModal(false);
    } catch (err) {
      alert("কুইজ সেট তৈরি করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // কুইজ সেট ও তার ভেতরের সব প্রশ্ন ডিলিট করা
  const handleDeleteQuizBank = async (quizId, quizTitle) => {
    if (
      !window.confirm(
        `আপনি কি "${quizTitle}" কুইজ সেট এবং এর ভেতরের সব প্রশ্ন মুছে ফেলতে চান?`,
      )
    )
      return;
    try {
      const qSnap = await getDocs(
        query(collection(db, "quizzes"), where("quizId", "==", quizId)),
      );
      const batch = writeBatch(db);
      qSnap.forEach((docItem) => batch.delete(docItem.ref));
      batch.delete(doc(db, "quizBanks", quizId));
      await batch.commit();
    } catch (err) {
      alert("মুছে ফেলতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // প্রশ্ন যোগ বা আপডেট করা
  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    if (!selectedQuizId) {
      alert(
        "প্রশ্ন যোগ করার আগে এই বিষয়ের অধীনে অন্তত একটি কুইজ সেট তৈরি করুন।",
      );
      return;
    }
    if (!questionText.trim() || options.some((opt) => !opt.trim())) {
      alert("প্রশ্ন এবং ৪টি অপশনই পূরণ করুন।");
      return;
    }

    setIsSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, "quizzes", editingId), {
          question: questionText.trim(),
          options: options.map((o) => o.trim()),
          answer: Number(correctAnswer),
        });
      } else {
        await addDoc(collection(db, "quizzes"), {
          subjectId: selectedSubjectId,
          quizId: selectedQuizId,
          question: questionText.trim(),
          options: options.map((o) => o.trim()),
          answer: Number(correctAnswer),
          createdAt: serverTimestamp(),
        });
      }
      resetQuestionForm();
    } catch (err) {
      alert("প্রশ্ন সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditClick = (q) => {
    setEditingId(q.id);
    setQuestionText(q.question);
    setOptions([...q.options]);
    setCorrectAnswer(q.answer);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm("আপনি কি এই প্রশ্নটি মুছে ফেলতে চান?")) return;
    try {
      await deleteDoc(doc(db, "quizzes", id));
      if (editingId === id) resetQuestionForm();
    } catch (err) {
      alert("ডিলিট করতে সমস্যা হয়েছে: " + err.message);
    }
  };
  const handleDeleteResult = async (resultId) => {
    if (
      !window.confirm("আপনি কি এই পরীক্ষার ফলাফলটি স্থায়ীভাবে মুছে ফেলতে চান?")
    )
      return;
    try {
      await deleteDoc(doc(db, "results", resultId));
    } catch (err) {
      alert("ফলাফল মুছে ফেলতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // ২. শিক্ষার্থীর প্রোফাইল তথ্য (Student Info) ও তার সব রেজাল্ট ডিলিট করা
  const handleDeleteStudent = async (studentId, studentName) => {
    if (
      !window.confirm(
        `আপনি কি "${studentName}"-এর প্রোফাইল তথ্য এবং তার সব পরীক্ষার ফলাফল মুছে ফেলতে চান?`,
      )
    )
      return;

    try {
      const batch = writeBatch(db);
      // শিক্ষার্থীর প্রোফাইল ডিলিট
      batch.delete(doc(db, "users", studentId));

      // ওই শিক্ষার্থীর সব পরীক্ষার ফলাফলও একসাথে ডিলিট করা
      const resSnap = await getDocs(
        query(collection(db, "results"), where("userId", "==", studentId)),
      );
      resSnap.forEach((docItem) => batch.delete(docItem.ref));

      await batch.commit();
    } catch (err) {
      alert("শিক্ষার্থীর তথ্য মুছে ফেলতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const resetQuestionForm = () => {
    setEditingId(null);
    setQuestionText("");
    setOptions(["", "", "", ""]);
    setCorrectAnswer(0);
  };

  // রেজাল্ট CSV ডাউনলোড
  const handleExportResultsCSV = () => {
    const filtered =
      resultFilter === "all"
        ? results
        : results.filter((r) => r.subjectTitle === resultFilter);
    if (filtered.length === 0) return alert("ডাউনলোড করার মতো কোনো ফলাফল নেই।");

    const headers = [
      "Student Email",
      "Subject",
      "Quiz Set",
      "Score",
      "Total",
      "Date",
    ];
    const rows = filtered.map((r) => [
      r.userEmail,
      r.subjectTitle || "",
      r.quizTitle || "General",
      r.score,
      r.total,
      r.submittedAt?.toDate ? r.submittedAt.toDate().toLocaleString() : "",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "student_quiz_results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // অ্যাডমিন হেডারের সেক্টর (Academic / Admission / Job) ও শ্রেণি ড্রপডাউন অনুযায়ী বিষয় ফিল্টার করা
  const filteredAdminSubjects = subjects.filter((sub) => {
    const t = String(sub.targetClass || "").toLowerCase();
    const isJob = t.includes("job") || t.includes("চাকরি") || t.includes("bcs");
    const isAdmission = t.includes("admission") || t.includes("ভর্তি");

    // ১. প্রথমে নির্বাচিত সেক্টর অনুযায়ী আলাদা করা
    if (adminSector === "job" && !isJob) return false;
    if (adminSector === "admission" && !isAdmission) return false;
    if (adminSector === "academic" && (isJob || isAdmission)) return false;

    // ২. এরপর ওই সেক্টরের ভেতরে নির্দিষ্ট শ্রেণি বা ক্যাটাগরি ফিল্টার করা
    if (adminClassFilter === "all") return true;
    if (sub.targetClass === "all") return true;
    if (
      sub.targetClass === "একাদশ-দ্বাদশ (সকল বিভাগ)" &&
      adminClassFilter.startsWith("একাদশ-দ্বাদশ")
    ) {
      return true;
    }
    return sub.targetClass === adminClassFilter;
  });

  useEffect(() => {
    if (filteredAdminSubjects.length > 0) {
      const exists = filteredAdminSubjects.some(
        (s) => s.id === selectedSubjectId,
      );
      if (!exists) {
        setSelectedSubjectId(filteredAdminSubjects[0].id);
      }
    } else {
      setSelectedSubjectId("");
    }
  }, [adminClassFilter, subjects]);

  // শিক্ষার্থী তালিকা CSV ডাউনলোড
  const handleExportStudentsCSV = () => {
    if (filteredStudents.length === 0) {
      return alert("ডাউনলোড করার মতো কোনো শিক্ষার্থীর তথ্য নেই।");
    }
    const headers = [
      "Full Name",
      "Email",
      "Class/Department",
      "Roll",
      "Institution",
      "Phone",
      "Quizzes Taken",
    ];
    const rows = filteredStudents.map((st) => {
      const quizCount = results.filter((r) => r.userEmail === st.email).length;
      return [
        `"${st.fullName || "N/A"}"`,
        st.email || "",
        `"${st.studentClass || "N/A"}"`,
        `"${st.rollNumber || "N/A"}"`,
        `"${st.institution || "N/A"}"`,
        `"${st.phone || "N/A"}"`,
        quizCount,
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "registered_students_directory.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);
  const activeQuizBank = subjectQuizBanks.find(
    (qb) => qb.id === selectedQuizId,
  );
  const filteredQuestions = questions.filter(
    (q) =>
      q.quizId === selectedQuizId &&
      q.question.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const filteredResults =
    resultFilter === "all"
      ? results
      : results.filter((r) => r.subjectTitle === resultFilter);

  const filteredStudents = students.filter((st) => {
    const q = studentSearch.toLowerCase();
    return (
      (st.fullName || "").toLowerCase().includes(q) ||
      (st.email || "").toLowerCase().includes(q) ||
      (st.institution || "").toLowerCase().includes(q) ||
      (st.studentClass || "").toLowerCase().includes(q) ||
      (st.rollNumber || "").toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-gray-600 font-medium">
          অ্যাডমিন প্যানেল লোড হচ্ছে...
        </p>
      </div>
    );
  }
  const adminContentClassCSS =
    "text-orange-400 hover:bg-blue-700 focus:text-yellow-300 focus:bg-[#16697a] border border-gray-300 text-xs sm:text-sm font-semibold px-2 py-2 rounded-xl shadow-2xs transition";
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Top Navbar */}
      {/* Responsive Admin Navbar with Three-Line Hamburger Menu */}
      <AdminNavbar
        adminSector={adminSector}
        setAdminSector={setAdminSector}
        adminClassFilter={adminClassFilter}
        setAdminClassFilter={setAdminClassFilter}
        CLASS_OPTIONS={activeSectorOptions}
        pendingCount={students.filter((s) => !s.isApproved).length}
        onOpenProfile={() => navigate("/profile")}
        onGoStudentView={() =>
          navigate(
            adminSector === "job"
              ? "/job"
              : adminSector === "admission"
                ? "/admission"
                : "/quiz",
          )
        }
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-5 pb-10">
        {/* Top Navigation Tabs */}
        {/* নেভবারের ঠিক নিচে কোনো বাড়তি সাদা জায়গা ছাড়া কন্টেইনার */}
        {/* স্মার্ট 3D সমান গ্রিড ট্যাব বার (মোবাইলে ২x২ এবং ডেস্কটপে ৪ কলাম) */}
        <div className="bg-white border-2 border-[#000080]/20 border-t-4 border-t-red-600 border-b-4 border-b-[#000080] p-3 sm:p-4 mb-5 shadow-md">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
            {[
              {
                id: "quizzes",
                label: "কুইজ ব্যাংক",
                count: null,
                icon: (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    className="w-4 h-4 shrink-0"
                  >
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                ),
              },
              {
                id: "results",
                label: "ফলাফল",
                count: results.length,
                icon: (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    className="w-4 h-4 shrink-0"
                  >
                    <line x1="18" y1="20" x2="18" y2="10" />
                    <line x1="12" y1="20" x2="12" y2="4" />
                    <line x1="6" y1="20" x2="6" y2="14" />
                  </svg>
                ),
              },
              {
                id: "students",
                label: "শিক্ষার্থী",
                count: students.length,
                icon: (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    className="w-4 h-4 shrink-0"
                  >
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                ),
              },
              {
                id: "messages",
                label: "মেসেজ ইনবক্স",
                count: null,
                icon: (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    className="w-4 h-4 shrink-0"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                ),
              },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`group w-full flex items-center justify-center gap-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-black border-2 border-b-4 transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-[#000080] via-blue-900 to-indigo-900 text-yellow-300 border-[#000080] border-b-red-600 shadow-[0_10px_22px_-5px_rgba(0,0,128,0.45)] -translate-y-0.5"
                      : "bg-slate-50 hover:bg-gradient-to-r hover:from-[#000080] hover:to-indigo-800 text-[#000080] hover:text-yellow-300 border-blue-200 hover:border-[#000080] border-b-orange-500 hover:border-b-red-600 hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  <span
                    className={`p-1.5 transition-colors ${
                      isActive
                        ? "bg-yellow-400 text-[#000080]"
                        : "bg-blue-100 text-[#000080] group-hover:bg-yellow-400 group-hover:text-[#000080]"
                    }`}
                  >
                    {tab.icon}
                  </span>

                  <span className="truncate">{tab.label}</span>

                  {tab.count !== null && (
                    <span
                      className={`text-[10px] font-black px-1.5 py-0.5 leading-none shrink-0 ${
                        isActive
                          ? "bg-red-600 text-yellow-300"
                          : "bg-[#000080] text-yellow-300 group-hover:bg-red-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        {/* চাকরির প্রস্তুতি (BCS, Bank, Primary, NTRCA, GK) বিষয় ও MCQ কুইজ ব্যবস্থাপনা */}

        {/* TAB 1: QUIZ BANKS & QUESTIONS */}
        {activeTab === "quizzes" && (
          <>
            {/* ধাপ ১: বিষয় নির্বাচন (আলাদা ফাইল থেকে লোড করা) */}
            <AdminSubjectSelector
              filteredAdminSubjects={filteredAdminSubjects}
              questions={questions}
              allQuestions={questions}
              pdfs={pdfs}
              selectedSubjectId={selectedSubjectId}
              setSelectedSubjectId={setSelectedSubjectId}
              setShowSubjectModal={setShowSubjectModal}
              setEditingSubject={setEditingSubject}
              handleDeleteSubject={handleDeleteSubject}
              handleUpdateSubjectClass={handleUpdateSubjectClass}
              CLASS_OPTIONS={ALL_TARGET_OPTIONS}
            />

            {activeSubject && (
              <>
                <AdminPdfSection activeSubject={activeSubject} pdfs={pdfs} />
                <AdminVideoSection
                  activeSubject={activeSubject}
                  videos={videos}
                />
                {/* পাঠ্যবই ও গাইড বই লাইব্রেরি ব্যবস্থাপনা সেকশন */}
                <AdminBookSection books={books} />
              </>
            )}

            {/* ধাপ ২: ওই বিষয়ের অধীনে থাকা একাধিক কুইজ সেট (আলাদা ফাইল থেকে লোড করা) */}
            <AdminQuizBankSection
              activeSubject={activeSubject}
              subjectQuizBanks={subjectQuizBanks}
              questions={questions}
              selectedQuizId={selectedQuizId}
              setSelectedQuizId={setSelectedQuizId}
              setShowQuizModal={setShowQuizModal}
              setEditingQuizBank={setEditingQuizBank}
              handleDeleteQuizBank={handleDeleteQuizBank}
            />

            <AdminQuestionManagerSection
              activeSubject={activeSubject}
              selectedQuizBank={subjectQuizBanks.find(
                (qb) => qb.id === selectedQuizId,
              )}
              questions={questions}
              onEditQuestion={(q) => setEditingQuestion({ ...q })}
            />
          </>
        )}
        {/* TAB 2: STUDENT RESULTS */}
        {activeTab === "results" && (
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-lg font-semibold text-gray-900">
                শিক্ষার্থীদের কুইজ ফলাফল
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={resultFilter}
                  onChange={(e) => setResultFilter(e.target.value)}
                  className="bg-slate-100 text-sm rounded-lg p-2 focus:outline-none"
                >
                  <option value="all">সব বিষয়</option>
                  {filteredAdminSubjects.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleExportResultsCSV}
                  className="bg-[#16697a] hover:bg-[#115361] text-white text-xs font-semibold px-4 py-2 rounded-lg "
                >
                  CSV ডাউনলোড
                </button>
              </div>
            </div>

            {filteredResults.length === 0 ? (
              <p className="text-center text-sm text-gray-500 py-10">
                এখনো কোনো শিক্ষার্থী কুইজ সম্পন্ন করেনি।
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-600 text-xs uppercase">
                      <th className="py-3 px-3">শিক্ষার্থীর পরিচয়</th>
                      <th className="py-3 px-3">বিষয়</th>
                      <th className="py-3 px-3">কুইজ সেট</th>
                      <th className="py-3 px-3">স্কোর</th>
                      <th className="py-3 px-3">তারিখ ও সময়</th>
                      <th className="py-3 px-3">উত্তরপত্র</th>
                      <th className="py-3 px-3 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredResults.map((r) => {
                      const matchedStudent = students.find(
                        (s) => s.id === r.userId,
                      );
                      const displayName =
                        r.studentName ||
                        matchedStudent?.name ||
                        matchedStudent?.fullName ||
                        "নাম দেওয়া হয়নি";
                      const displayRoll =
                        r.studentRoll ||
                        matchedStudent?.rollNumber ||
                        matchedStudent?.roll ||
                        "";
                      const contact =
                        (r.userEmail && r.userEmail !== "Unknown"
                          ? r.userEmail
                          : "") ||
                        r.userPhone ||
                        matchedStudent?.email ||
                        matchedStudent?.phone ||
                        "";

                      return (
                        <tr key={r.id} className="hover:bg-slate-50">
                          <td className="py-3 px-3">
                            <div className="font-semibold text-gray-900 text-sm">
                              {displayName}{" "}
                              {displayRoll && (
                                <span className="text-xs font-semibold text-[#16697a]">
                                  (রোল: {displayRoll})
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-500">
                              {contact || "তথ্য পাওয়া যায়নি"}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-gray-700">
                            {r.subjectTitle}
                          </td>
                          <td className="py-3 px-3 text-gray-600">
                            {r.quizTitle || "সাধারণ কুইজ"}
                          </td>
                          <td className="py-3 px-3 font-semibold text-[#16697a]">
                            {r.score} / {r.total}
                          </td>
                          <td className="py-3 px-3 text-xs text-gray-500">
                            {r.submittedAt?.toDate
                              ? r.submittedAt.toDate().toLocaleString("bn-BD")
                              : "এইমাত্র"}
                          </td>
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              onClick={() => setSelectedResultForReview(r)}
                              className="text-xs bg-[#16697a] hover:bg-[#115361] text-white font-semibold px-3 py-1.5 rounded-lg transition "
                            >
                              উত্তর দেখুন
                            </button>
                          </td>

                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteResult(r.id)}
                              className="text-xs bg-red-100 hover:bg-red-200 text-red-700 font-semibold px-3 py-1.5 rounded-lg transition "
                            >
                              ডিলিট
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REGISTERED STUDENTS */}
        {activeTab === "students" && (
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-lg font-semibold text-gray-900">
                নিবন্ধিত শিক্ষার্থী তালিকা ({filteredStudents.length} জন)
              </h2>
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="নাম, ইমেইল, রোল বা প্রতিষ্ঠান খুঁজুন..."
                className="bg-slate-100 text-sm rounded-lg p-2 w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-[#16697a]"
              />
            </div>

            {filteredStudents.length === 0 ? (
              <p className="text-center text-sm text-gray-500 py-10">
                কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-600 text-xs uppercase">
                      <th className="py-3 px-3">শিক্ষার্থীর নাম</th>
                      <th className="py-3 px-3">ইমেইল / মোবাইল</th>
                      <th className="py-3 px-3">শ্রেণি ও রোল</th>
                      <th className="py-3 px-3">শিক্ষা প্রতিষ্ঠান</th>
                      <th className="py-3 px-3">কুইজ দিয়েছে</th>
                      <th className="py-3 px-3 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredStudents.map((st) => {
                      const studentDisplayName =
                        st.name ||
                        st.fullName ||
                        st.displayName ||
                        results.find((r) => r.userId === st.id)?.studentName ||
                        "নাম দেওয়া হয়নি";

                      const studentRoll = st.rollNumber || st.roll || "";

                      const attemptCount = results.filter(
                        (r) =>
                          (r.userId && r.userId === st.id) ||
                          (st.email && r.userEmail === st.email) ||
                          (st.phone &&
                            (r.userPhone === st.phone ||
                              r.userEmail === st.phone)),
                      ).length;

                      return (
                        <tr key={st.id} className="hover:bg-slate-50">
                          <td className="py-3 px-3 font-semibold text-gray-900">
                            {studentDisplayName}
                          </td>
                          <td className="py-3 px-3 text-gray-700">
                            <div>{st.email || "-"}</div>
                            {st.phone && (
                              <div className="text-xs text-gray-500">
                                {st.phone}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-gray-700">
                            {st.studentClass || "-"}{" "}
                            {studentRoll ? `(রোল: ${studentRoll})` : ""}
                          </td>
                          <td className="py-3 px-3 text-gray-600">
                            {st.institution || "-"}
                          </td>
                          <td className="py-3 px-3">
                            <span className="inline-block bg-teal-50 text-[#16697a] font-semibold text-xs px-2.5 py-1 rounded-full">
                              {attemptCount}টি
                            </span>
                          </td>

                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenEditStudent(st)}
                                className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold px-3 py-1.5 rounded-lg transition "
                              >
                                এডিট
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteStudent(st.id, studentDisplayName)
                                }
                                className="text-xs bg-red-100 hover:bg-red-200 text-red-700 font-semibold px-3 py-1.5 rounded-lg transition "
                              >
                                ডিলিট
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {activeTab === "messages" && <AdminChatInbox />}
      </main>
      {/* Answer Review Modal */}
      <AnswerReviewModal
        result={selectedResultForReview}
        onClose={() => setSelectedResultForReview(null)}
      />
      {/* MODAL: শিক্ষার্থীর তথ্য এডিট */}
      {editingStudent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-200">
            <span className="text-xs font-semibold text-orange-600">
              {editingStudent.email ||
                editingStudent.phone ||
                "শিক্ষার্থী প্রোফাইল"}
            </span>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              শিক্ষার্থীর তথ্য এডিট করুন
            </h3>

            <form onSubmit={handleUpdateStudent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  value={editStName}
                  onChange={(e) => setEditStName(e.target.value)}
                  required
                  className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    শ্রেণি / বিভাগ
                  </label>
                  <input
                    type="text"
                    value={editStClass}
                    onChange={(e) => setEditStClass(e.target.value)}
                    placeholder="যেমন: একাদশ বিজ্ঞান"
                    className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    রোল নম্বর
                  </label>
                  <input
                    type="text"
                    value={editStRoll}
                    onChange={(e) => setEditStRoll(e.target.value)}
                    placeholder="যেমন: ১০৫"
                    className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  শিক্ষা প্রতিষ্ঠান
                </label>
                <input
                  type="text"
                  value={editStInstitution}
                  onChange={(e) => setEditStInstitution(e.target.value)}
                  placeholder="কলেজ বা স্কুলের নাম"
                  className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  মোবাইল নম্বর
                </label>
                <input
                  type="tel"
                  value={editStPhone}
                  onChange={(e) => setEditStPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl "
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-[#16697a] hover:bg-[#115361] text-white text-sm font-semibold px-5 py-2 rounded-xl "
                >
                  {isSaving ? "আপডেট হচ্ছে..." : "আপডেট সেভ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: নতুন বিষয় তৈরি (showSubjectModal) */}
      {showSubjectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              নতুন বিষয় যোগ করুন
            </h3>

            <form onSubmit={handleCreateSubject} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  বিষয়ের নাম (বাংলায়) *
                </label>
                <input
                  type="text"
                  value={newSubTitle}
                  onChange={(e) => setNewSubTitle(e.target.value)}
                  placeholder="যেমন: জীববিজ্ঞান"
                  required
                  className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  ইংরেজি নাম (Subtitle)
                </label>
                <input
                  type="text"
                  value={newSubSubtitle}
                  onChange={(e) => setNewSubSubtitle(e.target.value)}
                  placeholder="যেমন: Biology"
                  className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    শর্ট ব্যাজ (১ অক্ষর)
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={newSubBadge}
                    onChange={(e) => setNewSubBadge(e.target.value)}
                    placeholder="যেমন: B"
                    className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    কোন শ্রেণির জন্য? *
                  </label>
                  <select
                    value={newSubClass}
                    onChange={(e) => setNewSubClass(e.target.value)}
                    className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                  >
                    <option value="all">সকল শ্রেণি (All)</option>
                    {CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowSubjectModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl "
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-[#16697a] hover:bg-[#115361] text-white text-sm font-semibold px-5 py-2 rounded-xl "
                >
                  {isSaving ? "সেভ হচ্ছে..." : "বিষয় তৈরি করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: নতুন কুইজ সেট তৈরি (showQuizModal) */}
      {showQuizModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              নতুন কুইজ সেট তৈরি করুন
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              নির্বাচিত বিষয়ের অধীনে নতুন অধ্যায় বা মডেল টেস্ট সেট যোগ করুন।
            </p>

            <form onSubmit={handleCreateQuizBank} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  কুইজ সেটের নাম *
                </label>
                <input
                  type="text"
                  value={newQuizTitle}
                  onChange={(e) => setNewQuizTitle(e.target.value)}
                  placeholder="যেমন: অধ্যায় ১ - ভৌত জগৎ ও পরিমাপ"
                  required
                  className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  প্রতি প্রশ্নের সময়সীমা (সেকেন্ড) *
                </label>
                <input
                  type="number"
                  min="5"
                  max="300"
                  value={newQuizTime}
                  onChange={(e) => setNewQuizTime(e.target.value)}
                  required
                  className="w-full bg-slate-100 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowQuizModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl "
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-amber-500 hover:bg-amber-600 text-gray-950 text-sm font-semibold px-5 py-2 rounded-xl "
                >
                  {isSaving ? "তৈরি হচ্ছে..." : "কুইজ সেট তৈরি করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <EditSubjectModal
        subject={editingSubject}
        onClose={() => setEditingSubject(null)}
      />
      <EditQuizBankModal
        quizBank={editingQuizBank}
        onClose={() => setEditingQuizBank(null)}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}
