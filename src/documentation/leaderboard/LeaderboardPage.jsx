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
    </svg>`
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
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900 font-sans">
      <div className="w-full h-1.5 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      {/* হেডার */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#000080] via-blue-950 to-indigo-950 text-white border-b-4 border-yellow-400 shadow-lg">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 flex items-center justify-between gap-2">
          <div>
            <div className="flex flex-row  gap-1.5 items-center py-2">
              <div>
                {" "}
                <span className="w-12 h-10 bg-yellow-400 text-[#000080] border-b-2 border-red-600 flex items-center justify-center text-lg font-black">
                  🏆
                </span>
                <span className="block text-[10px] font-bold text-blue-200 mt-0.5">
                  সেরা পারফর্মার ও মেধাতালিকা
                </span>
              </div>
              <h1 className="text-sm sm:text-lg font-black text-yellow-300 leading-none">
                লাইভ লিডারবোর্ড ও র‍্যাঙ্কিং
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 py-6 space-y-6">
        {/* ফিল্টার ও নিজের অবস্থান কার্ড */}
        <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-[#000080] p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left">
          <div>
            <label className="block text-xs font-black text-[#000080] mb-1">
              📘 বিষয় অনুযায়ী র‍্যাঙ্কিং ফিল্টার করুন:
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-slate-100 border-2 border-[#000080]/20 text-xs sm:text-sm font-black text-[#000080] px-3.5 py-2 focus:outline-none cursor-pointer"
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
            <div className="bg-gradient-to-r from-[#000080] to-indigo-900 text-white px-4 py-3 border-b-3 border-yellow-400 flex items-center gap-4">
              <div>
                <span className="block text-[10px] font-bold text-yellow-300 uppercase">
                  আপনার অবস্থান ({myStats.name})
                </span>
                <span className="text-lg sm:text-xl font-black text-white">
                  #{myRankIndex + 1} তম
                </span>
              </div>
              <div className="border-l border-white/20 pl-4 text-xs font-bold space-y-0.5">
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  className={`bg-linear-to-br ${medal.bg} border-2 border-b-4 p-5 shadow-md text-center space-y-2.5`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-2xl">{medal.icon}</span>
                    <span className="bg-[#000080] text-yellow-300 text-[10px] font-black px-2.5 py-0.5 uppercase">
                      {medal.label}
                    </span>
                  </div>

                  {/* সবার জন্য প্রোফাইল ইমেজ */}
                  <img
                    src={student.photoURL || DEFAULT_PROFILE_IMAGE}
                    alt="Profile"
                    className="w-14 h-14 mx-auto rounded-full border-2 border-white shadow-md object-cover bg-[#000080]"
                  />

                  {/* শুধুমাত্র নিজের নাম দেখাবে */}
                  {isMe && (
                    <h3 className="text-base sm:text-lg font-black truncate">
                      {student.name}{" "}
                      <span className="bg-red-600 text-yellow-300 text-[10px] px-2 py-0.5 align-middle">
                        আপনি
                      </span>
                    </h3>
                  )}

                  {student.studentClass && (
                    <p className="text-[11px] font-bold opacity-80 truncate">
                      {student.studentClass}
                    </p>
                  )}

                  <div className="pt-2 border-t border-black/15 flex items-center justify-center gap-4 text-xs font-black">
                    <span>⭐ স্কোর: {student.totalScore}</span>
                    <span>🎯 {student.accuracy}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {/* সম্পূর্ণ মেধাতালিকা টেবিল */}
        <div className="bg-white border-2 border-[#000080]/20 shadow-sm overflow-hidden text-left">
          <div className="bg-[#000080] text-white px-4 py-3 flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-black text-yellow-300">
              📋 সম্পূর্ণ মেধাতালিকা ({rankedList.length} জন)
            </h2>
            <span className="text-[11px] font-bold text-blue-200">
              গোপনীয়তার স্বার্থে অন্যদের নাম গোপন রাখা হয়েছে
            </span>
          </div>

          {rankedList.length === 0 ? (
            <p className="text-center text-xs sm:text-sm font-bold text-slate-500 py-10">
              এই বিষয়ে এখনো কোনো পরীক্ষার ফলাফল জমা পড়েনি।
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-[#000080] text-[11px] font-black uppercase">
                    <th className="py-3 px-4">র‍্যাঙ্ক</th>
                    <th className="py-3 px-3">প্রোফাইল</th>
                    <th className="py-3 px-3">শ্রেণি / ট্র্যাক</th>
                    <th className="py-3 px-3 text-center">পরীক্ষা</th>
                    <th className="py-3 px-3 text-center">সঠিকতা</th>
                    <th className="py-3 px-4 text-right">মোট স্কোর</th>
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
                            : "hover:bg-blue-50/40 transition"
                        }
                      >
                        <td className="py-3 px-4 font-black text-[#000080]">
                          {idx === 0
                            ? "🥇 #1"
                            : idx === 1
                              ? "🥈 #2"
                              : idx === 2
                                ? "🥉 #3"
                                : `#${idx + 1}`}
                        </td>

                        {/* প্রোফাইল ইমেজ আইকন + শুধুমাত্র নিজের নাম */}
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#000080] to-indigo-800 text-yellow-300 border border-[#000080]/30 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                              {st.photoURL ? (
                                <img
                                  src={st.photoURL}
                                  alt="Profile"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  className="w-5 h-5"
                                >
                                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                                </svg>
                              )}
                            </div>

                            {isMe ? (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-black text-[#000080]">
                                  {st.name}
                                </span>
                                <span className="bg-red-600 text-yellow-300 text-[9px] font-black px-2 py-0.5">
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

                        <td className="py-3 px-3 text-xs text-slate-600 font-semibold">
                          {st.studentClass || "—"}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-slate-700">
                          {st.examCount}টি
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black px-2 py-0.5">
                            {st.accuracy}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-[#000080]">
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
