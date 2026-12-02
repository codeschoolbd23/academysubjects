import { useState } from "react";
import {
  collection,
  doc,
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

  const handleOpenSubjectAccess = (studentObj) => {
    setAccessStudent(studentObj);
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
      const batch = writeBatch(db);
      batch.delete(doc(db, "users", studentId));

      const resSnap = await getDocs(
        query(collection(db, "results"), where("userId", "==", studentId)),
      );
      resSnap.forEach((docItem) => batch.delete(docItem.ref));

      await batch.commit();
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
      <div className="bg-white  border-2 border-[#000080]/15 shadow-sm overflow-hidden text-left">
        <div className="w-full h-1.5 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-emerald-600" />
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-linear-to-br from-[#000080] to-indigo-800 text-yellow-300 flex items-center justify-center shrink-0 shadow-xs">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="w-5 h-5"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-black text-[#000080]">
                    নিবন্ধিত শিক্ষার্থী তালিকা
                  </h2>
                  <span className="bg-[#000080] text-yellow-300 text-xs font-black px-2.5 py-0.5 rounded-full">
                    {filteredStudents.length} জন
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  সকল শিক্ষার্থীর প্রোফাইল তথ্য, শ্রেণি, রোল ও অংশগ্রহণকৃত
                  কুইজের সারসংক্ষেপ
                </p>
              </div>
            </div>

            <div className="relative w-full md:w-80">
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="🔍 নাম, ইমেইল, রোল বা প্রতিষ্ঠান খুঁজুন..."
                className="w-full bg-slate-50 hover:bg-white focus:bg-white border-2 border-slate-200 focus:border-[#000080] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none transition"
              />
            </div>
          </div>
          {filteredStudents.length === 0 ? (
            <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-10 text-center">
              <p className="text-sm font-bold text-slate-500">
                কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।
              </p>
            </div>
          ) : (
            <>
              {/* মোবাইল স্ক্রিন কার্ড ভিউ (md-এর নিচে — ডানদিকে কাটবে না) */}
              <div className="md:hidden space-y-3">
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
                      className="bg-slate-50/70 border-2 border-[#000080]/15 border-l-4 border-l-[#000080] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-[#000080] text-yellow-300 font-black text-xs flex items-center justify-center shrink-0">
                            {studentDisplayName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <span className="block font-black text-[#000080] text-sm truncate">
                              {studentDisplayName}
                            </span>
                            <span className="block text-[10px] font-bold text-slate-500">
                              ID #{idx + 1} • 📝 {attemptCount}টি কুইজ
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="bg-amber-50 text-amber-900 border border-amber-200 font-extrabold px-2 py-0.5">
                          {st.studentClass || "শ্রেণি নেই"}
                        </span>
                        {studentRoll && (
                          <span className="bg-blue-50 text-[#000080] border border-blue-200 font-black px-2 py-0.5">
                            রোল: {studentRoll}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-600 space-y-0.5 break-all">
                        {st.email && <div>✉️ {st.email}</div>}
                        {st.phone && (
                          <div className="font-bold text-emerald-700">
                            📞 {st.phone}
                          </div>
                        )}
                        {st.institution && <div>🏛️ {st.institution}</div>}
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-200">
                        <button
                          type="button"
                          onClick={() => handleOpenSubjectAccess(st)}
                          className="py-1.5 px-2 text-[11px] bg-blue-100 text-[#000080] border border-blue-300 font-black "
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
                          className="py-1.5 px-2 text-[11px] bg-amber-100 text-amber-950 border border-amber-300 font-black "
                        >
                          ✎ এডিট
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteStudent(st.id, studentDisplayName)
                          }
                          className="py-1.5 px-2 text-[11px] bg-red-50 text-red-700 border border-red-200 font-black "
                        >
                          ✕ ডিলিট
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* ডেস্কটপ স্ক্রিন টেবিল ভিউ (md+) — কমপ্যাক্ট স্পেসিং, Blue-Red-Green ও Rounded-None */}
              <div className="hidden md:block overflow-x-auto border-2 border-[#000080]/25 border-b-4 border-b-red-600 rounded-none shadow-md">
                <div className="w-full h-1 flex">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-red-600" />
                  <div className="flex-1 bg-emerald-600" />
                </div>

                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-linear-to-r from-[#000080] via-blue-950 to-emerald-900 text-white text-[11px] font-black uppercase tracking-wide border-b-2 border-red-600">
                      <th className="py-2.5 px-2.5">শিক্ষার্থীর পরিচয়</th>
                      <th className="py-2.5 px-2">যোগাযোগ</th>
                      <th className="py-2.5 px-2">শ্রেণি ও রোল</th>
                      <th className="py-2.5 px-2">প্রতিষ্ঠান</th>
                      <th className="py-2.5 px-2 text-center">কুইজ</th>
                      <th className="py-2.5 px-2.5 text-right">অ্যাকশন</th>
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
                          className="group hover:bg-blue-50/60 transition-colors border-l-3 border-l-transparent hover:border-l-red-600"
                        >
                          {/* ১. পরিচয় */}
                          <td className="py-2 px-2.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-7 h-7 rounded-none bg-gradient-to-br from-[#000080] to-blue-800 border-b-2 border-red-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">
                                {studentDisplayName.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0 max-w-[165px]">
                                <span className="block font-black text-[#000080] group-hover:text-red-600 transition-colors text-xs truncate">
                                  {studentDisplayName}
                                </span>
                                <span className="block text-[9px] font-extrabold text-emerald-700 leading-tight">
                                  ID #{idx + 1}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* ২. যোগাযোগ */}
                          <td className="py-2 px-2 text-[11px] max-w-[155px]">
                            {st.email ? (
                              <div className="font-semibold text-slate-700 truncate">
                                ✉️ {st.email}
                              </div>
                            ) : !st.phone ? (
                              <div className="text-slate-400">—</div>
                            ) : null}
                            {st.phone && (
                              <div className="font-black text-emerald-700 whitespace-nowrap">
                                📞 {st.phone}
                              </div>
                            )}
                          </td>

                          {/* ৩. শ্রেণি ও রোল */}
                          <td className="py-2 px-2">
                            <div className="flex items-center gap-1 flex-wrap">
                              <span className="bg-blue-50 text-[#000080] border border-[#000080]/30 text-[10px] font-black px-1.5 py-0.5 rounded-none whitespace-nowrap">
                                {st.studentClass || "শ্রেণি নেই"}
                              </span>
                              {studentRoll && (
                                <span className="bg-red-50 text-red-700 border border-red-300 text-[10px] font-black px-1.5 py-0.5 rounded-none whitespace-nowrap">
                                  রোল: {studentRoll}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* ৪. প্রতিষ্ঠান */}
                          <td className="py-2 px-2 text-[11px] font-bold text-slate-700 max-w-[140px]">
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
                          <td className="py-2 px-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-none border ${
                                attemptCount > 0
                                  ? "bg-emerald-600 text-white border-emerald-800"
                                  : "bg-slate-100 text-slate-500 border-slate-300"
                              }`}
                            >
                              📝 {attemptCount}টি
                            </span>
                          </td>

                          {/* ৬. অ্যাকশন বাটনসমূহ */}
                          <td className="py-2 px-2.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenSubjectAccess(st)}
                                className="inline-flex items-center gap-1 text-[11px] bg-[#000080] hover:bg-blue-900 text-white border-b-2 border-emerald-400 font-black px-2 py-1 rounded-none transition "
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
                                className="inline-flex items-center gap-1 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white border-b-2 border-[#000080] font-black px-2 py-1 rounded-none transition "
                              >
                                <span>✎</span>
                                <span>এডিট</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteStudent(st.id, studentDisplayName)
                                }
                                className="inline-flex items-center gap-1 text-[11px] bg-red-600 hover:bg-red-700 text-white border-b-2 border-[#000080] font-black px-2 py-1 rounded-none transition "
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
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 text-left">
          <div className="bg-white rounded-none max-w-md w-full border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl overflow-hidden">
            {/* উপরের ত্রি-রঙা স্ট্রাইপ (Blue - Red - Yellow) */}
            <div className="w-full h-1.5 flex">
              <div className="flex-1 bg-[#000080]" />
              <div className="flex-1 bg-red-600" />
              <div className="flex-1 bg-yellow-400" />
            </div>

            {/* মোডাল হেডার */}
            <div className="bg-linear-to-r from-[#000080] via-blue-950 to-red-900 px-5 py-3.5 text-white flex items-center justify-between border-b-2 border-yellow-400">
              <div className="min-w-0">
                <span className="inline-block bg-yellow-400 text-[#000080] text-[10px] font-black px-2 py-0.5 uppercase tracking-wider truncate max-w-full">
                  {editingStudent.email ||
                    editingStudent.phone ||
                    "শিক্ষার্থী প্রোফাইল"}
                </span>
                <h3 className="text-base sm:text-lg font-black text-white mt-1 leading-tight">
                  ✎ শিক্ষার্থীর তথ্য এডিট করুন
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="w-8 h-8 bg-red-600 hover:bg-yellow-400 text-white hover:text-[#000080] border border-yellow-300/60 flex items-center justify-center font-black text-xs transition  shrink-0"
              >
                ✕
              </button>
            </div>

            {/* এডিট ফর্ম */}
            <form onSubmit={handleUpdateStudent} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-black text-[#000080] mb-1">
                  পূর্ণ নাম <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={editStName}
                  onChange={(e) => setEditStName(e.target.value)}
                  required
                  className="w-full bg-blue-50/60 border-2 border-[#000080]/20 focus:border-[#000080] rounded-none p-2.5 text-sm font-bold text-[#000080] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-[#000080] mb-1">
                    শ্রেণি / বিভাগ
                  </label>
                  <select
                    value={editStClass}
                    onChange={(e) => setEditStClass(e.target.value)}
                    className="w-full bg-blue-50/60 border-2 border-[#000080]/20 focus:border-[#000080] rounded-none p-2.5 text-xs sm:text-sm font-black text-[#000080] focus:outline-none "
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
                  <label className="block text-xs font-black text-[#000080] mb-1">
                    রোল নম্বর
                  </label>
                  <input
                    type="text"
                    value={editStRoll}
                    onChange={(e) => setEditStRoll(e.target.value)}
                    placeholder="যেমন: ১০৫"
                    className="w-full bg-blue-50/60 border-2 border-[#000080]/20 focus:border-[#000080] rounded-none p-2.5 text-sm font-bold text-[#000080] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-[#000080] mb-1">
                  শিক্ষা প্রতিষ্ঠান
                </label>
                <input
                  type="text"
                  value={editStInstitution}
                  onChange={(e) => setEditStInstitution(e.target.value)}
                  placeholder="কলেজ বা স্কুলের নাম"
                  className="w-full bg-blue-50/60 border-2 border-[#000080]/20 focus:border-[#000080] rounded-none p-2.5 text-sm font-bold text-[#000080] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#000080] mb-1">
                  মোবাইল নম্বর
                </label>
                <input
                  type="tel"
                  value={editStPhone}
                  onChange={(e) => setEditStPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full bg-blue-50/60 border-2 border-[#000080]/20 focus:border-[#000080] rounded-none p-2.5 text-sm font-bold text-[#000080] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t-2 border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-300 rounded-none text-xs sm:text-sm font-black transition "
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-gradient-to-r from-[#000080] to-red-600 hover:from-red-600 hover:to-[#000080] text-yellow-300 hover:text-white border-b-2 border-yellow-400 rounded-none text-xs sm:text-sm font-black px-5 py-2 shadow-md transition "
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 z-50 text-left">
          <div className="bg-white w-full max-w-xl rounded-2xl border-2 border-[#000080] shadow-2xl overflow-hidden">
            <div className="bg-[#000080] text-white px-5 py-3.5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black">
                  🔐 বিষয় অ্যাক্সেস নিয়ন্ত্রণ —{" "}
                  {accessStudent.name || "শিক্ষার্থী"}
                </h3>
                <p className="text-xs text-yellow-300 mt-0.5">
                  শ্রেণি/ট্র্যাক: {accessStudent.studentClass || "নির্ধারিত নয়"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAccessStudent(null)}
                className="text-white hover:text-yellow-300 font-black text-sm px-2 "
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs font-bold text-slate-600">
                নিচের যে যে বিষয়ে টিক দেবেন, এই শিক্ষার্থী শুধুমাত্র সেই
                বিষয়গুলোই দেখতে ও পরীক্ষা দিতে পারবে।
              </p>

              <div className="max-h-64 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 border border-slate-200 p-3 rounded-xl bg-slate-50">
                {subjects.map((sub) => {
                  const isChecked = tempAllowedSubjects.includes(sub.id);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => toggleStudentSubjectAccess(sub.id)}
                      className={`p-2.5 rounded-xl border text-left transition  flex items-center justify-between gap-2 ${
                        isChecked
                          ? "bg-[#000080] text-yellow-300 border-[#000080]"
                          : "bg-white text-[#000080] border-slate-200 hover:bg-blue-50"
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-xs font-black truncate">
                          {sub.title}
                        </span>
                        <span
                          className={`block text-[10px] truncate ${
                            isChecked ? "text-blue-200" : "text-slate-500"
                          }`}
                        >
                          {sub.targetClass || "সকল"}
                        </span>
                      </div>
                      <span className="text-xs font-black shrink-0">
                        {isChecked ? "✓" : "+"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setAccessStudent(null)}
                  className="px-4 py-2 text-xs font-bold bg-slate-100 text-slate-700 rounded-xl "
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  disabled={savingAccess}
                  onClick={handleSaveSubjectAccess}
                  className="px-5 py-2 text-xs font-black bg-[#000080] hover:bg-emerald-600 text-yellow-300 hover:text-white rounded-xl  transition"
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
