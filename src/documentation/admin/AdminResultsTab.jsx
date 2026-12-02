import { useState } from "react";
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminResultsTab({
  results,
  students,
  filteredAdminSubjects,
  onReviewResult,
}) {
  const [resultFilter, setResultFilter] = useState("all");
  const [expandedResultStudent, setExpandedResultStudent] = useState(null);
  const [expandedResultSubject, setExpandedResultSubject] = useState(null);
  const [seenExamIds, setSeenExamIds] = useState(() => {
    try {
      const saved = localStorage.getItem("admin_seen_exam_ids");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const markStudentExamsAsSeen = (examList) => {
    setSeenExamIds((prev) => {
      const next = new Set(prev);
      examList.forEach((ex) => {
        if (ex.id) next.add(ex.id);
      });
      try {
        localStorage.setItem("admin_seen_exam_ids", JSON.stringify([...next]));
      } catch {}
      return next;
    });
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

  const filteredResults =
    resultFilter === "all"
      ? results
      : results.filter((r) => r.subjectTitle === resultFilter);

  const handleExportResultsCSV = () => {
    if (filteredResults.length === 0) {
      return alert("ডাউনলোড করার মতো কোনো ফলাফল নেই।");
    }

    const headers = [
      "Student Email",
      "Subject",
      "Quiz Set",
      "Score",
      "Total",
      "Date",
    ];
    const rows = filteredResults.map((r) => [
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
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "student_quiz_results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const studentGroupsMap = {};
  filteredResults.forEach((r) => {
    const matchedStudent = students.find((s) => s.id === r.userId);
    const displayName =
      r.studentName ||
      r.userName ||
      matchedStudent?.name ||
      matchedStudent?.fullName ||
      "নাম দেওয়া হয়নি";
    const displayRoll =
      r.studentRoll || matchedStudent?.rollNumber || matchedStudent?.roll || "";
    const contact =
      (r.userEmail && r.userEmail !== "Unknown" ? r.userEmail : "") ||
      r.userPhone ||
      matchedStudent?.email ||
      matchedStudent?.phone ||
      "";

    const groupKey = r.userId || contact || r.id;
    if (!studentGroupsMap[groupKey]) {
      studentGroupsMap[groupKey] = {
        groupKey,
        name: displayName,
        roll: displayRoll,
        contact,
        exams: [],
      };
    }

    const subTitle = (r.subjectTitle || "").trim() || "সাধারণ বিষয়";
    studentGroupsMap[groupKey].exams.push({ ...r, _cleanSub: subTitle });
  });

  const groupedStudentResults = Object.values(studentGroupsMap).map((g) => ({
    ...g,
    unseenCount: g.exams.filter((ex) => ex.id && !seenExamIds.has(ex.id))
      .length,
  }));
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-200 shadow-2xs space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#000080]">
            শিক্ষার্থীদের কুইজ ফলাফল ({groupedStudentResults.length} জন)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            প্রোফাইলের "Subject এর Result দেখুন" বাটনে ক্লিক করে বিষয়ভিত্তিক
            কুইজ সংখ্যা, পাস/ফেল ও উত্তরপত্র দেখুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="bg-slate-100 text-sm font-semibold text-[#000080] rounded-lg p-2 focus:outline-none cursor-pointer"
          >
            <option value="all">সব বিষয়</option>
            {filteredAdminSubjects.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportResultsCSV}
            className="bg-[#16697a] hover:bg-[#115361] text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer transition"
          >
            CSV ডাউনলোড
          </button>
        </div>
      </div>

      {groupedStudentResults.length === 0 ? (
        <p className="text-center text-sm text-gray-500 py-10">
          এখনো কোনো শিক্ষার্থী কুইজ সম্পন্ন করেনি।
        </p>
      ) : (
        <div className="divide-y divide-gray-200 border border-gray-200 rounded-xl overflow-hidden">
          {groupedStudentResults.map((stGroup) => {
            const isExpanded = expandedResultStudent === stGroup.groupKey;
            const examsBySubject = {};
            stGroup.exams.forEach((exam) => {
              if (!examsBySubject[exam._cleanSub]) {
                examsBySubject[exam._cleanSub] = [];
              }
              examsBySubject[exam._cleanSub].push(exam);
            });

            return (
              <div key={stGroup.groupKey} className="bg-white">
                <div
                  className={`px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 transition ${
                    isExpanded ? "bg-blue-50/80" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <div className="w-10 h-10 rounded-full bg-[#000080] text-yellow-300 font-black text-sm flex items-center justify-center shadow-xs">
                        {stGroup.name.charAt(0).toUpperCase()}
                      </div>
                      {stGroup.unseenCount > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-black min-w-[20px] h-5 px-1 rounded-full border-2 border-white flex items-center justify-center animate-bounce shadow-md">
                          +{stGroup.unseenCount}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="font-bold text-[#000080] text-sm sm:text-base flex items-center gap-2 flex-wrap">
                        <span>{stGroup.name}</span>
                        {stGroup.roll && (
                          <span className="text-xs font-semibold text-[#16697a] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            রোল: {stGroup.roll}
                          </span>
                        )}
                        {stGroup.unseenCount > 0 && (
                          <span className="inline-flex items-center gap-1 bg-red-600 text-yellow-300 text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse">
                            🔔 নতুন {stGroup.unseenCount}টি পরীক্ষা
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 truncate mt-0.5">
                        {stGroup.contact || "তথ্য পাওয়া যায়নি"} • মোট পরীক্ষা:{" "}
                        {stGroup.exams.length}টি
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isExpanded) {
                        setExpandedResultStudent(null);
                        setExpandedResultSubject(null);
                      } else {
                        setExpandedResultStudent(stGroup.groupKey);
                        setExpandedResultSubject(null);
                        markStudentExamsAsSeen(stGroup.exams);
                      }
                    }}
                    className={`inline-flex items-center gap-2 text-xs sm:text-sm font-black px-4 py-2 rounded-xl border-b-2 transition cursor-pointer shrink-0 ${
                      isExpanded
                        ? "bg-red-600 text-yellow-300 border-yellow-400"
                        : "bg-[#000080] hover:bg-indigo-800 text-yellow-300 border-red-600 shadow-xs"
                    }`}
                  >
                    <span>📚</span>
                    <span>
                      {isExpanded
                        ? "Subject তালিকা বন্ধ করুন"
                        : "Subject এর Result দেখুন"}
                    </span>
                    <span>{isExpanded ? "▲" : "▼"}</span>
                  </button>
                </div>
                {isExpanded && (
                  <div className="bg-slate-50/95 border-t border-gray-200 p-4 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {Object.entries(examsBySubject).map(
                        ([subTitle, subExams]) => {
                          const subKey = `${stGroup.groupKey}_${subTitle}`;
                          const isSubOpen = expandedResultSubject === subKey;
                          return (
                            <button
                              key={subTitle}
                              type="button"
                              onClick={() =>
                                setExpandedResultSubject(
                                  isSubOpen ? null : subKey,
                                )
                              }
                              className={`inline-flex items-center gap-2 text-xs font-black px-3.5 py-2 rounded-xl border-b-2 transition cursor-pointer ${
                                isSubOpen
                                  ? "bg-[#000080] text-yellow-300 border-red-600 shadow-sm"
                                  : "bg-white hover:bg-blue-50 text-[#000080] border-blue-300"
                              }`}
                            >
                              <span>📘 {subTitle}</span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full ${
                                  isSubOpen
                                    ? "bg-yellow-400 text-[#000080]"
                                    : "bg-blue-100 text-[#000080]"
                                }`}
                              >
                                {subExams.length}টি কুইজ
                              </span>
                            </button>
                          );
                        },
                      )}
                    </div>

                    {Object.entries(examsBySubject).map(
                      ([subTitle, subExams]) => {
                        const subKey = `${stGroup.groupKey}_${subTitle}`;
                        if (expandedResultSubject !== subKey) return null;

                        const passedCount = subExams.filter((ex) => {
                          const pct =
                            ex.total > 0
                              ? (Number(ex.score) / Number(ex.total)) * 100
                              : 0;
                          return pct >= 40;
                        }).length;

                        return (
                          <div
                            key={subTitle}
                            className="bg-white border-2 border-[#000080]/20 rounded-xl overflow-hidden shadow-sm mt-2"
                          >
                            <div className="bg-blue-50 px-4 py-2.5 border-b border-blue-100 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs sm:text-sm font-black text-[#000080]">
                                📘 {subTitle} — মোট কুইজ: {subExams.length}টি
                              </span>
                              <div className="flex items-center gap-2 text-xs font-black">
                                <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                                  ✅ পাস: {passedCount}টি
                                </span>
                                <span className="bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full">
                                  ❌ ফেল: {subExams.length - passedCount}টি
                                </span>
                              </div>
                            </div>

                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                <thead>
                                  <tr className="bg-slate-50 border-b border-gray-200 text-gray-600 text-[11px] uppercase">
                                    <th className="py-2.5 px-3">
                                      কুইজ সেট / অধ্যায়
                                    </th>
                                    <th className="py-2.5 px-3">স্কোর</th>
                                    <th className="py-2.5 px-3">
                                      ফলাফল (পাস/ফেল)
                                    </th>
                                    <th className="py-2.5 px-3">
                                      তারিখ ও সময়
                                    </th>
                                    <th className="py-2.5 px-3">উত্তরপত্র</th>
                                    <th className="py-2.5 px-3 text-right">
                                      অ্যাকশন
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                  {subExams.map((r) => {
                                    const pct =
                                      r.total > 0
                                        ? (Number(r.score) / Number(r.total)) *
                                          100
                                        : 0;
                                    const isPass = pct >= 40;

                                    return (
                                      <tr
                                        key={r.id}
                                        className="hover:bg-slate-50"
                                      >
                                        <td className="py-2.5 px-3 font-semibold text-gray-800">
                                          {r.quizTitle || "সাধারণ কুইজ"}
                                        </td>
                                        <td className="py-2.5 px-3 font-black text-[#000080]">
                                          {r.score} / {r.total}
                                        </td>
                                        <td className="py-2.5 px-3">
                                          {isPass ? (
                                            <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 border border-emerald-300 text-[11px] font-black px-2.5 py-0.5 rounded-full">
                                              ✅ পাস
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 border border-red-300 text-[11px] font-black px-2.5 py-0.5 rounded-full">
                                              ❌ ফেল
                                            </span>
                                          )}
                                        </td>
                                        <td className="py-2.5 px-3 text-xs text-gray-500">
                                          {r.submittedAt?.toDate
                                            ? r.submittedAt
                                                .toDate()
                                                .toLocaleString("bn-BD")
                                            : "এইমাত্র"}
                                        </td>
                                        <td className="py-2.5 px-3">
                                          <button
                                            type="button"
                                            onClick={() => onReviewResult(r)}
                                            className="text-xs bg-[#16697a] hover:bg-[#115361] text-white font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                                          >
                                            উত্তর দেখুন
                                          </button>
                                        </td>
                                        <td className="py-2.5 px-3 text-right">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleDeleteResult(r.id)
                                            }
                                            className="text-xs bg-red-100 hover:bg-red-200 text-red-700 font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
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
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
