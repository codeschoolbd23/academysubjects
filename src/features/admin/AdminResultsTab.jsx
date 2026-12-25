import Footer from "../../components/shared/Footer";
import {
  DEFAULT_HUMAN_AVATAR,
  OFFLINE_HUMAN_AVATAR,
} from "../../utils/avatarHelper";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminResultsTab({
  results,
  students,
  filteredAdminSubjects,
  onReviewResult,
  initialSearchQuery = "",
}) {
  const navigate = useNavigate();
  const [resultFilter, setResultFilter] = useState("all");
  const [studentSearchQuery, setStudentSearchQuery] = useState(
    initialSearchQuery || "",
  );
  useEffect(() => {
    setStudentSearchQuery(initialSearchQuery || "");
  }, [initialSearchQuery]);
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
    const displayPhoto =
      matchedStudent?.photoURL ||
      matchedStudent?.avatar ||
      matchedStudent?.profileImage ||
      r.photoURL ||
      "";
    if (!studentGroupsMap[groupKey]) {
      studentGroupsMap[groupKey] = {
        groupKey,
        name: displayName,
        photoURL: displayPhoto,
        roll: displayRoll,
        contact,
        exams: [],
      };
    }

    const subTitle = (r.subjectTitle || "").trim() || "সাধারণ বিষয়";
    studentGroupsMap[groupKey].exams.push({ ...r, _cleanSub: subTitle });
  });

  const groupedStudentResults = Object.values(studentGroupsMap)
    .filter((g) => {
      const q = studentSearchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        (g.name || "").toLowerCase().includes(q) ||
        (g.contact || "").toLowerCase().includes(q) ||
        String(g.roll || "")
          .toLowerCase()
          .includes(q)
      );
    })
    .map((g) => ({
      ...g,
      unseenCount: g.exams.filter((ex) => ex.id && !seenExamIds.has(ex.id))
        .length,
    }));
  return (
    <div className="space-y-2 rounded-none border-0 bg-transparent p-2 p-2.5 text-left shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-1.5 bg-transparent">
        <div>
          <h2 className="text-lg font-bold">
            শিক্ষার্থীদের কুইজ ফলাফল ({groupedStudentResults.length} জন)
          </h2>
          <p className="mt-0.5 text-xs">
            প্রোফাইলের "ফলাফল" বাটনে ক্লিক করে বিষয়ভিত্তিক কুইজ সংখ্যা, পাস/ফেল ও
            উত্তরপত্র দেখুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 bg-transparent">
          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="rounded-none p-2 text-sm font-semibold focus:outline-none"
          >
            <option value="all">সব বিষয়</option>
            {filteredAdminSubjects.map((s, idx) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportResultsCSV}
            className="btn btn-xs btn-outline btn-primary rounded-lg rounded-xl border-0 px-2 py-2 text-xs font-extrabold font-semibold shadow-xs transition transition-all duration-200"
          >
            CSV ডাউনলোড
          </button>
        </div>
      </div>

      {groupedStudentResults.length === 0 ? (
        <p className="py-10 text-center text-sm">
          এখনো কোনো শিক্ষার্থী কুইজ সম্পন্ন করেনি।
        </p>
      ) : (
        <div className="overflow-hidden rounded-none border-0 bg-transparent">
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
              <div key={stGroup.groupKey} className="bg-transparent">
                <div
                  className={`flex flex-wrap items-center justify-between gap-1.5 px-2 py-2 transition ${
                    isExpanded ? "" : ""
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-1.5 bg-transparent">
                    <div className="relative shrink-0 bg-transparent">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-none border-0 bg-transparent shadow-xs">
                        <img
                          src={stGroup.photoURL || DEFAULT_HUMAN_AVATAR}
                          alt={stGroup.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      {stGroup.unseenCount > 0 && (
                        <span className="pointer-events-none absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] animate-bounce items-center justify-center rounded-none border-0 px-1 text-[10px] font-semibold shadow-md">
                          +{stGroup.unseenCount}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 bg-transparent">
                      <div className="flex flex-wrap items-center gap-2 bg-transparent text-base text-sm font-bold">
                        <span>{stGroup.name}</span>
                        {stGroup.roll && (
                          <span className="rounded-none border-0 px-2 py-0.5 text-xs font-semibold">
                            রোল: {stGroup.roll}
                          </span>
                        )}
                        {stGroup.unseenCount > 0 && (
                          <span className="inline-flex animate-pulse items-center gap-1 rounded-none px-2 py-0.5 text-[10px] font-semibold">
                            🔔 নতুন {stGroup.unseenCount}টি পরীক্ষা
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate bg-transparent text-xs">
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
                    className={`inline-flex shrink-0 items-center gap-2 rounded-none px-2 py-2 text-sm text-xs font-semibold transition ${
                      isExpanded ? " " : " border-0 shadow-xs "
                    }`}
                  >
                    <span>📚</span>
                    <span>{isExpanded ? "পরীক্ষার বিষয়" : "ফলাফল"}</span>
                    <span>{isExpanded ? "▲" : "▼"}</span>
                  </button>
                </div>
                {isExpanded && (
                  <div className="space-y-1.5 bg-transparent p-2">
                    <div className="flex flex-wrap items-center gap-2 bg-transparent">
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
                              className={`inline-flex items-center gap-2 rounded-none px-3.5 py-2 text-xs font-semibold transition ${
                                isSubOpen ? " border-0 shadow-sm" : " "
                              }`}
                            >
                              <span>📘 {subTitle}</span>
                              <span
                                className={`rounded-none px-2 py-0.5 text-[10px] ${
                                  isSubOpen ? " " : " "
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
                            className="mt-2 overflow-hidden rounded-none border-0 bg-transparent shadow-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 bg-transparent px-2 py-2.5">
                              <span className="text-sm text-xs font-semibold">
                                📘 {subTitle} — মোট কুইজ: {subExams.length}টি
                              </span>
                              <div className="flex items-center gap-2 bg-transparent text-xs font-semibold">
                                <span className="rounded-none px-2.5 py-0.5">
                                  ✅ পাস: {passedCount}টি
                                </span>
                                <span className="rounded-none px-2.5 py-0.5">
                                  ❌ ফেল: {subExams.length - passedCount}টি
                                </span>
                              </div>
                            </div>

                            <div className="overflow-x-auto bg-transparent">
                              <table className="w-full border-0 bg-transparent text-left text-sm text-xs">
                                <thead>
                                  <tr className="bg-transparent text-[11px] uppercase">
                                    <th className="bg-transparent px-3 py-2.5">
                                      কুইজ সেট / অধ্যায়
                                    </th>
                                    <th className="bg-transparent px-3 py-2.5">
                                      স্কোর
                                    </th>
                                    <th className="bg-transparent px-3 py-2.5">
                                      ফলাফল (পাস/ফেল)
                                    </th>
                                    <th className="bg-transparent px-3 py-2.5">
                                      তারিখ ও সময়
                                    </th>
                                    <th className="bg-transparent px-3 py-2.5">
                                      উত্তরপত্র
                                    </th>
                                    <th className="bg-transparent px-3 py-2.5 text-right">
                                      অ্যাকশন
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="bg-transparent">
                                  {subExams.map((r) => {
                                    const pct =
                                      r.total > 0
                                        ? (Number(r.score) / Number(r.total)) *
                                          100
                                        : 0;
                                    const isPass = pct >= 40;

                                    return (
                                      <tr key={r.id} className="bg-transparent">
                                        <td className="bg-transparent px-3 py-2.5 font-semibold">
                                          {r.quizTitle || "সাধারণ কুইজ"}
                                        </td>
                                        <td className="bg-transparent px-3 py-2.5 font-semibold">
                                          {r.score} / {r.total}
                                        </td>
                                        <td className="bg-transparent px-3 py-2.5">
                                          {isPass ? (
                                            <span className="inline-flex items-center gap-1 rounded-none border-0 px-2.5 py-0.5 text-[11px] font-semibold">
                                              ✅ পাস
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-1 rounded-none border-0 px-2.5 py-0.5 text-[11px] font-semibold">
                                              ❌ ফেল
                                            </span>
                                          )}
                                        </td>
                                        <td className="bg-transparent px-3 py-2.5 text-xs">
                                          {r.submittedAt?.toDate
                                            ? r.submittedAt
                                                .toDate()
                                                .toLocaleString("bn-BD")
                                            : "এইমাত্র"}
                                        </td>
                                        <td className="bg-transparent px-3 py-2.5">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              onReviewResult(r);
                                              navigate("/admin/answer-review");
                                            }}
                                            className="rounded-none px-3 py-1.5 text-xs font-semibold transition"
                                          >
                                            উত্তর দেখুন
                                          </button>
                                        </td>
                                        <td className="bg-transparent px-3 py-2.5 text-right">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleDeleteResult(r.id)
                                            }
                                            className="btn btn-xs btn-error delete-btn-red rounded-lg rounded-none px-3 py-1.5 text-xs font-semibold text-white transition"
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
