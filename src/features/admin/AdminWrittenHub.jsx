import AdminCreativeQuestionBuilder from "./AdminCreativeQuestionBuilder";
import { useState } from "react";
import AdminNavbar from "../../components/shared/AdminNavbar";
import AdminEnglishPartABuilder from "./AdminEnglishPartABuilder";
import AdminEnglishSecondPaperBuilder from "./AdminEnglishSecondPaperBuilder";

const CLASSES = [
  "All Classes",
  "ষষ্ঠ শ্রেণি (Class 6)",
  "সপ্তম শ্রেণি (Class 7)",
  "অষ্টম শ্রেণি (Class 8)",
  "নবম-দশম (বিজ্ঞান)",
  "নবম-দশম (মানবিক)",
  "নবম-দশম (ব্যবসায় শিক্ষা)",
  "একাদশ-দ্বাদশ (বিজ্ঞান)",
  "একাদশ-দ্বাদশ (মানবিক)",
  "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
];

export default function AdminWrittenHub() {
  const [subjectTab, setSubjectTab] = useState("cq");
  const [targetClass, setTargetClass] = useState("All Classes");

  return (
    <div className="bg-base-200 min-h-screen pb-12">
      <AdminNavbar />
      <div
        style={{ paddingTop: "88px" }}
        className="mx-auto max-w-6xl px-3 sm:px-5"
      >
        <div className="card bg-base-100 border-primary/20 flex-row flex-wrap items-center justify-between gap-3 rounded-3xl border-2 p-4 shadow-md">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-warning text-neutral font-semibold">
              WRITTEN SUBJECT
            </span>
            <button
              type="button"
              onClick={() => setSubjectTab("cq")}
              className={`btn btn-sm rounded-full font-semibold ${subjectTab === "cq" ? "btn-success text-white shadow-sm" : "btn-outline"}`}
            >
              CQ Guide Builder
            </button>
            <button
              type="button"
              onClick={() => setSubjectTab("eng1")}
              className={`btn btn-sm rounded-full font-semibold ${subjectTab === "eng1" ? "btn-primary text-white shadow-sm" : "btn-outline"}`}
            >
              English 1st Paper (Part A)
            </button>
            <button
              type="button"
              onClick={() => setSubjectTab("eng2")}
              className={`btn btn-sm rounded-full font-semibold ${subjectTab === "eng2" ? "btn-error text-white shadow-sm" : "btn-outline"}`}
            >
              English 2nd Paper (Grammar)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold">Target Class:</span>
            <select
              value={targetClass}
              onChange={(e) => setTargetClass(e.target.value)}
              className="select select-bordered select-sm rounded-full border-amber-500 font-semibold"
            >
              {CLASSES.map((cName) => (
                <option key={cName} value={cName}>
                  {cName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {subjectTab === "cq" ? (
        <AdminCreativeQuestionBuilder targetClass={targetClass} />
      ) : subjectTab === "eng1" ? (
        <AdminEnglishPartABuilder targetClass={targetClass} />
      ) : (
        <AdminEnglishSecondPaperBuilder targetClass={targetClass} />
      )}
    </div>
  );
}
