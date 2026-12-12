import { useNavigate } from "react-router-dom";
import IsolatedSectionShell from "../../../shared/layouts/IsolatedSectionShell";
import { useMultiSectionAccess } from "../../../shared/utils/useMultiSectionAccess";
import { ADMISSION_TRACKS } from "../../../core/platformCatalog";

export default function AdmissionSectionLayout() {
  const navigate = useNavigate();
  const { loading, permissions, isAdmin } = useMultiSectionAccess();
  // STRICT_ACCESS_GUARD
  if (!loading && !isAdmin && !permissions.admission) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <div className="max-w-md rounded-2xl p-6 space-y-3">
          <div className="text-3xl">🔒</div>
          <h2 className="text-lg font-black">এই সেকশনে অ্যাক্সেস অনুমোদিত নয়</h2>
          <p className="text-xs">অ্যাডমিন পারমিশন না দিলে এই সেকশনে প্রবেশ করা যাবে না।</p>
          <div className="flex justify-center gap-2 pt-2">
            <button type="button" onClick={() => navigate("/portal")}>হোমে ফিরুন</button>
            <button type="button" onClick={() => navigate("/profile/payment?section=admission")}>🛒 ????? Buy ????</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <IsolatedSectionShell
      sectionKey="admission"
      title="ভর্তি পরীক্ষা (Admission Section)"
      subtitle="University, Engineering এবং Medical Admission কোর্স"
      badge="ADMISSION SECTION"
      permissions={permissions}
      isAdmin={isAdmin}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3">
          <span className="text-xs font-bold">🎁 ফ্রি ফিচার: ভর্তি মানবন্টন ও সাজেশন প্রিভিউ</span>
          <button type="button" onClick={() => navigate("/admission")}>????? ???????</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ADMISSION_TRACKS.map((track) => {
            const unlocked = isAdmin || permissions.allowedAdmissionTracks.includes(track.id);
            return (
              <div key={track.id} className="rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase">{track.id}</span>
                    <span className="text-sm font-black">{unlocked ? "✅ Enrolled" : `৳${track.price}`}</span>
                  </div>
                  <h3 className="text-base font-black">{track.title}</h3>
                  <p className="text-xs">{track.desc}</p>
                </div>
                {unlocked ? (
                  <button type="button" onClick={() => navigate("/admission")} className="w-full">▶ ????? ???? ????</button>
                ) : (
                  <button type="button" onClick={() => navigate(`/profile/payment?section=admission&item=${track.id}&price=${track.price}`)} className="w-full">🛒 ????? Buy ???? (৳{track.price})</button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </IsolatedSectionShell>
  );
}