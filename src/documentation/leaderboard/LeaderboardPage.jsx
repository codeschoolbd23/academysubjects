import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../firebase";
import Footer from "../footer/Footer";
import MedhaPulseLoader from "../brand/MedhaPulseLoader";
// সবার জন্য ডিফল্ট প্রোফাইল ইমেজ (ইউনিফর্ম SVG অ্যাভাটার)
const DEFAULT_PROFILE_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://w3.org" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#000080"/>
          <stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#bg)"/>
      <circle cx="50" cy="38" r="17" fill="#facc15"/>
      <path d="M20 84c0-16.5 13.5-26 30-26s30 9.5 30 26" fill="#facc15"/>
    </svg>`,
  );

export default function LeaderboardPage() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [results, setResults] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/", { replace: true });
      } else {
        setCurrentUser(user);
      }
    });

    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      const map = {};
      snap.docs.forEach((d) => {
        map[d.id] = { id: d.id, ...d.data() };
      });
      setUsersMap(map);
    });

    const unsubSubjects = onSnapshot(
      query(collection(db, "subjects"), orderBy("createdAt", "asc")),
      (snap) => {
        setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
    );

    const unsubResults = onSnapshot(
      query(collection(db, "results"), orderBy("submittedAt", "desc")),
      (snap) => {
        setResults(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false),
    );

    return () => {
      unsubAuth();
      unsubUsers();
      unsubSubjects();
      unsubResults();
    };
  }, [navigate]);

  const rankedList = useMemo(() => {
    const filtered =
      selectedSubject === "all"
        ? results
        : results.filter((r) => r.subjectTitle === selectedSubject);

    const scoreMap = {};

    filtered.forEach((r) => {
      const key = r.userId || r.userEmail || r.studentName;
      if (!key) return;

      const userProfile = usersMap[r.userId] || {};
      const displayName =
        userProfile.name ||
        userProfile.fullName ||
        r.studentName ||
        r.userName ||
        "শিক্ষার্থী";

      if (!scoreMap[key]) {
        scoreMap[key] = {
          key,
          userId: r.userId || "",
          name: displayName,
          photoURL: userProfile.photoURL || userProfile.avatar || "",
          studentClass: userProfile.studentClass || r.studentClass || "",
          totalScore: 0,
          totalPossible: 0,
          examCount: 0,
        };
      }

      scoreMap[key].totalScore += Number(r.score) || 0;
      scoreMap[key].totalPossible += Number(r.total) || 0;
      scoreMap[key].examCount += 1;
    });

    return Object.values(scoreMap)
      .map((item) => ({
        ...item,
        totalScore: Number(item.totalScore.toFixed(2)),
        accuracy:
          item.totalPossible > 0
            ? Math.round((item.totalScore / item.totalPossible) * 100)
            : 0,
      }))
      .sort((a, b) => {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
        return a.examCount - b.examCount;
      });
  }, [results, usersMap, selectedSubject]);

  const myRankIndex = rankedList.findIndex(
    (item) => currentUser && item.userId === currentUser.uid,
  );
  const myStats = myRankIndex !== -1 ? rankedList[myRankIndex] : null;
  const topThree = rankedList.slice(0, 3);
  if (loading) {
    return (
      <MedhaPulseLoader fullScreen={false} text="আপনার ফলাফল লোড হচ্ছে..." />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb] font-sans text-slate-900">
      <div className="flex h-1.5 w-full">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      {/* হেডার */}
      <header className="sticky top-0 z-40 border-b-4 border-yellow-400 bg-gradient-to-r from-[#000080] via-blue-950 to-indigo-950 text-white shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 sm:px-6">
          <div>
            <div className="flex flex-row items-center gap-1.5 py-2">
              <div>
                {" "}
                <span className="flex h-10 w-12 items-center justify-center border-b-2 border-red-600 bg-yellow-400 text-lg font-black text-[#000080]">
                  🏆
                </span>
                <span className="mt-0.5 block text-[10px] font-bold text-blue-200">
                  সেরা পারফর্মার ও মেধাতালিকা
                </span>
              </div>
              <h1 className="text-sm leading-none font-black text-yellow-300 sm:text-lg">
                লাইভ লিডারবোর্ড ও র‍্যাঙ্কিং
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-3.5 py-6 sm:px-6">
        {/* ফিল্টার ও নিজের অবস্থান কার্ড */}
        <div className="flex flex-col justify-between gap-4 border-2 border-b-4 border-[#000080]/20 border-b-[#000080] bg-white p-4 text-left shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div>
            <label className="mb-1 block text-xs font-black text-[#000080]">
              📘 বিষয় অনুযায়ী র‍্যাঙ্কিং ফিল্টার করুন:
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="border-2 border-[#000080]/20 bg-slate-100 px-3.5 py-2 text-xs font-black text-[#000080] focus:outline-none sm:text-sm"
            >
              <option value="all">🌐 সকল বিষয় মিলিয়ে (Overall)</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.title}>
                  {sub.title}
                </option>
              ))}
            </select>
          </div>

          {myStats && (
            <div className="flex items-center gap-4 border-b-3 border-yellow-400 bg-gradient-to-r from-[#000080] to-indigo-900 px-4 py-3 text-white">
              <div>
                <span className="block text-[10px] font-bold text-yellow-300 uppercase">
                  আপনার অবস্থান ({myStats.name})
                </span>
                <span className="text-lg font-black text-white sm:text-xl">
                  #{myRankIndex + 1} তম
                </span>
              </div>
              <div className="space-y-0.5 border-l border-white/20 pl-4 text-xs font-bold">
                <div className="text-yellow-300">
                  মোট স্কোর: {myStats.totalScore}
                </div>
                <div className="text-blue-200">
                  পরীক্ষা: {myStats.examCount}টি ({myStats.accuracy}%)
                </div>
              </div>
            </div>
          )}
        </div>

        {/* শীর্ষ ৩ বিজয়ীর পোডিয়াম (অন্যদের নাম গোপন, শুধু নিজের নাম দেখাবে) */}
        {topThree.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {topThree.map((student, idx) => {
              const isMe = currentUser && student.userId === currentUser.uid;
              const medals = [
                {
                  icon: "🥇",
                  label: "১ম স্থান",
                  bg: "from-amber-400 via-yellow-300 to-amber-500 text-[#000080] border-red-600",
                },
                {
                  icon: "🥈",
                  label: "২য় স্থান",
                  bg: "from-slate-200 via-slate-100 to-slate-300 text-[#000080] border-[#000080]",
                },
                {
                  icon: "🥉",
                  label: "৩য় স্থান",
                  bg: "from-orange-300 via-amber-200 to-orange-400 text-[#000080] border-orange-700",
                },
              ];
              const medal = medals[idx];

              return (
                <div
                  key={student.key}
                  className={`bg-linear-to-br ${medal.bg} space-y-2.5 border-2 border-b-4 p-5 text-center shadow-md`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-2xl">{medal.icon}</span>
                    <span className="bg-[#000080] px-2.5 py-0.5 text-[10px] font-black text-yellow-300 uppercase">
                      {medal.label}
                    </span>
                  </div>

                  {/* সবার জন্য প্রোফাইল ইমেজ */}
                  <img
                    src={student.photoURL || DEFAULT_PROFILE_IMAGE}
                    alt="Profile"
                    className="mx-auto h-14 w-14 rounded-full border-2 border-white bg-[#000080] object-cover shadow-md"
                  />

                  {/* শুধুমাত্র নিজের নাম দেখাবে */}
                  {isMe && (
                    <h3 className="truncate text-base font-black sm:text-lg">
                      {student.name}{" "}
                      <span className="bg-red-600 px-2 py-0.5 align-middle text-[10px] text-yellow-300">
                        আপনি
                      </span>
                    </h3>
                  )}

                  {student.studentClass && (
                    <p className="truncate text-[11px] font-bold opacity-80">
                      {student.studentClass}
                    </p>
                  )}

                  <div className="flex items-center justify-center gap-4 border-t border-black/15 pt-2 text-xs font-black">
                    <span>⭐ স্কোর: {student.totalScore}</span>
                    <span>🎯 {student.accuracy}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {/* সম্পূর্ণ মেধাতালিকা টেবিল */}
        <div className="overflow-hidden border-2 border-[#000080]/20 bg-white text-left shadow-sm">
          <div className="flex items-center justify-between bg-[#000080] px-4 py-3 text-white">
            <h2 className="text-sm font-black text-yellow-300 sm:text-base">
              📋 সম্পূর্ণ মেধাতালিকা ({rankedList.length} জন)
            </h2>
            <span className="text-[11px] font-bold text-blue-200">
              গোপনীয়তার স্বার্থে অন্যদের নাম গোপন রাখা হয়েছে
            </span>
          </div>

          {rankedList.length === 0 ? (
            <p className="py-10 text-center text-xs font-bold text-slate-500 sm:text-sm">
              এই বিষয়ে এখনো কোনো পরীক্ষার ফলাফল জমা পড়েনি।
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-[11px] font-black text-[#000080] uppercase">
                    <th className="px-4 py-3">র‍্যাঙ্ক</th>
                    <th className="px-3 py-3">প্রোফাইল</th>
                    <th className="px-3 py-3">শ্রেণি / ট্র্যাক</th>
                    <th className="px-3 py-3 text-center">পরীক্ষা</th>
                    <th className="px-3 py-3 text-center">সঠিকতা</th>
                    <th className="px-4 py-3 text-right">মোট স্কোর</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {rankedList.map((st, idx) => {
                    const isMe = currentUser && st.userId === currentUser.uid;
                    return (
                      <tr
                        key={st.key}
                        className={
                          isMe
                            ? "bg-amber-50 font-black"
                            : "transition hover:bg-blue-50/40"
                        }
                      >
                        <td className="px-4 py-3 font-black text-[#000080]">
                          {idx === 0
                            ? "🥇 #1"
                            : idx === 1
                              ? "🥈 #2"
                              : idx === 2
                                ? "🥉 #3"
                                : `#${idx + 1}`}
                        </td>

                        {/* প্রোফাইল ইমেজ আইকন + শুধুমাত্র নিজের নাম */}
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#000080]/30 bg-gradient-to-br from-[#000080] to-indigo-800 text-yellow-300 shadow-2xs">
                              {st.photoURL ? (
                                <img
                                  src={st.photoURL}
                                  alt="Profile"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  className="h-5 w-5"
                                >
                                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                                </svg>
                              )}
                            </div>

                            {isMe ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-black text-[#000080]">
                                  {st.name}
                                </span>
                                <span className="bg-red-600 px-2 py-0.5 text-[9px] font-black text-yellow-300">
                                  আপনি
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs font-bold text-slate-500">
                                প্রতিযোগী #{idx + 1}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-3 py-3 text-xs font-semibold text-slate-600">
                          {st.studentClass || "—"}
                        </td>
                        <td className="px-3 py-3 text-center font-bold text-slate-700">
                          {st.examCount}টি
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-black text-emerald-800">
                            {st.accuracy}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-black text-[#000080]">
                          {st.totalScore}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
