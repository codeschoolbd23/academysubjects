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

  const myRankIndex = user
    ? ranked.findIndex((s) => s.uid === user.uid || s.uid === user.email)
    : -1;

  return (
    <div className="bg-base-200/50 flex min-h-[100dvh] w-full flex-col overflow-x-hidden text-left font-sans">
      <style>{`
        @keyframes mpCrownBob {
          0%, 100% { transform: translateY(0px) rotate(-4deg); }
          50% { transform: translateY(-5px) rotate(4deg); }
        }
        @keyframes mpRankBar {
          0%, 100% { transform: scaleY(0.5); }
          50% { transform: scaleY(1); }
        }
      `}</style>

      <div className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-0 pt-2 pb-16 sm:px-6 lg:px-10">
        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 52%, #86198f 100%)",
          }}
          className="card relative overflow-hidden rounded-none border-b-2 border-amber-400 text-white shadow-xl sm:rounded-3xl sm:border"
        >
          <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="flex h-1.5 w-full">
            <div className="bg-primary flex-1" />
            <div className="bg-secondary flex-1" />
            <div className="flex-1 bg-amber-400" />
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/80 bg-white/15 text-2xl shadow-md">
                <span
                  style={{ animation: "mpCrownBob 2.4s infinite ease-in-out" }}
                  className="inline-block"
                >
                  🏆
                </span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold tracking-wider uppercase">
                    শ্রেণি-ভিত্তিক মেধা তালিকা
                  </span>
                  {myRankIndex !== -1 && (
                    <span className="badge badge-success badge-xs sm:badge-sm font-semibold text-white">
                      আপনার অবস্থান: #{myRankIndex + 1}
                    </span>
                  )}
                </div>
                <h1 className="mt-1 text-base font-semibold text-white sm:text-2xl">
                  {myGroup.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-amber-300/50 bg-white/10 px-3.5 py-2 backdrop-blur-xs">
              <div className="flex h-8 items-end gap-1 rounded-xl border border-amber-300/30 bg-[#070a2b]/60 px-2 py-1.5">
                {[0.2, 0, 0.35].map((d, i) => (
                  <span
                    key={i}
                    style={{
                      transformOrigin: "bottom",
                      animation: `mpRankBar 1.4s infinite ease-in-out ${d}s`,
                    }}
                    className={`w-1.5 rounded-full ${
                      i === 1
                        ? "h-5 bg-amber-300"
                        : i === 0
                          ? "h-4 bg-sky-400"
                          : "h-3.5 bg-emerald-400"
                    }`}
                  />
                ))}
              </div>
              <div className="text-right">
                <div className="text-[10px] font-semibold tracking-wider text-amber-200 uppercase">
                  প্রতিযোগী
                </div>
                <div className="text-base font-semibold text-white sm:text-xl">
                  {ranked.length} জন
                </div>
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
                  className="card border-primary/15 bg-base-100 h-48 animate-pulse rounded-3xl border p-4 shadow-md"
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
            <p className="text-primary text-sm font-semibold">
              এই শ্রেণিতে এখনো কোনো ফলাফল নেই।
            </p>
          </div>
        ) : (
          <div className="space-y-5 px-2.5 sm:px-0">
            {/* সেকশন ও কম্পোনেন্ট অংশ */}
            <div className="grid grid-cols-3 items-end gap-2.5 pt-4 sm:gap-4">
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
                    ? "order-2 border-2 border-amber-400 bg-gradient-to-b from-[#090d3a] via-[#3b0764] to-[#1e1b4b] text-white py-5 shadow-2xl -translate-y-2"
                    : actualRank === 2
                      ? "order-1 border border-sky-400/50 bg-base-100 text-primary py-4 shadow-lg"
                      : "order-3 border border-secondary/35 bg-base-100 text-primary py-3.5 shadow-lg";

                return (
                  <div
                    key={st.uid}
                    className={`card group relative flex flex-col items-center overflow-hidden rounded-3xl px-2 text-center transition-all duration-300 ease-out hover:-translate-y-2.5 hover:shadow-2xl sm:px-4 ${podiumStyle}`}
                  >
                    {/* সেকশন ও কম্পোনেন্ট অংশ */}
                    <div
                      className={`absolute top-0 right-0 left-0 h-1.5 ${
                        actualRank === 1
                          ? "bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500"
                          : actualRank === 2
                            ? "bg-gradient-to-r from-sky-400 to-indigo-500"
                            : "bg-gradient-to-r from-pink-500 to-amber-400"
                      }`}
                    />

                    {/* সেকশন ও কম্পোনেন্ট অংশ */}
                    <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

                    {actualRank === 1 && (
                      <div
                        style={{
                          animation: "mpCrownBob 2.2s infinite ease-in-out",
                        }}
                        className="mb-1 text-xl sm:text-2xl"
                      >
                        👑
                      </div>
                    )}

                    <span
                      className={`badge badge-xs sm:badge-sm mb-2.5 font-semibold ${
                        actualRank === 1
                          ? "badge-warning text-neutral shadow-xs"
                          : actualRank === 2
                            ? "badge-primary text-white"
                            : "badge-secondary text-white"
                      }`}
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
                      className={`mb-2 rounded-full object-cover shadow-md transition-transform duration-300 group-hover:scale-110 ${
                        actualRank === 1
                          ? "h-14 w-14 border-[3px] border-amber-400 sm:h-16 sm:w-16"
                          : "border-primary/30 h-11 w-11 border-2 sm:h-14 sm:w-14"
                      }`}
                    />

                    <div className="w-full truncate text-xs font-semibold sm:text-sm">
                      {isMe ? st.name : `প্রতিযোগী #${actualRank}`}
                    </div>

                    {isMe && (
                      <span className="badge badge-success badge-xs mt-1 font-semibold text-white">
                        আপনি
                      </span>
                    )}

                    <div
                      className={`mt-1.5 text-xs font-semibold sm:text-base ${
                        actualRank === 1 ? "text-amber-300" : "text-secondary"
                      }`}
                    >
                      {st.score} নম্বর
                    </div>

                    {/* সেকশন ও কম্পোনেন্ট অংশ */}
                    <div className="mt-1.5 w-full max-w-[110px]">
                      <div className="mb-0.5 flex justify-between text-[9px] font-semibold opacity-85">
                        <span>সঠিকতা</span>
                        <span>{st.acc}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/15">
                        <div
                          className={`h-full rounded-full ${
                            actualRank === 1 ? "bg-amber-400" : "bg-primary"
                          }`}
                          style={{ width: `${Math.min(100, st.acc)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* সেকশন ও কম্পোনেন্ট অংশ */}
            {ranked.length > 3 && (
              <div className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-lg">
                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex items-center justify-between border-b-2 border-amber-400/70 px-4 py-2.5 text-white"
                >
                  <span className="text-xs font-semibold sm:text-sm">
                    📊 পরবর্তী মেধাক্রম
                  </span>
                  <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold">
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
                            ? "border border-amber-400 bg-amber-50/75 shadow-xs"
                            : "hover:bg-base-200/70"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="bg-primary/10 text-primary group-hover:bg-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-semibold transition-colors group-hover:text-white">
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
                              <span className="text-primary truncate text-xs font-semibold sm:text-sm">
                                {isMe ? st.name : `প্রতিযোগী #${rankNo}`}
                              </span>
                              {isMe && (
                                <span className="badge badge-success badge-xs font-semibold text-white">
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
                          <span className="badge badge-primary badge-sm sm:badge-md font-semibold text-white shadow-2xs">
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
