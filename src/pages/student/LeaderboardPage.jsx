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
    <div className="bg-base-200/50 flex min-h-[100dvh] w-full flex-col overflow-x-hidden text-left font-sans">
      <div className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-0 pt-2 pb-16 sm:px-6 lg:px-10">
        {/* ???????-????????? ?????? ?????????? ????? ??????? */}
        <div
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 52%, #86198f 100%)",
          }}
          className="card relative overflow-hidden rounded-none border-b-2 border-amber-400 p-4 text-white shadow-xl sm:rounded-3xl sm:border sm:p-6"
        >
          <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/80 bg-white/15 text-2xl shadow-md">
                <span className="animate-bounce">🏆</span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-black tracking-wider uppercase">
                    শ্রেণি-ভিত্তিক মেধা তালিকা
                  </span>
                  <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                </div>
                <h1 className="mt-1 text-base font-black text-white sm:text-2xl">
                  {myGroup.label}
                </h1>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-300/50 bg-white/10 px-3.5 py-2 text-right backdrop-blur-xs">
              <div className="text-[10px] font-black tracking-wider text-amber-200 uppercase">
                প্রতিযোগী
              </div>
              <div className="text-base font-black text-white sm:text-xl">
                {ranked.length} জন
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 px-2.5 sm:px-0">
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="card border-primary/15 bg-base-100 h-44 animate-pulse rounded-3xl border p-4 shadow-md"
                >
                  <div className="bg-base-300 mx-auto h-12 w-12 rounded-full" />
                  <div className="bg-base-300 mx-auto mt-3 h-4 w-3/4 rounded-full" />
                  <div className="bg-base-300 mx-auto mt-2 h-3 w-1/2 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : ranked.length === 0 ? (
          <div className="card border-primary/15 bg-base-100 mx-2.5 rounded-3xl border p-8 text-center shadow-md sm:mx-0">
            <p className="text-primary text-sm font-black">
              এই শ্রেণিতে এখনো কোনো ফলাফল নেই।
            </p>
          </div>
        ) : (
          <div className="space-y-5 px-2.5 sm:px-0">
            {/* ??-? ?????????? ??????? (??, ??, ?? ?????) */}
            <div className="grid grid-cols-3 items-end gap-2 pt-2 sm:gap-4">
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

                const podiumStyle =
                  actualRank === 1
                    ? "order-2 border-2 border-amber-400 bg-gradient-to-b from-[#1e1b4b] via-[#3b0764] to-[#090d3a] text-white py-5 shadow-2xl -translate-y-1.5"
                    : actualRank === 2
                      ? "order-1 border border-primary/20 bg-base-100 text-primary py-3.5 shadow-lg"
                      : "order-3 border border-primary/20 bg-base-100 text-primary py-3 shadow-lg";

                return (
                  <div
                    key={st.uid}
                    className={`card group relative flex flex-col items-center overflow-hidden rounded-2xl px-2 text-center transition-all duration-300 hover:-translate-y-2 sm:rounded-3xl sm:px-4 ${podiumStyle}`}
                  >
                    <span
                      className={`badge badge-xs sm:badge-sm mb-2 font-black ${
                        actualRank === 1
                          ? "badge-warning text-neutral shadow-xs"
                          : actualRank === 2
                            ? "badge-primary text-white"
                            : "badge-secondary text-white"
                      }`}
                    >
                      {actualRank === 1
                        ? "🥇 ১ম"
                        : actualRank === 2
                          ? "🥈 ২য়"
                          : "🥉 ৩য়"}
                    </span>

                    <div className="relative mb-2">
                      <img
                        src={isMe ? st.photo : OFFLINE_HUMAN_AVATAR}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                        }}
                        className={`rounded-full object-cover shadow-md transition-transform duration-300 group-hover:scale-110 ${
                          actualRank === 1
                            ? "h-14 w-14 border-2 border-amber-400 sm:h-16 sm:w-16"
                            : "border-primary/30 h-11 w-11 border-2 sm:h-13 sm:w-13"
                        }`}
                      />
                      {actualRank === 1 && (
                        <span className="absolute -top-2.5 -right-1 text-sm sm:text-base">
                          👑
                        </span>
                      )}
                    </div>

                    <div className="w-full truncate text-xs font-black sm:text-sm">
                      {isMe ? st.name : `প্রতিযোগী #${actualRank}`}
                    </div>

                    {isMe && (
                      <span className="badge badge-success badge-xs mt-1 font-black text-white">
                        আপনি
                      </span>
                    )}

                    <div
                      className={`mt-1.5 text-xs font-black sm:text-base ${
                        actualRank === 1 ? "text-amber-300" : "text-secondary"
                      }`}
                    >
                      {st.score} নম্বর
                    </div>

                    <div
                      className={`mt-0.5 text-[10px] font-bold sm:text-xs ${
                        actualRank === 1
                          ? "text-amber-100/90"
                          : "text-base-content/70"
                      }`}
                    >
                      সঠিকতা: {st.acc}%
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ???? ???? ??????? ???? ?????? */}
            {ranked.length > 3 && (
              <div className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-lg">
                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex items-center justify-between border-b-2 border-amber-400/70 px-4 py-2.5 text-white"
                >
                  <span className="text-xs font-black sm:text-sm">
                    📊 পরবর্তী মেধাক্রম
                  </span>
                  <span className="badge badge-warning badge-xs text-neutral font-black">
                    TOP {ranked.length}
                  </span>
                </div>

                <div className="divide-base-200 divide-y p-2 sm:p-3">
                  {ranked.slice(3).map((st, idx) => {
                    const rankNo = idx + 4;
                    const isMe =
                      user && (st.uid === user.uid || st.uid === user.email);

                    return (
                      <div
                        key={st.uid}
                        className={`group flex items-center justify-between gap-2.5 rounded-2xl p-2.5 transition-all duration-200 hover:translate-x-1 ${
                          isMe
                            ? "border border-amber-400 bg-amber-50/70 shadow-xs"
                            : "hover:bg-base-200/70"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="bg-primary/10 text-primary group-hover:bg-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black group-hover:text-white">
                            #{rankNo}
                          </span>
                          <img
                            src={isMe ? st.photo : OFFLINE_HUMAN_AVATAR}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = OFFLINE_HUMAN_AVATAR;
                            }}
                            className="border-primary/20 h-9 w-9 shrink-0 rounded-full border object-cover"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-primary truncate text-xs font-black sm:text-sm">
                                {isMe ? st.name : `প্রতিযোগী #${rankNo}`}
                              </span>
                              {isMe && (
                                <span className="badge badge-success badge-xs font-black text-white">
                                  আপনি
                                </span>
                              )}
                            </div>
                            <div className="text-base-content/65 text-[11px] font-bold">
                              পরীক্ষা: {st.exams}টি • সঠিকতা: {st.acc}%
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <span className="badge badge-primary badge-sm sm:badge-md font-black text-white">
                            {st.score} নম্বর
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
