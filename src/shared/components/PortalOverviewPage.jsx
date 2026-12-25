import { useNavigate } from "react-router-dom";
import IsolatedSectionShell from "../layouts/IsolatedSectionShell";
import { useMultiSectionAccess } from "../utils/useMultiSectionAccess";

export default function PortalOverviewPage() {
  const navigate = useNavigate();
  const { permissions, isAdmin } = useMultiSectionAccess();

  const canStudent = isAdmin || permissions.student;
  const canAdmission = isAdmin || permissions.admission;
  const canJob = isAdmin || permissions.job;

  return (
    <IsolatedSectionShell
      title="মেধাপালস (MedhaPulse) — শিক্ষা ও ক্যারিয়ার পোর্টাল"
      subtitle="Preface by Medha Sir • অনুমোদিত সেকশনে প্রবেশ করুন অথবা নতুন কোর্স Buy করুন"
      badge="MEDHA SIR PREFACE"
      permissions={permissions}
      isAdmin={isAdmin}
    >
      <div className="space-y-4 text-left">
        <section
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="card space-y-2 rounded-3xl border border-amber-400/50 p-5 text-white shadow-lg sm:p-6"
        >
          <span className="badge badge-warning badge-sm text-neutral font-semibold tracking-wider uppercase">
            Preface by Medha Sir
          </span>
          <h2 className="text-lg leading-snug font-semibold text-white sm:text-xl">
            “সঠিক দিকনির্দেশনা ও নিয়মিত অনুশীলনই সাফল্যের মূল চাবিকাঠি” — Medha Sir
          </h2>
          <p className="text-xs leading-relaxed font-medium text-slate-200 sm:text-sm">
            প্রথম শ্রেণি থেকে দ্বাদশ শ্রেণি, বিশ্ববিদ্যালয়-ইঞ্জিনিয়ারিং-মেডিকেল ভর্তি
            এবং BCS, Bank, NTRCA ও Primary চাকরি প্রস্তুতির জন্য অনুমোদিত সেকশনগুলো
            নিচে দেখানো হয়েছে।
          </p>
        </section>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Student Card */}
          <div className="card border-primary/15 bg-base-100 flex flex-col justify-between space-y-4 rounded-3xl border p-5 shadow-md">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="badge badge-primary badge-outline badge-xs font-semibold">
                  CLASS 1 TO 12
                </span>
                <span
                  className={`badge badge-xs font-semibold ${canStudent ? "badge-success text-white" : "badge-ghost"}`}
                >
                  {canStudent ? "✓ Active" : "Locked"}
                </span>
              </div>
              <h3 className="text-primary text-base font-semibold sm:text-lg">
                শিক্ষার্থী সেকশন
              </h3>
              <p className="text-base-content/75 text-xs leading-relaxed font-semibold">
                অনুমোদিত শ্রেণি:{" "}
                <span className="text-primary font-semibold">
                  {isAdmin
                    ? "সকল শ্রেণি"
                    : permissions.allowedClasses.join(", ") || "অনুমতি নেই"}
                </span>
              </p>
            </div>
            {canStudent ? (
              <button
                type="button"
                onClick={() => navigate("/section/student")}
                className="btn btn-sm btn-success w-full rounded-full font-semibold text-white shadow-xs"
              >
                ▶ Student Section-এ প্রবেশ করুন
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/profile/payment?section=student")}
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn btn-sm w-full rounded-full border-amber-400/70 font-semibold text-white shadow-sm"
              >
                🛒 কোর্স Buy করুন
              </button>
            )}
          </div>

          {/* Admission Card */}
          <div className="card border-primary/15 bg-base-100 flex flex-col justify-between space-y-4 rounded-3xl border p-5 shadow-md">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="badge badge-secondary badge-outline badge-xs font-semibold">
                  ADMISSION
                </span>
                <span
                  className={`badge badge-xs font-semibold ${canAdmission ? "badge-success text-white" : "badge-ghost"}`}
                >
                  {canAdmission ? "✓ Active" : "Locked"}
                </span>
              </div>
              <h3 className="text-primary text-base font-semibold sm:text-lg">
                ভর্তি পরীক্ষা সেকশন
              </h3>
              <p className="text-base-content/75 text-xs leading-relaxed font-semibold">
                অনুমোদিত ট্র্যাক:{" "}
                <span className="text-secondary font-semibold">
                  {isAdmin
                    ? "University, Eng, Medical"
                    : permissions.allowedAdmissionTracks
                        .join(", ")
                        .toUpperCase() || "অনুমতি নেই"}
                </span>
              </p>
            </div>
            {canAdmission ? (
              <button
                type="button"
                onClick={() => navigate("/section/admission")}
                className="btn btn-sm btn-success w-full rounded-full font-semibold text-white shadow-xs"
              >
                ▶ Admission Section-এ প্রবেশ করুন
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/profile/payment?section=admission")}
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn btn-sm w-full rounded-full border-amber-400/70 font-semibold text-white shadow-sm"
              >
                🛒 কোর্স Buy করুন
              </button>
            )}
          </div>

          {/* Job Card */}
          <div className="card border-primary/15 bg-base-100 flex flex-col justify-between space-y-4 rounded-3xl border p-5 shadow-md">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="badge badge-accent badge-outline badge-xs font-semibold">
                  JOB PORTAL
                </span>
                <span
                  className={`badge badge-xs font-semibold ${canJob ? "badge-success text-white" : "badge-ghost"}`}
                >
                  {canJob ? "✓ Active" : "Locked"}
                </span>
              </div>
              <h3 className="text-primary text-base font-semibold sm:text-lg">
                চাকরি প্রস্তুতি সেকশন
              </h3>
              <p className="text-base-content/75 text-xs leading-relaxed font-semibold">
                অনুমোদিত সেক্টর:{" "}
                <span className="text-primary font-semibold">
                  {isAdmin
                    ? "All Job Sectors"
                    : permissions.allowedJobSectors.join(", ").toUpperCase() ||
                      "অনুমতি নেই"}
                </span>
              </p>
            </div>
            {canJob ? (
              <button
                type="button"
                onClick={() => navigate("/section/job")}
                className="btn btn-sm btn-success w-full rounded-full font-semibold text-white shadow-xs"
              >
                ▶ Job Section-এ প্রবেশ করুন
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/profile/payment?section=job")}
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn btn-sm w-full rounded-full border-amber-400/70 font-semibold text-white shadow-sm"
              >
                🛒 কোর্স Buy করুন
              </button>
            )}
          </div>
        </div>
      </div>
    </IsolatedSectionShell>
  );
}
