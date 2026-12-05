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
import AdminVideoSection from "./../quize/AdminVideoSection";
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
    const isAdmission = joined.includes("admission") || joined.includes("ভর্তি");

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
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans">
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

      <main className="mx-auto max-w-7xl px-3 pt-16 pb-6 sm:px-6 sm:pt-20">
        {/* স্মার্ট ট্যাব বার (মোবাইলে ২ কলাম ও ডেস্কটপে ৫ কলাম — সব বাটন স্পষ্ট দেখাবে) */}
        <div className="mb-5 border-2 border-t-4 border-b-4 border-[#000080]/20 border-t-red-600 border-b-[#000080] bg-white p-2.5 shadow-md sm:p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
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
              {
                id: "pdfs",
                label: "PDF লেকচার",
                count: pdfs.length,
                icon: "📄",
              },
              {
                id: "videos",
                label: "ভিডিও লেকচার",
                count: videos.length,
                icon: "🎬",
              },
              {
                id: "books",
                label: "পাঠ্যবই ও গাইড",
                count: books.length,
                icon: "📚",
              },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`group flex w-full items-center justify-center gap-1.5 border-2 border-b-4 px-2.5 py-2.5 text-xs font-black transition-all duration-200 sm:py-3 sm:text-sm ${
                    isActive
                      ? "border-[#000080] border-b-red-600 bg-linear-to-r from-[#000080] via-blue-900 to-indigo-900 text-yellow-300 shadow-md"
                      : "border-blue-200 border-b-orange-500 bg-slate-50 text-[#000080] hover:border-[#000080] hover:border-b-red-600 hover:bg-linear-to-r hover:from-[#000080] hover:to-indigo-800 hover:text-yellow-300"
                  }`}
                >
                  <span className="shrink-0">{tab.icon}</span>
                  <span className="truncate">{tab.label}</span>
                  {tab.count !== null && (
                    <span
                      className={`shrink-0 px-1.5 py-0.5 text-[10px] leading-none font-black ${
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
                {activeTab === "pdfs" && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-100">
            <div className="sticky top-0 z-40 border-b-2 border-amber-400 bg-gradient-to-r from-[#000070] via-[#000080] to-emerald-900 px-4 py-3 text-white shadow-md">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("quizzes")}
                    className="cursor-pointer border-b-2 border-yellow-400 bg-red-600 px-3.5 py-1.5 text-xs font-black text-yellow-300 transition hover:bg-amber-400 hover:text-[#000080]"
                  >
                    ← প্রশ্ন ব্যাংকে ফিরুন
                  </button>
                  <h2 className="text-sm font-black tracking-tight sm:text-lg">
                    📄 PDF লেকচার ম্যানেজমেন্ট প্যানেল
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={adminClassFilter}
                    onChange={(e) => setAdminClassFilter(e.target.value)}
                    className="cursor-pointer border border-amber-400 bg-[#000060] px-2.5 py-1 text-xs font-black text-amber-300 focus:outline-none"
                  >
                    <option value="all">🎓 সকল শ্রেণি</option>
                    {CLASS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <span className="border border-amber-400/50 bg-white/10 px-3 py-1 text-xs font-black text-amber-300">
                    মোট PDF: {pdfs.length}টি
                  </span>
                </div>
              </div>
            </div>

            <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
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
                <AdminPdfSection activeSubject={activeSubject} pdfs={pdfs} />
              )}
            </div>
          </div>
        )}

        {activeTab === "videos" && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-100">
            <div className="sticky top-0 z-40 border-b-2 border-amber-400 bg-gradient-to-r from-[#000070] via-[#000080] to-red-900 px-4 py-3 text-white shadow-md">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("quizzes")}
                    className="cursor-pointer border-b-2 border-yellow-400 bg-red-600 px-3.5 py-1.5 text-xs font-black text-yellow-300 transition hover:bg-amber-400 hover:text-[#000080]"
                  >
                    ← প্রশ্ন ব্যাংকে ফিরুন
                  </button>
                  <h2 className="text-sm font-black tracking-tight sm:text-lg">
                    🎬 ভিডিও লেকচার ম্যানেজমেন্ট প্যানেল
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={adminClassFilter}
                    onChange={(e) => setAdminClassFilter(e.target.value)}
                    className="cursor-pointer border border-amber-400 bg-[#000060] px-2.5 py-1 text-xs font-black text-amber-300 focus:outline-none"
                  >
                    <option value="all">🎓 সকল শ্রেণি</option>
                    {CLASS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <span className="border border-amber-400/50 bg-white/10 px-3 py-1 text-xs font-black text-amber-300">
                    মোট ভিডিও: {videos.length}টি
                  </span>
                </div>
              </div>
            </div>

            <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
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
                <AdminVideoSection
                  activeSubject={activeSubject}
                  videos={videos}
                />
              )}
            </div>
          </div>
        )}

        {activeTab === "books" && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-100">
            <div className="sticky top-0 z-40 border-b-2 border-amber-400 bg-gradient-to-r from-[#000070] via-[#000080] to-amber-800 px-4 py-3 text-white shadow-md">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("quizzes")}
                    className="cursor-pointer border-b-2 border-yellow-400 bg-red-600 px-3.5 py-1.5 text-xs font-black text-yellow-300 transition hover:bg-amber-400 hover:text-[#000080]"
                  >
                    ← প্রশ্ন ব্যাংকে ফিরুন
                  </button>
                  <h2 className="text-sm font-black tracking-tight sm:text-lg">
                    📚 পাঠ্যবই ও গাইড বই লাইব্রেরি প্যানেল
                  </h2>
                </div>

                <span className="border border-amber-400/50 bg-white/10 px-3 py-1 text-xs font-black text-amber-300">
                  মোট বই: {books.length}টি
                </span>
              </div>
            </div>

            <div className="mx-auto max-w-7xl p-4 sm:p-6">
              <AdminBookSection books={books} />
            </div>
          </div>
        )}

        {activeTab === "circulars" && <AdminCircularsTab />}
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
