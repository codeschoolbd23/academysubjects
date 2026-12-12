import { useNavigate } from "react-router-dom";
import IsolatedSectionShell from "../../../shared/layouts/IsolatedSectionShell";
import { useMultiSectionAccess } from "../../../shared/utils/useMultiSectionAccess";
import { STUDENT_CLASSES } from "../../../core/platformCatalog";

export default function StudentSectionLayout() {
  const navigate = useNavigate();
  const { loading, permissions, isAdmin } = useMultiSectionAccess();
  // STRICT_ACCESS_GUARD
  if (!loading && !isAdmin && !permissions.student) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <div className="max-w-md rounded-2xl p-6 space-y-3">
          <div className="text-3xl">🔒</div>
          <h2 className="text-lg font-black">এই সেকশনে অ্যাক্সেস অনুমোদিত নয়</h2>
          <p className="text-xs">অ্যাডমিন পারমিশন না দিলে এই সেকশনে প্রবেশ করা যাবে না।</p>
          <div className="flex justify-center gap-2 pt-2">
            <button type="button" onClick={() => navigate("/portal")}>হোমে ফিরুন</button>
            <button type="button" onClick={() => navigate("/profile/payment?section=student")}>🛒 ????? Buy ????</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <IsolatedSectionShell
      sectionKey="student"
      title="শিক্ষার্থী সেকশন (Class 1 to 12)"
      subtitle="ফ্রি সিলেবাস দেখুন এবং পছন্দের শ্রেণি Buy করুন"
      badge="STUDENT SECTION"
      permissions={permissions}
      isAdmin={isAdmin}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3">
          <span className="text-xs font-bold">🎁 ফ্রি ফিচার: বোর্ড বই ও সিলেবাস প্রিভিউ</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => navigate("/books")}>NCTB ??</button>
            <button type="button" onClick={() => navigate("/quiz")}>??????????</button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {STUDENT_CLASSES.map((cls) => {
            const unlocked = isAdmin || permissions.allowedClasses.includes(cls.id);
            return (
              <div key={cls.id} className="rounded-2xl p-4 shadow-xs flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-md px-2 py-0.5 text-[10px] font-bold">{cls.group}</span>
                    <span className="text-xs font-black">{unlocked ? "✅ Active" : `৳${cls.price}`}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-black">{cls.title}</h3>
                  <p className="mt-1 text-[11px]">অধ্যায়ভিত্তিক MCQ, লেকচার ও ভিডিও।</p>
                </div>
                {unlocked ? (
                  <button type="button" onClick={() => navigate("/quiz")} className="w-full">▶ ?????? ?????? ????</button>
                ) : (
                  <button type="button" onClick={() => navigate(`/profile/payment?section=student&item=${cls.id}&price=${cls.price}`)} className="w-full">🛒 ????? Buy ???? (৳{cls.price})</button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </IsolatedSectionShell>
  );
}