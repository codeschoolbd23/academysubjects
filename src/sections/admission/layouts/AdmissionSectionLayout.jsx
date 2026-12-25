import { useNavigate } from "react-router-dom";
import IsolatedSectionShell from "../../../shared/layouts/IsolatedSectionShell";
import { useMultiSectionAccess } from "../../../shared/utils/useMultiSectionAccess";
import { ADMISSION_TRACKS } from "../../../core/platformCatalog";

export default function AdmissionSectionLayout() {
  const navigate = useNavigate();
  const { loading, permissions, isAdmin } = useMultiSectionAccess();

  if (!loading && !isAdmin && !permissions.admission) {
    return (
      <div className="bg-base-200/60 flex min-h-screen flex-col items-center justify-center p-4 text-center font-sans">
        <div className="card border-primary/20 bg-base-100 max-w-md space-y-3 rounded-3xl border p-6 shadow-xl">
          <div className="bg-error/10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-3xl">
            🔒
          </div>
          <h2 className="text-primary text-lg font-semibold">
            এই সেকশনে অ্যাক্সেস অনুমোদিত নয়
          </h2>
          <p className="text-base-content/75 text-xs font-semibold">
            অ্যাডমিন পারমিশন না দিলে এই সেকশনে প্রবেশ করা যাবে না।
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => navigate("/portal")}
              className="btn btn-sm btn-outline btn-primary rounded-full font-semibold"
            >
              হোমে ফিরুন
            </button>
            <button
              type="button"
              onClick={() => navigate("/profile/payment?section=admission")}
              className="btn btn-sm btn-primary rounded-full font-semibold text-white shadow-sm"
            >
              🛒 কোর্স Buy করুন
            </button>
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
      <div className="space-y-4 text-left">
        <div className="card flex-row flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/50 bg-amber-50/70 p-3.5 shadow-2xs">
          <span className="text-primary text-xs font-semibold sm:text-sm">
            🎁 ফ্রি ফিচার: ভর্তি মানবন্টন ও সাজেশন প্রিভিউ
          </span>
          <button
            type="button"
            onClick={() => navigate("/admission")}
            className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full font-semibold"
          >
            ফ্রি প্রিভিউ দেখুন →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ADMISSION_TRACKS.map((track) => {
            const unlocked =
              isAdmin || permissions.allowedAdmissionTracks.includes(track.id);
            return (
              <div
                key={track.id}
                className="card border-primary/15 bg-base-100 flex flex-col justify-between space-y-4 overflow-hidden rounded-3xl border p-5 shadow-md"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge badge-primary badge-outline badge-sm font-semibold uppercase">
                      {track.id}
                    </span>
                    <span
                      className={`badge badge-md font-semibold ${
                        unlocked
                          ? "badge-success text-white"
                          : "badge-warning text-neutral"
                      }`}
                    >
                      {unlocked ? "✅ Enrolled" : `৳${track.price}`}
                    </span>
                  </div>
                  <h3 className="text-primary text-base font-semibold sm:text-lg">
                    {track.title}
                  </h3>
                  <p className="text-base-content/75 text-xs leading-relaxed font-semibold">
                    {track.desc}
                  </p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => navigate("/admission")}
                    className="btn btn-sm btn-success w-full rounded-full font-semibold text-white shadow-xs"
                  >
                    ▶ প্রস্তুতি শুরু করুন
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/profile/payment?section=admission&item=${track.id}&price=${track.price}`,
                      )
                    }
                    style={{
                      background:
                        "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="btn btn-sm w-full rounded-full border-amber-400/70 font-semibold text-white shadow-sm"
                  >
                    🛒 কোর্স Buy করুন (৳${track.price})
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </IsolatedSectionShell>
  );
}
