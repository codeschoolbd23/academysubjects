import SceneryBannerSlider from "../../components/shared/SceneryBannerSlider.jsx";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import Footer from "../../components/shared/Footer";
import { detectUserSide, HOME_CONFIGS } from "../../utils/homeConfigs";
import { getUserAccessState } from "../../utils/permissionHelper";
import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader.jsx";

const CARD_STYLES = [
  { grad: " ", soft: " ", bar: " ", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  { grad: " ", soft: " ", bar: " ", icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" },
  { grad: " ", soft: " ", bar: " ", icon: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { grad: " ", soft: " ", bar: " ", icon: "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" },
  { grad: " ", soft: " ", bar: " ", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
  { grad: " ", soft: " ", bar: " ", icon: "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" },
];

export default function SmartHomePage() {
  const navigate = useNavigate();
  const [clsLabel, setClsLabel] = useState("");
  const [side, setSide] = useState("academic");
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    if (!u) { setLoading(false); return; }
    const snap = await getDoc(doc(db, "users", u.uid)).catch(() => null);
    const d = snap?.exists() ? snap.data() : {};
    setClsLabel(d.studentClass || d.class || d.selectedClass || "একাডেমিক");
    setSide(detectUserSide(d));
    setHasAccess(getUserAccessState(d).hasAccess);
    setLoading(false);
  }), []);

  const cfg = HOME_CONFIGS[side] || HOME_CONFIGS.academic;
  if (loading) return <div className="p-8 text-center text-sm font-semibold  bg-transparent"><MedhaPulseLoader /></div>;

  return (
    <div className="flex min-h-screen flex-col justify-between  transition-all duration-200 hover: bg-transparent">
      <SceneryBannerSlider actionLabel="⚡ কুইজ শুরু করুন" actionPath="/quiz" />
      <div className="mx-auto w-full max-w-6xl space-y-0.5 px-3 pt-0 mt-0.5 sm:px-5 bg-transparent">
        <div className="relative overflow-hidden bg-transparent">
          <div className="flex h-1 w-full bg-transparent"><div className="flex-1 bg-transparent"/><div className="flex-1 bg-transparent"/><div className="flex-1 bg-transparent"/></div>
          <div className="flex flex-wrap items-center justify-between gap-0.5 px-3.5 py-2 sm:px-5 sm:py-2.5 transition-all duration-200 hover: bg-transparent">
            <div className="flex items-center gap-0.5.5 bg-transparent">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center -400/50   bg-transparent">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.3"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
              </div>
              <div className="flex flex-wrap items-center gap-0.5 bg-transparent">
                <h1 className="text-sm sm:text-base font-semibold tracking-wide ">{cfg.badge}</h1>
                <span className="inline-flex items-center gap-0.5 rounded-full  px-2 py-0.5 text-[10px] font-bold "><span className="h-1.5 w-1.5 rounded-full  animate-pulse" />{clsLabel}</span>
              </div>
            </div>
            {hasAccess && (
              <button type="button" onClick={() => navigate(cfg.cards[0]?.path || "/quiz")} className="cursor-pointer rounded-lg    px-3 py-1 text-[11px] font-semibold  shadow-none hover:brightness-105">⚡ প্রস্তুতি শুরু করুন</button>
            )}
          </div>
        </div>
        {!hasAccess ? (
          <div className="p-6 text-center  transition-shadow-none duration-200 border-0 bg-transparent">
            <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-full  font-semibold text-base border-0 bg-transparent">!</div>
            <h2 className="text-base font-semibold ">অ্যাডমিন অনুমোদনের অপেক্ষায়</h2>
            <p className="mx-auto mt-1 max-w-md text-xs sm:text-sm font-medium ">আপনার অ্যাকাউন্টে এখনো কোনো বিষয়ের অনুমোদন দেওয়া হয়নি। অ্যাডমিন যে বিষয়গুলোর অ্যাক্সেস দিবেন, শুধুমাত্র সেগুলোই দৃশ্যমান হবে।</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2 lg:grid-cols-3 bg-transparent">
            {cfg.cards.map((c, i) => {
              const st = CARD_STYLES[i % CARD_STYLES.length];
              return (
                <button key={i} type="button" onClick={() => navigate(c.path)} className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl -200  p-4 text-left transition-all duration-200 hover:-translate-y-1">
                  <div className={`absolute top-0 left-0 right-0 h-1  ${st.bar}`} />
                  <div>
                    <div className="flex items-start justify-between gap-0.5 transition-all duration-200 hover:bg-transparent">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl  ${st.grad}`}><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1"><path d={st.icon} /></svg></div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${st.soft}`}>{c.tag}</span>
                    </div>
                    <h2 className="pt-0 mt-0 text-base font-semibold  ">{c.title}</h2>
                    <p className="mt-1 text-xs font-medium ">{c.desc}</p>
                  </div>
                  <div className="pt-0 flex items-center justify-between  mt-0 text-[11px] font-semibold  transition-all duration-200 hover:bg-transparent"><span>প্রবেশ করুন</span><span>→</span></div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}