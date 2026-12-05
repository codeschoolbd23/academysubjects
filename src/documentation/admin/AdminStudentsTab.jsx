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
import { CLASS_OPTIONS } from "../constants/classes";

export default function AdminStudentsTab({ students, results, subjects }) {
  const [accessClassFilter, setAccessClassFilter] = useState("auto");
  const [accessSubSearch, setAccessSubSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);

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

    const norm = (val) => String(val || "").trim().toLowerCase();
    const normPhone = (val) => String(val || "").replace(/\D/g, "").slice(-11);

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
        let mergedName = primary.name || primary.fullName || primary.displayName || "";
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
          if (!mergedName) mergedName = dup.name || dup.fullName || dup.displayName || "";
          if (!mergedEmail && dup.email) mergedEmail = dup.email;
          if (!mergedPhone && dup.phone) mergedPhone = dup.phone;
          if (!mergedClass && dup.studentClass) mergedClass = dup.studentClass;
          if (!mergedRoll) mergedRoll = dup.rollNumber || dup.roll || "";
          if (!mergedInstitution && dup.institution) mergedInstitution = dup.institution;
          if (dup.isApproved) mergedApproved = true;

          // ডুপ্লিকেট আইডির রেজাল্টগুলো মূল প্রোফাইলে নেওয়ার চেষ্টা (পারমিশন থাকলে)
          const dupResults = results.filter((r) => r.userId === dup.id);
          for (const rItem of dupResults) {
            try {
              await updateDoc(doc(db, "results", rItem.id), { userId: primary.id });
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
    const uniqueCats = Array.from(
      new Set(
        (allSubsList || [])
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

    const effectiveFilter =
      accessClassFilter === "auto"
        ? activeSt?.studentClass || "all"
        : accessClassFilter;

    const filtered = (allSubsList || []).filter((sub) => {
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
        allowedSubjects: tempAllowedSubjects,
      });
      alert(
        `"${accessStudent.name || "শিক্ষার্থী"}"-এর বিষয় অ্যাক্সেস আপডেট হয়েছে!`,
      );
      setAccessStudent(null);
      setAccessClassFilter(null?.studentClass ? null.studentClass : "all");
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
      <div className="overflow-hidden border-2 border-[#000080]/15 bg-white text-left shadow-sm">
        <div className="flex h-1.5 w-full">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-emerald-600" />
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-3.5 border-b border-slate-200 pb-4 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#000080] to-indigo-800 text-yellow-300 shadow-xs">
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
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-black text-[#000080] sm:text-xl">
                    নিবন্ধিত শিক্ষার্থী তালিকা
                  </h2>
                  <span className="rounded-full bg-[#000080] px-2.5 py-0.5 text-xs font-black text-yellow-300">
                    {filteredStudents.length} জন
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  সকল শিক্ষার্থীর প্রোফাইল তথ্য, শ্রেণি, রোল ও অংশগ্রহণকৃত কুইজের
                  সারসংক্ষেপ
                </p>
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
              <button
                type="button"
                disabled={mergingProfiles}
                onClick={handleMergeDuplicateProfiles}
                className="cursor-pointer border-b-2 border-yellow-400 bg-red-600 px-3.5 py-2 text-xs font-black whitespace-nowrap text-yellow-300 shadow-xs transition hover:bg-[#000080] disabled:opacity-50"
              >
                {mergingProfiles ? "মার্জ হচ্ছে..." : "🔗 ডুপ্লিকেট প্রোফাইল মার্জ"}
              </button>

              <div className="relative flex-1 md:w-72">
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="🔍 নাম, ইমেইল, রোল বা প্রতিষ্ঠান খুঁজুন..."
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#000080] transition hover:bg-white focus:border-[#000080] focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>
            </div>
          </div>
          {filteredStudents.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <p className="text-sm font-bold text-slate-500">
                কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।
              </p>
            </div>
          ) : (
            <>
              {/* মোবাইল স্ক্রিন কার্ড ভিউ (md-এর নিচে — ডানদিকে কাটবে না) */}
              <div className="space-y-3 md:hidden">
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
                      className="space-y-2.5 border-2 border-l-4 border-[#000080]/15 border-l-[#000080] bg-slate-50/70 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#000080] text-xs font-black text-yellow-300">
                            {studentDisplayName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <span className="block truncate text-sm font-black text-[#000080]">
                              {studentDisplayName}
                            </span>
                            <span className="block text-[10px] font-bold text-slate-500">
                              ID #{idx + 1} • 📝 {attemptCount}টি কুইজ
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="border border-amber-200 bg-amber-50 px-2 py-0.5 font-extrabold text-amber-900">
                          {st.studentClass || "শ্রেণি নেই"}
                        </span>
                        {studentRoll && (
                          <span className="border border-blue-200 bg-blue-50 px-2 py-0.5 font-black text-[#000080]">
                            রোল: {studentRoll}
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5 text-xs break-all text-slate-600">
                        {st.email && <div>✉️ {st.email}</div>}
                        {st.phone && (
                          <div className="font-bold text-emerald-700">
                            📞 {st.phone}
                          </div>
                        )}
                        {st.institution && <div>🏛️ {st.institution}</div>}
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 border-t border-slate-200 pt-2">
                        <button
                          type="button"
                          onClick={() => handleOpenSubjectAccess(st)}
                          className="border border-blue-300 bg-blue-100 px-2 py-1.5 text-[11px] font-black text-[#000080]"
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
                          className="border border-amber-300 bg-amber-100 px-2 py-1.5 text-[11px] font-black text-amber-950"
                        >
                          ✎ এডিট
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteStudent(st.id, studentDisplayName)
                          }
                          className="border border-red-200 bg-red-50 px-2 py-1.5 text-[11px] font-black text-red-700"
                        >
                          ✕ ডিলিট
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* ডেস্কটপ স্ক্রিন টেবিল ভিউ (md+) — কমপ্যাক্ট স্পেসিং, Blue-Red-Green ও Rounded-None */}
              <div className="hidden overflow-x-auto rounded-none border-2 border-b-4 border-[#000080]/25 border-b-red-600 shadow-md md:block">
                <div className="flex h-1 w-full">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-red-600" />
                  <div className="flex-1 bg-emerald-600" />
                </div>

                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 border-red-600 bg-linear-to-r from-[#000080] via-blue-950 to-emerald-900 text-[11px] font-black tracking-wide text-white uppercase">
                      <th className="px-2.5 py-2.5">শিক্ষার্থীর পরিচয়</th>
                      <th className="px-2 py-2.5">যোগাযোগ</th>
                      <th className="px-2 py-2.5">শ্রেণি ও রোল</th>
                      <th className="px-2 py-2.5">প্রতিষ্ঠান</th>
                      <th className="px-2 py-2.5 text-center">কুইজ</th>
                      <th className="px-2.5 py-2.5 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 bg-white">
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
                          className="group border-l-3 border-l-transparent transition-colors hover:border-l-red-600 hover:bg-blue-50/60"
                        >
                          {/* ১. পরিচয় */}
                          <td className="px-2.5 py-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-none border-b-2 border-red-600 bg-gradient-to-br from-[#000080] to-blue-800 text-[11px] font-black text-white">
                                {studentDisplayName.charAt(0).toUpperCase()}
                              </div>
                              <div className="max-w-[165px] min-w-0">
                                <span className="block truncate text-xs font-black text-[#000080] transition-colors group-hover:text-red-600">
                                  {studentDisplayName}
                                </span>
                                <span className="block text-[9px] leading-tight font-extrabold text-emerald-700">
                                  ID #{idx + 1}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* ২. যোগাযোগ */}
                          <td className="max-w-[155px] px-2 py-2 text-[11px]">
                            {st.email ? (
                              <div className="truncate font-semibold text-slate-700">
                                ✉️ {st.email}
                              </div>
                            ) : !st.phone ? (
                              <div className="text-slate-400">—</div>
                            ) : null}
                            {st.phone && (
                              <div className="font-black whitespace-nowrap text-emerald-700">
                                📞 {st.phone}
                              </div>
                            )}
                          </td>

                          {/* ৩. শ্রেণি ও রোল */}
                          <td className="px-2 py-2">
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="rounded-none border border-[#000080]/30 bg-blue-50 px-1.5 py-0.5 text-[10px] font-black whitespace-nowrap text-[#000080]">
                                {st.studentClass || "শ্রেণি নেই"}
                              </span>
                              {studentRoll && (
                                <span className="rounded-none border border-red-300 bg-red-50 px-1.5 py-0.5 text-[10px] font-black whitespace-nowrap text-red-700">
                                  রোল: {studentRoll}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* ৪. প্রতিষ্ঠান */}
                          <td className="max-w-[140px] px-2 py-2 text-[11px] font-bold text-slate-700">
                            {st.institution ? (
                              <span
                                className="block truncate"
                                title={st.institution}
                              >
                                🏛️ {st.institution}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>

                          {/* ৫. কুইজ অংশগ্রহণ */}
                          <td className="px-2 py-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 rounded-none border px-2 py-0.5 text-[11px] font-black ${
                                attemptCount > 0
                                  ? "border-emerald-800 bg-emerald-600 text-white"
                                  : "border-slate-300 bg-slate-100 text-slate-500"
                              }`}
                            >
                              📝 {attemptCount}টি
                            </span>
                          </td>

                          {/* ৬. অ্যাকশন বাটনসমূহ */}
                          <td className="px-2.5 py-2 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenSubjectAccess(st)}
                                className="inline-flex items-center gap-1 rounded-none border-b-2 border-emerald-400 bg-[#000080] px-2 py-1 text-[11px] font-black text-white transition hover:bg-blue-900"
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
                                className="inline-flex items-center gap-1 rounded-none border-b-2 border-[#000080] bg-emerald-600 px-2 py-1 text-[11px] font-black text-white transition hover:bg-emerald-700"
                              >
                                <span>✎</span>
                                <span>এডিট</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteStudent(st.id, studentDisplayName)
                                }
                                className="inline-flex items-center gap-1 rounded-none border-b-2 border-[#000080] bg-red-600 px-2 py-1 text-[11px] font-black text-white transition hover:bg-red-700"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 text-left backdrop-blur-xs sm:p-4">
          <div className="w-full max-w-4xl overflow-hidden rounded-none border-2 border-b-4 border-[#000080] border-b-red-600 bg-white shadow-2xl">
            {/* উপরের ত্রি-রঙা স্ট্রাইপ (Blue - Red - Yellow) */}
            <div className="flex h-1.5 w-full">
              <div className="flex-1 bg-[#000080]" />
              <div className="flex-1 bg-red-600" />
              <div className="flex-1 bg-yellow-400" />
            </div>

            {/* মোডাল হেডার */}
            <div className="flex items-center justify-between border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] via-blue-950 to-red-900 px-5 py-3.5 text-white">
              <div className="min-w-0">
                <span className="inline-block max-w-full truncate bg-yellow-400 px-2 py-0.5 text-[10px] font-black tracking-wider text-[#000080] uppercase">
                  {editingStudent.email ||
                    editingStudent.phone ||
                    "শিক্ষার্থী প্রোফাইল"}
                </span>
                <h3 className="mt-1 text-base leading-tight font-black text-white sm:text-lg">
                  ✎ শিক্ষার্থীর তথ্য এডিট করুন
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center border border-yellow-300/60 bg-red-600 text-xs font-black text-white transition hover:bg-yellow-400 hover:text-[#000080]"
              >
                ✕
              </button>
            </div>

            {/* এডিট ফর্ম */}
            <form onSubmit={handleUpdateStudent} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-black text-[#000080]">
                  পূর্ণ নাম <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={editStName}
                  onChange={(e) => setEditStName(e.target.value)}
                  required
                  className="w-full rounded-none border-2 border-[#000080]/20 bg-blue-50/60 p-2.5 text-sm font-bold text-[#000080] focus:border-[#000080] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-black text-[#000080]">
                    শ্রেণি / বিভাগ
                  </label>
                  <select
                    value={editStClass}
                    onChange={(e) => setEditStClass(e.target.value)}
                    className="w-full rounded-none border-2 border-[#000080]/20 bg-blue-50/60 p-2.5 text-xs font-black text-[#000080] focus:border-[#000080] focus:outline-none sm:text-sm"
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
                  <label className="mb-1 block text-xs font-black text-[#000080]">
                    রোল নম্বর
                  </label>
                  <input
                    type="text"
                    value={editStRoll}
                    onChange={(e) => setEditStRoll(e.target.value)}
                    placeholder="যেমন: ১০৫"
                    className="w-full rounded-none border-2 border-[#000080]/20 bg-blue-50/60 p-2.5 text-sm font-bold text-[#000080] focus:border-[#000080] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-black text-[#000080]">
                  শিক্ষা প্রতিষ্ঠান
                </label>
                <input
                  type="text"
                  value={editStInstitution}
                  onChange={(e) => setEditStInstitution(e.target.value)}
                  placeholder="কলেজ বা স্কুলের নাম"
                  className="w-full rounded-none border-2 border-[#000080]/20 bg-blue-50/60 p-2.5 text-sm font-bold text-[#000080] focus:border-[#000080] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-black text-[#000080]">
                  মোবাইল নম্বর
                </label>
                <input
                  type="tel"
                  value={editStPhone}
                  onChange={(e) => setEditStPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full rounded-none border-2 border-[#000080]/20 bg-blue-50/60 p-2.5 text-sm font-bold text-[#000080] focus:border-[#000080] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t-2 border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="rounded-none border border-red-300 bg-red-50 px-4 py-2 text-xs font-black text-red-700 transition hover:bg-red-600 hover:text-white sm:text-sm"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-none border-b-2 border-yellow-400 bg-gradient-to-r from-[#000080] to-red-600 px-5 py-2 text-xs font-black text-yellow-300 shadow-md transition hover:from-red-600 hover:to-[#000080] hover:text-white sm:text-sm"
                >
                  {isSaving ? "আপডেট হচ্ছে..." : "💾 আপডেট সেভ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: বিষয় অ্যাক্সেস নিয়ন্ত্রণ */}
      {accessStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 text-left backdrop-blur-xs">
          <div className="w-full max-w-4xl overflow-hidden rounded-2xl border-2 border-[#000080] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#000080] px-5 py-3.5 text-white">
              <div>
                <h3 className="text-base font-black">
                  🔐 বিষয় অ্যাক্সেস নিয়ন্ত্রণ — {accessStudent.name || "শিক্ষার্থী"}
                </h3>
                <p className="mt-0.5 text-xs text-yellow-300">
                  শ্রেণি/ট্র্যাক: {accessStudent.studentClass || "নির্ধারিত নয়"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAccessStudent(null)}
                className="px-2 text-sm font-black text-white hover:text-yellow-300"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-xs font-bold text-slate-600">
                নিচের যে যে বিষয়ে টিক দেবেন, এই শিক্ষার্থী শুধুমাত্র সেই বিষয়গুলোই
                দেখতে ও পরীক্ষা দিতে পারবে।
              </p>

              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-200 pt-3 text-left md:grid-cols-12">
                {/* বাম পাশে: Class / Job Section Sidebar */}
                <div className="space-y-1.5 rounded-xl border border-blue-200 bg-slate-50 p-2.5 md:col-span-4">
                  <div className="border-b border-blue-200 pb-1.5 text-[11px] font-black text-[#000080]">
                    📂 শ্রেণি / জব সেকশন
                  </div>
                  <div className="flex max-h-64 flex-col gap-1 overflow-y-auto pr-1">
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
                                ? "bg-[#000080] text-yellow-300 shadow-2xs"
                                : "bg-white text-[#000080] hover:bg-blue-100")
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
                                  (isAct
                                    ? "bg-red-600 text-yellow-300 shadow-2xs"
                                    : "bg-white text-[#000080] hover:bg-blue-100")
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
                <div className="flex flex-col space-y-2 md:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-[#000080]">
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
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#000080] focus:border-[#000080] focus:outline-none sm:w-48"
                    />
                  </div>
                  <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2">
                    {getFilteredAccessSubjects(
                      subjects,
                      accessStudent,
                    ).filtered.map((sub) => {
                      const isChecked = tempAllowedSubjects.includes(sub.id);

                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => toggleStudentSubjectAccess(sub.id)}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                            isChecked
                              ? "border-[#000080] bg-[#000080] text-yellow-300"
                              : "border-slate-200 bg-white text-[#000080] hover:bg-blue-50"
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="block truncate text-xs font-black">
                              {sub.title}
                            </span>
                            <span
                              className={`block truncate text-[10px] ${
                                isChecked ? "text-blue-200" : "text-slate-500"
                              }`}
                            >
                              {sub.targetClass || "সকল"}
                            </span>
                          </div>
                          <span className="shrink-0 text-xs font-black">
                            {isChecked ? "✓" : "+"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-2">
                <button
                  type="button"
                  onClick={() => setAccessStudent(null)}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  disabled={savingAccess}
                  onClick={handleSaveSubjectAccess}
                  className="rounded-xl bg-[#000080] px-5 py-2 text-xs font-black text-yellow-300 transition hover:bg-emerald-600 hover:text-white"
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
