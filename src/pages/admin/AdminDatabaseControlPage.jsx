import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  writeBatch,
  getDocs,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import AdminHeaderBar from "../../components/shared/AdminHeaderBar";
import Footer from "../../components/shared/Footer";

const ADULT_REGEX =
  /\b(porn|porno|pornography|xxx|xnxx|xvideos|xhamster|redtube|youporn|sex\s*video|nude|nsfw|hentai|adult\s*video|18\+\s*video)\b/i;

export default function AdminDatabaseControlPage() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState(
    searchParams.get("section") || "overview",
  );
  useEffect(() => {
    const s = searchParams.get("section");
    if (s) setActiveSection(s);
  }, [searchParams]);

  const [subjects, setSubjects] = useState([]);
  const [quizBanks, setQuizBanks] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [creativeQs, setCreativeQs] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const [videos, setVideos] = useState([]);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [results, setResults] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);

  const [studentQuery, setStudentQuery] = useState("");
  const [returnTargetSubId, setReturnTargetSubId] = useState("");
  const [busyAction, setBusyAction] = useState("");

  useEffect(() => {
    let unsubs = [];
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      unsubs.forEach((fn) => fn && fn());
      unsubs = [];
      if (!u) {
        navigate("/", { replace: true });
        return;
      }
      setAdminUser(u);
      unsubs = [
        onSnapshot(
          collection(db, "subjects"),
          (s) => setSubjects(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
        onSnapshot(
          collection(db, "quizBanks"),
          (s) => setQuizBanks(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
        onSnapshot(
          collection(db, "quizzes"),
          (s) => setQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
        onSnapshot(
          collection(db, "creativeQuestions"),
          (s) => setCreativeQs(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
        onSnapshot(
          collection(db, "subjectPdfs"),
          (s) => setPdfs(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
        onSnapshot(
          collection(db, "subjectVideos"),
          (s) => setVideos(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
        onSnapshot(
          collection(db, "academicBooks"),
          (s) => setBooks(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
        onSnapshot(
          collection(db, "users"),
          (s) => setUsers(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
        onSnapshot(
          collection(db, "results"),
          (s) => setResults(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
        onSnapshot(
          collection(db, "userActivityLogs"),
          (s) =>
            setActivityLogs(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {},
        ),
      ];
    });
    return () => {
      unsubAuth();
      unsubs.forEach((fn) => fn && fn());
    };
  }, [navigate]);

  const studentsList = useMemo(
    () =>
      users.filter(
        (u) =>
          String(u.email || "").toLowerCase() !== ADMIN_EMAIL.toLowerCase() &&
          u.role !== "admin",
      ),
    [users],
  );
  const adminsList = useMemo(
    () =>
      users.filter(
        (u) =>
          String(u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
          u.role === "admin",
      ),
    [users],
  );
  const youtubeVideosCount = useMemo(
    () =>
      videos.filter((v) =>
        /youtu\.be|youtube\.com/i.test(
          String(v.url || v.videoUrl || v.link || ""),
        ),
      ).length,
    [videos],
  );

  // Orphan Detection
  const validSubIds = useMemo(
    () => new Set(subjects.map((s) => s.id)),
    [subjects],
  );
  const validQbIds = useMemo(
    () => new Set(quizBanks.map((q) => q.id)),
    [quizBanks],
  );

  const orphanData = useMemo(() => {
    if (subjects.length === 0)
      return { qbs: [], mcqs: [], pdfs: [], videos: [], books: [], total: 0 };
    const qbs = quizBanks.filter(
      (q) => q.subjectId && !validSubIds.has(q.subjectId),
    );
    const mcqs = questions.filter(
      (q) =>
        (q.subjectId && !validSubIds.has(q.subjectId)) ||
        (q.quizId && !validQbIds.has(q.quizId)),
    );
    const oPdfs = pdfs.filter(
      (x) => x.subjectId && !validSubIds.has(x.subjectId),
    );
    const oVideos = videos.filter(
      (x) => x.subjectId && !validSubIds.has(x.subjectId),
    );
    const oBooks = books.filter(
      (x) => x.subjectId && !validSubIds.has(x.subjectId),
    );
    return {
      qbs,
      mcqs,
      pdfs: oPdfs,
      videos: oVideos,
      books: oBooks,
      total:
        qbs.length +
        mcqs.length +
        oPdfs.length +
        oVideos.length +
        oBooks.length,
    };
  }, [
    subjects,
    quizBanks,
    questions,
    pdfs,
    videos,
    books,
    validSubIds,
    validQbIds,
  ]);

  // Duplicate Student & Duplicate Question Detection
  const duplicateStudents = useMemo(() => {
    const map = {};
    studentsList.forEach((st) => {
      const key = String(st.email || st.phone || "")
        .trim()
        .toLowerCase();
      if (!key) return;
      if (!map[key]) map[key] = [];
      map[key].push(st);
    });
    return Object.values(map).filter((grp) => grp.length > 1);
  }, [studentsList]);

  const duplicateQuestions = useMemo(() => {
    const seen = new Set();
    const dups = [];
    questions.forEach((q) => {
      const key = `${q.quizId || q.subjectId || ""}::${String(
        q.question || q.text || "",
      )
        .trim()
        .toLowerCase()}`;
      if (!key.endsWith("::")) {
        if (seen.has(key)) dups.push(q);
        else seen.add(key);
      }
    });
    return dups;
  }, [questions]);

  // Content Safety / Adult / XXX Activity Detector
  const flaggedAdultRecords = useMemo(() => {
    const flagged = [];
    studentsList.forEach((st) => {
      const blob = JSON.stringify({
        name: st.name,
        bio: st.bio,
        lastSearch: st.lastSearch,
        recentQueries: st.recentQueries,
        watchedUrls: st.watchedUrls,
        flaggedAdult: st.flaggedAdult,
      });
      if (st.flaggedAdult || ADULT_REGEX.test(blob)) {
        flagged.push({
          id: st.id,
          userId: st.id,
          name: st.name || st.displayName || "Unknown Student",
          email: st.email || "—",
          detail:
            st.lastSearch ||
            st.flaggedReason ||
            "Restricted Adult/XXX keyword detected in user activity",
          blocked: Boolean(st.isBlocked),
        });
      }
    });
    activityLogs.forEach((log) => {
      const blob = JSON.stringify(log);
      if (ADULT_REGEX.test(blob)) {
        flagged.push({
          id: log.id,
          userId: log.userId || "",
          name: log.userName || log.email || "Student",
          email: log.email || "—",
          detail:
            log.query ||
            log.url ||
            log.action ||
            "Flagged Adult/XXX search or link",
          blocked: false,
        });
      }
    });
    return flagged;
  }, [studentsList, activityLogs]);
  const totalDocsCount =
    subjects.length +
    quizBanks.length +
    questions.length +
    creativeQs.length +
    pdfs.length +
    videos.length +
    books.length +
    users.length +
    results.length;
  const estDbKb = Math.round(totalDocsCount * 1.45);

  const handleReturnOrphans = async () => {
    const targetSub =
      subjects.find((s) => s.id === returnTargetSubId) || subjects[0];
    if (!targetSub || orphanData.total === 0) return;
    if (
      !window.confirm(
        `Return ${orphanData.total} orphan items to "${targetSub.title || targetSub.name}"?`,
      )
    )
      return;
    setBusyAction("returnOrphans");
    try {
      const batch = writeBatch(db);
      orphanData.qbs.forEach((d) =>
        batch.update(doc(db, "quizBanks", d.id), { subjectId: targetSub.id }),
      );
      orphanData.mcqs.forEach((d) =>
        batch.update(doc(db, "quizzes", d.id), { subjectId: targetSub.id }),
      );
      orphanData.pdfs.forEach((d) =>
        batch.update(doc(db, "subjectPdfs", d.id), { subjectId: targetSub.id }),
      );
      orphanData.videos.forEach((d) =>
        batch.update(doc(db, "subjectVideos", d.id), {
          subjectId: targetSub.id,
        }),
      );
      orphanData.books.forEach((d) =>
        batch.update(doc(db, "academicBooks", d.id), {
          subjectId: targetSub.id,
        }),
      );
      await batch.commit();
      alert(
        `Returned ${orphanData.total} orphan records to ${targetSub.title || targetSub.name}!`,
      );
    } finally {
      setBusyAction("");
    }
  };

  const handleDeleteOrphans = async () => {
    if (orphanData.total === 0) return;
    if (
      !window.confirm(
        `Permanently DELETE all ${orphanData.total} orphan records?`,
      )
    )
      return;
    setBusyAction("deleteOrphans");
    try {
      const batch = writeBatch(db);
      orphanData.qbs.forEach((d) => batch.delete(doc(db, "quizBanks", d.id)));
      orphanData.mcqs.forEach((d) => batch.delete(doc(db, "quizzes", d.id)));
      orphanData.pdfs.forEach((d) =>
        batch.delete(doc(db, "subjectPdfs", d.id)),
      );
      orphanData.videos.forEach((d) =>
        batch.delete(doc(db, "subjectVideos", d.id)),
      );
      orphanData.books.forEach((d) =>
        batch.delete(doc(db, "academicBooks", d.id)),
      );
      await batch.commit();
      alert(`Deleted ${orphanData.total} orphan records!`);
    } finally {
      setBusyAction("");
    }
  };

  const handleMergeDuplicateStudents = async () => {
    if (duplicateStudents.length === 0) return;
    if (
      !window.confirm(
        `Merge ${duplicateStudents.length} duplicate student groups?`,
      )
    )
      return;
    setBusyAction("mergeStudents");
    try {
      const batch = writeBatch(db);
      duplicateStudents.forEach((grp) => {
        const primary = grp[0];
        const extras = grp.slice(1);
        const mergedApproved = grp.some((x) => x.isApproved || x.approved);
        const mergedPremium = grp.some((x) => x.isPremium || x.premiumMember);
        batch.update(doc(db, "users", primary.id), {
          isApproved: mergedApproved,
          approved: mergedApproved,
          isPremium: mergedPremium,
        });
        extras.forEach((ex) => batch.delete(doc(db, "users", ex.id)));
      });
      await batch.commit();
      alert("Duplicate student profiles merged cleanly!");
    } finally {
      setBusyAction("");
    }
  };

  const handleCleanDuplicateMcqs = async () => {
    if (duplicateQuestions.length === 0) return;
    if (
      !window.confirm(
        `Delete ${duplicateQuestions.length} duplicate MCQ questions?`,
      )
    )
      return;
    setBusyAction("cleanMcqs");
    try {
      const batch = writeBatch(db);
      duplicateQuestions
        .slice(0, 450)
        .forEach((q) => batch.delete(doc(db, "quizzes", q.id)));
      await batch.commit();
      alert("Duplicate MCQs cleaned!");
    } finally {
      setBusyAction("");
    }
  };

  const handleResetCollection = async (colName, label) => {
    const code = window.prompt(
      `Type RESET to permanently clear all records in "${label}" (${colName}):`,
    );
    if (code !== "RESET") return;
    setBusyAction(colName);
    try {
      const snap = await getDocs(collection(db, colName));
      const batch = writeBatch(db);
      snap.docs.slice(0, 450).forEach((d) => batch.delete(d.ref));
      await batch.commit();
      alert(`Cleared ${snap.size} records from ${label}.`);
    } finally {
      setBusyAction("");
    }
  };

  const handleToggleBlockUser = async (userId, currentBlocked) => {
    if (!userId) return;
    await updateDoc(doc(db, "users", userId), {
      isBlocked: !currentBlocked,
      isApproved: currentBlocked,
    });
  };

  const filteredStudents = studentsList.filter((st) => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return true;
    return [st.name, st.displayName, st.email, st.phone, st.studentClass].some(
      (v) =>
        String(v || "")
          .toLowerCase()
          .includes(q),
    );
  });

  const navButtons = [
    {
      id: "overview",
      label: "Database Overview & Admin",
      badge: totalDocsCount,
    },
    {
      id: "quiz_subject",
      label: "Subject & Quiz Info",
      badge: `${subjects.length}/${questions.length}`,
    },
    {
      id: "media_info",
      label: "PDF, Video, YT & Books",
      badge: pdfs.length + videos.length + books.length,
    },
    {
      id: "students",
      label: "Students & Progress",
      badge: studentsList.length,
    },
    {
      id: "safety",
      label: "Adult / XXX Monitor",
      badge: flaggedAdultRecords.length,
    },
    {
      id: "maintenance",
      label: "Orphan & Duplicate Merge",
      badge:
        orphanData.total + duplicateStudents.length + duplicateQuestions.length,
    },
    { id: "reset", label: "Reset Quiz & DB Data", badge: "!" },
  ];

  return (
    <div className="bg-base-200 min-h-screen pb-10">
      <AdminHeaderBar />
      <div
        style={{ paddingTop: "86px" }}
        className="mx-auto flex max-w-7xl flex-col gap-5 px-3 sm:px-5 lg:flex-row lg:items-start"
      >
        <aside className="card bg-base-100 border-primary/20 w-full shrink-0 rounded-3xl border-2 p-3.5 shadow-md lg:sticky lg:top-[96px] lg:w-72">
          <div className="border-b pb-2.5">
            <div className="text-xs font-semibold tracking-wide text-indigo-950 uppercase">
              Database Control
            </div>
            <div className="mt-0.5 truncate text-[11px] font-semibold text-slate-500">
              {adminUser?.email || "Admin Panel"}
            </div>
          </div>
          <nav className="mt-2.5 flex flex-col gap-1.5">
            {navButtons.map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  setActiveSection(btn.id);
                  setSearchParams({ section: btn.id });
                }}
                className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${activeSection === btn.id ? "bg-primary text-white shadow-sm" : "bg-slate-50 text-slate-800 hover:bg-indigo-50"}`}
              >
                <span>{btn.label}</span>
                <span
                  className={`badge badge-xs font-mono font-semibold ${activeSection === btn.id ? "badge-warning text-neutral" : "badge-ghost"}`}
                >
                  {btn.badge}
                </span>
              </button>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 space-y-4">
          {activeSection === "overview" && (
            <div className="card bg-base-100 border-primary/20 space-y-4 rounded-3xl border-2 p-5 shadow-md">
              <div className="border-b pb-3">
                <h1 className="text-base font-semibold text-slate-900 sm:text-lg">
                  Database Overview &amp; Admin Information
                </h1>
                <p className="text-xs font-semibold text-slate-600">
                  Admin:{" "}
                  <strong className="text-indigo-900">
                    {adminUser?.displayName || "Super Admin"}
                  </strong>{" "}
                  ({adminUser?.email}) &bull; Admins: {adminsList.length || 1}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border bg-slate-50 p-3">
                  <div className="text-[11px] font-bold text-slate-500">
                    Total DB Records
                  </div>
                  <div className="text-xl font-semibold text-slate-900">
                    {totalDocsCount}
                  </div>
                </div>
                <div className="rounded-2xl border bg-slate-50 p-3">
                  <div className="text-[11px] font-bold text-slate-500">
                    Est. DB Size
                  </div>
                  <div className="text-xl font-semibold text-indigo-900">
                    {estDbKb} KB
                  </div>
                </div>
                <div className="rounded-2xl border bg-slate-50 p-3">
                  <div className="text-[11px] font-bold text-slate-500">
                    Registered Students
                  </div>
                  <div className="text-xl font-semibold text-emerald-800">
                    {studentsList.length}
                  </div>
                </div>
                <div className="rounded-2xl border bg-slate-50 p-3">
                  <div className="text-[11px] font-bold text-slate-500">
                    Exam Results
                  </div>
                  <div className="text-xl font-semibold text-purple-900">
                    {results.length}
                  </div>
                </div>
              </div>
              <table className="table-xs sm:table-sm table w-full">
                <thead>
                  <tr className="bg-slate-100">
                    <th>Collection</th>
                    <th>Total Items</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold">Subjects</td>
                    <td className="font-mono font-semibold">
                      {subjects.length}
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold">Chapters / Quiz Banks</td>
                    <td className="font-mono font-semibold">
                      {quizBanks.length}
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold">MCQ Quizzes</td>
                    <td className="font-mono font-semibold">
                      {questions.length}
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold">Creative Questions (CQ)</td>
                    <td className="font-mono font-semibold">
                      {creativeQs.length}
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold">PDF &amp; Lecture Notes</td>
                    <td className="font-mono font-semibold">{pdfs.length}</td>
                  </tr>
                  <tr>
                    <td className="font-bold">Videos &amp; YouTube</td>
                    <td className="font-mono font-semibold">
                      {videos.length} ({youtubeVideosCount} YouTube)
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold">Books &amp; Guides</td>
                    <td className="font-mono font-semibold">{books.length}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeSection === "quiz_subject" && (
            <div className="card bg-base-100 border-primary/20 space-y-4 rounded-3xl border-2 p-5 shadow-md">
              <h2 className="border-b pb-2.5 text-base font-semibold text-slate-900">
                Subject &amp; Quiz Information ({subjects.length} Subjects /{" "}
                {questions.length} MCQs)
              </h2>
              <div className="overflow-x-auto">
                <table className="table-xs sm:table-sm table w-full">
                  <thead>
                    <tr className="bg-slate-100">
                      <th>Subject</th>
                      <th>Chapters</th>
                      <th>MCQs</th>
                      <th>PDFs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.slice(0, 60).map((s) => (
                      <tr key={s.id} className="hover">
                        <td className="font-semibold">{s.title || s.name}</td>
                        <td className="font-mono">
                          {quizBanks.filter((q) => q.subjectId === s.id).length}
                        </td>
                        <td className="font-mono">
                          {questions.filter((q) => q.subjectId === s.id).length}
                        </td>
                        <td className="font-mono">
                          {pdfs.filter((x) => x.subjectId === s.id).length}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === "media_info" && (
            <div className="card bg-base-100 border-primary/20 space-y-4 rounded-3xl border-2 p-5 shadow-md">
              <h2 className="border-b pb-2.5 text-base font-semibold text-slate-900">
                PDF, Lecture, Video, YouTube &amp; Book Information
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border bg-rose-50 p-3">
                  <div className="text-[11px] font-bold">
                    PDFs &amp; Lectures
                  </div>
                  <div className="text-xl font-semibold">{pdfs.length}</div>
                </div>
                <div className="rounded-2xl border bg-sky-50 p-3">
                  <div className="text-[11px] font-bold">Total Videos</div>
                  <div className="text-xl font-semibold">{videos.length}</div>
                </div>
                <div className="rounded-2xl border bg-red-50 p-3">
                  <div className="text-[11px] font-bold">YouTube Videos</div>
                  <div className="text-xl font-semibold">
                    {youtubeVideosCount}
                  </div>
                </div>
                <div className="rounded-2xl border bg-amber-50 p-3">
                  <div className="text-[11px] font-bold">
                    Books &amp; Guides
                  </div>
                  <div className="text-xl font-semibold">{books.length}</div>
                </div>
              </div>
            </div>
          )}
          {activeSection === "students" && (
            <div className="card bg-base-100 border-primary/20 rounded-3xl border-2 p-5 shadow-md">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
                <h2 className="text-base font-semibold text-slate-900">
                  Student List &amp; Activity Progress (
                  {filteredStudents.length})
                </h2>
                <input
                  type="text"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Search name, email, class..."
                  className="input input-bordered input-xs sm:input-sm w-60 rounded-full font-bold"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="table-xs sm:table-sm table w-full">
                  <thead>
                    <tr className="bg-slate-100">
                      <th>Student</th>
                      <th>Class / Track</th>
                      <th>Exams</th>
                      <th>Progress</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.slice(0, 80).map((st) => {
                      const stRes = results.filter(
                        (r) =>
                          r.userId === st.id || r.studentEmail === st.email,
                      );
                      const avgPct =
                        stRes.length > 0
                          ? Math.round(
                              stRes.reduce(
                                (acc, r) =>
                                  acc +
                                  (Number(r.score || 0) /
                                    Math.max(
                                      1,
                                      Number(r.total || r.totalQuestions || 1),
                                    )) *
                                    100,
                                0,
                              ) / stRes.length,
                            )
                          : 0;
                      return (
                        <tr key={st.id} className="hover">
                          <td>
                            <div className="font-semibold text-slate-900">
                              {st.name || st.displayName || "Student"}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {st.email || st.phone || st.id}
                            </div>
                          </td>
                          <td className="font-bold">
                            {st.studentClass || st.targetClass || "General"}
                          </td>
                          <td className="font-mono font-semibold">
                            {stRes.length}
                          </td>
                          <td>
                            <div className="flex items-center gap-1.5">
                              <progress
                                className="progress progress-success w-14"
                                value={avgPct}
                                max="100"
                              />
                              <span className="font-mono text-[11px] font-semibold">
                                {avgPct}%
                              </span>
                            </div>
                          </td>
                          <td>
                            {st.isBlocked ? (
                              <span className="badge badge-error badge-xs font-semibold text-white">
                                Blocked
                              </span>
                            ) : st.isApproved || st.approved ? (
                              <span className="badge badge-success badge-xs font-semibold text-white">
                                Active
                              </span>
                            ) : (
                              <span className="badge badge-warning badge-xs font-semibold">
                                Pending
                              </span>
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleBlockUser(st.id, st.isBlocked)
                              }
                              className="btn btn-xs btn-outline font-semibold"
                            >
                              {st.isBlocked ? "Unblock" : "Block"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === "safety" && (
            <div className="card bg-base-100 rounded-3xl border-2 border-rose-300 p-5 shadow-md">
              <div className="mb-3 flex items-center justify-between border-b pb-2.5">
                <h2 className="text-base font-semibold text-rose-900">
                  Content Safety &amp; Adult / XXX Activity Monitor (
                  {flaggedAdultRecords.length})
                </h2>
                <span className="badge badge-success font-semibold text-white">
                  {flaggedAdultRecords.length > 0
                    ? `${flaggedAdultRecords.length} Flagged`
                    : "Clean (0 Violations)"}
                </span>
              </div>
              {flaggedAdultRecords.length === 0 ? (
                <p className="text-xs font-semibold text-slate-600">
                  No adult, pornography, or XXX search/video activity detected
                  among users.
                </p>
              ) : (
                flaggedAdultRecords.map((item) => (
                  <div
                    key={item.id}
                    className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-rose-950">
                        {item.name} ({item.email})
                      </div>
                      <div className="text-rose-800">{item.detail}</div>
                    </div>
                    {item.userId && (
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleBlockUser(item.userId, item.blocked)
                        }
                        className="btn btn-xs btn-error font-semibold text-white"
                      >
                        {item.blocked ? "Unblock" : "Block User"}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeSection === "maintenance" && (
            <div className="space-y-4">
              <div className="card bg-base-100 space-y-3 rounded-3xl border-2 border-amber-300 p-5 shadow-md">
                <h3 className="text-base font-semibold text-amber-950">
                  Orphan Data Return &amp; Delete ({orphanData.total})
                </h3>
                <p className="text-xs font-semibold text-slate-700">
                  QuizBanks: {orphanData.qbs.length} &bull; MCQs:{" "}
                  {orphanData.mcqs.length} &bull; PDFs: {orphanData.pdfs.length}{" "}
                  &bull; Videos: {orphanData.videos.length} &bull; Books:{" "}
                  {orphanData.books.length}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={returnTargetSubId}
                    onChange={(e) => setReturnTargetSubId(e.target.value)}
                    className="select select-bordered select-sm flex-1 font-bold"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title || s.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={Boolean(busyAction) || orphanData.total === 0}
                    onClick={handleReturnOrphans}
                    className="btn btn-sm btn-success font-semibold text-white"
                  >
                    Return Orphans
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(busyAction) || orphanData.total === 0}
                    onClick={handleDeleteOrphans}
                    className="btn btn-sm btn-error font-semibold text-white"
                  >
                    Delete Orphans
                  </button>
                </div>
              </div>
              <div className="card bg-base-100 space-y-3 rounded-3xl border-2 border-indigo-300 p-5 shadow-md">
                <h3 className="text-base font-semibold text-indigo-950">
                  Duplicate Data Merge System
                </h3>
                <p className="text-xs font-semibold text-slate-700">
                  Duplicate Student Groups:{" "}
                  <strong>{duplicateStudents.length}</strong> &bull; Duplicate
                  MCQs: <strong>{duplicateQuestions.length}</strong>
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={
                      Boolean(busyAction) || duplicateStudents.length === 0
                    }
                    onClick={handleMergeDuplicateStudents}
                    className="btn btn-sm btn-primary font-semibold text-white"
                  >
                    Merge Students ({duplicateStudents.length})
                  </button>
                  <button
                    type="button"
                    disabled={
                      Boolean(busyAction) || duplicateQuestions.length === 0
                    }
                    onClick={handleCleanDuplicateMcqs}
                    className="btn btn-sm btn-secondary font-semibold text-white"
                  >
                    Merge/Clean MCQs ({duplicateQuestions.length})
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSection === "reset" && (
            <div className="card bg-base-100 space-y-3 rounded-3xl border-2 border-rose-300 p-5 shadow-md">
              <h3 className="text-base font-semibold text-rose-950">
                Reset Input Data / Quiz / Database Tools
              </h3>
              <p className="text-xs font-semibold text-slate-600">
                Each button asks you to type RESET before clearing records.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleResetCollection("quizzes", "All MCQ Quizzes")
                  }
                  className="btn btn-sm btn-outline btn-error font-semibold"
                >
                  Reset All Quizzes
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleResetCollection(
                      "creativeQuestions",
                      "All Creative Questions",
                    )
                  }
                  className="btn btn-sm btn-outline btn-error font-semibold"
                >
                  Reset CQ Input Data
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleResetCollection("results", "All Student Results")
                  }
                  className="btn btn-sm btn-outline btn-warning font-semibold"
                >
                  Reset Student Results
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleResetCollection("subjectPdfs", "All PDF Lectures")
                  }
                  className="btn btn-sm btn-outline btn-error font-semibold"
                >
                  Reset PDF Data
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
      <div className="mt-8 w-full">
        <Footer />
      </div>
    </div>
  );
}
