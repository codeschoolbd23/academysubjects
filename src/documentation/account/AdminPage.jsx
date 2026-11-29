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
import { CLASS_OPTIONS } from '../constants/classes';
import AdminJsonQuizUpload from '../json/AdminJsonQuizUpload';
import MathText from '../json/MathText';
import EditSubjectModal from '../quize/EditSubjectModal';
import EditQuizBankModal from '../quize/EditQuizBankModal';
import AdminStudentApproval from './AdminApprovalPage';
import AdminVideoSection from '../quize/AdminVideoSection';
import AdminBookSection from '../book/AdminBookSection';

const DEFAULT_SUBJECTS = [
  { id: 'physics', title: 'পদার্থবিজ্ঞান', subtitle: 'Physics', badge: 'P' },
  { id: 'chemistry', title: 'রসায়ন', subtitle: 'Chemistry', badge: 'C' },
  { id: 'math', title: 'গণিত', subtitle: 'Mathematics', badge: 'M' },
  { id: 'ict', title: 'তথ্য ও যোগাযোগ প্রযুক্তি', subtitle: 'ICT', badge: 'I' },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("quizzes"); // 'quizzes' | 'results' | 'students'
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");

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

  // অ্যাডমিন হেডারের ড্রপডাউন অনুযায়ী বিষয় ফিল্টার করা
  const filteredAdminSubjects = subjects.filter((sub) => {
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
      <header className="fixed top-0 left-0 right-0 z-40 w-full bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          {/* ব্র্যান্ড নাম ও Admin ব্যাজ */}
          <div className="flex items-center gap-2.5">
            {/* <div className="w-1.5 h-8 rounded-full bg-linear-to-b from-amber-300 via-amber-400 to-orange-500 shrink-0" /> */}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-white font-extrabold text-base sm:text-lg lg:text-xl tracking-wide leading-tight">
                  একাডেমিক-সমাধান
                </span>
                <span className="bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-semibold px-1 py-0.5 rounded-full uppercase">
                  Admin
                </span>
              </div>
              <span className="hidden sm:block text-[10px] text-slate-300/80 font-medium tracking-wider">
                অ্যাডমিন কন্ট্রোল ড্যাশবোর্ড
              </span>
            </div>
          </div>

          {/* ডেস্কটপ ও ট্যাবলেট বাটনসমূহ */}
          <div className="hidden md:flex items-center gap-2.5">
            {/* অ্যাডমিন শ্রেণি ফিল্টার ড্রপডাউন */}
            <button
              type="button"
              onClick={() => navigate("/admin/approval")}
              className="p-2 rounded-xl text-xs sm:text-sm font-semibold text-white hover:bg-blue-400 shadow-sm transition  flex items-center gap-1"
            >
              <span>🛡️</span>
              <span>অনুমোদন</span>
            </button>

            <div className="relative w-fit">
              <select
                value={adminClassFilter}
                onChange={(e) => setAdminClassFilter(e.target.value)}
                title="শ্রেণি অনুযায়ী বিষয় ফিল্টার করুন"
                className="bg-white/10 hover:bg-white/20 text-amber-300  text-xs sm:text-sm font-semibold p-2 rounded-xl focus:outline-none  transition"
              >
                <option value="all" className="text-gray-900 bg-white border-0">
                  🎓 সকল শ্রেণি
                </option>
                {CLASS_OPTIONS.map((cls) => (
                  <option
                    key={cls}
                    value={cls}
                    className="text-gray-900 bg-white"
                  >
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            {/* শুধু প্রোফাইল আইকন বাটন (ভেক্টর SVG আইকন) */}
            <button
              type="button"
              onClick={() => navigate("/admin/profile")}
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

            <button
              onClick={() => navigate("/quiz")}
              className="inline-flex items-center gap-1 text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 font-medium p-2 rounded-xl transition "
            >
              <span>👁️</span>
              <span>স্টুডেন্ট ভিউ</span>
            </button>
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

          {/* মোবাইল থ্রি-লাইন (Hamburger) বাটন */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="মেনু খুলুন"
            className="md:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition "
          >
            {mobileMenuOpen ? (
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

        {/* মোবাইল ড্রপডাউন মেনু */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#000066] border-t border-white/15 px-4 pt-3 pb-4 space-y-2 shadow-xl">
            {/* অ্যাডমিন শ্রেণি ফিল্টার ড্রপডাউন */}
            <button
              type="button"
              onClick={() => navigate("/admin/approval")}
              className="p-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-blue-400 text-white shadow-sm transition  flex items-center gap-1"
            >
              <span>🛡️</span>
              <span>অনুমোদন</span>
            </button>

            <div className="relative">
              <select
                value={adminClassFilter}
                onChange={(e) => setAdminClassFilter(e.target.value)}
                title="শ্রেণি অনুযায়ী বিষয় ফিল্টার করুন"
                className="bg-white/10 hover:bg-white/20 text-amber-300 border border-amber-400/30 text-xs sm:text-sm font-semibold p-2 rounded-xl focus:outline-none  transition"
              >
                <option value="all" className="text-gray-900 bg-white">
                  🎓 সকল শ্রেণি
                </option>
                {CLASS_OPTIONS.map((cls) => (
                  <option
                    key={cls}
                    value={cls}
                    className="text-gray-900 bg-white"
                  >
                    {cls}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/admin/profile");
              }}
              className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm"
            >
              <span>👤</span>
              <span>অ্যাডমিন প্রোফাইল</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/quiz");
              }}
              className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm"
            >
              <span>👁️</span>
              <span>স্টুডেন্ট ভিউ দেখুন</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-blue-400 to-orange-500 text-gray-950 font-semibold text-sm mt-2"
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
      <main className="pt-20 sm:pt-24 flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6">
        {/* Top Navigation Tabs */}
        <div className="mb-5">
          <div className="flex flex-wrap justify-center items-center gap-1 mb-5">
            <button
              onClick={() => setActiveTab("quizzes")}
              className={`${adminContentClassCSS}  ${
                activeTab === "quizzes"
                  ? "bg-[#16697a] text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              কুইজ ব্যাংক
            </button>
            <button
              onClick={() => setActiveTab("results")}
              className={`${adminContentClassCSS}  ${
                activeTab === "results"
                  ? "bg-[#16697a] text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              ফলাফল ({results.length})
            </button>
            <button
              onClick={() => setActiveTab("students")}
              className={`${adminContentClassCSS}  ${
                activeTab === "students"
                  ? "bg-[#16697a] text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              শিক্ষার্থী তালিকা ({students.length})
            </button>{" "}
            <button
              onClick={() => setActiveTab("messages")}
              className={`${adminContentClassCSS}  ${
                activeTab === "messages"
                  ? "bg-[#16697a] text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              মেসেজ ইনবক্স
            </button>
          </div>
        </div>

        {/* TAB 1: QUIZ BANKS & QUESTIONS */}
        {activeTab === "quizzes" && (
          <>
            {/* ধাপ ১: বিষয় নির্বাচন (Subjects) */}
            <div className="mb-6 text-center">
              <div className="inline-flex flex-col bg-linear-to-r from-[#000080] via-[#16697a] to-orange-500 px-6 py-3 rounded-2xl border border-amber-300/40 shadow-lg shadow-blue-900/20 mb-4">
                <span
                  style={{ color: "#ffffff" }}
                  className="text-lg sm:text-xl font-extrabold tracking-wide text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
                >
                  বিষয় নির্বাচন করুন
                </span>
              </div>
              <div>
                {" "}
                <button
                  onClick={() => setShowSubjectModal(true)}
                  className={`${adminContentClassCSS} mb-4`}
                >
                  + বিষয় যোগ করুন
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {/* বিষয় কার্ডগুলো এখানে থাকবে */}

                {filteredAdminSubjects.map((sub) => {
                  const bankCount = quizBanks.filter(
                    (qb) => qb.subjectId === sub.id,
                  ).length;
                  const pdfCount = pdfs.filter(
                    (p) => p.subjectId === sub.id,
                  ).length;
                  const isSelected = sub.id === selectedSubjectId;

                  return (
                    <div
                      key={sub.id}
                      onClick={() => setSelectedSubjectId(sub.id)}
                      className={`p-4 rounded-xl border transition  relative ${
                        isSelected
                          ? "bg-[#000080] text-white border-[#000080] shadow-md"
                          : "bg-white text-gray-800 border-gray-200 hover:border-amber-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm shrink-0 ${
                            isSelected
                              ? "bg-amber-400 text-gray-900"
                              : "bg-slate-100 text-gray-700"
                          }`}
                        >
                          {sub.badge}
                        </span>

                        <div className="flex items-center gap-1">
                          <span
                            className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-slate-100 text-gray-600"
                            }`}
                          >
                            {bankCount} কুইজ • {pdfCount} PDF
                          </span>

                          {/* বিষয় ডিলিট বাটন */}
                          <button
                            type="button"
                            onClick={(e) =>
                              handleDeleteSubject(e, sub.id, sub.title)
                            }
                            title="বিষয়টি ডিলিট করুন"
                            className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-semibold transition  shrink-0 ${
                              isSelected
                                ? "bg-red-500/80 hover:bg-red-600 text-white"
                                : "bg-red-50 hover:bg-red-100 text-red-600"
                            }`}
                          >
                            ✕
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingSubject({ ...sub });
                            }}
                            title="বিষয় এডিট করুন"
                            className="w-7 h-7 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 flex items-center justify-center text-xs font-semibold transition "
                          >
                            ✏️
                          </button>
                        </div>
                      </div>

                      <h3 className="font-semibold text-base mt-3">
                        {sub.title}
                      </h3>
                      <p
                        className={`text-xs ${
                          isSelected ? "text-blue-200" : "text-gray-500"
                        }`}
                      >
                        {sub.subtitle}
                      </p>
                      <select
                        value={sub.targetClass || ""}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          handleUpdateSubjectClass(e, sub.id, e.target.value)
                        }
                        className={`mt-2 w-full text-[11px] font-semibold rounded-lg px-2 py-1 border focus:outline-none  ${
                          isSelected
                            ? "bg-white/15 text-amber-300 border-white/25"
                            : "bg-amber-50 text-amber-900 border-amber-200"
                        }`}
                      >
                        <option value="" className="text-gray-900">
                          শ্রেণি নির্বাচন করুন
                        </option>
                        <option value="all" className="text-gray-900">
                          সকল শ্রেণি (All Classes)
                        </option>
                        {CLASS_OPTIONS.map((cls) => (
                          <option
                            key={cls}
                            value={cls}
                            className="text-gray-900"
                          >
                            {cls}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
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

            {/* ধাপ ২: ওই বিষয়ের অধীনে থাকা একাধিক কুইজ সেট (Quiz Banks) */}
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs mb-6">
              <div>
                {/* কুইজ সেটসমূহ (Quiz Banks) — স্মার্ট ব্যাকগ্রাউন্ড ও 3D কার্ড লুক */}
                {activeSubject && (
                  <div className="relative overflow-hidden bg-linear-to-br from-slate-50 via-blue-50/40 to-amber-50/40 rounded-3xl p-6 sm:p-7 border border-blue-200/60 shadow-[0_12px_35px_-10px_rgba(0,0,128,0.08)] mb-6">
                    {/* ব্যাকগ্রাউন্ড ডেকোরেটিভ গ্লো */}
                    <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />
                    <div className="absolute -left-12 -bottom-12 w-40 h-40 rounded-full bg-[#000080]/5 blur-2xl pointer-events-none" />

                    {/* সেকশন হেডার */}
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-200/80">
                      <div className="flex items-center gap-3.5 text-left">
                        {/* 3D আইকন বক্স */}
                        <div className="relative shrink-0">
                          <div className="absolute inset-0 rounded-2xl bg-amber-400/40 rotate-6" />
                          <div className="relative w-12 h-12 rounded-2xl bg-linear-to-br from-[#000080] to-[#16697a] text-amber-300 font-black text-lg flex items-center justify-center shadow-md">
                            📝
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="bg-[#000080] text-amber-300 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                              {activeSubject.title}
                            </span>
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                              Quiz Banks
                            </span>
                          </div>
                          <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
                            কুইজ সেটসমূহ ও অধ্যায় তালিকা
                          </h3>
                          <p className="text-xs text-slate-500">
                            প্রশ্ন যোগ বা এডিট করতে নিচের যেকোনো একটি কুইজ সেট
                            সিলেক্ট করুন।
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowQuizModal(true)}
                        className="inline-flex items-center gap-2 bg-linear-to-r from-[#000080] via-[#16697a] to-[#0f5260] hover:from-[#0a1960] hover:to-[#16697a] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-blue-950/20 hover:-translate-y-0.5 active:scale-95 transition-all "
                      >
                        <span className="text-amber-300 font-black">+</span>
                        <span>এই বিষয়ে নতুন কুইজ সেট</span>
                      </button>
                    </div>

                    {/* কুইজ সেট কার্ড তালিকা অথবা এম্পটি বক্স */}
                    <div className="relative z-10">
                      {subjectQuizBanks.length === 0 ? (
                        <div className="bg-white/80 backdrop-blur-xs rounded-2xl p-8 text-center border border-dashed border-amber-400/80 shadow-2xs">
                          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl mx-auto mb-2.5">
                            📂
                          </div>
                          <p className="text-sm font-semibold text-slate-700 mb-4">
                            <span className="text-[#000080] font-extrabold">
                              "{activeSubject.title}"
                            </span>{" "}
                            বিষয়ে এখনো কোনো কুইজ সেট তৈরি করা হয়নি।
                          </p>
                          <button
                            type="button"
                            onClick={() => setShowQuizModal(true)}
                            className="inline-flex items-center gap-2 bg-linear-to-r from-blue-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 font-extrabold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-lg shadow-amber-500/25 hover:-translate-y-0.5 active:scale-95 transition-all "
                          >
                            <span>
                              + প্রথম কুইজ সেট তৈরি করুন (যেমন: মডেল টেস্ট ১)
                            </span>
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {subjectQuizBanks.map((qb, idx) => {
                            const qCount = questions.filter(
                              (q) => q.quizId === qb.id,
                            ).length;
                            const isSelectedQuiz = qb.id === selectedQuizId;

                            return (
                              <div
                                key={qb.id}
                                onClick={() => setSelectedQuizId(qb.id)}
                                className={`group relative rounded-2xl p-4 sm:p-5 border transition-all duration-300  flex flex-col justify-between ${
                                  isSelectedQuiz
                                    ? "bg-linear-to-br from-[#000080] via-[#0a1960] to-[#16697a] text-white border-amber-400 shadow-lg shadow-blue-950/25 -translate-y-1"
                                    : "bg-white text-slate-800 border-slate-200/90 hover:border-amber-400 hover:-translate-y-1 shadow-xs hover:shadow-md"
                                }`}
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-2 mb-3">
                                    <span
                                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg ${
                                        isSelectedQuiz
                                          ? "bg-amber-400 text-gray-950"
                                          : "bg-slate-100 text-slate-700"
                                      }`}
                                    >
                                      সেট #{idx + 1}
                                    </span>

                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteQuizBank(qb.id, qb.title);
                                      }}
                                      title="কুইজ সেট ডিলিট করুন"
                                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold transition  ${
                                        isSelectedQuiz
                                          ? "bg-red-500/80 hover:bg-red-600 text-white"
                                          : "bg-red-50 hover:bg-red-100 text-red-600"
                                      }`}
                                    >
                                      ✕
                                    </button>
                                  </div>

                                  <h4 className="font-extrabold text-base leading-snug flex gap-1">
                                    {qb.title}{" "}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingQuizBank({ ...qb });
                                      }}
                                      title="কুইজ সেটের নাম এডিট করুন"
                                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold transition  ${
                                        isSelectedQuiz
                                          ? "bg-white/20 hover:bg-white/30 text-amber-300"
                                          : "bg-amber-100 hover:bg-amber-200 text-amber-900"
                                      }`}
                                    >
                                      ✏️
                                    </button>
                                  </h4>
                                </div>

                                <div
                                  className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
                                    isSelectedQuiz
                                      ? "border-white/15 text-amber-200"
                                      : "border-slate-100 text-slate-500"
                                  }`}
                                >
                                  <span>❓ {qCount}টি প্রশ্ন</span>
                                  <span>⏱ {qb.timeLimit || 30} সেকেন্ড</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ধাপ ৩: নির্বাচিত কুইজ সেটের প্রশ্ন যোগ ও তালিকা */}
            {selectedQuizId && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-1">
                {/* বাম পাশ: প্রশ্ন Add / Edit ফর্ম */}
                <div className="lg:col-span-5 bg-white rounded-2xl p-2 border border-gray-200 shadow-2xs h-fit">
                  <div className="mb-4 pb-3 border-b border-gray-100">
                    <span className="text-xs font-semibold text-orange-600">
                      {activeSubject?.title} → {activeQuizBank?.title}
                    </span>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {editingId ? "প্রশ্ন এডিট করুন" : "নতুন প্রশ্ন যোগ করুন"}
                    </h3>
                  </div>

                  {/* যদি আগে থেকে JSON ইমপোর্ট বক্স বসিয়ে থাকেন, তবে সেটিও এর নিচে থাকবে */}
                  <AdminJsonQuizUpload
                    selectedSubjectId={selectedSubjectId}
                    selectedQuizId={selectedQuizId}
                  />
                  <form onSubmit={handleSaveQuestion} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        প্রশ্ন লিখুন
                      </label>
                      <textarea
                        rows="2"
                        value={questionText}
                        onChange={(e) => setQuestionText(e.target.value)}
                        placeholder="এখানে প্রশ্নটি লিখুন..."
                        required
                        className="w-full bg-slate-100 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold text-gray-700">
                        ৪টি অপশন ও সঠিক উত্তর নির্বাচন করুন
                      </label>
                      {options.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="correctAnswer"
                            checked={Number(correctAnswer) === idx}
                            onChange={() => setCorrectAnswer(idx)}
                            className="w-4 h-4 accent-[#16697a] "
                          />
                          <span className="text-xs font-semibold text-gray-500 w-4">
                            {["ক", "খ", "গ", "ঘ"][idx]}.
                          </span>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const updated = [...options];
                              updated[idx] = e.target.value;
                              setOptions(updated);
                            }}
                            placeholder={`অপশন ${["ক", "খ", "গ", "ঘ"][idx]}`}
                            required
                            className="flex-1 bg-slate-100 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="flex-1 bg-[#16697a] hover:bg-[#115361] text-white font-semibold text-sm py-2.5 rounded-xl transition "
                      >
                        {isSaving
                          ? "সেভ হচ্ছে..."
                          : editingId
                            ? "আপডেট সেভ করুন"
                            : "+ প্রশ্ন যুক্ত করুন"}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetQuestionForm}
                          className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium text-sm px-4 py-2.5 rounded-xl "
                        >
                          বাতিল
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* ডান পাশ: প্রশ্ন তালিকা */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900">
                      প্রশ্ন তালিকা ({filteredQuestions.length}টি)
                    </h3>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="প্রশ্ন খুঁজুন..."
                      className="bg-slate-100 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
                    />
                  </div>

                  {filteredQuestions.length === 0 ? (
                    <p className="text-center text-sm text-gray-500 py-10">
                      এই কুইজ সেটে এখনো কোনো প্রশ্ন যোগ করা হয়নি। বাম পাশের
                      ফর্ম থেকে প্রশ্ন যোগ করুন।
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                      {filteredQuestions.map((q, index) => (
                        <div
                          key={q.id}
                          className="p-4 rounded-xl bg-slate-50 border border-gray-200"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-semibold text-gray-900 text-sm">
                              {index + 1}. <MathText text={q.question} />
                            </p>
                            <div className="flex gap-1 shrink-0">
                              <button
                                onClick={() => handleEditClick(q)}
                                className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-800 font-semibold px-2.5 py-1 rounded-md "
                              >
                                এডিট
                              </button>
                              <button
                                onClick={() => handleDeleteQuestion(q.id)}
                                className="text-xs bg-red-100 hover:bg-red-200 text-red-700 font-semibold px-2.5 py-1 rounded-md "
                              >
                                ডিলিট(✕)
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-3">
                            {q.options.map((opt, idx) => (
                              <div
                                key={idx}
                                className={`text-xs px-2.5 py-1.5 rounded-lg ${
                                  q.answer === idx
                                    ? "bg-emerald-100 text-emerald-800 font-semibold border border-emerald-300"
                                    : "bg-white text-gray-600 border border-gray-100"
                                }`}
                              >
                                {["ক", "খ", "গ", "ঘ"][idx]}.{" "}
                                <MathText text={opt} />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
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
