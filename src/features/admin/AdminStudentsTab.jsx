import {
  DEFAULT_HUMAN_AVATAR,
  OFFLINE_HUMAN_AVATAR,
} from "../../utils/avatarHelper";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import {
  collection,
  doc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../firebase";
import { CLASS_OPTIONS } from "../../utils/classes";

function matchSubjectsForCourse(allSubjects, courseTitle, studentClass) {
  const raw = (
    courseTitle ? String(courseTitle) : String(studentClass || "")
  ).toLowerCase();
  const kws = new Set();
  if (courseTitle) kws.add(String(courseTitle).toLowerCase().trim());
  if (/ষষ্ঠ|class\s*6|\b6\b/.test(raw))
    ["ষষ্ঠ", "class 6"].forEach((k) => kws.add(k));
  if (/সপ্তম|class\s*7|\b7\b/.test(raw))
    ["সপ্তম", "class 7"].forEach((k) => kws.add(k));
  if (/অষ্টম|class\s*8|\b8\b|jsc/.test(raw))
    ["অষ্টম", "class 8", "jsc"].forEach((k) => kws.add(k));
  if (/নবম|দশম|ssc|class\s*9|class\s*10/.test(raw))
    ["নবম", "দশম", "ssc", "class 9", "class 10"].forEach((k) => kws.add(k));
  if (/একাদশ|দ্বাদশ|hsc|class\s*11|class\s*12/.test(raw))
    ["একাদশ", "দ্বাদশ", "hsc", "class 11", "class 12"].forEach((k) =>
      kws.add(k),
    );
  if (/medical|মেডিকেল/.test(raw))
    ["medical", "মেডিকেল", "admission"].forEach((k) => kws.add(k));
  if (/engineering|ইঞ্জিনিয়ারিং/.test(raw))
    ["engineering", "ইঞ্জিনিয়ারিং", "admission"].forEach((k) => kws.add(k));
  if (/university|বিশ্ববিদ্যালয়|gst/.test(raw))
    ["university", "বিশ্ববিদ্যালয়", "gst", "admission"].forEach((k) =>
      kws.add(k),
    );
  if (/bcs|বিসিএস/.test(raw))
    ["bcs", "বিসিএস", "job"].forEach((k) => kws.add(k));
  if (/bank|ব্যাংক/.test(raw))
    ["bank", "ব্যাংক", "job"].forEach((k) => kws.add(k));
  if (/ntrca|নিবন্ধন/.test(raw))
    ["ntrca", "নিবন্ধন", "job"].forEach((k) => kws.add(k));
  if (/primary|প্রাইমারি/.test(raw))
    ["primary", "প্রাইমারি", "job"].forEach((k) => kws.add(k));

  const kwArr = Array.from(kws);
  return allSubjects.filter((sub) => {
    const targetStr = (
      Array.isArray(sub.targetClasses)
        ? sub.targetClasses.join(" ")
        : String(sub.targetClass || "")
    ).toLowerCase();
    return (
      targetStr.includes("all") || kwArr.some((kw) => targetStr.includes(kw))
    );
  });
}

export default function AdminStudentsTab({
  students = [],
  results = [],
  subjects = [],
}) {
  const navigate = useNavigate();
  const [studentSearch, setStudentSearch] = useState("");
  const [hubFilter, setHubFilter] = useState("all");
  const [paymentRequests, setPaymentRequests] = useState([]);
  const [processingPayId, setProcessingPayId] = useState("");

  const [editingStudent, setEditingStudent] = useState(null);
  const [editStName, setEditStName] = useState("");
  const [editStClass, setEditStClass] = useState("");
  const [editStRoll, setEditStRoll] = useState("");
  const [editStInstitution, setEditStInstitution] = useState("");
  const [editStPhone, setEditStPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [accessStudent, setAccessStudent] = useState(null);
  const [accessClassFilter, setAccessClassFilter] = useState("auto");
  const [accessSubSearch, setAccessSubSearch] = useState("");
  const [modalClasses, setModalClasses] = useState([]);
  const [modalAdmissions, setModalAdmissions] = useState([]);
  const [modalJobs, setModalJobs] = useState([]);
  const [tempAllowedSubjects, setTempAllowedSubjects] = useState([]);
  const [modalIsPremium, setModalIsPremium] = useState(false);
  const [modalCourseTitle, setModalCourseTitle] = useState("");
  const [savingAccess, setSavingAccess] = useState(false);
  const [mergingProfiles, setMergingProfiles] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "paymentRequests"), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0),
      );
      setPaymentRequests(list);
    });
    return () => unsub();
  }, []);

  const getStudentPayments = (st) => {
    const stEmail = String(st.email || "").toLowerCase();
    return paymentRequests.filter(
      (r) =>
        (r.userId && r.userId === st.id) ||
        (stEmail && String(r.userEmail || "").toLowerCase() === stEmail),
    );
  };

  const pendingPaymentsList = useMemo(
    () => paymentRequests.filter((r) => r.status === "pending"),
    [paymentRequests],
  );

  const handleApprovePaymentRequest = async (req, targetSt) => {
    if (
      !window.confirm(
        `${req.studentName}-এর "${req.courseTitle}" (৳${req.amount}) পেমেন্ট Approve করে প্রিমিয়াম কোর্স ও সব বিষয়ের অ্যাক্সেস চালু করতে চান?`,
      )
    )
      return;

    setProcessingPayId(req.id);
    try {
      await updateDoc(doc(db, "paymentRequests", req.id), {
        status: "approved",
        approvedAt: serverTimestamp(),
      });

      const uid = targetSt?.id || req.userId;
      if (uid) {
        const matchedSubs = matchSubjectsForCourse(
          subjects,
          req.courseTitle,
          targetSt?.studentClass,
        );
        const existingAllowed = Array.isArray(targetSt?.allowedSubjects)
          ? targetSt.allowedSubjects
          : [];
        const mergedSubs = Array.from(
          new Set([...existingAllowed, ...matchedSubs.map((s) => s.id)]),
        );
        const existingCourses = Array.isArray(targetSt?.enrolledCourses)
          ? targetSt.enrolledCourses
          : [];
        const updatedCourses = Array.from(
          new Set([...existingCourses, req.courseTitle].filter(Boolean)),
        );

        await setDoc(
          doc(db, "users", uid),
          {
            isApproved: true,
            isPremium: true,
            premiumMember: true,
            membershipType: "PREMIUM MEMBER",
            paymentStatus: "approved",
            allowedSubjects: mergedSubs,
            approvedSubjects: mergedSubs,
            permittedSubjects: mergedSubs,
            enrolledCourses: updatedCourses,
            approvedCourseTitle: req.courseTitle || "",
            approvedAt: serverTimestamp(),
          },
          { merge: true },
        );

        setTempAllowedSubjects(mergedSubs);
        setModalIsPremium(true);
        if (req.courseTitle) setModalCourseTitle(req.courseTitle);
      }
      alert("✅ পেমেন্ট Approve ও কোর্স/বিষয় অ্যাক্সেস চালু হয়েছে!");
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setProcessingPayId("");
    }
  };

  const getStudentEnrolledCourses = (st) => {
    const fromUser = Array.isArray(st?.enrolledCourses)
      ? st.enrolledCourses
      : st?.approvedCourseTitle
        ? [st.approvedCourseTitle]
        : [];
    return Array.from(
      new Set(fromUser.map((x) => String(x || "").trim()).filter(Boolean)),
    );
  };

  const handleRevokeSingleCourse = async (st, courseTitleToRemove) => {
    if (
      !window.confirm(
        `"${st.name || "শিক্ষার্থী"}"-এর "${courseTitleToRemove}" কোর্সের অ্যাক্সেস বন্ধ (OFF) করতে চান?`,
      )
    )
      return;

    try {
      const currentCourses = getStudentEnrolledCourses(st);
      const remainingCourses = currentCourses.filter(
        (ct) =>
          ct.toLowerCase() !== String(courseTitleToRemove || "").toLowerCase(),
      );

      // ?? ??????? ???? ????????? ????????? ID ??? ??? allowedSubjects ????? ??? ?????
      const courseMatchedSubs = matchSubjectsForCourse(
        subjects,
        courseTitleToRemove,
        st.studentClass,
      );
      const removeSubIds = new Set(courseMatchedSubs.map((s) => s.id));
      const prevAllowed = Array.isArray(st.allowedSubjects)
        ? st.allowedSubjects
        : [];
      const updatedAllowed = prevAllowed.filter((id) => !removeSubIds.has(id));

      const stillHasCourses = remainingCourses.length > 0;
      const routeMeta = resolveCourseRouteAndPermissions(
        courseTitleToRemove,
        st.studentClass,
      );
      const prevSp = st.sectionPermissions || {};
      const updatedSp = { ...prevSp };

      if (routeMeta.permPatch?.allowedAdmissionTracks?.length) {
        const rmTracks = new Set(routeMeta.permPatch.allowedAdmissionTracks);
        updatedSp.allowedAdmissionTracks = (
          Array.isArray(prevSp.allowedAdmissionTracks)
            ? prevSp.allowedAdmissionTracks
            : []
        ).filter((t) => !rmTracks.has(t));
        if (updatedSp.allowedAdmissionTracks.length === 0)
          updatedSp.admission = false;
      }
      if (routeMeta.permPatch?.allowedJobSectors?.length) {
        const rmJobs = new Set(routeMeta.permPatch.allowedJobSectors);
        updatedSp.allowedJobSectors = (
          Array.isArray(prevSp.allowedJobSectors)
            ? prevSp.allowedJobSectors
            : []
        ).filter((j) => !rmJobs.has(j));
        if (updatedSp.allowedJobSectors.length === 0) updatedSp.job = false;
      }

      await updateDoc(doc(db, "users", st.id), {
        enrolledCourses: remainingCourses,
        approvedCourseTitle: remainingCourses[0] || "",
        isPremium: stillHasCourses,
        premiumMember: stillHasCourses,
        membershipType: stillHasCourses ? "PREMIUM MEMBER" : "GENERAL",
        allowedSubjects: updatedAllowed,
        approvedSubjects: updatedAllowed,
        permittedSubjects: updatedAllowed,
        sectionPermissions: updatedSp,
        updatedAt: serverTimestamp(),
      });
      try {
        const { getDocs, query, where } = await import("firebase/firestore");
        const linkedSnap = await getDocs(
          query(
            collection(db, "users"),
            where("primaryProfileUid", "==", accessStudent.id),
          ),
        );
        for (const lDoc of linkedSnap.docs) {
          await updateDoc(lDoc.ref, {
            isApproved: true,
            isPremium: modalIsPremium,
            premiumMember: modalIsPremium,
            membershipType: modalIsPremium ? "PREMIUM MEMBER" : "GENERAL",
            allowedSubjects: tempAllowedSubjects.filter((id) =>
              subjects.some((s) => s.id === id),
            ),
            updatedAt: serverTimestamp(),
          });
        }
      } catch {}

      // ????????? ???????? ??????? ?????? ????? revoked ????? ??? ???? ?????? ???-????? ?? ??
      const stPays = getStudentPayments(st);
      for (const p of stPays) {
        if (
          p.status === "approved" &&
          String(p.courseTitle || "").toLowerCase() ===
            String(courseTitleToRemove || "").toLowerCase()
        ) {
          await updateDoc(doc(db, "paymentRequests", p.id), {
            status: "revoked",
            revokedAt: serverTimestamp(),
          }).catch(() => {});
        }
      }

      if (accessStudent?.id === st.id) {
        setAccessStudent((prev) =>
          prev
            ? {
                ...prev,
                enrolledCourses: remainingCourses,
                approvedCourseTitle: remainingCourses[0] || "",
                isPremium: stillHasCourses,
                allowedSubjects: updatedAllowed,
                sectionPermissions: updatedSp,
              }
            : null,
        );
        setTempAllowedSubjects(updatedAllowed);
        setModalIsPremium(stillHasCourses);
      }

      alert(`✅ "${courseTitleToRemove}" কোর্সের অ্যাক্সেস বন্ধ (OFF) করা হয়েছে!`);
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleRejectPaymentRequest = async (reqId) => {
    if (!window.confirm("এই পেমেন্ট রিকয়েস্টটি Reject করতে চান?")) return;
    try {
      await updateDoc(doc(db, "paymentRequests", reqId), {
        status: "rejected",
      });
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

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
        if (
          (e1 && e2 && e1 === e2) ||
          (p1.length >= 10 && p2.length >= 10 && p1 === p2) ||
          (n1 && n2 && n1 === n2)
        ) {
          group.push(s2);
          visited.add(s2.id);
        }
      }
      if (group.length > 1) groups.push(group);
    }

    if (groups.length === 0) {
      alert("কোনো ডুপ্লিকেট প্রোফাইল পাওয়া যায়নি।");
      return;
    }

    const totalDup = groups.reduce((acc, g) => acc + (g.length - 1), 0);
    if (!window.confirm(`${totalDup}টি ডুপ্লিকেট প্রোফাইল মার্জ করতে চান?`)) return;

    setMergingProfiles(true);
    try {
      for (const grp of groups) {
        const primary = grp[0];
        const dups = grp.slice(1);
        let mergedAllowed = Array.isArray(primary.allowedSubjects)
          ? [...primary.allowedSubjects]
          : [];
        for (const d of dups) {
          if (Array.isArray(d.allowedSubjects)) {
            mergedAllowed = Array.from(
              new Set([...mergedAllowed, ...d.allowedSubjects]),
            );
          }
          await deleteDoc(doc(db, "users", d.id));
        }
        await updateDoc(doc(db, "users", primary.id), {
          allowedSubjects: mergedAllowed,
          updatedAt: serverTimestamp(),
        });
      }
      alert("✅ ডুপ্লিকেট প্রোফাইল মার্জ সম্পন্ন হয়েছে!");
    } finally {
      setMergingProfiles(false);
    }
  };

  const getFilteredAccessSubjects = (allSubsList, activeSt) => {
    const safeList = Array.isArray(allSubsList) ? allSubsList : [];
    const uniqueCats = Array.from(
      new Set(
        safeList
          .flatMap((s) => [
            ...String(s.targetClass || "").split(","),
            ...(Array.isArray(s.targetClasses) ? s.targetClasses : []),
          ])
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
      const matched = safeList.filter((s) => {
        if (
          qText &&
          !String(s.title || s.name || "")
            .toLowerCase()
            .includes(qText)
        )
          return false;

        const targets = [
          ...String(s.targetClass || "").split(","),
          ...(Array.isArray(s.targetClasses) ? s.targetClasses : []),
        ]
          .map((x) =>
            String(x || "")
              .trim()
              .toLowerCase(),
          )
          .filter((x) => x && x !== "all");

        const clsJoined = targets.join(" ");

        const matchClass = modalClasses.some((cid) => {
          const clLow = String(cid || "")
            .trim()
            .toLowerCase();
          if (
            targets.some(
              (t) => t === clLow || t.includes(clLow) || clLow.includes(t),
            )
          )
            return true;
          if (
            clLow.includes("নবম-দশম") &&
            targets.some((t) => t.includes("নবম-দশম (সকল বিভাগ)"))
          )
            return true;
          if (
            clLow.includes("একাদশ-দ্বাদশ") &&
            targets.some((t) => t.includes("একাদশ-দ্বাদশ (সকল বিভাগ)"))
          )
            return true;
          return false;
        });

        const matchAdm = modalAdmissions.some((aid) => {
          const aLow = String(aid || "").toLowerCase();
          if (aLow === "university") {
            return /university|বিশ্ববিদ্যালয়|varsity|gst/.test(clsJoined);
          }
          if (aLow === "engineering") {
            return /engineering|ইঞ্জিনিয়ারিং|buet|ckruet/.test(clsJoined);
          }
          if (aLow === "medical") {
            return /medical|মেডিকেল/.test(clsJoined);
          }
          return clsJoined.includes(aLow);
        });

        const matchJob = modalJobs.some((jid) => {
          const jLow = String(jid || "").toLowerCase();
          if (jLow === "other-job") {
            return /other|অন্যান্য জব|সাম্প্রতিক/.test(clsJoined);
          }
          return clsJoined.includes(jLow);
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
          if (tl === "all") return false;
          if (fl.includes("নবম-দশম") && tl.includes("নবম-দশম (সকল বিভাগ)"))
            return true;
          if (
            fl.includes("একাদশ-দ্বাদশ") &&
            tl.includes("একাদশ-দ্বাদশ (সকল বিভাগ)")
          )
            return true;
          return tl === fl || tl.includes(fl) || fl.includes(tl);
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
    const sp = studentObj?.sectionPermissions || {};
    const initClasses =
      Array.isArray(sp.allowedClasses) && sp.allowedClasses.length > 0
        ? sp.allowedClasses
        : studentObj?.studentClass && studentObj.studentClass !== "all"
          ? [studentObj.studentClass]
          : [];
    setModalClasses(initClasses);
    setModalAdmissions(
      Array.isArray(sp.allowedAdmissionTracks) ? sp.allowedAdmissionTracks : [],
    );
    setModalJobs(
      Array.isArray(sp.allowedJobSectors) ? sp.allowedJobSectors : [],
    );
    setAccessClassFilter(
      studentObj?.studentClass ? studentObj.studentClass : "all",
    );
    setAccessSubSearch("");
    setTempAllowedSubjects(
      Array.isArray(studentObj?.allowedSubjects)
        ? studentObj.allowedSubjects
        : [],
    );
    setModalIsPremium(
      Boolean(studentObj?.isPremium || studentObj?.premiumMember),
    );
    setModalCourseTitle(
      studentObj?.approvedCourseTitle ||
        (Array.isArray(studentObj?.enrolledCourses)
          ? studentObj.enrolledCourses[0] || ""
          : ""),
    );
  };

  const handleSaveSubjectAccess = async () => {
    if (!accessStudent?.id) return;
    setSavingAccess(true);
    try {
      const prevCourses = Array.isArray(accessStudent.enrolledCourses)
        ? accessStudent.enrolledCourses
        : [];
      const nextCourses = modalCourseTitle.trim()
        ? Array.from(new Set([...prevCourses, modalCourseTitle.trim()]))
        : prevCourses;

      await updateDoc(doc(db, "users", accessStudent.id), {
        isApproved: true,
        isPremium: modalIsPremium,
        premiumMember: modalIsPremium,
        membershipType: modalIsPremium ? "PREMIUM MEMBER" : "GENERAL",
        allowedSubjects: tempAllowedSubjects.filter((id) =>
          subjects.some((s) => s.id === id),
        ),
        approvedSubjects: tempAllowedSubjects,
        permittedSubjects: tempAllowedSubjects,
        enrolledCourses: nextCourses,
        approvedCourseTitle: modalCourseTitle.trim(),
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
        `✅ "${accessStudent.name || "শিক্ষার্থী"}"-এর কোর্স, শ্রেণি ও বিষয় অ্যাক্সেস সেভ হয়েছে!`,
      );
      setAccessStudent(null);
    } catch (err) {
      alert("Error: " + err.message);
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
      alert("✅ শিক্ষার্থীর তথ্য আপডেট হয়েছে!");
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteStudent = async (studentId, studentName) => {
    if (
      !window.confirm(`"${studentName}"-এর প্রোফাইল ও সব ফলাফল মুছে ফেলতে চান?`)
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
      alert("✅ প্রোফাইল মুছে ফেলা হয়েছে।");
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const unapprovedCount = students.filter(
    (s) =>
      !(
        s.isApproved === true ||
        s.approved === true ||
        s.status === "approved"
      ),
  ).length;
  const premiumCount = students.filter((s) =>
    Boolean(s.isPremium || s.premiumMember),
  ).length;

  const filteredStudents = students.filter((st) => {
    const isApp =
      st.isApproved === true ||
      st.approved === true ||
      st.status === "approved";
    const isPrem = Boolean(st.isPremium || st.premiumMember);
    const stPays = getStudentPayments(st);
    const hasPendingPay = stPays.some((p) => p.status === "pending");

    if (hubFilter === "unapproved" && isApp) return false;
    if (hubFilter === "pending_pay" && !hasPendingPay) return false;
    if (hubFilter === "premium" && !isPrem) return false;

    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (st.fullName || "").toLowerCase().includes(q) ||
      (st.name || "").toLowerCase().includes(q) ||
      (st.email || "").toLowerCase().includes(q) ||
      (st.phone || "").toLowerCase().includes(q) ||
      (st.institution || "").toLowerCase().includes(q) ||
      (st.studentClass || "").toLowerCase().includes(q) ||
      String(st.rollNumber || st.roll || "")
        .toLowerCase()
        .includes(q)
    );
  });

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-3 px-2.5 text-left sm:px-4">
      {/* ?. ?????? ????????? ?????? ????? */}
      <div className="card border-primary/20 bg-base-100 overflow-hidden rounded-3xl border shadow-lg">
        <div className="flex h-1.5 w-full">
          <div className="bg-primary flex-1" />
          <div className="bg-secondary flex-1" />
          <div className="flex-1 bg-amber-400" />
        </div>

        <div className="space-y-3 p-3.5 sm:p-5">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3">
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-400/80 text-amber-300 shadow-md"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2.2"
                  stroke="currentColor"
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z"
                  />
                </svg>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-primary text-base font-black sm:text-xl">
                    শিক্ষার্থী, পেমেন্ট ও কোর্স অ্যাক্সেস হাব
                  </h2>
                  <span className="badge badge-warning badge-sm text-neutral font-black">
                    {students.length} জন
                  </span>
                </div>
                <p className="text-base-content/70 mt-0.5 text-xs font-semibold">
                  অনুমোদন, পেমেন্ট, ফলাফল, প্রিমিয়াম কোর্স ও বিষয় পারমিশন একজায়গায়
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={mergingProfiles}
                onClick={handleMergeDuplicateProfiles}
                className="btn btn-xs sm:btn-sm btn-outline btn-primary rounded-full font-black"
              >
                {mergingProfiles ? "মার্জ হচ্ছে..." : "🔗 ডুপ্লিকেট মার্জ"}
              </button>

              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="🔍 নাম, ইমেইল, ফোন বা রোল..."
                className="input input-bordered input-xs sm:input-sm border-primary/25 bg-base-100 text-primary w-full rounded-full px-3.5 font-bold focus:border-amber-400 sm:w-64"
              />
            </div>
          </div>

          {/* ?. ???? ??????? ??? ??? */}
          <div className="border-primary/10 flex flex-wrap items-center gap-1.5 border-t pt-2.5">
            {[
              { id: "all", label: `👥 সব শিক্ষার্থী (${students.length})` },
              {
                id: "unapproved",
                label: `⏳ অনুমোদন বাকি (${unapprovedCount})`,
              },
              {
                id: "pending_pay",
                label: `💳 পেন্ডিং পেমেন্ট (${pendingPaymentsList.length})`,
              },
              { id: "premium", label: `👑 প্রিমিয়াম (${premiumCount})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setHubFilter(pill.id)}
                style={
                  hubFilter === pill.id
                    ? {
                        background:
                          "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }
                    : undefined
                }
                className={`btn btn-xs rounded-full px-3 text-[11px] font-black transition-all ${
                  hubFilter === pill.id
                    ? "border-amber-400 text-white shadow-xs"
                    : "btn-ghost border-primary/15 bg-base-200/70 text-primary border hover:border-amber-400"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ?. ??????? ??????? ???????? ??????? */}
      {pendingPaymentsList.length > 0 && (
        <div className="card bg-base-100 rounded-3xl border-2 border-amber-400/80 p-3.5 shadow-md">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-primary text-xs font-black sm:text-sm">
              ⚡ নতুন পেমেন্ট রিকয়েস্ট ({pendingPaymentsList.length}টি) — এক ক্লিকে
              Approve করুন
            </span>
            <span className="badge badge-error badge-xs animate-pulse font-black text-white">
              ACTION NEEDED
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
            {pendingPaymentsList.map((req) => {
              const matchedSt = students.find(
                (s) =>
                  s.id === req.userId ||
                  (req.userEmail &&
                    String(s.email || "").toLowerCase() ===
                      String(req.userEmail).toLowerCase()),
              );
              return (
                <div
                  key={req.id}
                  className="bg-base-200/60 flex flex-col justify-between gap-2 rounded-2xl border border-amber-400/60 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-primary truncate text-xs font-black">
                        {req.studentName}
                      </div>
                      <div className="text-secondary truncate text-[10.5px] font-bold">
                        {req.courseTitle}
                      </div>
                      <div className="text-base-content/75 mt-0.5 font-mono text-[10px] font-bold">
                        {req.method} • Trx: {req.trxId}
                      </div>
                    </div>
                    <span className="badge badge-warning badge-sm text-neutral shrink-0 font-black">
                      ৳{req.amount}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      disabled={processingPayId === req.id}
                      onClick={() =>
                        handleApprovePaymentRequest(req, matchedSt)
                      }
                      className="btn btn-xs btn-success rounded-full font-black text-white"
                    >
                      {processingPayId === req.id
                        ? "..."
                        : "✅ Approve & Grant Access"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectPaymentRequest(req.id)}
                      className="btn btn-xs btn-outline btn-error rounded-full font-black"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ?. ??????? ?????????? ?????? */}
      {filteredStudents.length === 0 ? (
        <div className="card border-primary/20 bg-base-100 text-base-content/60 rounded-3xl border-2 border-dashed p-8 text-center text-xs font-black">
          এই ফিল্টারে কোনো শিক্ষার্থী পাওয়া যায়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredStudents.map((st, idx) => {
            const displayName =
              st.name ||
              st.fullName ||
              st.displayName ||
              results.find((r) => r.userId === st.id)?.studentName ||
              "নাম দেওয়া হয়নি";
            const isApproved =
              st.isApproved === true ||
              st.approved === true ||
              st.status === "approved";
            const isPremium = Boolean(st.isPremium || st.premiumMember);
            const stPayments = getStudentPayments(st);
            const pendingPayCount = stPayments.filter(
              (p) => p.status === "pending",
            ).length;
            const approvedPayCount = stPayments.filter(
              (p) => p.status === "approved",
            ).length;
            const attemptCount = results.filter(
              (r) =>
                (r.userId && r.userId === st.id) ||
                (st.email && r.userEmail === st.email) ||
                (st.phone &&
                  (r.userPhone === st.phone || r.userEmail === st.phone)),
            ).length;
            const allowedCount = Array.isArray(st.allowedSubjects)
              ? st.allowedSubjects.length
              : 0;

            return (
              <div
                key={st.id}
                className="card border-primary/15 bg-base-100 justify-between gap-3 rounded-3xl border p-3.5 shadow-sm transition-all hover:border-amber-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="relative h-11 w-11 shrink-0">
                      <img
                        src={
                          st.photoURL ||
                          st.avatar ||
                          st.profileImage ||
                          DEFAULT_HUMAN_AVATAR
                        }
                        alt={displayName}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                        }}
                        className="h-11 w-11 rounded-full border-2 border-amber-400/70 object-cover"
                      />
                      {isPremium && (
                        <span
                          title="Premium Member"
                          className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] shadow-xs"
                        >
                          👑
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-primary truncate text-sm font-black">
                          {displayName}
                        </h3>
                        <span className="text-base-content/55 text-[10px] font-extrabold">
                          #{idx + 1}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1">
                        <span className="badge badge-primary badge-outline badge-xs font-black">
                          {st.studentClass || "শ্রেণি নেই"}
                        </span>
                        {(st.rollNumber || st.roll) && (
                          <span className="badge badge-ghost badge-xs font-black">
                            রোল: {st.rollNumber || st.roll}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateDoc(doc(db, "users", st.id), {
                        isApproved: !isApproved,
                        updatedAt: serverTimestamp(),
                      })
                    }
                    className={`btn btn-xs shrink-0 rounded-full px-2.5 text-[10px] font-black text-white ${
                      isApproved ? "btn-success" : "btn-error animate-pulse"
                    }`}
                  >
                    {isApproved ? "✓ অনুমোদিত" : "✕ অনুমোদন নেই"}
                  </button>
                </div>

                <div className="border-primary/10 bg-base-200/50 space-y-1 rounded-2xl border p-2.5 text-[11px]">
                  <div className="text-primary flex flex-wrap items-center justify-between gap-1 font-bold">
                    <span className="truncate">
                      {st.email || st.phone || "যোগাযোগ নেই"}
                    </span>
                    {st.phone && st.email && (
                      <span className="font-mono text-[10px]">{st.phone}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5">
                    <span className="text-base-content/70 truncate text-[10.5px] font-semibold">
                      {st.institution || "প্রতিষ্ঠান উল্লেখ নেই"}
                    </span>
                    <div className="flex items-center gap-1">
                      {pendingPayCount > 0 && (
                        <span className="badge badge-warning badge-xs text-neutral font-black">
                          💳 {pendingPayCount} Pending
                        </span>
                      )}
                      {approvedPayCount > 0 && (
                        <span className="badge badge-success badge-xs font-black text-white">
                          💳 Paid ({approvedPayCount})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleOpenSubjectAccess(st)}
                    style={{
                      background:
                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="btn btn-xs col-span-2 h-8 min-h-8 rounded-xl border border-amber-400/80 px-2 text-[10.5px] font-black text-white shadow-2xs"
                  >
                    <span>🔐 কোর্স & অ্যাক্সেস ({allowedCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/admin/results?student=${encodeURIComponent(displayName)}&uid=${encodeURIComponent(
                          st.email || st.phone || st.id,
                        )}`,
                      )
                    }
                    className="btn btn-xs btn-outline btn-primary h-8 min-h-8 rounded-xl px-1.5 text-[10.5px] font-black"
                  >
                    📝 {attemptCount}টি
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditStudent(st)}
                      title="প্রোফাইল এডিট"
                      className="btn btn-xs btn-outline btn-secondary h-8 min-h-8 flex-1 rounded-xl px-0 font-black"
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStudent(st.id, displayName)}
                      title="ডিলিট"
                      className="btn btn-xs btn-error h-8 min-h-8 flex-1 rounded-xl px-0 font-black text-white"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL ?: ????????? ?????, ??????? ? ???? ????????? ???????? */}
      {accessStudent && (
        <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-[#090d3a]/65 p-2.5 text-left backdrop-blur-xs">
          <div className="card bg-base-100 max-h-[92dvh] w-full max-w-4xl overflow-hidden rounded-3xl border-2 border-amber-400/80 shadow-2xl">
            <div
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="flex shrink-0 items-center justify-between border-b-2 border-amber-400/80 px-4 py-3 text-white"
            >
              <div>
                <h3 className="text-sm font-black sm:text-base">
                  🔐 কোর্স, পেমেন্ট ও বিষয় অ্যাক্সেস —{" "}
                  {accessStudent.name || "শিক্ষার্থী"}
                </h3>
                <p className="text-[11px] font-bold text-amber-200">
                  শ্রেণি: {accessStudent.studentClass || "নির্ধারিত নয়"} •{" "}
                  {accessStudent.email || accessStudent.phone || ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAccessStudent(null)}
                className="btn btn-xs btn-circle hover:bg-error border-white/25 bg-white/15 font-black text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto p-3.5 sm:p-4">
              {getStudentEnrolledCourses(accessStudent).length > 0 && (
                <div className="border-primary/20 bg-base-200/60 rounded-2xl border p-3">
                  <div className="text-primary mb-1.5 text-xs font-black">
                    🎓 চালু থাকা কোর্সসমূহ (ইন্ডিভিজুয়াল অ্যাক্সেস নিয়ন্ত্রণ):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {getStudentEnrolledCourses(accessStudent).map(
                      (cTitle, idx) => (
                        <div
                          key={idx}
                          style={{
                            background:
                              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                          }}
                          className="flex items-center gap-2 rounded-full border border-amber-400/80 py-1 pr-1.5 pl-3 text-xs font-black text-white shadow-xs"
                        >
                          <span>{cTitle}</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleRevokeSingleCourse(accessStudent, cTitle)
                            }
                            className="btn btn-xs btn-error h-5 min-h-5 rounded-full px-2 text-[9.5px] font-black text-white"
                          >
                            OFF ✕
                          </button>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}
              {getStudentPayments(accessStudent).length > 0 && (
                <div className="bg-base-200/70 rounded-2xl border border-amber-400/70 p-3">
                  <div className="text-primary mb-2 text-xs font-black">
                    💳 এই শিক্ষার্থীর পেমেন্ট রিকয়েস্টসমূহ:
                  </div>
                  <div className="space-y-2">
                    {getStudentPayments(accessStudent).map((req) => (
                      <div
                        key={req.id}
                        className="border-primary/15 bg-base-100 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-2.5 text-xs"
                      >
                        <div>
                          <span className="text-primary font-black">
                            {req.courseTitle}
                          </span>{" "}
                          <span className="badge badge-warning badge-xs text-neutral font-black">
                            ৳{req.amount}
                          </span>
                          <div className="text-base-content/70 font-mono text-[10px]">
                            {req.method} • {req.senderNumber} • TrxID:{" "}
                            {req.trxId}
                          </div>
                        </div>
                        <div>
                          {req.status !== "approved" ? (
                            <button
                              type="button"
                              disabled={processingPayId === req.id}
                              onClick={() =>
                                handleApprovePaymentRequest(req, accessStudent)
                              }
                              className="btn btn-xs btn-success rounded-full font-black text-white"
                            >
                              ✅ Approve & Auto-Grant
                            </button>
                          ) : (
                            <span className="badge badge-success badge-sm font-black text-white">
                              ✓ APPROVED
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-primary/15 bg-base-200/50 grid grid-cols-1 gap-2.5 rounded-2xl border p-3 sm:grid-cols-2">
                <div
                  onClick={() => setModalIsPremium((prev) => !prev)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-3.5 py-2.5 transition-all select-none ${
                    modalIsPremium
                      ? "border-amber-400 bg-gradient-to-r from-[#090d3a] via-[#3b0764] to-[#86198f] text-white shadow-md"
                      : "border-primary/20 bg-base-100 text-primary hover:border-amber-400"
                  }`}
                >
                  <div>
                    <div
                      className={`text-xs font-black ${modalIsPremium ? "text-amber-300" : "text-primary"}`}
                    >
                      👑 Premium Membership
                    </div>
                    <div
                      className={`text-[10px] font-semibold ${modalIsPremium ? "text-white/85" : "text-base-content/65"}`}
                    >
                      {modalIsPremium
                        ? "✓ প্রিমিয়াম মেম্বারশিপ চালু (ON) আছে"
                        : "ক্লিক করে প্রিমিয়াম মেম্বারশিপ চালু করুন"}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setModalIsPremium((prev) => !prev);
                    }}
                    className={`btn btn-xs sm:btn-sm rounded-full px-3.5 font-black shadow-xs ${
                      modalIsPremium
                        ? "btn-warning text-neutral border-amber-200"
                        : "btn-outline border-primary/30 text-primary"
                    }`}
                  >
                    {modalIsPremium ? "✓ ON" : "OFF"}
                  </button>
                </div>

                <div>
                  <label className="text-primary mb-1 block text-[11px] font-black">
                    📘 রেজিস্টার্ড কোর্সের নাম (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={modalCourseTitle}
                    onChange={(e) => setModalCourseTitle(e.target.value)}
                    placeholder="যেমন: HSC Science Full Course"
                    className="input input-bordered input-xs sm:input-sm border-primary/25 bg-base-100 text-primary w-full rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="bg-base-100 space-y-3 rounded-3xl border-2 border-amber-400/60 p-3.5 shadow-md sm:p-4">
                <div className="border-base-200 flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{
                        background:
                          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }}
                      className="rounded-full border border-amber-400/80 px-2.5 py-0.5 text-[10.5px] font-black tracking-wide text-amber-300 uppercase"
                    >
                      ✨ MULTI-ACCESS STUDIO
                    </span>
                    <span className="text-primary text-xs font-black sm:text-sm">
                      একসাথে একাধিক Class, Admission ও Job পারমিশন
                    </span>
                  </div>

                  {(modalClasses.length > 0 ||
                    modalAdmissions.length > 0 ||
                    modalJobs.length > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setModalClasses([]);
                        setModalAdmissions([]);
                        setModalJobs([]);
                      }}
                      className="btn btn-xs btn-outline btn-error rounded-full font-black"
                    >
                      ✕ সব সেকশন রিসেট (
                      {modalClasses.length +
                        modalAdmissions.length +
                        modalJobs.length}
                      )
                    </button>
                  )}
                </div>

                {/* সক্রিয় সেকশন সামারি স্ট্রিপ */}
                {(modalClasses.length > 0 ||
                  modalAdmissions.length > 0 ||
                  modalJobs.length > 0) && (
                  <div className="bg-base-200/70 border-primary/10 flex flex-wrap items-center gap-1.5 rounded-2xl border px-3 py-2">
                    <span className="text-primary/70 text-[10.5px] font-black uppercase">
                      সক্রিয় সেকশন:
                    </span>
                    {modalClasses.map((cItem) => (
                      <button
                        key={`act_c_${cItem}`}
                        type="button"
                        onClick={() =>
                          setModalClasses((prev) =>
                            prev.filter((x) => x !== cItem),
                          )
                        }
                        className="badge badge-primary badge-sm gap-1 font-black text-white"
                      >
                        {cItem} <span>×</span>
                      </button>
                    ))}
                    {modalAdmissions.map((aItem) => (
                      <button
                        key={`act_a_${aItem}`}
                        type="button"
                        onClick={() =>
                          setModalAdmissions((prev) =>
                            prev.filter((x) => x !== aItem),
                          )
                        }
                        className="badge badge-secondary badge-sm gap-1 font-black text-white uppercase"
                      >
                        {aItem} <span>×</span>
                      </button>
                    ))}
                    {modalJobs.map((jItem) => (
                      <button
                        key={`act_j_${jItem}`}
                        type="button"
                        onClick={() =>
                          setModalJobs((prev) =>
                            prev.filter((x) => x !== jItem),
                          )
                        }
                        className="badge badge-warning badge-sm text-neutral gap-1 font-black uppercase"
                      >
                        {jItem} <span>×</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Academic Class সেকশন */}
                <div className="bg-base-200/40 border-primary/10 rounded-2xl border p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-primary text-[11px] font-black tracking-wide uppercase">
                      🎓 Academic Class (6 - 12 &amp; Diploma)
                    </span>
                    <span className="text-secondary text-[10.5px] font-bold">
                      {modalClasses.length}টি সিলেক্টেড
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CLASS_OPTIONS.filter(
                      (x) =>
                        !/admission|ভর্তি|\bjob\b|\bbcs\b|bank|ntrca|primary/i.test(
                          String(x),
                        ),
                    ).map((cid) => {
                      const active = modalClasses.includes(cid);
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() =>
                            setModalClasses((prev) =>
                              prev.includes(cid)
                                ? prev.filter((x) => x !== cid)
                                : [...prev, cid],
                            )
                          }
                          style={
                            active
                              ? {
                                  background:
                                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                }
                              : undefined
                          }
                          className={`btn btn-xs sm:btn-sm rounded-full font-black transition-all ${
                            active
                              ? "border-amber-400 text-white shadow-sm"
                              : "border-primary/20 bg-base-100 text-primary hover:border-amber-400"
                          }`}
                        >
                          {active ? "✓ " : ""}
                          {cid}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Admission & Job সেকশন */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="bg-base-200/40 border-secondary/20 rounded-2xl border p-3">
                    <div className="text-secondary mb-2 text-[11px] font-black tracking-wide uppercase">
                      🏛️ Admission Tracks
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: "university", l: "University" },
                        { id: "engineering", l: "Engineering" },
                        { id: "medical", l: "Medical" },
                      ].map((a) => {
                        const active = modalAdmissions.includes(a.id);
                        return (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() =>
                              setModalAdmissions((prev) =>
                                prev.includes(a.id)
                                  ? prev.filter((x) => x !== a.id)
                                  : [...prev, a.id],
                              )
                            }
                            className={`btn btn-xs sm:btn-sm rounded-full font-black ${
                              active
                                ? "btn-secondary text-white shadow-xs"
                                : "bg-base-100 border-secondary/30 text-primary hover:border-secondary"
                            }`}
                          >
                            {active ? "✓ " : ""}
                            {a.l}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-base-200/40 rounded-2xl border border-amber-400/40 p-3">
                    <div className="text-primary mb-2 text-[11px] font-black tracking-wide uppercase">
                      💼 Job Preparation Sectors
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: "bcs", l: "BCS" },
                        { id: "bank", l: "Bank" },
                        { id: "ntrca", l: "NTRCA" },
                        { id: "primary", l: "Primary" },
                        { id: "other-job", l: "Other Job" },
                      ].map((j) => {
                        const active = modalJobs.includes(j.id);
                        return (
                          <button
                            key={j.id}
                            type="button"
                            onClick={() =>
                              setModalJobs((prev) =>
                                prev.includes(j.id)
                                  ? prev.filter((x) => x !== j.id)
                                  : [...prev, j.id],
                              )
                            }
                            className={`btn btn-xs sm:btn-sm rounded-full font-black ${
                              active
                                ? "btn-warning text-neutral shadow-xs"
                                : "bg-base-100 text-primary border-amber-400/50 hover:border-amber-400"
                            }`}
                          >
                            {active ? "✓ " : ""}
                            {j.l}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* প্রিমিয়াম বিষয়সমূহ সিলেকশন স্টুডিও */}
              <div className="border-primary/20 bg-base-100 rounded-3xl border-2 p-3.5 shadow-md sm:p-4">
                <div className="border-base-200 mb-3 flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-primary text-xs font-black sm:text-sm">
                      📚 অন্তর্ভুক্ত বিষয়সমূহ (
                      {
                        getFilteredAccessSubjects(subjects, accessStudent)
                          .filtered.length
                      }
                      টি)
                    </span>
                    <span
                      style={{
                        background:
                          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }}
                      className="rounded-full border border-amber-400/80 px-2.5 py-0.5 text-[10.5px] font-black text-amber-300"
                    >
                      {(() => {
                        const validIds = new Set(subjects.map((s) => s.id));
                        const cleanSelected = tempAllowedSubjects.filter((id) =>
                          validIds.has(id),
                        );
                        const curFiltered = getFilteredAccessSubjects(
                          subjects,
                          accessStudent,
                        ).filtered;
                        const curSelectedCount = curFiltered.filter((s) =>
                          cleanSelected.includes(s.id),
                        ).length;
                        return `এই সেকশনে: ${curSelectedCount}/${curFiltered.length} • সর্বমোট: ${cleanSelected.length}টি`;
                      })()}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const ids = getFilteredAccessSubjects(
                          subjects,
                          accessStudent,
                        ).filtered.map((s) => s.id);
                        setTempAllowedSubjects((prev) =>
                          Array.from(new Set([...prev, ...ids])),
                        );
                      }}
                      className="btn btn-xs btn-success rounded-full font-black text-white shadow-2xs"
                    >
                      + সব নিন
                    </button>
                    {tempAllowedSubjects.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setTempAllowedSubjects([])}
                        className="btn btn-xs btn-outline btn-error rounded-full font-black"
                      >
                        ✕ বাদ দিন
                      </button>
                    )}
                    <input
                      type="text"
                      value={accessSubSearch}
                      onChange={(e) => setAccessSubSearch(e.target.value)}
                      placeholder="🔍 বিষয় খুঁজুন..."
                      className="input input-bordered input-xs border-primary/25 bg-base-200/40 text-primary w-40 rounded-full font-bold focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {(() => {
                    const getSubRank = (subObj) => {
                      if (
                        typeof subObj?.order === "number" &&
                        !Number.isNaN(subObj.order)
                      )
                        return subObj.order;
                      const t = String(subObj?.title || subObj?.name || "")
                        .trim()
                        .toLowerCase();
                      const rules = [
                        [/বাংলা|bangla/, 10],
                        [/ইংরেজি|english/, 20],
                        [/তথ্য ও যোগাযোগ|\bict\b/, 30],
                        [/সাধারণ গণিত|গণিত|math/, 40],
                        [/উচ্চতর গণিত|higher math/, 45],
                        [/পদার্থ|physics/, 50],
                        [/রসায়ন|chemistry/, 60],
                        [/জীববিজ্ঞান|biology/, 70],
                        [/উদ্ভিদ|botany/, 72],
                        [/প্রাণি|zoology/, 74],
                        [/পরিসংখ্যান|statistics/, 80],
                        [
                          /বাংলাদেশ ও বিশ্বপরিচয়|সাধারণ জ্ঞান|general knowledge|\bgk\b/,
                          90,
                        ],
                        [/ইতিহাস|history/, 100],
                        [/পৌরনীতি|civics/, 110],
                        [/অর্থনীতি|economics/, 120],
                        [/যুক্তিবিদ\্যা|logic/, 130],
                        [/সমাজবিজ্ঞান|সমাজকর্ম|sociology/, 140],
                        [/ভূগোল|geography/, 150],
                        [/হিসাববিজ্ঞান|accounting/, 160],
                        [/ব্যবসায় সংগঠন|management/, 170],
                        [/ফিন্যা\ন্স|finance/, 180],
                      ];
                      for (const [rx, rank] of rules) {
                        if (rx.test(t)) {
                          const is2nd = /২য়|দ্বিতীয়|2nd/.test(t);
                          return rank + (is2nd ? 1 : 0);
                        }
                      }
                      return 500;
                    };

                    const sortedSubs = [
                      ...getFilteredAccessSubjects(subjects, accessStudent)
                        .filtered,
                    ].sort((a, b) => {
                      const diff = getSubRank(a) - getSubRank(b);
                      if (diff !== 0) return diff;
                      return String(a.title || a.name || "").localeCompare(
                        String(b.title || b.name || ""),
                        "bn",
                      );
                    });

                    return sortedSubs.map((sub) => {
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
                          style={
                            isChecked
                              ? {
                                  background:
                                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                }
                              : undefined
                          }
                          className={`group flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-all duration-150 ${
                            isChecked
                              ? "border-amber-400 text-white shadow-md"
                              : "border-primary/15 bg-base-200/35 text-primary hover:bg-base-100 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-sm"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xl border text-xs font-black transition-all ${
                              isChecked
                                ? "text-neutral border-amber-300 bg-amber-400 shadow-2xs"
                                : "border-primary/25 bg-base-100 text-transparent group-hover:border-amber-400"
                            }`}
                          >
                            ✓
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="line-clamp-1 text-xs font-black sm:text-[13px]">
                              {sub.title || sub.name}
                            </div>
                            {sub.targetClass && (
                              <div
                                className={`mt-0.5 line-clamp-1 text-[10px] font-bold ${
                                  isChecked
                                    ? "text-amber-200"
                                    : "text-secondary"
                                }`}
                              >
                                {sub.targetClass}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
            <div className="border-base-300 bg-base-200/60 flex shrink-0 items-center justify-end gap-2 border-t px-4 py-2.5">
              <button
                type="button"
                onClick={() => setAccessStudent(null)}
                className="btn btn-xs sm:btn-sm btn-ghost rounded-full font-black"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={savingAccess}
                onClick={handleSaveSubjectAccess}
                style={{
                  background:
                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn btn-xs sm:btn-sm rounded-full border-2 border-amber-400/85 px-5 font-black text-white shadow-md"
              >
                {savingAccess ? "সেভ হচ্ছে..." : "💾 কোর্স ও অ্যাক্সেস সেভ করুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ?: ?????????? ???????? ???? */}
      {editingStudent && (
        <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-[#090d3a]/65 p-3 text-left backdrop-blur-xs">
          <form
            onSubmit={handleUpdateStudent}
            className="card bg-base-100 w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-400/80 shadow-2xl"
          >
            <div
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="flex items-center justify-between border-b-2 border-amber-400/80 px-4 py-3 text-white"
            >
              <h3 className="text-sm font-black sm:text-base">
                ✎ শিক্ষার্থীর প্রোফাইল এডিট
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="btn btn-xs btn-circle border-white/25 bg-white/15 font-black text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 p-4">
              <div>
                <label className="text-primary mb-1 block text-xs font-black">
                  পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  value={editStName}
                  onChange={(e) => setEditStName(e.target.value)}
                  required
                  className="input input-bordered input-sm border-primary/25 text-primary w-full rounded-xl font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-primary mb-1 block text-xs font-black">
                    শ্রেণি / বিভাগ
                  </label>
                  <select
                    value={editStClass}
                    onChange={(e) => setEditStClass(e.target.value)}
                    className="select select-bordered select-sm border-primary/25 text-primary w-full rounded-xl font-black"
                  >
                    <option value="">নির্বাচন করুন</option>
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
                  <label className="text-primary mb-1 block text-xs font-black">
                    রোল নম্বর
                  </label>
                  <input
                    type="text"
                    value={editStRoll}
                    onChange={(e) => setEditStRoll(e.target.value)}
                    className="input input-bordered input-sm border-primary/25 text-primary w-full rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-primary mb-1 block text-xs font-black">
                  শিক্ষা প্রতিষ্ঠান
                </label>
                <input
                  type="text"
                  value={editStInstitution}
                  onChange={(e) => setEditStInstitution(e.target.value)}
                  className="input input-bordered input-sm border-primary/25 text-primary w-full rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-primary mb-1 block text-xs font-black">
                  মোবাইল নম্বর
                </label>
                <input
                  type="text"
                  value={editStPhone}
                  onChange={(e) => setEditStPhone(e.target.value)}
                  className="input input-bordered input-sm border-primary/25 text-primary w-full rounded-xl font-bold"
                />
              </div>
            </div>

            <div className="border-base-300 bg-base-200/60 flex items-center justify-end gap-2 border-t px-4 py-2.5">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="btn btn-xs sm:btn-sm btn-ghost rounded-full font-black"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={isSaving}
                style={{
                  background:
                    "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn btn-xs sm:btn-sm rounded-full border-2 border-amber-400/85 px-5 font-black text-white"
              >
                {isSaving ? "সেভ হচ্ছে..." : "💾 আপডেট সেভ করুন"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
