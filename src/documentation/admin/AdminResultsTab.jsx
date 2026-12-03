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
    if (!window.confirm("আপনি কি এই পরীক্ষার ফলাফলটি স্থায়ীভাবে মুছে ফেলতে চান?"))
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
    <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#000080]">
            শিক্ষার্থীদের কুইজ ফলাফল ({groupedStudentResults.length} জন)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            প্রোফাইলের "Subject এর Result দেখুন" বাটনে ক্লিক করে বিষয়ভিত্তিক কুইজ
            সংখ্যা, পাস/ফেল ও উত্তরপত্র দেখুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="rounded-lg bg-slate-100 p-2 text-sm font-semibold text-[#000080] focus:outline-none"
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
            className="rounded-lg bg-[#16697a] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#115361]"
          >
            CSV ডাউনলোড
          </button>
        </div>
      </div>

      {groupedStudentResults.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          এখনো কোনো শিক্ষার্থী কুইজ সম্পন্ন করেনি।
        </p>
      ) : (
        <div className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200">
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
                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition ${
                    isExpanded ? "bg-blue-50/80" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative shrink-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#000080] text-sm font-black text-yellow-300 shadow-xs">
                        {stGroup.name.charAt(0).toUpperCase()}
                      </div>
                      {stGroup.unseenCount > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] animate-bounce items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-[10px] font-black text-white shadow-md">
                          +{stGroup.unseenCount}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#000080] sm:text-base">
                        <span>{stGroup.name}</span>
                        {stGroup.roll && (
                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-[#16697a]">
                            রোল: {stGroup.roll}
                          </span>
                        )}
                        {stGroup.unseenCount > 0 && (
                          <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-black text-yellow-300">
                            🔔 নতুন {stGroup.unseenCount}টি পরীক্ষা
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-gray-500">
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
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl border-b-2 px-4 py-2 text-xs font-black transition sm:text-sm ${
                      isExpanded
                        ? "border-yellow-400 bg-red-600 text-yellow-300"
                        : "border-red-600 bg-[#000080] text-yellow-300 shadow-xs hover:bg-indigo-800"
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
                  <div className="space-y-3 border-t border-gray-200 bg-slate-50/95 p-4">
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
                              className={`inline-flex items-center gap-2 rounded-xl border-b-2 px-3.5 py-2 text-xs font-black transition ${
                                isSubOpen
                                  ? "border-red-600 bg-[#000080] text-yellow-300 shadow-sm"
                                  : "border-blue-300 bg-white text-[#000080] hover:bg-blue-50"
                              }`}
                            >
                              <span>📘 {subTitle}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] ${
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
                            className="mt-2 overflow-hidden rounded-xl border-2 border-[#000080]/20 bg-white shadow-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 bg-blue-50 px-4 py-2.5">
                              <span className="text-xs font-black text-[#000080] sm:text-sm">
                                📘 {subTitle} — মোট কুইজ: {subExams.length}টি
                              </span>
                              <div className="flex items-center gap-2 text-xs font-black">
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-800">
                                  ✅ পাস: {passedCount}টি
                                </span>
                                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-red-700">
                                  ❌ ফেল: {subExams.length - passedCount}টি
                                </span>
                              </div>
                            </div>

                            <div className="overflow-x-auto">
                              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                                <thead>
                                  <tr className="border-b border-gray-200 bg-slate-50 text-[11px] text-gray-600 uppercase">
                                    <th className="px-3 py-2.5">
                                      কুইজ সেট / অধ্যায়
                                    </th>
                                    <th className="px-3 py-2.5">স্কোর</th>
                                    <th className="px-3 py-2.5">
                                      ফলাফল (পাস/ফেল)
                                    </th>
                                    <th className="px-3 py-2.5">তারিখ ও সময়</th>
                                    <th className="px-3 py-2.5">উত্তরপত্র</th>
                                    <th className="px-3 py-2.5 text-right">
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
                                        <td className="px-3 py-2.5 font-semibold text-gray-800">
                                          {r.quizTitle || "সাধারণ কুইজ"}
                                        </td>
                                        <td className="px-3 py-2.5 font-black text-[#000080]">
                                          {r.score} / {r.total}
                                        </td>
                                        <td className="px-3 py-2.5">
                                          {isPass ? (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-black text-emerald-800">
                                              ✅ পাস
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-100 px-2.5 py-0.5 text-[11px] font-black text-red-700">
                                              ❌ ফেল
                                            </span>
                                          )}
                                        </td>
                                        <td className="px-3 py-2.5 text-xs text-gray-500">
                                          {r.submittedAt?.toDate
                                            ? r.submittedAt
                                                .toDate()
                                                .toLocaleString("bn-BD")
                                            : "এইমাত্র"}
                                        </td>
                                        <td className="px-3 py-2.5">
                                          <button
                                            type="button"
                                            onClick={() => onReviewResult(r)}
                                            className="rounded-lg bg-[#16697a] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#115361]"
                                          >
                                            উত্তর দেখুন
                                          </button>
                                        </td>
                                        <td className="px-3 py-2.5 text-right">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleDeleteResult(r.id)
                                            }
                                            className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-200"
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
