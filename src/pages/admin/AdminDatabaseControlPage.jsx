import { getFunctions, httpsCallable } from "firebase/functions";
import { createPortal } from "react-dom";
import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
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
  const [editingSubjectRow, setEditingSubjectRow] = useState(null);
  const [editSubTitle, setEditSubTitle] = useState("");
  const [editSubClass, setEditSubClass] = useState("");
  const [savingSubEdit, setSavingSubEdit] = useState(false);

  const openSubjectEditModal = (subObj, currentClassLabel) => {
    setEditingSubjectRow(subObj);
    setEditSubTitle(String(subObj.title || subObj.name || ""));
    setEditSubClass(String(currentClassLabel || ""));
  };

  const handleSaveSubjectEdit = () => {
    const targetRow = editingSubjectRow;
    if (!targetRow?.id) return;
    const cleanTitle = editSubTitle.trim();
    const cleanClass = editSubClass.trim();
    if (!cleanTitle) return;
    const isAdm = /admission|\u09AD\u09B0\u09CD\u09A4\u09BF/i.test(cleanClass);
    const isJob =
      /bcs|bank|ntrca|primary|job|\u099A\u09BE\u0995\u09B0\u09BF|\u09AC\u09BF\u09B8\u09BF\u098F\u09B8|\u09AC\u09CD\u09AF\u09BE\u0982\u0995|\u09A8\u09BF\u09AC\u09A8\u09CD\u09A7\u09A8|\u09AA\u09CD\u09B0\u09BE\u0987\u09AE\u09BE\u09B0\u09BF/i.test(
        cleanClass,
      );
    const sectorVal = isAdm ? "admission" : isJob ? "job" : "academic";
    const patch = {
      title: cleanTitle,
      name: cleanTitle,
      className: cleanClass,
      targetClass: cleanClass,
      classLabel: cleanClass,
      class: cleanClass,
      classes: cleanClass ? [cleanClass] : [],
      category: cleanClass,
      group: "",
      stream: "",
      section: "",
      subCategory: "",
      grade: "",
      level: "",
      course: "",
      track: "",
      sector: sectorVal,
    };

    setEditingSubjectRow(null);
    setSavingSubEdit(false);
    setSubjects((prev) =>
      prev.map((item) =>
        item.id === targetRow.id ? { ...item, ...patch } : item,
      ),
    );

    updateDoc(doc(db, "subjects", targetRow.id), patch).catch((err) => {
      alert("Firestore sync failed: " + (err?.message || err));
    });

    quizBanks
      .filter((qb) => qb.subjectId === targetRow.id)
      .forEach((qb) => {
        updateDoc(doc(db, "quizBanks", qb.id), {
          targetClass: cleanClass,
          className: cleanClass,
          sector: sectorVal,
        }).catch(() => {});
      });
  };

  const handleDeleteSubjectRow = async (subObj) => {
    const label = subObj.title || subObj.name || subObj.id;
    if (!window.confirm("Delete subject '" + label + "'?")) return;
    try {
      await deleteDoc(doc(db, "subjects", subObj.id));
      setSubjects((prev) => prev.filter((item) => item.id !== subObj.id));
    } catch (err) {
      alert("Delete failed: " + (err?.message || err));
    }
  };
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

  useEffect(() => {
    if (!users.length) return;
    const validUids = new Set(users.map((u) => u.id));
    const validEmails = new Set(
      users
        .map((u) =>
          String(u.email || u.authLoginEmail || "")
            .trim()
            .toLowerCase(),
        )
        .filter(Boolean),
    );
    getDocs(collection(db, "roll_lookup"))
      .then((snap) => {
        snap.docs.forEach((d) => {
          const rd = d.data() || {};
          const rEm = String(rd.email || rd.authLoginEmail || "")
            .trim()
            .toLowerCase();
          const hasUid = rd.uid && validUids.has(rd.uid);
          const hasEm = rEm && validEmails.has(rEm);
          if (!hasUid && !hasEm) {
            setDoc(d.ref, {
              deleted: true,
              roll: "",
              email: "",
              authLoginEmail: "",
              phone: "",
              mobile: "",
              name: "",
            })
              .then(() => deleteDoc(d.ref))
              .catch(() => {});
          }
        });
      })
      .catch(() => {});
  }, [users]);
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
    if (!duplicateStudents.length || !window.confirm("Merge?")) return;
    const batch = writeBatch(db);
    duplicateStudents.forEach((g) =>
      g.slice(1).forEach((d) => batch.delete(doc(db, "users", d.id))),
    );
    await batch.commit();
  };
  const handleCleanDuplicateMcqs = async () => {
    if (!duplicateQuestions.length || !window.confirm("Delete?")) return;
    const batch = writeBatch(db);
    duplicateQuestions
      .slice(0, 400)
      .forEach((d) => batch.delete(doc(db, "quizzes", d.id)));
    await batch.commit();
  };
  const handleToggleBlockUser = (uid, b) =>
    updateDoc(doc(db, "users", uid), { isBlocked: !b });

  const handleDeleteUserAccount = async (st) => {
    const label = st.name || st.fullName || st.rollNumber || st.email || st.id;
    if (
      !window.confirm(
        `স্থায়ীভাবে "${label}" অ্যাকাউন্ট এবং ডাটাবেসে থাকা তার সব তথ্য (Roll, Results, Payments, Messages) ডিলিট করতে চান?`,
      )
    )
      return;
    setBusyAction("delUser_" + st.id);
    try {
      const uid = st.id;
      const em = String(st.email || st.authLoginEmail || "")
        .trim()
        .toLowerCase();
      const possibleRolls = [st.rollNumber, st.registrationNumber, st.roll]
        .map((r) =>
          String(r || "")
            .trim()
            .toUpperCase(),
        )
        .filter(Boolean);

      await deleteDoc(doc(db, "users", uid)).catch(() => {});
      await setDoc(doc(db, "deletedAuthQueue", uid), {
        uid,
        email: em,
        deletedAt: Date.now(),
      }).catch(() => {});
      try {
        const delFn = httpsCallable(getFunctions(), "deleteUserAuth");
        await delFn({ uid });
      } catch {}

      for (const rId of [...new Set(possibleRolls)]) {
        await deleteDoc(doc(db, "roll_lookup", rId)).catch(() => {});
      }

      const rlSnap = await getDocs(collection(db, "roll_lookup")).catch(() => ({
        docs: [],
      }));
      for (const d of rlSnap.docs || []) {
        const rd = d.data() || {};
        const rEm = String(rd.email || rd.authLoginEmail || "")
          .trim()
          .toLowerCase();
        if (rd.uid === uid || (em && rEm === em)) {
          await deleteDoc(d.ref).catch(async () => {
            await setDoc(
              d.ref,
              {
                deleted: true,
                roll: "",
                email: "",
                authLoginEmail: "",
                phone: "",
                mobile: "",
                name: "",
              },
              { merge: true },
            ).catch(() => {});
          });
        }
      }

      const targetCols = [
        "results",
        "payments",
        "paymentRequests",
        "supportMessages",
      ];
      for (const colName of targetCols) {
        const cSnap = await getDocs(collection(db, colName)).catch(() => ({
          docs: [],
        }));
        for (const d of cSnap.docs || []) {
          const row = d.data() || {};
          const rowEm = String(
            row.userEmail || row.studentEmail || row.email || "",
          )
            .trim()
            .toLowerCase();
          if (
            row.userId === uid ||
            row.studentId === uid ||
            row.uid === uid ||
            (em && rowEm === em)
          ) {
            await deleteDoc(d.ref).catch(async () => {
              await setDoc(
                d.ref,
                {
                  deleted: true,
                  roll: "",
                  email: "",
                  authLoginEmail: "",
                  phone: "",
                  mobile: "",
                  name: "",
                },
                { merge: true },
              ).catch(() => {});
            });
          }
        }
      }

      setUsers((prev) => prev.filter((u) => u.id !== uid));
      alert(`"${label}" এবং তার সব ডাটাবেস তথ্য সম্পূর্ণভাবে মুছে ফেলা হয়েছে।`);
    } catch (err) {
      alert("Delete failed: " + (err?.message || err));
    } finally {
      setBusyAction("");
    }
  };
  const handleResetCollection = async (col, lbl) => {
    if (window.prompt("Type RESET for " + lbl) !== "RESET") return;
    const s = await getDocs(collection(db, col));
    const batch = writeBatch(db);
    s.docs.slice(0, 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  };
  const filteredStudents = useMemo(
    () =>
      studentsList.filter((st) =>
        JSON.stringify(st)
          .toLowerCase()
          .includes(studentQuery.trim().toLowerCase()),
      ),
    [studentsList, studentQuery],
  );
  const sections = [
    { id: "overview", label: "Overview & Storage" },
    {
      id: "quiz_subject",
      label: "Subject & Quiz Info",
      badge: `${subjects.length}/${questions.length}`,
    },
    { id: "media_info", label: "PDF, Video, YT & Books" },
    { id: "book_preview", label: "Book Preview & PDF", badge: subjects.length },
    {
      id: "students",
      label: "Students & Progress",
      badge: studentsList.length,
    },
    { id: "safety", label: "Adult / XXX Monitor" },
    { id: "maintenance", label: "Orphan & Duplicate Merge" },
    { id: "reset", label: "Reset Data Tools" },
  ];
  const selectSection = (id) => {
    setActiveSection(id);
    setSearchParams({ section: id }, { replace: true });
  };
  if (!adminUser) return null;
  return (
    <div className="bg-base-200 flex min-h-screen flex-col">
      <AdminHeaderBar activeTab="database" onSelectTab={selectSection} />
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-4 pt-28 pb-8 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-64">
          <div className="card bg-base-100 border-primary/20 sticky top-28 rounded-3xl border-2 p-3 shadow-md">
            <ul className="menu gap-1 p-0 text-xs font-semibold">
              {sections.map((sec) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => selectSection(sec.id)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${activeSection === sec.id ? "bg-primary text-white" : "hover:bg-base-200"}`}
                  >
                    <span>{sec.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
        <main className="min-w-0 flex-1 space-y-5">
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
                      <th>Class / Section</th>
                      <th>Chapters</th>
                      <th>MCQs</th>
                      <th>PDFs</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const normalizeGroup = (s) => {
                        const qb =
                          quizBanks.find((q) => q.subjectId === s.id) || {};
                        const raw = [
                          s.class,
                          Array.isArray(s.classes)
                            ? s.classes.join(", ")
                            : s.classes,
                          s.targetClass,
                          s.className,
                          s.classLabel,
                          s.grade,
                          s.level,
                          s.group,
                          s.stream,
                          s.section,
                          s.sector,
                          s.category,
                          s.subCategory,
                          s.course,
                          s.track,
                          qb.targetClass,
                          qb.className,
                          qb.class,
                          qb.group,
                          qb.sector,
                          qb.category,
                        ]
                          .filter((v) => v && typeof v !== "object")
                          .map((v) => String(v).trim());
                        const uniq = [...new Set(raw)];
                        const joined = uniq.join(" • ");
                        if (!joined)
                          return {
                            order: 99,
                            group: "সাধারণ / অন্যান্য",
                            badge: "সাধারণ / অন্যান্য",
                          };
                        if (
                          joined.includes("\u09B7\u09B7\u09CD\u09A0") ||
                          /\bclass\s*6\b|\bsix\b/i.test(joined)
                        )
                          return {
                            order: 1,
                            group: "ষষ্ঠ শ্রেণি",
                            badge: joined,
                          };
                        if (
                          joined.includes("\u09B8\u09AA\u09CD\u09A4\u09AE") ||
                          /\bclass\s*7\b|\bseven\b/i.test(joined)
                        )
                          return {
                            order: 2,
                            group: "সপ্তম শ্রেণি",
                            badge: joined,
                          };
                        if (
                          joined.includes("\u0985\u09B7\u09CD\u099F\u09AE") ||
                          /\bclass\s*8\b|\beight\b/i.test(joined)
                        )
                          return {
                            order: 3,
                            group: "অষ্টম শ্রেণি",
                            badge: joined,
                          };
                        if (
                          joined.includes("\u09A8\u09AC\u09AE") ||
                          /9-10|\bnine\b|\bten\b|\bssc\b/i.test(joined)
                        )
                          return { order: 4, group: "নবম-দশম", badge: joined };
                        if (
                          joined.includes("\u098F\u0995\u09BE\u09A6\u09B6") ||
                          /11-12|\beleven\b|\btwelve\b|\bhsc\b/i.test(joined)
                        )
                          return {
                            order: 5,
                            group: "একাদশ-দ্বাদশ",
                            badge: joined,
                          };
                        if (
                          joined.includes("মেডিকেল") ||
                          /medical/i.test(joined)
                        )
                          return {
                            order: 6,
                            group: "ভর্তি পরীক্ষা — মেডিকেল (Medical)",
                            badge: "ভর্তি পরীক্ষা — মেডিকেল (Medical)",
                          };
                        if (
                          joined.includes("ইঞ্জিনিয়ারিং") ||
                          /engineer/i.test(joined)
                        )
                          return {
                            order: 7,
                            group: "ভর্তি পরীক্ষা — ইঞ্জিনিয়ারিং (BUET/CKRUET)",
                            badge: "ভর্তি পরীক্ষা — ইঞ্জিনিয়ারিং (BUET/CKRUET)",
                          };
                        if (
                          joined.includes("বিশ্ববিদ্যালয়") ||
                          joined.includes("ভর্তি পরীক্ষা") ||
                          /varsity|university|admission/i.test(joined)
                        ) {
                          const subTrack =
                            uniq.find(
                              (x) => !/^ভর্তি পরীক্ষা\s*\(Admission\)$/i.test(x),
                            ) || "ভর্তি পরীক্ষা — বিশ্ববিদ্যালয়";
                          return {
                            order: 8,
                            group: "ভর্তি পরীক্ষা — বিশ্ববিদ্যালয়",
                            badge: subTrack,
                          };
                        }
                        if (
                          /bcs|bank|ntrca|primary|job|\u09AC\u09BF\u09B8\u09BF\u098F\u09B8|\u09AC\u09CD\u09AF\u09BE\u0982\u0995|\u09A8\u09BF\u09AC\u09A8\u09CD\u09A7\u09A8|\u09AA\u09CD\u09B0\u09BE\u0987\u09AE\u09BE\u09B0\u09BF/i.test(
                            joined,
                          )
                        )
                          return {
                            order: 9,
                            group:
                              "চাকরি প্রস্তুতি (BCS / Bank / NTRCA / Primary)",
                            badge: joined,
                          };
                        return { order: 10, group: joined, badge: joined };
                      };

                      const groupedItems = [...subjects]
                        .map((s) => ({ s, meta: normalizeGroup(s) }))
                        .sort((a, b) => {
                          if (a.meta.order !== b.meta.order)
                            return a.meta.order - b.meta.order;
                          const bCmp = a.meta.badge.localeCompare(
                            b.meta.badge,
                            "bn",
                          );
                          if (bCmp !== 0) return bCmp;
                          return String(
                            a.s.title || a.s.name || "",
                          ).localeCompare(
                            String(b.s.title || b.s.name || ""),
                            "bn",
                          );
                        });

                      const rows = [];
                      let prevGroup = "";
                      groupedItems.forEach(({ s, meta }) => {
                        if (meta.group !== prevGroup) {
                          prevGroup = meta.group;
                          const grpCount = groupedItems.filter(
                            (x) => x.meta.group === meta.group,
                          ).length;
                          rows.push(
                            <tr
                              key={"grp-" + meta.group}
                              className="bg-indigo-950 text-white"
                            >
                              <td
                                colSpan={6}
                                className="py-2 text-xs font-extrabold tracking-wide"
                              >
                                {meta.group} ({grpCount})
                              </td>
                            </tr>,
                          );
                        }
                        rows.push(
                          <tr key={s.id} className="hover">
                            <td className="font-semibold">
                              {s.title || s.name}
                            </td>
                            <td>
                              <span className="inline-block rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                                {meta.badge}
                              </span>
                            </td>
                            <td className="font-mono">
                              {
                                quizBanks.filter((q) => q.subjectId === s.id)
                                  .length
                              }
                            </td>
                            <td className="font-mono">
                              {
                                questions.filter((q) => q.subjectId === s.id)
                                  .length
                              }
                            </td>
                            <td className="font-mono">
                              {pdfs.filter((x) => x.subjectId === s.id).length}
                            </td>
                            <td className="text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    openSubjectEditModal(s, meta.badge)
                                  }
                                  className="btn btn-xs rounded-lg border-indigo-200 bg-indigo-50 font-bold text-indigo-800 hover:bg-indigo-600 hover:text-white"
                                >
                                  &#9998; Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSubjectRow(s)}
                                  className="btn btn-xs rounded-lg border-rose-200 bg-rose-50 font-bold text-rose-700 hover:bg-rose-600 hover:text-white"
                                >
                                  &#128465; Delete
                                </button>
                              </div>
                            </td>
                          </tr>,
                        );
                      });
                      return rows;
                    })()}
                  </tbody>
                </table>
              </div>
              {editingSubjectRow &&
                typeof document !== "undefined" &&
                createPortal(
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
                    <div className="w-full max-w-md space-y-4 rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-2xl">
                      <h3 className="text-base font-extrabold text-slate-900">
                        Edit Subject &amp; Class / Section
                      </h3>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">
                          Subject Name
                        </label>
                        <input
                          type="text"
                          value={editSubTitle}
                          onChange={(e) => setEditSubTitle(e.target.value)}
                          className="input input-bordered input-sm w-full font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">
                          Class / Section
                        </label>
                        <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-slate-300 bg-slate-50 p-1.5">
                          {[
                            "ষষ্ঠ শ্রেণি",
                            "সপ্তম শ্রেণি",
                            "অষ্টম শ্রেণি",
                            "নবম-দশম (সকল বিভাগ)",
                            "নবম-দশম (বিজ্ঞান)",
                            "নবম-দশম (ব্যবসায় শিক্ষা)",
                            "নবম-দশম (মানবিক)",
                            "একাদশ-দ্বাদশ (সকল বিভাগ)",
                            "একাদশ-দ্বাদশ (বিজ্ঞান)",
                            "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
                            "একাদশ-দ্বাদশ (মানবিক)",
                            "ভর্তি পরীক্ষা (Admission) • Admission — মেডিকেল (Medical)",
                            "ভর্তি পরীক্ষা (Admission) • Admission — ইঞ্জিনিয়ারিং (BUET/CKRUET)",
                            "ভর্তি পরীক্ষা (Admission) • Admission — বিশ্ববিদ্যালয় (ক ইউনিট / বিজ্ঞান)",
                            "ভর্তি পরীক্ষা (Admission) • Admission — বিশ্ববিদ্যালয় (খ ইউনিট / মানবিক)",
                            "ভর্তি পরীক্ষা (Admission) • Admission — বিশ্ববিদ্যালয় (গ ইউনিট / ব্যবসায়)",
                            "চাকরি প্রস্তুতি (BCS / Bank / NTRCA / Primary)",
                          ].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setEditSubClass(opt)}
                              className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-bold transition-colors ${editSubClass === opt ? "bg-indigo-600 text-white" : "text-slate-800 hover:bg-indigo-50"}`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={editSubClass}
                          onChange={(e) => setEditSubClass(e.target.value)}
                          placeholder="Or type custom Class / Section..."
                          className="input input-bordered input-xs mt-1.5 w-full"
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingSubjectRow(null)}
                          className="btn btn-sm btn-ghost"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={savingSubEdit}
                          onClick={handleSaveSubjectEdit}
                          className="btn btn-sm btn-primary font-bold"
                        >
                          {savingSubEdit ? "Updating..." : "Update Class"}
                        </button>
                      </div>
                    </div>
                  </div>,
                  document.body,
                )}
            </div>
          )}

          {activeSection === "book_preview" && (
            <div className="card bg-base-100 border-primary/20 space-y-5 rounded-3xl border-2 p-5 shadow-md">
              <h2 className="border-b pb-2.5 text-base font-semibold text-slate-900">
                Medha Series Book Preview &amp; PDF Download ({subjects.length}{" "}
                Books)
              </h2>
              {(() => {
                const classifyBook = (s) => {
                  const qb = quizBanks.find((q) => q.subjectId === s.id) || {};
                  const raw = [
                    s.class,
                    Array.isArray(s.classes) ? s.classes.join(", ") : s.classes,
                    s.targetClass,
                    s.className,
                    s.classLabel,
                    s.grade,
                    s.level,
                    s.group,
                    s.stream,
                    s.section,
                    s.sector,
                    s.category,
                    s.subCategory,
                    s.course,
                    s.track,
                    qb.targetClass,
                    qb.className,
                    qb.class,
                    qb.group,
                    qb.sector,
                    qb.category,
                  ]
                    .filter((v) => v && typeof v !== "object")
                    .map((v) => String(v).trim());
                  const uniq = [...new Set(raw)];
                  const joined = uniq.join(" • ");
                  if (!joined)
                    return {
                      order: 99,
                      group: "সাধারণ / অন্যান্য",
                      badge: "Academic / Guide",
                    };
                  if (
                    joined.includes("\u09B7\u09B7\u09CD\u09A0") ||
                    /\bclass\s*6\b|\bsix\b/i.test(joined)
                  )
                    return { order: 1, group: "ষষ্ঠ শ্রেণি", badge: joined };
                  if (
                    joined.includes("\u09B8\u09AA\u09CD\u09A4\u09AE") ||
                    /\bclass\s*7\b|\bseven\b/i.test(joined)
                  )
                    return { order: 2, group: "সপ্তম শ্রেণি", badge: joined };
                  if (
                    joined.includes("\u0985\u09B7\u09CD\u099F\u09AE") ||
                    /\bclass\s*8\b|\beight\b/i.test(joined)
                  )
                    return { order: 3, group: "অষ্টম শ্রেণি", badge: joined };
                  if (
                    joined.includes("\u09A8\u09AC\u09AE") ||
                    /9-10|\bnine\b|\bten\b|\bssc\b/i.test(joined)
                  )
                    return { order: 4, group: "নবম-দশম", badge: joined };
                  if (
                    joined.includes("\u098F\u0995\u09BE\u09A6\u09B6") ||
                    /11-12|\beleven\b|\btwelve\b|\bhsc\b/i.test(joined)
                  )
                    return { order: 5, group: "একাদশ-দ্বাদশ", badge: joined };
                  if (joined.includes("মেডিকেল") || /medical/i.test(joined))
                    return {
                      order: 6,
                      group: "ভর্তি পরীক্ষা — মেডিকেল (Medical)",
                      badge: "ভর্তি পরীক্ষা — মেডিকেল (Medical)",
                    };
                  if (
                    joined.includes("ইঞ্জিনিয়ারিং") ||
                    /engineer/i.test(joined)
                  )
                    return {
                      order: 7,
                      group: "ভর্তি পরীক্ষা — ইঞ্জিনিয়ারিং (BUET/CKRUET)",
                      badge: "ভর্তি পরীক্ষা — ইঞ্জিনিয়ারিং (BUET/CKRUET)",
                    };
                  if (
                    joined.includes("বিশ্ববিদ্যালয়") ||
                    joined.includes("ভর্তি পরীক্ষা") ||
                    /varsity|university|admission/i.test(joined)
                  ) {
                    const subTrack =
                      uniq.find(
                        (x) => !/^ভর্তি পরীক্ষা\s*\(Admission\)$/i.test(x),
                      ) || "ভর্তি পরীক্ষা — বিশ্ববিদ্যালয়";
                    return {
                      order: 8,
                      group: "ভর্তি পরীক্ষা — বিশ্ববিদ্যালয়",
                      badge: subTrack,
                    };
                  }
                  if (
                    /bcs|bank|ntrca|primary|job|\u09AC\u09BF\u09B8\u09BF\u098F\u09B8|\u09AC\u09CD\u09AF\u09BE\u0982\u0995|\u09A8\u09BF\u09AC\u09A8\u09CD\u09A7\u09A8|\u09AA\u09CD\u09B0\u09BE\u0987\u09AE\u09BE\u09B0\u09BF/i.test(
                      joined,
                    )
                  )
                    return {
                      order: 9,
                      group: "চাকরি প্রস্তুতি (BCS / Bank / NTRCA / Primary)",
                      badge: joined,
                    };
                  return { order: 10, group: joined, badge: joined };
                };

                const sortedBooks = [...subjects]
                  .map((s) => ({ s, meta: classifyBook(s) }))
                  .sort((a, b) => {
                    if (a.meta.order !== b.meta.order)
                      return a.meta.order - b.meta.order;
                    const bCmp = a.meta.badge.localeCompare(b.meta.badge, "bn");
                    if (bCmp !== 0) return bCmp;
                    return String(a.s.title || a.s.name || "").localeCompare(
                      String(b.s.title || b.s.name || ""),
                      "bn",
                    );
                  });

                const sectionsMap = [];
                sortedBooks.forEach((item) => {
                  const last = sectionsMap[sectionsMap.length - 1];
                  if (last && last.group === item.meta.group)
                    last.items.push(item);
                  else
                    sectionsMap.push({ group: item.meta.group, items: [item] });
                });

                return sectionsMap.map((sec) => (
                  <div key={sec.group} className="space-y-2.5">
                    <div className="flex items-center justify-between rounded-xl bg-indigo-950 px-4 py-2 text-xs font-extrabold tracking-wide text-white">
                      <span>{sec.group}</span>
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[11px]">
                        {sec.items.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                      {sec.items.map(({ s, meta }) => (
                        <div
                          key={s.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 hover:border-indigo-300 hover:bg-indigo-50/40"
                        >
                          <div>
                            <div className="text-xs font-extrabold text-slate-900">
                              {s.title || s.name}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-500">
                              {meta.badge} &bull; Chapters:{" "}
                              {
                                quizBanks.filter((q) => q.subjectId === s.id)
                                  .length
                              }
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                window.open(
                                  "/medhaseris-guide?subjectId=" +
                                    s.id +
                                    "&title=" +
                                    encodeURIComponent(
                                      s.title || s.name || "",
                                    ) +
                                    "&adminPreview=1",
                                  "_blank",
                                )
                              }
                              className="btn btn-xs rounded-lg border-slate-300 bg-white font-bold text-slate-800 hover:bg-slate-800 hover:text-white"
                            >
                              &#128065; Book Preview
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                window.open(
                                  "/medhaseris-guide?subjectId=" +
                                    s.id +
                                    "&title=" +
                                    encodeURIComponent(
                                      s.title || s.name || "",
                                    ) +
                                    "&adminPreview=1&autoPrint=chapter",
                                  "_blank",
                                )
                              }
                              className="btn btn-xs rounded-lg border-emerald-600 bg-emerald-600 font-bold text-white hover:bg-emerald-700"
                            >
                              &#128229; অধ্যায় PDF
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                window.open(
                                  "/medhaseris-guide?subjectId=" +
                                    s.id +
                                    "&title=" +
                                    encodeURIComponent(
                                      s.title || s.name || "",
                                    ) +
                                    "&adminPreview=1&autoPrint=full",
                                  "_blank",
                                )
                              }
                              className="btn btn-xs rounded-lg border-indigo-700 bg-indigo-700 font-bold text-white hover:bg-indigo-800"
                            >
                              &#128218; সম্পূর্ণ বই PDF
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ));
              })()}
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
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleBlockUser(st.id, st.isBlocked)
                                }
                                className="btn btn-xs btn-outline font-semibold"
                              >
                                {st.isBlocked ? "Unblock" : "Block"}
                              </button>
                              <button
                                type="button"
                                disabled={busyAction === "delUser_" + st.id}
                                onClick={() => handleDeleteUserAccount(st)}
                                className="btn btn-xs btn-error font-semibold text-white"
                              >
                                {busyAction === "delUser_" + st.id
                                  ? "..."
                                  : "🗑 Delete"}
                              </button>
                            </div>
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
