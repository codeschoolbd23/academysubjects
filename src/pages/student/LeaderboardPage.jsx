import Footer from "../../components/shared/Footer";
import { useEffect, useState, useMemo } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../../firebase";
import {
  DEFAULT_HUMAN_AVATAR,
  OFFLINE_HUMAN_AVATAR,
} from "../../utils/avatarHelper";
import { normalizeGroup } from "../../utils/groupHelper";

export default function LeaderboardPage() {
  const [user, setUser] = useState(null);
  const [myGroup, setMyGroup] = useState({
    key: "class-9-10",
    label: "লিডারবোর্ড",
  });
  const [results, setResults] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        setUser(u);
        if (u) {
          const snap = await getDoc(doc(db, "users", u.uid)).catch(() => null);
          if (snap?.exists()) {
            const d = snap.data();
            setMyGroup(
              normalizeGroup(
                d.studentClass || d.class || d.selectedClass,
                d.sector || d.category,
              ),
            );
          }
        }
      }),
    [],
  );

  useEffect(() => {
    Promise.all([
      getDocs(collection(db, "users")),
      getDocs(collection(db, "results")),
    ])
      .then(([uSnap, rSnap]) => {
        const uMap = {};
        uSnap.forEach((s) => {
          uMap[s.id] = s.data();
        });
        setUsersMap(uMap);
        setResults(rSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      })
      .finally(() => setLoading(false));
  }, []);

  const ranked = useMemo(() => {
    const agg = {};
    results.forEach((r) => {
      const uid =
        r.userId || r.uid || r.studentEmail || r.email || r.studentName;
      if (!uid) return;
      const up = usersMap[r.userId] || usersMap[r.uid] || {};
      const grp = normalizeGroup(
        r.studentClass ||
          r.className ||
          up.studentClass ||
          up.class ||
          up.selectedClass,
        r.sector || r.category || up.sector || up.category,
      );
      if (grp.key !== myGroup.key) return;
      if (!agg[uid]) {
        agg[uid] = {
          uid,
          name:
            up.displayName ||
            up.fullName ||
            up.name ||
            r.studentName ||
            "শিক্ষার্থী",
          photo: up.photoURL || up.avatar || r.photoURL || DEFAULT_HUMAN_AVATAR,
          inst: up.institution || up.school || up.college || myGroup.label,
          score: 0,
          total: 0,
          exams: 0,
        };
      }
      agg[uid].score += Number(r.score ?? r.correctCount ?? 0);
      agg[uid].total += Number(r.total ?? r.totalQuestions ?? 0);
      agg[uid].exams += 1;
    });
    return Object.values(agg)
      .map((s, idx) => ({
        ...s,
        acc: s.total > 0 ? Math.round((s.score / s.total) * 100) : 0,
      }))
      .sort((a, b) => b.score - a.score || b.acc - a.acc);
  }, [results, usersMap, myGroup.key, myGroup.label]);

  return (
    <div className="min-h-screen rounded-none border-0 pb-8 shadow-none">
      <div className="mx-auto mt-0 max-w-4xl rounded-none border-0 px-3 pt-0 shadow-none">
        <div className="00 mb-3 rounded-none border-0 p-3.5 shadow-none">
          <div className="flex items-center justify-between gap-0.5 rounded-none border-0 shadow-none transition-all duration-200">
            <div>
              <span className="px-2 py-0.5 text-[10px] font-semibold">
                শ্রেণি-ভিত্তিক মেধা তালিকা
              </span>
              <h1 className="mt-1 text-lg font-semibold">{myGroup.label}</h1>
            </div>
            <div className="00/40 00 rounded-none border-0 px-3 py-1 text-right shadow-none duration-200">
              <div className="rounded-none border-0 text-[10px] shadow-none">
                প্রতিযোগী
              </div>
              <div className="rounded-none border-0 text-base font-semibold shadow-none">
                {ranked.length} জন
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="00/60 rounded-none border-0 p-6 text-center text-sm font-semibold shadow-none duration-200">
            লোড হচ্ছে...
          </div>
        ) : ranked.length === 0 ? (
          <div className="00/60 rounded-none border-0 p-6 text-center text-sm font-bold shadow-none duration-200">
            এই শ্রেণিতে এখনো কোনো ফলাফল নেই।
          </div>
        ) : (
          <div className="space-y-0.5 rounded-none border-0 shadow-none">
            {/* ????? ? ???? ??????? ????? (??, ??, ?? ?????) */}
            <div className="leaderboard-podium-wrap mx-auto my-8 mt-0 flex grid max-w-4xl grid-cols-1 flex-wrap items-end justify-center gap-4 gap-6 rounded-none border-0 px-2 pt-0 shadow-none">
              {[ranked[1], ranked[0], ranked[2]].map((st, idx) => {
                if (!st) return <div key={idx} />;
                const actualRank =
                  st.uid === ranked[0]?.uid
                    ? 1
                    : st.uid === ranked[1]?.uid
                      ? 2
                      : 3;
                const isMe =
                  user && (st.uid === user.uid || st.uid === user.email);
                const cardStyle =
                  actualRank === 1
                    ? "     py-4 shadow-none order-2"
                    : actualRank === 2
                      ? "00    py-3 order-1"
                      : "    py-2.5 order-3";
                const badgeColor =
                  actualRank === 1 ? "  " : actualRank === 2 ? " " : " ";

                return (
                  <div
                    key={st.uid}
                    className={`flex flex-col items-center px-1.5 text-center transition ${cardStyle} ${isMe ? " " : ""}`}
                  >
                    <span
                      className={`mb-1.5 px-2 py-0.5 text-[10px] font-semibold uppercase ${badgeColor}`}
                    >
                      {actualRank === 1
                        ? "🥇 ১ম স্থান"
                        : actualRank === 2
                          ? "🥈 ২য় স্থান"
                          : "🥉 ৩য় স্থান"}
                    </span>
                    <img
                      src={isMe ? st.photo : OFFLINE_HUMAN_AVATAR}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                      }}
                      className={`mb-1.5 object-cover ${actualRank === 1 ? " h-14 w-14" : "00 h-11 w-11"}`}
                    />
                    <div className="w-full truncate rounded-none border-0 text-xs font-semibold shadow-none">
                      {isMe ? st.name : `প্রতিযোগী #${actualRank}`}
                    </div>
                    {isMe && (
                      <span className="py-0.2 mt-0.5 px-1.5 text-[9px] font-semibold">
                        আপনি
                      </span>
                    )}
                    <div className="mt-1 rounded-none border-0 text-sm text-xs font-semibold shadow-none">
                      {st.score} নম্বর
                    </div>
                    <div className="rounded-none border-0 text-[10px] font-bold shadow-none">
                      সঠিকতা: {st.acc}%
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ???? ????? ???? ??????? ?????? */}
            <div className="space-y-3 rounded-none border-0 shadow-none">
              {ranked.slice(3).map((st, idx) => {
                const i = idx + 3;
                const isMe =
                  user && (st.uid === user.uid || st.uid === user.email);
                return (
                  <div
                    key={st.uid}
                    className={`flex items-center justify-between p-2.5 ${isMe ? " " : "00 "}`}
                  >
                    <div className="flex min-w-0 items-center gap-3 rounded-none border-0 shadow-none">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center text-xs font-semibold">
                        #{i + 1}
                      </span>
                      <img
                        src={isMe ? st.photo : OFFLINE_HUMAN_AVATAR}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                        }}
                        className="00 h-9 w-9 shrink-0 object-cover"
                      />
                      <div className="min-w-0 rounded-none border-0 shadow-none">
                        <div className="truncate rounded-none border-0 text-sm font-semibold shadow-none">
                          {isMe ? st.name : `প্রতিযোগী #${i + 1}`}{" "}
                          {isMe && (
                            <span className="px-1.5 py-0.5 text-[10px]">
                              আপনি
                            </span>
                          )}
                        </div>
                        <div className="truncate rounded-none border-0 text-[11px] font-semibold shadow-none">
                          {st.inst} • পরীক্ষা: {st.exams}টি
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 rounded-none border-0 text-right shadow-none">
                      <div className="rounded-none border-0 text-sm font-semibold shadow-none">
                        {st.score} নম্বর
                      </div>
                      <div className="rounded-none border-0 text-[11px] font-bold shadow-none">
                        সঠিকতা: {st.acc}%
                      </div>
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
