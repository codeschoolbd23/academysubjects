import { useNavigate } from "react-router-dom";
import IsolatedSectionShell from "../../../shared/layouts/IsolatedSectionShell";
import { useMultiSectionAccess } from "../../../shared/utils/useMultiSectionAccess";
import { JOB_SECTORS } from "../../../core/platformCatalog";

export default function JobSectionLayout() {
  const navigate = useNavigate();
  const { loading, permissions, isAdmin } = useMultiSectionAccess();
  // STRICT_ACCESS_GUARD
  if (!loading && !isAdmin && !permissions.job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <div className="max-w-md rounded-2xl p-6 space-y-3">
          <div className="text-3xl">🔒</div>
          <h2 className="text-lg font-black">এই সেকশনে অ্যাক্সেস অনুমোদিত নয়</h2>
          <p className="text-xs">অ্যাডমিন পারমিশন না দিলে এই সেকশনে প্রবেশ করা যাবে না।</p>
          <div className="flex justify-center gap-2 pt-2">
            <button type="button" onClick={() => navigate("/portal")}>হোমে ফিরুন</button>
            <button type="button" onClick={() => navigate("/profile/payment?section=job")}>🛒 ????? Buy ????</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <IsolatedSectionShell
      sectionKey="job"
      title="চাকরি প্রস্তুতি (Job Section)"
      subtitle="BCS, Bank, NTRCA, Primary ও Other Job কোর্স"
      badge="JOB SECTION"
      permissions={permissions}
      isAdmin={isAdmin}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3">
          <span className="text-xs font-bold">🎁 ফ্রি ফিচার: চলমান নিয়োগ বিজ্ঞপ্তি সবার জন্য উন্মুক্ত</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => navigate("/job/circulars")}>📢 ????? ?????????</button>
            <button type="button" onClick={() => navigate("/job")}>?? ???? ?????</button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {JOB_SECTORS.map((sec) => {
            const unlocked = isAdmin || permissions.allowedJobSectors.includes(sec.id);
            return (
              <div key={sec.id} className="rounded-2xl p-4 shadow-xs flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase">{sec.id}</span>
                    <span className="text-sm font-black">{unlocked ? "✅ Enrolled" : `৳${sec.price}`}</span>
                  </div>
                  <h3 className="text-base font-black">{sec.title}</h3>
                  <p className="text-xs">{sec.desc}</p>
                </div>
                {unlocked ? (
                  <button type="button" onClick={() => navigate("/job")} className="w-full">▶ ???? ????? ???? ????</button>
                ) : (
                  <button type="button" onClick={() => navigate(`/profile/payment?section=job&item=${sec.id}&price=${sec.price}`)} className="w-full">🛒 ????? Buy ???? (৳{sec.price})</button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </IsolatedSectionShell>
  );
}