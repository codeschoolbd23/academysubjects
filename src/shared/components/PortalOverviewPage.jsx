import { useNavigate } from "react-router-dom";
import IsolatedSectionShell from "../layouts/IsolatedSectionShell";
import { useMultiSectionAccess } from "../utils/useMultiSectionAccess";
import { STUDENT_CLASSES, ADMISSION_TRACKS, JOB_SECTORS } from "../../core/platformCatalog";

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
      <div className="space-y-4">
        <section className="rounded-2xl p-5 shadow-xs space-y-2">
          <span className="inline-block rounded-lg px-2.5 py-0.5 text-[11px] font-bold uppercase">Preface by Medha Sir</span>
          <h2 className="text-lg sm:text-xl font-black">“সঠিক দিকনির্দেশনা ও নিয়মিত অনুশীলনই সাফল্যের মূল চাবিকাঠি” — Medha Sir</h2>
          <p className="text-xs sm:text-sm">
            প্রথম শ্রেণি থেকে দ্বাদশ শ্রেণি, বিশ্ববিদ্যালয়-ইঞ্জিনিয়ারিং-মেডিকেল ভর্তি এবং BCS, Bank, NTRCA ও Primary চাকরি প্রস্তুতির জন্য অনুমোদিত সেকশনগুলো নিচে দেখানো হয়েছে।
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Student Card */}
          <div className="rounded-2xl p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <span className="rounded-md px-2 py-0.5 text-[10px] font-bold">CLASS 1 TO 12</span>
              <h3 className="text-base font-black">শিক্ষার্থী সেকশন</h3>
              <p className="text-xs">অনুমোদিত শ্রেণি: {isAdmin ? "সকল শ্রেণি" : (permissions.allowedClasses.join(", ") || "অনুমতি নেই")}</p>
            </div>
            {canStudent ? (
              <button type="button" onClick={() => navigate("/section/student")} className="w-full">▶ Student Section-? ?????? ????</button>
            ) : (
              <button type="button" onClick={() => navigate("/profile/payment?section=student")} className="w-full">🛒 ????? Buy ????</button>
            )}
          </div>

          {/* Admission Card */}
          <div className="rounded-2xl p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <span className="rounded-md px-2 py-0.5 text-[10px] font-bold">ADMISSION</span>
              <h3 className="text-base font-black">ভর্তি পরীক্ষা সেকশন</h3>
              <p className="text-xs">অনুমোদিত ট্র্যাক: {isAdmin ? "University, Eng, Medical" : (permissions.allowedAdmissionTracks.join(", ").toUpperCase() || "অনুমতি নেই")}</p>
            </div>
            {canAdmission ? (
              <button type="button" onClick={() => navigate("/section/admission")} className="w-full">▶ Admission Section-? ?????? ????</button>
            ) : (
              <button type="button" onClick={() => navigate("/profile/payment?section=admission")} className="w-full">🛒 ????? Buy ????</button>
            )}
          </div>

          {/* Job Card */}
          <div className="rounded-2xl p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <span className="rounded-md px-2 py-0.5 text-[10px] font-bold">JOB PORTAL</span>
              <h3 className="text-base font-black">চাকরি প্রস্তুতি সেকশন</h3>
              <p className="text-xs">অনুমোদিত সেক্টর: {isAdmin ? "All Job Sectors" : (permissions.allowedJobSectors.join(", ").toUpperCase() || "অনুমতি নেই")}</p>
            </div>
            {canJob ? (
              <button type="button" onClick={() => navigate("/section/job")} className="w-full">▶ Job Section-? ?????? ????</button>
            ) : (
              <button type="button" onClick={() => navigate("/profile/payment?section=job")} className="w-full">🛒 ????? Buy ????</button>
            )}
          </div>
        </div>
      </div>
    </IsolatedSectionShell>
  );
}