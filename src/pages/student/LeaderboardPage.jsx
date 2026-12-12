import Footer from "../../components/shared/Footer";
import { useEffect, useState, useMemo } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../../firebase";
import { DEFAULT_HUMAN_AVATAR, OFFLINE_HUMAN_AVATAR } from "../../utils/avatarHelper";
import { normalizeGroup } from "../../utils/groupHelper";

export default function LeaderboardPage() {
  const [user, setUser] = useState(null);
  const [myGroup, setMyGroup] = useState({ key: "class-9-10", label: "লিডারবোর্ড" });
  const [results, setResults] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    setUser(u);
    if (u) {
      const snap = await getDoc(doc(db, "users", u.uid)).catch(() => null);
      if (snap?.exists()) {
        const d = snap.data();
        setMyGroup(normalizeGroup(d.studentClass || d.class || d.selectedClass, d.sector || d.category));
      }
    }
  }), []);

  useEffect(() => {
    Promise.all([getDocs(collection(db, "users")), getDocs(collection(db, "results"))])
      .then(([uSnap, rSnap]) => {
        const uMap = {};
        uSnap.forEach((s) => { uMap[s.id] = s.data(); });
        setUsersMap(uMap);
        setResults(rSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      })
      .finally(() => setLoading(false));
  }, []);

  const ranked = useMemo(() => {
    const agg = {};
    results.forEach((r) => {
      const uid = r.userId || r.uid || r.studentEmail || r.email || r.studentName;
      if (!uid) return;
      const up = usersMap[r.userId] || usersMap[r.uid] || {};
      const grp = normalizeGroup(r.studentClass || r.className || up.studentClass || up.class || up.selectedClass, r.sector || r.category || up.sector || up.category);
      if (grp.key !== myGroup.key) return;
      if (!agg[uid]) {
        agg[uid] = {
          uid,
          name: up.displayName || up.fullName || up.name || r.studentName || "শিক্ষার্থী",
          photo: up.photoURL || up.avatar || r.photoURL || DEFAULT_HUMAN_AVATAR,
          inst: up.institution || up.school || up.college || myGroup.label,
          score: 0, total: 0, exams: 0,
        };
      }
      agg[uid].score += Number(r.score ?? r.correctCount ?? 0);
      agg[uid].total += Number(r.total ?? r.totalQuestions ?? 0);
      agg[uid].exams += 1;
    });
    return Object.values(agg)
      .map((s, idx) => ({ ...s, acc: s.total > 0 ? Math.round((s.score / s.total) * 100) : 0 }))
      .sort((a, b) => b.score - a.score || b.acc - a.acc);
  }, [results, usersMap, myGroup.key, myGroup.label]);

  return (
    <div className="min-h-screen pb-8 rounded-none shadow-none border-0 ">
      <div className="mx-auto max-w-4xl px-3 pt-0 mt-0 rounded-none shadow-none border-0 ">
        <div className="mb-3 -200 bg-gradient- p-3.5  rounded-none shadow-none border-0 ">
          <div className="flex items-center justify-between gap-0.5 rounded-none shadow-none border-0 transition-all duration-200 hover: ">
            <div>
              <span className="  px-2 py-0.5 text-[10px] font-semibold ">শ্রেণি-ভিত্তিক মেধা তালিকা</span>
              <h1 className="mt-1 text-lg font-semibold ">{myGroup.label}</h1>
            </div>
            <div className="-400/40 -200 px-3 py-1 text-right rounded-none shadow-none transition-shadow-none duration-200 border-0 ">
              <div className="text-[10px]  rounded-none shadow-none border-0 ">প্রতিযোগী</div>
              <div className="text-base font-semibold  rounded-none shadow-none border-0 ">{ranked.length} জন</div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-center text-sm font-semibold  -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 ">লোড হচ্ছে...</div>
        ) : ranked.length === 0 ? (
          <div className="p-6 text-center text-sm font-bold  -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 ">এই শ্রেণিতে এখনো কোনো ফলাফল নেই।</div>
        ) : (
          <div className="space-y-0.5 rounded-none shadow-none border-0 ">
            {/* ????? ? ???? ??????? ????? (??, ??, ?? ?????) */}
            <div className="grid grid-cols-1 sm:leaderboard-podium-wrap mx-auto my-8 flex max-w-4xl flex-wrap items-end justify-center gap-6 items-end gap-4 max-w-4xl mx-auto px-2 pt-0 mt-0 rounded-none shadow-none border-0 ">
              {[ranked[1], ranked[0], ranked[2]].map((st, idx) => {
                if (!st) return <div key={idx} />;
                const actualRank = st.uid === ranked[0]?.uid ? 1 : st.uid === ranked[1]?.uid ? 2 : 3;
                const isMe = user && (st.uid === user.uid || st.uid === user.email);
                const cardStyle =
                  actualRank === 1
                    ? "-500     py-4 shadow-none order-2"
                    : actualRank === 2
                    ? "-400    py-3 order-1"
                    : "-500    py-2.5 order-3";
                const badgeColor =
                  actualRank === 1
                    ? "  "
                    : actualRank === 2
                    ? " "
                    : " ";

                return (
                  <div key={st.uid} className={`flex flex-col items-center  px-1.5 text-center transition ${cardStyle} ${isMe ? " -500" : ""}`}>
                    <span className={`mb-1.5 px-2 py-0.5 text-[10px] font-semibold uppercase ${badgeColor}`}>
                      {actualRank === 1 ? "🥇 ১ম স্থান" : actualRank === 2 ? "🥈 ২য় স্থান" : "🥉 ৩য় স্থান"}
                    </span>
                    <img
                      src={isMe ? st.photo : OFFLINE_HUMAN_AVATAR}
                      alt=""
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = OFFLINE_HUMAN_AVATAR; }}
                      className={`mb-1.5  object-cover ${actualRank === 1 ? "h-14 w-14 -500" : "h-11 w-11 -400"}`}
                    />
                    <div className="w-full truncate text-xs font-semibold  rounded-none shadow-none border-0 ">
                      {isMe ? st.name : `প্রতিযোগী #${actualRank}`}
                    </div>
                    {isMe && <span className="mt-0.5  px-1.5 py-0.2 text-[9px] font-semibold ">আপনি</span>}
                    <div className="mt-1 text-xs sm:text-sm font-semibold  rounded-none shadow-none border-0 ">{st.score} নম্বর</div>
                    <div className="text-[10px] font-bold  rounded-none shadow-none border-0 ">সঠিকতা: {st.acc}%</div>
                  </div>
                );
              })}
            </div>

            {/* ???? ????? ???? ??????? ?????? */}
            <div className="space-y-0.5.5 rounded-none shadow-none border-0 ">
            {ranked.slice(3).map((st, idx) => {
              const i = idx + 3;
              const isMe = user && (st.uid === user.uid || st.uid === user.email);
              return (
                <div key={st.uid} className={`flex items-center justify-between  p-2.5 ${isMe ? "-500 " : "-200 "}`}>
                  <div className="flex items-center gap-0.5.5 min-w-0 rounded-none shadow-none border-0 ">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center  text-xs font-semibold ">#{i + 1}</span>
                    <img src={isMe ? st.photo : OFFLINE_HUMAN_AVATAR} alt="" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = OFFLINE_HUMAN_AVATAR; }} className="h-9 w-9 shrink-0 -200 object-cover" />
                    <div className="min-w-0 rounded-none shadow-none border-0 ">
                      <div className="truncate text-sm font-semibold  rounded-none shadow-none border-0 ">{isMe ? st.name : `প্রতিযোগী #${i + 1}`} {isMe && <span className=" px-1.5 py-0.5 text-[10px] ">আপনি</span>}</div>
                      <div className="truncate text-[11px] font-semibold  rounded-none shadow-none border-0 ">{st.inst} • পরীক্ষা: {st.exams}টি</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 rounded-none shadow-none border-0 ">
                    <div className="text-sm font-semibold  rounded-none shadow-none border-0 ">{st.score} নম্বর</div>
                    <div className="text-[11px] font-bold  rounded-none shadow-none border-0 ">সঠিকতা: {st.acc}%</div>
                  </div>
                </div>
              );
            })}
          </div>
          </div>
        )}
      </div>
    </div>
  );
}