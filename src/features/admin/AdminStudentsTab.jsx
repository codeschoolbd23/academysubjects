import {
  DEFAULT_HUMAN_AVATAR,
  OFFLINE_HUMAN_AVATAR,
} from "../../utils/avatarHelper";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  collection,
  doc,
  deleteDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../firebase";
import { CLASS_OPTIONS } from "../../utils/classes";

export default function AdminStudentsTab({
  students,
  results,
  subjects,
  onViewStudentResult,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [accessClassFilter, setAccessClassFilter] = useState("auto");
  const [accessSubSearch, setAccessSubSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [modalClasses, setModalClasses] = useState([]);
  const [modalAdmissions, setModalAdmissions] = useState([]);
  const [modalJobs, setModalJobs] = useState([]);

  // শিক্ষার্থী এডিট মোডালের স্টেট
  const [editingStudent, setEditingStudent] = useState(null);
  const [editStName, setEditStName] = useState("");
  const [editStClass, setEditStClass] = useState("");
  const [editStRoll, setEditStRoll] = useState("");
  const [editStInstitution, setEditStInstitution] = useState("");
  const [editStPhone, setEditStPhone] = useState("");

  // বিষয় অ্যাক্সেস মোডালের স্টেট
  const [accessStudent, setAccessStudent] = useState(null);
  const [tempAllowedSubjects, setTempAllowedSubjects] = useState([]);
  const [savingAccess, setSavingAccess] = useState(false);

  const [mergingProfiles, setMergingProfiles] = useState(false);

  const handleMergeDuplicateProfiles = async () => {
    const groups = [];
    const visited = new Set();

    const norm = (val) =>
      String(val || "")
        .trim()
        .toLowerCase();
    const normPhone = (val) =>
      String(val || "")
        .replace(/\D/g, "")
        .slice(-11);

    for (let i = 0; i < students.length; i++) {
      const s1 = students[i];
      if (visited.has(s1.id)) continue;

      const group = [s1];
      visited.add(s1.id);

      const e1 = norm(s1.email);
      const p1 = normPhone(s1.phone);
      const n1 = norm(s1.name || s1.fullName || s1.displayName);

      for (let j = i + 1; j < students.length; j++) {
        const s2 = students[j];
        if (visited.has(s2.id)) continue;

        const e2 = norm(s2.email);
        const p2 = normPhone(s2.phone);
        const n2 = norm(s2.name || s2.fullName || s2.displayName);

        const sameEmail = e1 && e2 && e1 === e2;
        const samePhone = p1.length >= 10 && p2.length >= 10 && p1 === p2;
        const sameName = n1 && n2 && n1 === n2 && n1 !== "নাম দেওয়া হয়নি";

        if (sameEmail || samePhone || sameName) {
          group.push(s2);
          visited.add(s2.id);
        }
      }

      if (group.length > 1) {
        groups.push(group);
      }
    }

    if (groups.length === 0) {
      alert("ডাটাবেসে কোনো ডুপ্লিকেট শিক্ষার্থী প্রোফাইল পাওয়া যায়নি!");
      return;
    }

    const totalDuplicates = groups.reduce((acc, g) => acc + (g.length - 1), 0);
    if (
      !window.confirm(
        `মোট ${groups.length} জন শিক্ষার্থীর ${totalDuplicates}টি ডুপ্লিকেট প্রোফাইল পাওয়া গেছে।\nএগুলো মার্জ করে ১টি প্রোফাইলে রূপান্তর ও বাড়তি প্রোফাইল মুছে ফেলতে চান?`,
      )
    ) {
      return;
    }

    setMergingProfiles(true);
    try {
      for (const grp of groups) {
        grp.sort((a, b) => {
          const scoreA =
            (a.email ? 4 : 0) +
            (a.studentClass ? 2 : 0) +
            (Array.isArray(a.allowedSubjects) ? a.allowedSubjects.length : 0);
          const scoreB =
            (b.email ? 4 : 0) +
            (b.studentClass ? 2 : 0) +
            (Array.isArray(b.allowedSubjects) ? b.allowedSubjects.length : 0);
          return scoreB - scoreA;
        });

        const primary = grp[0];
        const duplicates = grp.slice(1);

        let mergedAllowed = Array.isArray(primary.allowedSubjects)
          ? [...primary.allowedSubjects]
          : [];
        let mergedName =
          primary.name || primary.fullName || primary.displayName || "";
        let mergedEmail = primary.email || "";
        let mergedPhone = primary.phone || "";
        let mergedClass = primary.studentClass || "";
        let mergedRoll = primary.rollNumber || primary.roll || "";
        let mergedInstitution = primary.institution || "";
        let mergedApproved = Boolean(primary.isApproved);

        for (const dup of duplicates) {
          if (Array.isArray(dup.allowedSubjects)) {
            mergedAllowed = Array.from(
              new Set([...mergedAllowed, ...dup.allowedSubjects]),
            );
          }
          if (!mergedName)
            mergedName = dup.name || dup.fullName || dup.displayName || "";
          if (!mergedEmail && dup.email) mergedEmail = dup.email;
          if (!mergedPhone && dup.phone) mergedPhone = dup.phone;
          if (!mergedClass && dup.studentClass) mergedClass = dup.studentClass;
          if (!mergedRoll) mergedRoll = dup.rollNumber || dup.roll || "";
          if (!mergedInstitution && dup.institution)
            mergedInstitution = dup.institution;
          if (dup.isApproved) mergedApproved = true;

          // ডুপ্লিকেট আইডির রেজাল্টগুলো মূল প্রোফাইলে নেওয়ার চেষ্টা (পারমিশন থাকলে)
          const dupResults = results.filter((r) => r.userId === dup.id);
          for (const rItem of dupResults) {
            try {
              await updateDoc(doc(db, "results", rItem.id), {
                userId: primary.id,
              });
            } catch (resErr) {
              console.warn("Result transfer skipped:", resErr.message);
            }
          }

          await deleteDoc(doc(db, "users", dup.id));
        }

        await updateDoc(doc(db, "users", primary.id), {
          name: mergedName,
          fullName: mergedName,
          email: mergedEmail,
          phone: mergedPhone,
          studentClass: mergedClass,
          rollNumber: mergedRoll,
          roll: mergedRoll,
          institution: mergedInstitution,
          allowedSubjects: mergedAllowed,
          isApproved: mergedApproved,
          updatedAt: serverTimestamp(),
        });
      }
      alert(
        `সফলভাবে ${totalDuplicates}টি ডুপ্লিকেট প্রোফাইল মার্জ করে ${groups.length}টি মূল প্রোফাইলে একত্রিত করা হয়েছে!`,
      );
    } catch (err) {
      console.error("Merge error:", err);
      alert("প্রোফাইল মার্জ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setMergingProfiles(false);
    }
  };

  const getFilteredAccessSubjects = (allSubsList, activeSt) => {
    const safeList = Array.isArray(allSubsList) ? allSubsList : [];
    const uniqueCats = Array.from(
      new Set(
        safeList
          .flatMap((s) =>
            Array.isArray(s.targetClasses)
              ? s.targetClasses
              : s.targetClass
                ? [s.targetClass]
                : [],
          )
          .map((x) => String(x || "").trim())
          .filter((x) => x && x.toLowerCase() !== "all"),
      ),
    );

    const hasCheckboxSelection =
      modalClasses.length > 0 ||
      modalAdmissions.length > 0 ||
      modalJobs.length > 0;

    if (hasCheckboxSelection) {
      const qText = String(accessSubSearch || "")
        .trim()
        .toLowerCase();
      const classNumMap = {
        "class-1": ["class 1", "class-1", "১ম", "প্রথম"],
        "class-2": ["class 2", "class-2", "২য়", "দ্বিতীয়"],
        "class-3": ["class 3", "class-3", "৩য়", "তৃতীয়"],
        "class-4": ["class 4", "class-4", "৪র্থ", "চতুর্থ"],
        "class-5": ["class 5", "class-5", "৫ম", "পঞ্চম"],
        "class-6": ["class 6", "class-6", "৬ষ্ঠ", "ষষ্ঠ"],
        "class-7": ["class 7", "class-7", "৭ম", "সপ্তম"],
        "class-8": ["class 8", "class-8", "৮ম", "অষ্টম"],
        "class-9": ["class 9", "class-9", "৯ম", "নবম"],
        "class-10": ["class 10", "class-10", "১০ম", "দশম"],
        "class-11": ["class 11", "class-11", "১১শ", "একাদশ"],
        "class-12": ["class 12", "class-12", "১২শ", "দ্বাদশ"],
      };

      const matched = safeList.filter((s) => {
        if (
          qText &&
          !String(s.title || "")
            .toLowerCase()
            .includes(qText)
        )
          return false;
        const cls = (
          Array.isArray(s.targetClasses)
            ? s.targetClasses.join(" ")
            : String(s.targetClass || "")
        ).toLowerCase();

        const matchClass = modalClasses.some((cid) => {
          const target = String(cid || "").toLowerCase();
          if (cls.includes(target)) return true;
          if (
            target.startsWith("নবম-দশম") &&
            cls.includes("নবম-দশম (সকল বিভাগ)")
          )
            return true;
          if (
            target.startsWith("একাদশ-দ্বাদশ") &&
            cls.includes("একাদশ-দ্বাদশ (সকল বিভাগ)")
          )
            return true;
          return false;
        });
        const matchAdm = modalAdmissions.some((aid) => {
          if (aid === "university")
            return (
              cls.includes("university") ||
              cls.includes("বিশ্ববিদ্যালয়") ||
              cls.includes("ইউনিট") ||
              cls.includes("gst")
            );
          if (aid === "engineering")
            return (
              cls.includes("engineering") ||
              cls.includes("ইঞ্জিনিয়ারিং") ||
              cls.includes("buet")
            );
          if (aid === "medical")
            return cls.includes("medical") || cls.includes("মেডিকেল");
          return false;
        });
        const matchJob = modalJobs.some((jid) => {
          if (jid === "bcs")
            return cls.includes("bcs") || cls.includes("বিসিএস");
          if (jid === "bank")
            return cls.includes("bank") || cls.includes("ব্যাংক");
          if (jid === "ntrca")
            return cls.includes("ntrca") || cls.includes("নিবন্ধন");
          if (jid === "primary")
            return cls.includes("primary") || cls.includes("প্রাইমারি");
          if (jid === "other-job")
            return (
              cls.includes("job") ||
              cls.includes("সরকারি") ||
              cls.includes("চাকরি")
            );
          return false;
        });
        return matchClass || matchAdm || matchJob;
      });
      return { uniqueCats, effectiveFilter: "multi", filtered: matched };
    }

    const effectiveFilter =
      accessClassFilter === "auto"
        ? activeSt?.studentClass || "all"
        : accessClassFilter;

    const filtered = safeList.filter((sub) => {
      const targets = Array.isArray(sub.targetClasses)
        ? sub.targetClasses
        : [sub.targetClass || ""];
      const matchesClass =
        effectiveFilter === "all" ||
        targets.some((t) => {
          const tl = String(t || "")
            .trim()
            .toLowerCase();
          const fl = String(effectiveFilter || "")
            .trim()
            .toLowerCase();
          return (
            tl === "all" || tl === fl || tl.includes(fl) || fl.includes(tl)
          );
        });

      const matchesSearch =
        !accessSubSearch.trim() ||
        String(sub.title || "")
          .toLowerCase()
          .includes(accessSubSearch.trim().toLowerCase());

      return matchesClass && matchesSearch;
    });

    return { uniqueCats, effectiveFilter, filtered };
  };

  const handleOpenSubjectAccess = (studentObj) => {
    setAccessStudent(studentObj);
    if (studentObj) {
      const sp = studentObj.sectionPermissions || {};
      setModalClasses(
        Array.isArray(sp.allowedClasses) ? sp.allowedClasses : [],
      );
      setModalAdmissions(
        Array.isArray(sp.allowedAdmissionTracks)
          ? sp.allowedAdmissionTracks
          : [],
      );
      setModalJobs(
        Array.isArray(sp.allowedJobSectors) ? sp.allowedJobSectors : [],
      );
    }
    setAccessClassFilter(
      studentObj?.studentClass ? studentObj.studentClass : "all",
    );
    setAccessSubSearch("");
    setTempAllowedSubjects(
      Array.isArray(studentObj.allowedSubjects)
        ? studentObj.allowedSubjects
        : [],
    );
  };

  const toggleStudentSubjectAccess = (subjectId) => {
    setTempAllowedSubjects((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId],
    );
  };

  const handleSaveSubjectAccess = async () => {
    if (!accessStudent?.id) return;
    setSavingAccess(true);
    try {
      await updateDoc(doc(db, "users", accessStudent.id), {
        isApproved: true,
        allowedSubjects: tempAllowedSubjects,
        sectionPermissions: {
          ...(accessStudent?.sectionPermissions || {}),
          allowedClasses: modalClasses,
          allowedAdmissionTracks: modalAdmissions,
          allowedJobSectors: modalJobs,
          student: modalClasses.length > 0,
          admission: modalAdmissions.length > 0,
          job: modalJobs.length > 0,
        },
        updatedAt: serverTimestamp(),
      });
      alert(
        `"${accessStudent.name || "শিক্ষার্থী"}"-এর বিষয় অ্যাক্সেস আপডেট হয়েছে!`,
      );
      setAccessStudent(null);

      setAccessSubSearch("");
    } catch (err) {
      alert("অ্যাক্সেস সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSavingAccess(false);
    }
  };

  const handleOpenEditStudent = (st) => {
    setEditingStudent(st);
    setEditStName(st.name || st.fullName || st.displayName || "");
    setEditStClass(st.studentClass || "");
    setEditStRoll(st.rollNumber || st.roll || "");
    setEditStInstitution(st.institution || "");
    setEditStPhone(st.phone || "");
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    if (!editingStudent || !editStName.trim()) return;
    setIsSaving(true);
    try {
      const updatedPayload = {
        name: editStName.trim(),
        fullName: editStName.trim(),
        studentClass: editStClass.trim(),
        ...(editStClass.trim() !== (editingStudent?.studentClass || "").trim()
          ? { allowedSubjects: [] }
          : {}),
        rollNumber: editStRoll.trim(),
        roll: editStRoll.trim(),
        institution: editStInstitution.trim(),
        phone: editStPhone.trim(),
        updatedAt: serverTimestamp(),
      };

      await updateDoc(doc(db, "users", editingStudent.id), updatedPayload);

      if (editingStudent.uid && editingStudent.uid !== editingStudent.id) {
        await updateDoc(
          doc(db, "users", editingStudent.uid),
          updatedPayload,
        ).catch(() => {});
      }

      setEditingStudent(null);
      alert("শিক্ষার্থীর তথ্য সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      alert("শিক্ষার্থীর তথ্য আপডেট করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteStudent = async (studentId, studentName) => {
    if (
      !window.confirm(
        `আপনি কি "${studentName}"-এর প্রোফাইল তথ্য এবং তার সব পরীক্ষার ফলাফল মুছে ফেলতে চান?`,
      )
    )
      return;

    try {
      const resSnap = await getDocs(
        query(collection(db, "results"), where("userId", "==", studentId)),
      );
      const batch = writeBatch(db);
      resSnap.forEach((rDoc) => batch.delete(rDoc.ref));
      batch.delete(doc(db, "users", studentId));
      await batch.commit();
      alert(`"${studentName}"-এর প্রোফাইল সফলভাবে মুছে ফেলা হয়েছে।`);
    } catch (err) {
      alert("শিক্ষার্থীর তথ্য মুছে ফেলতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const filteredStudents = students.filter((st) => {
    const q = studentSearch.toLowerCase();

    return (
      (st.fullName || "").toLowerCase().includes(q) ||
      (st.name || "").toLowerCase().includes(q) ||
      (st.email || "").toLowerCase().includes(q) ||
      (st.institution || "").toLowerCase().includes(q) ||
      (st.studentClass || "").toLowerCase().includes(q) ||
      (st.rollNumber || "").toLowerCase().includes(q)
    );
  });

  return (
    <>
      <div className="bg-base-100 border-primary/15 overflow-hidden rounded-2xl border-2 text-left shadow-sm">
        <div className="flex h-1.5 w-full bg-transparent">
          <div className="flex-1 bg-transparent" />
          <div className="flex-1 bg-transparent" />
          <div className="flex-1 bg-transparent" />
        </div>

        <div className="space-y-2 bg-transparent p-2 p-2.5">
          <div className="flex flex-col justify-between gap-2 bg-transparent pb-4 md:flex-row md:items-center">
            <div className="flex items-center gap-1.5 bg-transparent">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-transparent shadow-xs">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="h-5 w-5"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 bg-transparent">
                  <h2 className="text-lg text-xl font-black">
                    নিবন্ধিত শিক্ষার্থী তালিকা
                  </h2>
                  <span className="rounded-full px-2.5 py-0.5 text-xs font-black">
                    {filteredStudents.length} জন
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium">
                  সকল শিক্ষার্থীর প্রোফাইল তথ্য, শ্রেণি, রোল ও অংশগ্রহণকৃত কুইজের
                  সারসংক্ষেপ
                </p>
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 bg-transparent md:w-auto">
              <button
                type="button"
                disabled={mergingProfiles}
                onClick={handleMergeDuplicateProfiles}
                className="btn btn-xs btn-outline btn-primary cursor-pointer rounded-lg rounded-xl border px-3.5 py-2 text-xs font-black font-extrabold whitespace-nowrap shadow-xs transition transition-all duration-200 disabled:opacity-50"
              >
                {mergingProfiles ? "মার্জ হচ্ছে..." : "🔗 ডুপ্লিকেট প্রোফাইল মার্জ"}
              </button>

              <div className="relative flex-1 bg-transparent md:w-72">
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="🔍 নাম, ইমেইল, রোল বা প্রতিষ্ঠান খুঁজুন..."
                  className="w-full rounded-xl border-2 px-3.5 py-2 text-sm text-xs font-bold transition focus:outline-none"
                />
              </div>
            </div>
          </div>
          {filteredStudents.length === 0 ? (
            <div className="bg-base-100 border-primary/15 rounded-2xl rounded-xl border-2 border-dashed p-2.5 text-center shadow-sm">
              <p className="text-sm font-bold">
                কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।
              </p>
            </div>
          ) : (
            <>
              {/* মোবাইল স্ক্রিন কার্ড ভিউ (md-এর নিচে — ডানদিকে কাটবে না) */}
              <div className="space-y-1.5 bg-transparent md:hidden">
                {filteredStudents.map((st, idx) => {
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
                        (r.userPhone === st.phone || r.userEmail === st.phone)),
                  ).length;

                  return (
                    <div
                      key={st.id}
                      className="bg-base-100 border-primary/15 space-y-2.5 rounded-2xl border-2 border-l-4 border-l-[#000080] p-3.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2 bg-transparent">
                        <div className="flex min-w-0 items-center gap-2.5 bg-transparent">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-transparent">
                            <img
                              src={
                                st.photoURL ||
                                st.avatar ||
                                st.profileImage ||
                                DEFAULT_HUMAN_AVATAR
                              }
                              alt={studentDisplayName}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                              }}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 bg-transparent">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-sm font-black">
                                {studentDisplayName}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateDoc(doc(db, "users", st.id), {
                                    isApproved: !(
                                      st.isApproved === true ||
                                      st.approved === true ||
                                      st.status === "approved"
                                    ),
                                  });
                                }}
                                style={{
                                  backgroundColor:
                                    st.isApproved === true ||
                                    st.approved === true ||
                                    st.status === "approved"
                                      ? "#16a34a"
                                      : "#dc2626",
                                  color: "#ffffff",
                                  WebkitTextFillColor: "#ffffff",
                                }}
                                className={`shrink-0 !rounded-full px-2.5 py-0.5 text-[10px] font-black ${st.isApproved === true || st.approved === true || st.status === "approved" ? "approval-pill-green" : "approval-pill-red"}`}
                              >
                                {st.isApproved === true ||
                                st.approved === true ||
                                st.status === "approved"
                                  ? "✓ অনুমোদিত"
                                  : "✕ অনুমোদন নেই"}
                              </button>
                            </div>
                            <span className="block text-[10px] font-bold">
                              ID #{idx + 1} • 📝 {attemptCount}টি কুইজ
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 bg-transparent text-[11px]">
                        <span className="border px-2 py-0.5 font-extrabold">
                          {st.studentClass || "শ্রেণি নেই"}
                        </span>
                        {studentRoll && (
                          <span className="border px-2 py-0.5 font-black">
                            রোল: {studentRoll}
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5 bg-transparent text-xs break-all">
                        {st.email && <div>✉️ {st.email}</div>}
                        {st.phone && (
                          <div className="bg-transparent font-bold">
                            📞 {st.phone}
                          </div>
                        )}
                        {st.institution && <div>🏛️ {st.institution}</div>}
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 bg-transparent pt-2">
                        <button
                          type="button"
                          onClick={() => handleOpenSubjectAccess(st)}
                          className="border px-2 py-1.5 text-[11px] font-black"
                        >
                          🔐 অ্যাক্সেস
                          {Array.isArray(st.allowedSubjects) &&
                          st.allowedSubjects.length > 0
                            ? ` (${st.allowedSubjects.length})`
                            : ""}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditStudent(st)}
                          className="border px-2 py-1.5 text-[11px] font-black"
                        >
                          ✎ এডিট
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteStudent(st.id, studentDisplayName)
                          }
                          className="btn btn-xs btn-error delete-btn-red rounded-lg border px-2 py-1.5 text-[11px] font-black text-white"
                        >
                          ✕ ডিলিট
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* ডেস্কটপ স্ক্রিন টেবিল ভিউ (md+) — কমপ্যাক্ট স্পেসিং, Blue-Red-Green ও Rounded-None */}
              <div className="bg-base-100 border-primary/15 hidden overflow-x-auto rounded-2xl rounded-none border-2 shadow-md shadow-sm md:block">
                <div className="flex h-1 w-full bg-transparent">
                  <div className="flex-1 bg-transparent" />
                  <div className="flex-1 bg-transparent" />
                  <div className="flex-1 bg-transparent" />
                </div>

                <table className="w-full border-collapse bg-transparent text-left text-xs">
                  <thead>
                    <tr className="bg-transparent text-[11px] font-black tracking-wide uppercase">
                      <th className="bg-transparent px-2.5 py-2.5">
                        শিক্ষার্থীর পরিচয়
                      </th>
                      <th className="bg-transparent px-2 py-2.5">যোগাযোগ</th>
                      <th className="bg-transparent px-2 py-2.5">
                        শ্রেণি ও রোল
                      </th>
                      <th className="bg-transparent px-2 py-2.5">প্রতিষ্ঠান</th>
                      <th className="bg-transparent px-2 py-2.5 text-center">
                        ফলাফল
                      </th>
                      <th className="bg-transparent px-2.5 py-2.5 text-right">
                        অ্যাকশন
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-transparent">
                    {filteredStudents.map((st, idx) => {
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
                        <tr
                          key={st.id}
                          className="group border-l-3 border-l-red-600 border-l-transparent bg-transparent transition-colors"
                        >
                          {/* ১. পরিচয় */}
                          <td className="bg-transparent px-2.5 py-2">
                            <div className="flex min-w-0 items-center gap-2 bg-transparent">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-transparent">
                                <img
                                  src={
                                    st.photoURL ||
                                    st.avatar ||
                                    st.profileImage ||
                                    DEFAULT_HUMAN_AVATAR
                                  }
                                  alt={studentDisplayName}
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                                  }}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="max-w-[240px] min-w-0 bg-transparent">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="truncate text-xs font-black">
                                    {studentDisplayName}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      updateDoc(doc(db, "users", st.id), {
                                        isApproved: !(
                                          st.isApproved === true ||
                                          st.approved === true ||
                                          st.status === "approved"
                                        ),
                                      });
                                    }}
                                    style={{
                                      backgroundColor:
                                        st.isApproved === true ||
                                        st.approved === true ||
                                        st.status === "approved"
                                          ? "#16a34a"
                                          : "#dc2626",
                                      color: "#ffffff",
                                      WebkitTextFillColor: "#ffffff",
                                    }}
                                    className={`shrink-0 !rounded-full px-2.5 py-0.5 text-[10px] font-black ${st.isApproved === true || st.approved === true || st.status === "approved" ? "approval-pill-green" : "approval-pill-red"}`}
                                  >
                                    {st.isApproved === true ||
                                    st.approved === true ||
                                    st.status === "approved"
                                      ? "✓ অনুমোদিত"
                                      : "✕ অনুমোদন নেই"}
                                  </button>
                                </div>
                                <span className="block text-[9px] leading-tight font-extrabold">
                                  ID #{idx + 1}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* ২. যোগাযোগ */}
                          <td className="max-w-[155px] bg-transparent px-2 py-2 text-[11px]">
                            {st.email ? (
                              <div className="truncate bg-transparent font-semibold">
                                ✉️ {st.email}
                              </div>
                            ) : !st.phone ? (
                              <div className="bg-transparent">—</div>
                            ) : null}
                            {st.phone && (
                              <div className="bg-transparent font-black whitespace-nowrap">
                                📞 {st.phone}
                              </div>
                            )}
                          </td>

                          {/* ৩. শ্রেণি ও রোল */}
                          <td className="bg-transparent px-2 py-2">
                            <div className="flex flex-wrap items-center gap-1 bg-transparent">
                              <span className="rounded-none border px-1.5 py-0.5 text-[10px] font-black whitespace-nowrap">
                                {st.studentClass || "শ্রেণি নেই"}
                              </span>
                              {studentRoll && (
                                <span className="rounded-none border px-1.5 py-0.5 text-[10px] font-black whitespace-nowrap">
                                  রোল: {studentRoll}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* ৪. প্রতিষ্ঠান */}
                          <td className="max-w-[140px] bg-transparent px-2 py-2 text-[11px] font-bold">
                            {st.institution ? (
                              <span
                                className="block truncate"
                                title={st.institution}
                              >
                                🏛️ {st.institution}
                              </span>
                            ) : (
                              <span className="">—</span>
                            )}
                          </td>

                          {/* ৫. কুইজ অংশগ্রহণ */}
                          <td className="bg-transparent px-2 py-2 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/admin/results?student=${encodeURIComponent(st?.displayName || st?.fullName || st?.name || studentDisplayName || "")}&uid=${encodeURIComponent(st?.email || st?.phone || st?.mobile || st?.uid || st?.id || "")}`,
                                )
                              }
                              title="এই শিক্ষার্থীর ফলাফল দেখুন"
                              className={`inline-flex scale-105 cursor-pointer items-center gap-1 rounded-none border px-2 py-0.5 text-[11px] font-black underline decoration-dotted brightness-110 transition ${
                                attemptCount > 0 ? " " : " "
                              }`}
                            >
                              📝 {attemptCount}টি
                            </button>
                          </td>

                          {/* ৬. অ্যাকশন বাটনসমূহ */}
                          <td className="bg-transparent px-2.5 py-2 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1 bg-transparent">
                              <button
                                type="button"
                                onClick={() => handleOpenSubjectAccess(st)}
                                className="inline-flex items-center gap-1 rounded-none px-2 py-1 text-[11px] font-black transition"
                              >
                                <span>🔐</span>
                                <span>
                                  অ্যাক্সেস
                                  {Array.isArray(st.allowedSubjects) &&
                                  st.allowedSubjects.length > 0
                                    ? ` (${st.allowedSubjects.length})`
                                    : ""}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEditStudent(st)}
                                className="inline-flex items-center gap-1 rounded-none px-2 py-1 text-[11px] font-black transition"
                              >
                                <span>✎</span>
                                <span>এডিট</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteStudent(st.id, studentDisplayName)
                                }
                                className="btn btn-xs btn-error delete-btn-red inline-flex items-center gap-1 rounded-lg rounded-none px-2 py-1 text-[11px] font-black text-white transition"
                              >
                                <span>✕</span>
                                <span>ডিলিট</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
      {/* MODAL: শিক্ষার্থীর তথ্য এডিট (Red - Blue - Yellow Smart Look) */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-2 p-3 text-left backdrop-blur-xs">
          <div className="bg-base-100 border-primary/15 w-full max-w-4xl overflow-hidden rounded-2xl rounded-none border-2 shadow-2xl shadow-sm">
            {/* উপরের ত্রি-রঙা স্ট্রাইপ (Blue - Red - Yellow) */}
            <div className="flex h-1.5 w-full bg-transparent">
              <div className="flex-1 bg-transparent" />
              <div className="flex-1 bg-transparent" />
              <div className="flex-1 bg-transparent" />
            </div>

            {/* মোডাল হেডার */}
            <div className="flex items-center justify-between bg-transparent px-2.5 py-2">
              <div className="min-w-0 bg-transparent">
                <span className="inline-block max-w-full truncate px-2 py-0.5 text-[10px] font-black tracking-wider uppercase">
                  {editingStudent.email ||
                    editingStudent.phone ||
                    "শিক্ষার্থী প্রোফাইল"}
                </span>
                <h3 className="mt-1 text-base text-lg leading-tight font-black">
                  ✎ শিক্ষার্থীর তথ্য এডিট করুন
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center border text-xs font-black transition"
              >
                ✕
              </button>
            </div>

            {/* এডিট ফর্ম */}
            <form onSubmit={handleUpdateStudent} className="space-y-2 p-2">
              <div>
                <label className="mb-1 block text-xs font-black">
                  পূর্ণ নাম <span className="">*</span>
                </label>
                <input
                  type="text"
                  value={editStName}
                  onChange={(e) => setEditStName(e.target.value)}
                  required
                  className="w-full rounded-none border-2 p-2.5 text-sm font-bold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 grid-cols-2 gap-1.5 bg-transparent">
                <div>
                  <label className="mb-1 block text-xs font-black">
                    শ্রেণি / বিভাগ
                  </label>
                  <select
                    value={editStClass}
                    onChange={(e) => setEditStClass(e.target.value)}
                    className="w-full rounded-none border-2 p-2.5 text-sm text-xs font-black focus:outline-none"
                  >
                    <option value="">শ্রেণি বা জব সেক্টর নির্বাচন করুন</option>
                    {CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                    {editStClass && !CLASS_OPTIONS.includes(editStClass) && (
                      <option value={editStClass}>{editStClass}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-black">
                    রোল নম্বর
                  </label>
                  <input
                    type="text"
                    value={editStRoll}
                    onChange={(e) => setEditStRoll(e.target.value)}
                    placeholder="যেমন: ১০৫"
                    className="w-full rounded-none border-2 p-2.5 text-sm font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-black">
                  শিক্ষা প্রতিষ্ঠান
                </label>
                <input
                  type="text"
                  value={editStInstitution}
                  onChange={(e) => setEditStInstitution(e.target.value)}
                  placeholder="কলেজ বা স্কুলের নাম"
                  className="w-full rounded-none border-2 p-2.5 text-sm font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-black">
                  মোবাইল নম্বর
                </label>
                <input
                  type="tel"
                  value={editStPhone}
                  onChange={(e) => setEditStPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full rounded-none border-2 p-2.5 text-sm font-bold focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 bg-transparent pt-3">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="rounded-none border px-2 py-2 text-sm text-xs font-black transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn btn-sm btn-primary rounded-xl border-0 px-2.5 py-2 font-black text-white shadow-sm shadow-xs transition transition-all duration-200"
                >
                  {isSaving ? "সেভ হচ্ছে..." : "💾 আপডেট সেভ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: বিষয় অ্যাক্সেস নিয়ন্ত্রণ */}
      {accessStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-3 text-left backdrop-blur-xs">
          <div className="bg-base-100 border-primary/15 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border-2 shadow-2xl shadow-sm">
            <div className="flex items-center justify-between bg-transparent px-2.5 py-2">
              <div>
                <h3 className="text-base font-black">
                  🔐 বিষয় অ্যাক্সেস নিয়ন্ত্রণ — {accessStudent.name || "শিক্ষার্থী"}
                </h3>
                <p className="mt-0.5 text-xs">
                  শ্রেণি/ট্র্যাক: {accessStudent.studentClass || "নির্ধারিত নয়"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAccessStudent(null)}
                className="px-2 text-sm font-black"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5 bg-transparent p-2">
              {/* MULTI_TRACK_MODAL_PANEL */}
              <div className="mb-3 space-y-2 rounded-xl border p-3">
                <div className="text-xs font-black">
                  ✨ একসাথে একাধিক Class, Admission ও Job সেকশন পারমিশন দিন:
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-bold">Class:</span>
                  {[
                    "প্রথম শ্রেণি",
                    "দ্বিতীয় শ্রেণি",
                    "তৃতীয় শ্রেণি",
                    "চতুর্থ শ্রেণি",
                    "পঞ্চম শ্রেণি",
                    "ষষ্ঠ শ্রেণি",
                    "সপ্তম শ্রেণি",
                    "অষ্টম শ্রেণি",
                    "নবম-দশম (বিজ্ঞান)",
                    "নবম-দশম (মানবিক)",
                    "নবম-দশম (ব্যবসায় শিক্ষা)",
                    "নবম-দশম (সকল বিভাগ)",
                    "একাদশ-দ্বাদশ (বিজ্ঞান)",
                    "একাদশ-দ্বাদশ (মানবিক)",
                    "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
                    "একাদশ-দ্বাদশ (সকল বিভাগ)",
                  ].map((cid) => (
                    <label
                      key={cid}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold"
                    >
                      <input
                        type="checkbox"
                        checked={modalClasses.includes(cid)}
                        onChange={() =>
                          setModalClasses((prev) =>
                            prev.includes(cid)
                              ? prev.filter((x) => x !== cid)
                              : [...prev, cid],
                          )
                        }
                      />
                      <span>{cid}</span>
                    </label>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-bold">Admission:</span>
                  {[
                    { id: "university", l: "University" },
                    { id: "engineering", l: "Engineering" },
                    { id: "medical", l: "Medical" },
                  ].map((a) => (
                    <label
                      key={a.id}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold"
                    >
                      <input
                        type="checkbox"
                        checked={modalAdmissions.includes(a.id)}
                        onChange={() =>
                          setModalAdmissions((prev) =>
                            prev.includes(a.id)
                              ? prev.filter((x) => x !== a.id)
                              : [...prev, a.id],
                          )
                        }
                      />
                      <span>{a.l}</span>
                    </label>
                  ))}
                  <span className="mr-1 ml-2 text-[11px] font-bold">Job:</span>
                  {[
                    { id: "bcs", l: "BCS" },
                    { id: "bank", l: "Bank" },
                    { id: "ntrca", l: "NTRCA" },
                    { id: "primary", l: "Primary" },
                    { id: "other-job", l: "Other" },
                  ].map((j) => (
                    <label
                      key={j.id}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold"
                    >
                      <input
                        type="checkbox"
                        checked={modalJobs.includes(j.id)}
                        onChange={() =>
                          setModalJobs((prev) =>
                            prev.includes(j.id)
                              ? prev.filter((x) => x !== j.id)
                              : [...prev, j.id],
                          )
                        }
                      />
                      <span>{j.l}</span>
                    </label>
                  ))}
                </div>
              </div>
              <p className="text-xs font-bold">
                নিচের যে যে বিষয়ে টিক দেবেন, এই শিক্ষার্থী শুধুমাত্র সেই বিষয়গুলোই
                দেখতে ও পরীক্ষা দিতে পারবে।
              </p>

              <div className="mt-1.5 grid grid-cols-1 gap-1.5 bg-transparent pt-3 text-left md:grid-cols-12">
                {/* বাম পাশে: Class / Job Section Sidebar */}
                <div className="space-y-1.5 rounded-xl border bg-transparent p-2.5 md:col-span-4">
                  <div className="bg-transparent pb-1.5 text-[11px] font-black">
                    📂 শ্রেণি / জব সেকশন
                  </div>
                  <div className="flex max-h-64 flex-col gap-1 overflow-y-auto bg-transparent pr-1">
                    {(() => {
                      const { uniqueCats, effectiveFilter } =
                        getFilteredAccessSubjects(subjects, accessStudent);
                      return (
                        <>
                          <button
                            type="button"
                            onClick={() => setAccessClassFilter("all")}
                            className={
                              "w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-[11px] font-black transition " +
                              (effectiveFilter === "all"
                                ? " border shadow-2xs"
                                : " ")
                            }
                          >
                            🌐 সব শ্রেণি ও জব ({subjects.length})
                          </button>
                          {uniqueCats.map((catName) => {
                            const isAct =
                              effectiveFilter.toLowerCase() ===
                              catName.toLowerCase();
                            return (
                              <button
                                key={catName}
                                type="button"
                                onClick={() => setAccessClassFilter(catName)}
                                className={
                                  "w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-[11px] font-black transition " +
                                  (isAct ? " shadow-2xs" : " ")
                                }
                              >
                                {isAct ? "▶ " : "• "}
                                {catName}
                              </button>
                            );
                          })}
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* ডান পাশে: সার্চ ও নির্বাচিত সেকশনের বিষয়সমূহ */}
                <div className="flex flex-col space-y-2 bg-transparent md:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-transparent">
                    <span className="text-[11px] font-black">
                      📚 নির্বাচিত সেকশনের বিষয়সমূহ (
                      {
                        getFilteredAccessSubjects(subjects, accessStudent)
                          .filtered.length
                      }
                      টি):
                    </span>
                    <input
                      type="text"
                      value={accessSubSearch}
                      onChange={(e) => setAccessSubSearch(e.target.value)}
                      placeholder="🔍 বিষয় খুঁজুন..."
                      className="w-48 w-full rounded-lg border px-2.5 py-1 text-[11px] font-bold focus:outline-none"
                    />
                  </div>
                  <div
                    style={{
                      backgroundColor: "#f8fafc",
                      border: "1.5px solid rgba(0, 0, 128, 0.16)",
                    }}
                    className="grid max-h-64 grid-cols-1 grid-cols-2 gap-2 overflow-y-auto rounded-xl p-3"
                  >
                    {getFilteredAccessSubjects(
                      subjects,
                      accessStudent,
                    ).filtered.map((sub) => {
                      const isChecked = tempAllowedSubjects.includes(sub.id);

                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() =>
                            setTempAllowedSubjects((prev) =>
                              prev.includes(sub.id)
                                ? prev.filter((id) => id !== sub.id)
                                : [...prev, sub.id],
                            )
                          }
                          style={{
                            background: isChecked
                              ? "linear-gradient(135deg, #000080 0%, #4338ca 100%)"
                              : "#ffffff",
                            color: isChecked ? "#ffffff" : "#000080",
                            WebkitTextFillColor: isChecked
                              ? "#ffffff"
                              : "#000080",
                            border: isChecked
                              ? "1.5px solid #facc15"
                              : "1.5px solid rgba(0, 0, 128, 0.2)",
                            boxShadow: "0 2px 8px px rgba(0, 0, 128, 0.12)",
                          }}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-black transition"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              style={{
                                backgroundColor: isChecked
                                  ? "#10b981"
                                  : "#ffffff",
                                border: isChecked
                                  ? "1.5px solid #ffffff"
                                  : "1.5px solid #000080",
                                color: "#ffffff",
                                WebkitTextFillColor: "#ffffff",
                              }}
                              className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-black"
                            >
                              {isChecked ? "✓" : ""}
                            </span>
                            <span
                              style={{
                                color: isChecked ? "#ffffff" : "#000080",
                                WebkitTextFillColor: isChecked
                                  ? "#ffffff"
                                  : "#000080",
                              }}
                              className="truncate font-extrabold"
                            >
                              {sub.title || sub.name}
                            </span>
                          </div>
                          {sub.targetClass && (
                            <span
                              style={{
                                backgroundColor: isChecked
                                  ? "rgba(255,255,255,0.2)"
                                  : "#eef2ff",
                                color: isChecked ? "#fde047" : "#4338ca",
                                WebkitTextFillColor: isChecked
                                  ? "#fde047"
                                  : "#4338ca",
                              }}
                              className="shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-bold"
                            >
                              {sub.targetClass}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 bg-transparent pt-2">
                <button
                  type="button"
                  onClick={() => setAccessStudent(null)}
                  className="rounded-xl px-2 py-2 text-xs font-bold"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  disabled={savingAccess}
                  onClick={handleSaveSubjectAccess}
                  className="btn btn-xs btn-outline btn-primary rounded-lg rounded-xl border px-2.5 py-2 text-xs font-black font-extrabold shadow-xs transition transition-all duration-200"
                >
                  {savingAccess ? "সেভ হচ্ছে..." : "💾 অ্যাক্সেস সেভ করুন"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
