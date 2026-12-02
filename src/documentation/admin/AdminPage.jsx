import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import {
  query,
  orderBy,
  writeBatch,
  getDocs,
  where,
  collection,
  updateDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import Footer from "../footer/Footer";
import AdminPdfSection from "../Pdf/AdminPdfSection";
import AnswerReviewModal from "../quize/AnswerReviewModal";
import AdminChatInbox from "../chat/AdminChatInbox";

import {
  ACADEMIC_CLASS_OPTIONS,
  ADMISSION_OPTIONS,
  CLASS_OPTIONS,
  JOB_OPTIONS,
} from "../constants/classes";
import EditSubjectModal from "../quize/EditSubjectModal";
import EditQuizBankModal from "../quize/EditQuizBankModal";
import AdminBookSection from "../book/AdminBookSection";
import AdminSubjectSelector from "../adminQuiz/AdminSubjectSelector";
import AdminQuizBankSection from "../adminQuiz/AdminQuizBankSection";
import AdminQuestionManagerSection from "../adminQuiz/AdminQuestionManagerSection";
import AdminNavbar from "../header/AdminNavbar";
import AdminResultsTab from "./AdminResultsTab";
import AdminStudentsTab from "./AdminStudentsTab";
import AdminModals from "./AdminModals";
import AdminPaymentsTab from "./AdminPaymentsTab";
import AdminVideoSection from './../quize/AdminVideoSection';
import MedhaPulseLoader from "../brand/MedhaPulseLoader";
import AdminCircularsTab from "./AdminCircularsTab";

const DEFAULT_SUBJECTS = [
  { id: "physics", title: "পদার্থবিজ্ঞান", subtitle: "Physics", badge: "P" },
  { id: "chemistry", title: "রসায়ন", subtitle: "Chemistry", badge: "C" },
  { id: "math", title: "গণিত", subtitle: "Mathematics", badge: "M" },
  { id: "ict", title: "তথ্য ও যোগাযোগ প্রযুক্তি", subtitle: "ICT", badge: "I" },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("quizzes");
  const [adminSector, setAdminSector] = useState("academic");
  const [adminClassFilter, setAdminClassFilter] = useState("all");

  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [quizBanks, setQuizBanks] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState("");

  const [questions, setQuestions] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const [books, setBooks] = useState([]);
  const [videos, setVideos] = useState([]);
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [editingQuizBank, setEditingQuizBank] = useState(null);
  const [selectedResultForReview, setSelectedResultForReview] = useState(null);

  const navigate = useNavigate();

  const activeSectorOptions =
    adminSector === "job"
      ? JOB_OPTIONS
      : adminSector === "admission"
        ? ADMISSION_OPTIONS
        : ACADEMIC_CLASS_OPTIONS;

  useEffect(() => {
    const unsubBooks = onSnapshot(collection(db, "academicBooks"), (snap) =>
      setBooks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubVideos = onSnapshot(collection(db, "subjectVideos"), (snap) =>
      setVideos(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubPdfs = onSnapshot(
      query(collection(db, "subjectPdfs"), orderBy("createdAt", "desc")),
      (snap) => setPdfs(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubQuizBanks = onSnapshot(
      query(collection(db, "quizBanks"), orderBy("createdAt", "asc")),
      (snap) => setQuizBanks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubQuestions = onSnapshot(
      query(collection(db, "quizzes"), orderBy("createdAt", "asc")),
      (snap) => setQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubResults = onSnapshot(
      query(collection(db, "results"), orderBy("submittedAt", "desc")),
      (snap) => setResults(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubStudents = onSnapshot(collection(db, "users"), (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((u) => u.email !== ADMIN_EMAIL && u.role !== "admin");
      setStudents(list);
    });

    const unsubSubjects = onSnapshot(
      query(collection(db, "subjects"), orderBy("createdAt", "asc")),
      async (snapshot) => {
        if (snapshot.empty) {
          const batch = writeBatch(db);
          DEFAULT_SUBJECTS.forEach((sub) => {
            batch.set(doc(db, "subjects", sub.id), {
              ...sub,
              createdAt: serverTimestamp(),
            });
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
      },
    );

    return () => {
      unsubBooks();
      unsubVideos();
      unsubPdfs();
      unsubQuizBanks();
      unsubQuestions();
      unsubResults();
      unsubStudents();
      unsubSubjects();
    };
  }, []);

  const subjectQuizBanks = quizBanks.filter(
    (qb) => qb.subjectId === selectedSubjectId,
  );

  useEffect(() => {
    if (subjectQuizBanks.length > 0) {
      const exists = subjectQuizBanks.some((qb) => qb.id === selectedQuizId);
      if (!exists) setSelectedQuizId(subjectQuizBanks[0].id);
    } else {
      setSelectedQuizId("");
    }
  }, [selectedSubjectId, quizBanks]);

  const filteredAdminSubjects = subjects.filter((sub) => {
    const classList = Array.isArray(sub.targetClasses)
      ? sub.targetClasses
      : [sub.targetClass || ""];
    const joined = classList.join(" ").toLowerCase();

    const isJob =
      joined.includes("job") ||
      joined.includes("চাকরি") ||
      joined.includes("bcs");
    const isAdmission =
      joined.includes("admission") || joined.includes("ভর্তি");

    if (adminSector === "job" && !isJob) return false;
    if (adminSector === "admission" && !isAdmission) return false;
    if (adminSector === "academic" && (isJob || isAdmission)) return false;

    if (adminClassFilter === "all") return true;
    if (classList.includes("all")) return true;
    if (
      classList.includes("একাদশ-দ্বাদশ (সকল বিভাগ)") &&
      adminClassFilter.startsWith("একাদশ-দ্বাদশ")
    ) {
      return true;
    }
    return classList.includes(adminClassFilter);
  });

  useEffect(() => {
    if (filteredAdminSubjects.length > 0) {
      const exists = filteredAdminSubjects.some(
        (s) => s.id === selectedSubjectId,
      );
      if (!exists) setSelectedSubjectId(filteredAdminSubjects[0].id);
    } else {
      setSelectedSubjectId("");
    }
  }, [adminClassFilter, adminSector, subjects]);

  const handleUpdateSubjectClass = async (e, subId, newClass) => {
    e.stopPropagation();
    try {
      await updateDoc(doc(db, "subjects", subId), { targetClass: newClass });
    } catch (err) {
      alert("শ্রেণি আপডেট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const handleDeleteSubject = async (e, subId, subTitle) => {
    e.stopPropagation();
    if (
      !window.confirm(
        `আপনি কি "${subTitle}" বিষয়টি এবং এর ভেতরের সব কুইজ সেট, প্রশ্ন ও PDF স্থায়ীভাবে মুছে ফেলতে চান?`,
      )
    )
      return;

    try {
      const batch = writeBatch(db);
      const qbSnap = await getDocs(
        query(collection(db, "quizBanks"), where("subjectId", "==", subId)),
      );
      qbSnap.forEach((d) => batch.delete(d.ref));

      const qSnap = await getDocs(
        query(collection(db, "quizzes"), where("subjectId", "==", subId)),
      );
      qSnap.forEach((d) => batch.delete(d.ref));

      const pdfSnap = await getDocs(
        query(collection(db, "subjectPdfs"), where("subjectId", "==", subId)),
      );
      pdfSnap.forEach((d) => batch.delete(d.ref));

      batch.delete(doc(db, "subjects", subId));
      await batch.commit();

      if (selectedSubjectId === subId) setSelectedSubjectId("");
    } catch (err) {
      alert("বিষয়টি মুছে ফেলতে সমস্যা হয়েছে: " + err.message);
    }
  };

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

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };
  if (loading) {
    return <MedhaPulseLoader text="অ্যাডমিন কন্ট্রোল প্যানেল লোড হচ্ছে..." />;
  }

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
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
                : "/home",
          )
        }
        onLogout={handleLogout}
      />

      <main className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-10 overflow-x-hidden">
        {/* স্মার্ট ট্যাব বার (মোবাইলে ২ কলাম ও ডেস্কটপে ৫ কলাম — সব বাটন স্পষ্ট দেখাবে) */}
        <div className="bg-white border-2 border-[#000080]/20 border-t-4 border-t-red-600 border-b-4 border-b-[#000080] p-2.5 sm:p-4 mb-5 shadow-md">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
            {[
              {
                id: "quizzes",
                label: "প্রশ্ন  ব্যাংক",
                count: null,
                icon: "📚",
              },
              {
                id: "circulars",
                label: "নিয়োগ বিজ্ঞপ্তি",
                count: null,
                icon: "📢",
              },

              {
                id: "results",
                label: "ফলাফল",
                count: results.length,
                icon: "📊",
              },
              {
                id: "students",
                label: "শিক্ষার্থী",
                count: students.length,
                icon: "👥",
              },
              {
                id: "messages",
                label: "মেসেজ ইনবক্স",
                count: null,
                icon: "✉️",
              },
              {
                id: "payments",
                label: "পেমেন্ট",
                count: null,
                icon: "💳",
              },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`group w-full flex items-center justify-center gap-1.5 px-2.5 py-2.5 sm:py-3 text-xs sm:text-sm font-black border-2 border-b-4 transition-all duration-200  ${
                    isActive
                      ? "bg-linear-to-r from-[#000080] via-blue-900 to-indigo-900 text-yellow-300 border-[#000080] border-b-red-600 shadow-md"
                      : "bg-slate-50 hover:bg-linear-to-r hover:from-[#000080] hover:to-indigo-800 text-[#000080] hover:text-yellow-300 border-blue-200 hover:border-[#000080] border-b-orange-500 hover:border-b-red-600"
                  }`}
                >
                  <span className="shrink-0">{tab.icon}</span>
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

        {/* TAB 1: QUIZ BANKS & QUESTIONS */}
        {activeTab === "quizzes" && (
          <>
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
              CLASS_OPTIONS={CLASS_OPTIONS}
            />

            {activeSubject && (
              <>
                <AdminPdfSection activeSubject={activeSubject} pdfs={pdfs} />
                <AdminVideoSection
                  activeSubject={activeSubject}
                  videos={videos}
                />
                <AdminBookSection books={books} />
              </>
            )}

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
            />
          </>
        )}

        {/* TAB 2: STUDENT RESULTS */}
        {activeTab === "results" && (
          <AdminResultsTab
            results={results}
            students={students}
            filteredAdminSubjects={filteredAdminSubjects}
            onReviewResult={setSelectedResultForReview}
          />
        )}

        {/* TAB 3: REGISTERED STUDENTS */}
        {activeTab === "students" && (
          <AdminStudentsTab
            students={students}
            results={results}
            subjects={subjects}
          />
        )}

        {/* TAB 4: MESSAGES */}
        {activeTab === "messages" && <AdminChatInbox />}
        {activeTab === "payments" && <AdminPaymentsTab />}
        {activeTab === "circulars" && <AdminCircularsTab/>}
      </main>

      <AnswerReviewModal
        result={selectedResultForReview}
        onClose={() => setSelectedResultForReview(null)}
      />

      <AdminModals
        showSubjectModal={showSubjectModal}
        onCloseSubjectModal={() => setShowSubjectModal(false)}
        showQuizModal={showQuizModal}
        onCloseQuizModal={() => setShowQuizModal(false)}
        selectedSubjectId={selectedSubjectId}
        onQuizCreated={(newId) => setSelectedQuizId(newId)}
      />

      <EditSubjectModal
        subject={editingSubject}
        onClose={() => setEditingSubject(null)}
      />
      <EditQuizBankModal
        quizBank={editingQuizBank}
        onClose={() => setEditingQuizBank(null)}
      />

      <Footer />
    </div>
  );
}
