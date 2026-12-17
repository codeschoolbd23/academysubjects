import AdminBannerSlider from "../../components/shared/AdminBannerSlider.jsx";
import { useAdminRouteSync } from "../../features/admin/useAdminRouteSync";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import {
  query,
  orderBy,
  writeBatch,
  getDocs,
  where,
  collection,
  updateDoc,
  setDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import Footer from "../../components/shared/Footer";
import AdminPdfSection from "../../features/admin/AdminPdfSection";
import AnswerReviewModal from "../../features/modals/AnswerReviewModal";
import AdminChatInbox from "../../features/chat/AdminChatInbox";

import {
  ACADEMIC_CLASS_OPTIONS,
  ADMISSION_OPTIONS,
  CLASS_OPTIONS,
  JOB_OPTIONS,
} from "../../utils/classes";
import EditSubjectModal from "../../features/modals/EditSubjectModal";
import EditQuizBankModal from "../../features/modals/EditQuizBankModal";
import AdminBookSection from "../../features/admin/AdminBookSection";
import AdminSubjectSelector from "../../features/admin/AdminSubjectSelector";
import AdminQuizBankSection from "../../features/admin/AdminQuizBankSection";
import AdminQuestionManagerSection from "../../features/admin/AdminQuestionManagerSection";
import AdminHeaderBar from "../../components/shared/AdminHeaderBar";
import AdminResultsTab from "../../features/admin/AdminResultsTab";
import AdminStudentsTab from "../../features/admin/AdminStudentsTab";
import AdminModals from "../../features/admin/AdminModals";
import AdminPaymentsTab from "../../features/admin/AdminPaymentsTab";
import AdminVideoSection from "../../features/admin/AdminVideoSection";
import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader";
import AdminCircularsTab from "../../features/admin/AdminCircularsTab";

const DEFAULT_SUBJECTS = [
  { id: "physics", title: "পদার্থবিজ্ঞান", subtitle: "Physics", badge: "P" },
  { id: "chemistry", title: "রসায়ন", subtitle: "Chemistry", badge: "C" },
  { id: "math", title: "গণিত", subtitle: "Mathematics", badge: "M" },
  { id: "ict", title: "তথ্য ও যোগাযোগ প্রযুক্তি", subtitle: "ICT", badge: "I" },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("quizzes");

  useEffect(() => {
    const pathMap = {
      "/admin": "quizzes",
      "/admin/quizzes": "quizzes",
      "/admin/circulars": "circulars",
      "/admin/results": "results",
      "/admin/students": "students",
      "/admin/messages": "messages",
      "/admin/payments": "students",
      "/admin/pdfs": "pdfs",
      "/admin/videos": "videos",
      "/admin/books": "books",
    };
    const p = window.location.pathname;
    if (pathMap[p]) setActiveTab(pathMap[p]);
  }, [window.location.pathname]);
  const [resultStudentQuery, setResultStudentQuery] = useState("");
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
  // admin-load-failsafe
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(t);
  }, []);

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [editingQuizBank, setEditingQuizBank] = useState(null);
  const [selectedResultForReview, setSelectedResultForReview] = useState(null);

  // force-unlock-admin-loader
  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(false);
    }, 2500);
    return () => clearTimeout(t);
  }, []);

  const navigate = useNavigate();

  const location = useLocation();

  useEffect(() => {
    if (editingSubject && location.pathname !== "/admin/edit-subject")
      navigate("/admin/edit-subject");
  }, [editingSubject]);
  useEffect(() => {
    if (editingQuizBank && location.pathname !== "/admin/edit-chapter")
      navigate("/admin/edit-chapter");
  }, [editingQuizBank]);
  useEffect(() => {
    if (selectedResultForReview && location.pathname !== "/admin/answer-review")
      navigate("/admin/answer-review");
  }, [selectedResultForReview]);

  const isModalPageRoute = [
    "/admin/add-subject",
    "/admin/add-chapter",
    "/admin/edit-subject",
    "/admin/edit-chapter",
    "/admin/answer-review",
  ].includes(location.pathname);

  useEffect(() => {
    setShowSubjectModal(location.pathname === "/admin/add-subject");
    setShowQuizModal(location.pathname === "/admin/add-chapter");
  }, [location.pathname]);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const stuParam = params.get("uid") || params.get("student");
    if (location.pathname === "/admin/results" || stuParam) {
      setActiveTab("results");
      if (stuParam) {
        setResultStudentQuery(stuParam);
      }
    }
  }, [location.pathname, location.search]);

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
      () => setLoading(false),
    );

    const failsafeTimer = setTimeout(() => setLoading(false), 2500);

    return () => {
      clearTimeout(failsafeTimer);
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

  const filteredAdminSubjects = subjects.filter((sub) => {
    const classList = Array.isArray(sub.targetClasses)
      ? sub.targetClasses
      : [sub.targetClass || "all"];
    const joined = classList.join(" ").toLowerCase();

    if (adminSector === "job") {
      const isJob = ["job", "চাকরি", "bcs", "bank", "primary", "ntrca"].some(
        (k) => joined.includes(k),
      );
      if (!isJob) return false;
    } else if (adminSector === "admission") {
      const isAdm = [
        "admission",
        "ভর্তি",
        "medical",
        "engineering",
        "varsity",
        "gst",
      ].some((k) => joined.includes(k));
      if (!isAdm) return false;
    } else {
      const isOther = [
        "job",
        "চাকরি",
        "bcs",
        "bank",
        "primary",
        "ntrca",
        "admission",
        "ভর্তি",
      ].some((k) => joined.includes(k));
      if (isOther) return false;
    }

    if (adminClassFilter && adminClassFilter !== "all") {
      return (
        classList.includes(adminClassFilter) ||
        joined.includes(adminClassFilter.toLowerCase())
      );
    }
    return true;
  });

  const activeSubject =
    filteredAdminSubjects.find((s) => s.id === selectedSubjectId) ||
    filteredAdminSubjects[0] ||
    null;

  const subjectQuizBanks = activeSubject
    ? quizBanks.filter((qb) => qb.subjectId === activeSubject.id)
    : [];

  useEffect(() => {
    if (subjectQuizBanks.length > 0) {
      if (!subjectQuizBanks.some((qb) => qb.id === selectedQuizId)) {
        setSelectedQuizId(subjectQuizBanks[0].id);
      }
    } else {
      setSelectedQuizId("");
    }
  }, [activeSubject?.id, quizBanks.length]);

  const handleDeleteSubject = async (subId) => {
    const cleanId = typeof subId === "string" ? subId.trim() : "";
    if (!cleanId) return;
    if (
      !window.confirm(
        "এই বিষয়টি এবং এর সাথে যুক্ত কুইজ, PDF ও স্টুডেন্ট অ্যাক্সেস সব জায়গা থেকে মুছে ফেলতে চান?",
      )
    )
      return;
    try {
      const { deleteSubjectEverywhere } =
        await import("../../utils/subjectMasterSync");
      await deleteSubjectEverywhere(cleanId);
    } catch (err) {
      alert("ডিলিট করতে সমস্যা হয়েছে: " + (err?.message || "Error"));
    }
  };

  const handleUpdateSubjectClass = async (subId, updatedClasses) => {
    await updateDoc(doc(db, "subjects", subId), {
      targetClasses: Array.isArray(updatedClasses)
        ? updatedClasses
        : [updatedClasses],
      targetClass: Array.isArray(updatedClasses)
        ? updatedClasses[0] || "all"
        : updatedClasses,
    });
  };

  const handleDeleteQuizBank = async (qbId) => {
    if (!window.confirm("এই অধ্যায় / কুইজ ব্যাংকটি মুছে ফেলতে চান?")) return;
    const batch = writeBatch(db);
    batch.delete(doc(db, "quizBanks", qbId));
    await batch.commit();
  };

  // ???? ???????? ?????? ???????? (Admin Presence Heartbeat)
  useEffect(() => {
    const presenceRef = doc(db, "siteConfig", "adminPresence");
    const pingOnline = () => {
      setDoc(
        presenceRef,
        {
          isOnline: true,
          lastSeenMs: Date.now(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      ).catch(() => {});
    };
    pingOnline();
    const iv = setInterval(pingOnline, 25000);
    return () => {
      clearInterval(iv);
      setDoc(
        presenceRef,
        {
          isOnline: false,
          lastSeenMs: Date.now(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      ).catch(() => {});
    };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-transparent font-sans">
      <AdminHeaderBar
        adminSector={adminSector}
        setAdminSector={setAdminSector}
        adminClassFilter={adminClassFilter}
        setAdminClassFilter={setAdminClassFilter}
        CLASS_OPTIONS={CLASS_OPTIONS}
        counts={{
          quizzes: typeof quizBanks !== "undefined" ? quizBanks.length : 0,
          circulars: typeof circulars !== "undefined" ? circulars.length : 0,
          students: typeof students !== "undefined" ? students.length : 0,
          messages:
            typeof unreadMessagesCount !== "undefined"
              ? unreadMessagesCount
              : 0,
          payments:
            typeof pendingPaymentsCount !== "undefined"
              ? pendingPaymentsCount
              : 0,
          pdfs: typeof pdfs !== "undefined" ? pdfs.length : 0,
          videos: typeof videos !== "undefined" ? videos.length : 0,
          books: typeof books !== "undefined" ? books.length : 0,
        }}
        onTabSelect={(id) => {
          if (id !== "results" && typeof setResultStudentQuery === "function") {
            setResultStudentQuery("");
          }
        }}
      />
      <main className="m-0 w-full max-w-full bg-transparent p-0 pt-[52px]">
        <div className="mb-5 w-full">
          <AdminBannerSlider />
        </div>
        {/* স্মার্ট ট্যাব বার (মোবাইলে ২ কলাম ও ডেস্কটপে ৫ কলাম — সব বাটন স্পষ্ট দেখাবে) */}

        {/* TAB 1: QUIZ BANKS & QUESTIONS */}
        {!isModalPageRoute &&
          !editingSubject &&
          !editingQuizBank &&
          !selectedResultForReview && (
            <>
              {activeTab === "quizzes" && (
                <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-2.5 sm:px-4">
                  {/* ????? ????: ???? (? ????) + ?????? (? ????) + ???? ?????? ??? ???? (? ????) */}
                  <div className="grid w-full grid-cols-1 items-stretch gap-2.5 bg-transparent lg:grid-cols-12">
                    <div className="card border-primary/20 bg-base-100 flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-3xl border shadow-lg lg:col-span-4">
                      <div className="flex h-1.5 w-full shrink-0 bg-transparent">
                        <div className="flex-1 bg-transparent" />
                        <div className="flex-1 bg-transparent" />
                        <div className="flex-1 bg-transparent" />
                      </div>
                      <div className="flex flex-1 flex-col justify-between bg-transparent p-2">
                        <AdminSubjectSelector
                          adminSector={adminSector}
                          filteredAdminSubjects={filteredAdminSubjects}
                          questions={questions}
                          allQuestions={questions}
                          pdfs={pdfs}
                          selectedSubjectId={selectedSubjectId}
                          setSelectedSubjectId={setSelectedSubjectId}
                          setShowSubjectModal={(v) =>
                            navigate(
                              v ? "/admin/add-subject" : "/admin/quizzes",
                            )
                          }
                          setEditingSubject={setEditingSubject}
                          handleDeleteSubject={handleDeleteSubject}
                          handleUpdateSubjectClass={handleUpdateSubjectClass}
                          CLASS_OPTIONS={activeSectorOptions}
                        />
                      </div>
                    </div>

                    <div className="card border-primary/20 bg-base-100 flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-3xl border shadow-lg lg:col-span-4">
                      <div className="flex h-1.5 w-full shrink-0 bg-transparent">
                        <div className="flex-1 bg-transparent" />
                        <div className="flex-1 bg-transparent" />
                        <div className="flex-1 bg-transparent" />
                      </div>
                      <div className="flex flex-1 flex-col justify-between bg-transparent p-2">
                        <AdminQuizBankSection
                          activeSubject={activeSubject}
                          subjectQuizBanks={subjectQuizBanks}
                          questions={questions}
                          selectedQuizId={selectedQuizId}
                          setSelectedQuizId={setSelectedQuizId}
                          setShowQuizModal={(v) =>
                            navigate(
                              v ? "/admin/add-chapter" : "/admin/quizzes",
                            )
                          }
                          setEditingQuizBank={setEditingQuizBank}
                          handleDeleteQuizBank={handleDeleteQuizBank}
                        />
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-col bg-transparent lg:col-span-4">
                      <AdminQuestionManagerSection
                        activeSubject={activeSubject}
                        selectedQuizBank={subjectQuizBanks.find(
                          (qb) => qb.id === selectedQuizId,
                        )}
                        questions={questions}
                        mode="form"
                      />
                    </div>
                  </div>

                  {/* ????? ????: ????? ??????? ?????? ?????? (? ?????? ?????) */}
                  <div className="w-full min-w-0 bg-transparent">
                    <AdminQuestionManagerSection
                      activeSubject={activeSubject}
                      selectedQuizBank={subjectQuizBanks.find(
                        (qb) => qb.id === selectedQuizId,
                      )}
                      questions={questions}
                      mode="list"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: STUDENT RESULTS */}
              {activeTab === "results" && (
                <AdminResultsTab
                  initialSearchQuery={resultStudentQuery}
                  results={results}
                  students={students}
                  filteredAdminSubjects={filteredAdminSubjects}
                  onReviewResult={setSelectedResultForReview}
                />
              )}

              {/* TAB 3: REGISTERED STUDENTS */}
              {activeTab === "students" && (
                <AdminStudentsTab
                  onViewStudentResult={(st) => {
                    setResultStudentQuery(
                      st?.email || st?.name || st?.displayName || "",
                    );
                    setActiveTab("results");
                  }}
                  students={students}
                  results={results}
                  subjects={subjects}
                />
              )}

              {/* TAB 4: MESSAGES */}

              {activeTab === "pdfs" && (
                <div className="w-full bg-transparent">
                  <div className="card border-primary/15 bg-base-100 mx-auto mb-3 max-w-[1440px] rounded-2xl border p-3 shadow-sm">
                    <div className="max-shrink-0 mx-auto flex shrink-0 flex-wrap items-center justify-between gap-1.5 bg-transparent whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1 bg-transparent">
                        <select
                          value={adminClassFilter}
                          onChange={(e) => setAdminClassFilter(e.target.value)}
                          className="select select-bordered select-xs sm:select-sm border-primary/25 text-primary rounded-xl font-black"
                        >
                          <option value="all">🎓 সকল শ্রেণি</option>
                          {CLASS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <span className="badge badge-primary badge-md font-black text-white">
                          মোট PDF: {pdfs.length}টি
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mx-auto w-full max-w-full space-y-1 bg-transparent p-1 sm:p-1">
                    <AdminSubjectSelector
                      adminSector={adminSector}
                      filteredAdminSubjects={filteredAdminSubjects}
                      questions={questions}
                      allQuestions={questions}
                      pdfs={pdfs}
                      selectedSubjectId={selectedSubjectId}
                      setSelectedSubjectId={setSelectedSubjectId}
                      setShowSubjectModal={(v) =>
                        navigate(v ? "/admin/add-subject" : "/admin/quizzes")
                      }
                      setEditingSubject={setEditingSubject}
                      handleDeleteSubject={handleDeleteSubject}
                      handleUpdateSubjectClass={handleUpdateSubjectClass}
                      CLASS_OPTIONS={activeSectorOptions}
                    />

                    {activeSubject && (
                      <AdminPdfSection
                        activeSubject={activeSubject}
                        pdfs={pdfs}
                      />
                    )}
                  </div>
                </div>
              )}

              {activeTab === "videos" && (
                <div className="w-full bg-transparent">
                  <div className="card border-primary/15 bg-base-100 mx-auto mb-3 max-w-[1440px] rounded-2xl border p-3 shadow-sm">
                    <div className="mx-auto flex w-full max-w-full flex-wrap items-center justify-between gap-1.5 bg-transparent">
                      <div className="flex flex-wrap items-center gap-1 bg-transparent">
                        <select
                          value={adminClassFilter}
                          onChange={(e) => setAdminClassFilter(e.target.value)}
                          className="select select-bordered select-xs sm:select-sm border-primary/25 text-primary rounded-xl font-black"
                        >
                          <option value="all">🎓 সকল শ্রেণি</option>
                          {CLASS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <span className="badge badge-primary badge-md font-black text-white">
                          মোট ভিডিও: {videos.length}টি
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mx-auto w-full max-w-full space-y-1 bg-transparent p-1 sm:p-1">
                    <AdminSubjectSelector
                      adminSector={adminSector}
                      filteredAdminSubjects={filteredAdminSubjects}
                      questions={questions}
                      allQuestions={questions}
                      pdfs={pdfs}
                      selectedSubjectId={selectedSubjectId}
                      setSelectedSubjectId={setSelectedSubjectId}
                      setShowSubjectModal={(v) =>
                        navigate(v ? "/admin/add-subject" : "/admin/quizzes")
                      }
                      setEditingSubject={setEditingSubject}
                      handleDeleteSubject={handleDeleteSubject}
                      handleUpdateSubjectClass={handleUpdateSubjectClass}
                      CLASS_OPTIONS={activeSectorOptions}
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
                <div className="w-full bg-transparent">
                  <div className="card border-primary/15 bg-base-100 mx-auto mb-3 max-w-[1440px] rounded-2xl border p-3 shadow-sm">
                    <div className="mx-auto flex w-full max-w-full flex-wrap items-center justify-between gap-1.5 bg-transparent">
                      <span className="badge badge-primary badge-md font-black text-white">
                        মোট বই: {books.length}টি
                      </span>
                    </div>
                  </div>

                  <div className="mx-auto w-full max-w-full bg-transparent p-1 sm:p-1">
                    <AdminBookSection books={books} />
                  </div>
                </div>
              )}

              {activeTab === "circulars" && <AdminCircularsTab />}
            </>
          )}

        <AnswerReviewModal
          result={selectedResultForReview}
          onClose={() => {
            setSelectedResultForReview(null);
            if (location.pathname === "/admin/answer-review")
              navigate("/admin/results");
          }}
        />

        <AdminModals
          showSubjectModal={showSubjectModal}
          onCloseSubjectModal={() => navigate("/admin/quizzes")}
          showQuizModal={showQuizModal}
          onCloseQuizModal={() => navigate("/admin/quizzes")}
          selectedSubjectId={selectedSubjectId}
          onQuizCreated={(newId) => setSelectedQuizId(newId)}
        />

        <EditSubjectModal
          subject={editingSubject}
          onClose={() => {
            setEditingSubject(null);
            if (location.pathname === "/admin/edit-subject")
              navigate("/admin/quizzes");
          }}
        />
      </main>
      <EditQuizBankModal
        quizBank={editingQuizBank}
        onClose={() => {
          setEditingQuizBank(null);
          if (location.pathname === "/admin/edit-chapter")
            navigate("/admin/quizzes");
        }}
      />
      <Footer />
    </div>
  );
}
