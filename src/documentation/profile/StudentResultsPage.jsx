import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import AnswerReviewModal from "../quize/AnswerReviewModal";
import CertificateModal from "../certificate/CertificateModal";
import Footer from "../footer/Footer";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";
import MedhaPulseLoader from "../brand/MedhaPulseLoader";

export default function StudentResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResultForReview, setSelectedResultForReview] = useState(null);
  const [certResult, setCertResult] = useState(null);
  const [isJobTrack, setIsJobTrack] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) return;
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        const cls = String(snap.data()?.studentClass || "").toLowerCase();
        setIsJobTrack(
          cls.includes("job") || cls.includes("চাকরি") || cls.includes("bcs"),
        );
      } catch (err) {
        console.error(err);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let unsubResults = null;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/");
        return;
      }

      const q = query(
        collection(db, "results"),
        where("userId", "==", user.uid),
      );

      unsubResults = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => {
          const timeA = a.submittedAt?.toMillis ? a.submittedAt.toMillis() : 0;
          const timeB = b.submittedAt?.toMillis ? b.submittedAt.toMillis() : 0;
          return timeB - timeA;
        });
        setResults(list);
        setLoading(false);
      });
    });

    return () => {
      unsubAuth();
      if (unsubResults) unsubResults();
    };
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 font-sans">
      {/* শার্প (rounded-none) ও fixed টপ নেভবার */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-linear-to-r from-[#000070] via-[#000080] to-red-900 border-b-3 border-orange-500 shadow-lg text-white">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              navigate(isJobTrack ? "/job" : "/home");
            }}
            className="flex items-center gap-2.5 cursor-pointer group min-w-0"
          >
            <MedhaPulseLogo
              subtitle="স্মার্ট লার্নিং পোর্টাল"
              badgeText={isJobTrack ? "JOB" : "QUIZ"}
            />
          </div>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/home")}
              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-red-600 text-white border-b-2 border-yellow-300 px-4 py-2 rounded-none text-xs font-black transition cursor-pointer"
            >
              <span>{isJobTrack ? "জব পাতা" : "হোম পেইজ"}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/profile")}
              title="আমার প্রোফাইল"
              className="w-9 h-9 bg-white/10 hover:bg-orange-500 border border-white/25 text-yellow-300 hover:text-white rounded-none flex items-center justify-center transition cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="w-4.5 h-4.5"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="লগআউট"
              className="w-9 h-9 bg-red-600 hover:bg-red-700 text-white border border-yellow-300/60 rounded-none flex items-center justify-center font-black transition cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                className="w-4.5 h-4.5"
              >
                <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                <line x1="12" y1="2" x2="12" y2="12" />
              </svg>
            </button>
          </div>

          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/home")}
              className="inline-flex items-center gap-1 text-xs bg-orange-500 hover:bg-red-600 text-white border-b-2 border-yellow-300 font-black px-3 py-1.5 rounded-none transition cursor-pointer"
            >
              <span>{isJobTrack ? "জব" : "কুইজ"}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="মেনু"
              className="w-9 h-9 bg-white/15 hover:bg-orange-500 text-yellow-300 hover:text-white border border-white/25 rounded-none flex items-center justify-center font-black cursor-pointer"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-[#000060] border-t border-white/15 px-3.5 py-3 space-y-2 text-left shadow-xl">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/profile");
              }}
              className="w-full px-3.5 py-2.5 bg-white/10 hover:bg-orange-500 text-yellow-300 hover:text-white border-l-4 border-orange-500 rounded-none flex items-center gap-2 text-xs font-black cursor-pointer"
            >
              <span>আমার প্রোফাইল</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full py-2.5 px-3.5 bg-red-600 hover:bg-red-700 text-white rounded-none text-xs font-black border-b-2 border-yellow-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>লগআউট করুন</span>
            </button>
          </div>
        )}
      </header>
      {/* মূল ফলাফল তালিকা (সাদা ফাঁকা জায়গা নেই, সম্পূর্ণ rounded-none) */}
      <main className="flex-1 pt-20 pb-10 max-w-5xl w-full mx-auto px-3.5 sm:px-6 space-y-4 text-left">
        {/* স্মার্ট Blue-Red-Orange হিরো ব্যানার কার্ড */}
        <div className="bg-white border-2 border-[#000080]/25 border-b-4 border-b-red-600 rounded-none shadow-md overflow-hidden">
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-[#000080]" />
            <div className="flex-1 bg-red-600" />
            <div className="flex-1 bg-orange-500" />
          </div>

          <div className="bg-linear-to-r from-[#000080] via-blue-950 to-red-900 p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-start gap-3">
              {/* কাস্টম ট্রফি ভেক্টর আইকন */}
              <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-red-600 border-2 border-yellow-300 rounded-none text-white flex items-center justify-center shrink-0 shadow-md">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  className="w-6 h-6"
                >
                  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                  <path d="M4 22h16" />
                  <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                  <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                  <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                </svg>
              </div>

              <div>
                <span className="inline-block bg-orange-500 text-white text-[10px] font-black px-2 py-0.5 rounded-none uppercase tracking-wider">
                  RESULT & CERTIFICATE
                </span>
                <h1 className="text-base sm:text-xl font-black text-white mt-1 leading-snug">
                  আমার পরীক্ষার ফলাফল ও সনদপত্র
                </h1>
                <p className="text-[11px] sm:text-xs text-blue-100 mt-0.5 leading-relaxed">
                  যেসব পরীক্ষায়{" "}
                  <strong className="text-yellow-300">৪০% বা তার বেশি</strong>{" "}
                  নম্বর পেয়েছেন, সেগুলোর সনদপত্র ডাউনলোড করতে পারবেন।
                </p>
              </div>
            </div>

            <div className="self-start sm:self-center shrink-0">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-orange-500 text-white border border-yellow-300 rounded-none text-xs sm:text-sm font-black px-4 py-2 shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  className="w-4 h-4 text-yellow-300"
                >
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
                <span>মোট পরীক্ষা: {results.length}টি</span>
              </div>
            </div>
          </div>
        </div>
        {loading ? (
          <MedhaPulseLoader
            fullScreen={false}
            text="আপনার ফলাফল লোড হচ্ছে..."
          />
        ) : results.length === 0 ? (
          <div className="bg-white p-10 text-center border-2 border-dashed border-orange-500 rounded-none space-y-3">
            <p className="text-sm font-bold text-slate-600">
              আপনি এখনো কোনো পরীক্ষায় অংশগ্রহণ করেননি।
            </p>
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/home")}
              className="px-5 py-2.5 bg-gradient-to-r from-[#000080] to-red-600 text-yellow-300 text-xs font-black border-b-2 border-orange-500 rounded-none cursor-pointer"
            >
              এখনই পরীক্ষা দিন →
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((r) => {
              const score = Number(r.score) || 0;
              const total = Number(r.total) || 1;
              const pct = Math.round((score / total) * 100);
              const isPassed = pct >= 40;

              return (
                <div
                  key={r.id}
                  className="group bg-white border-2 border-[#000080]/20 hover:border-[#000080] border-l-4 border-l-orange-500 hover:border-l-red-600 rounded-none p-4 sm:p-5 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 bg-[#000080] text-yellow-300 text-[11px] font-black px-2.5 py-0.5 rounded-none">
                        <span>{r.subjectTitle || "সাধারণ বিষয়"}</span>
                      </span>

                      {isPassed ? (
                        <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-400 text-[11px] font-black px-2.5 py-0.5 rounded-none">
                          ✓ উত্তীর্ণ ({pct}%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-300 text-[11px] font-black px-2.5 py-0.5 rounded-none">
                          ✕ অনুত্তীর্ণ ({pct}%)
                        </span>
                      )}
                    </div>

                    <h2 className="text-sm sm:text-lg font-black text-[#000080] group-hover:text-red-600 transition-colors truncate">
                      {r.quizTitle || "মডেল টেস্ট"}
                    </h2>

                    <div className="text-xs font-semibold text-slate-600 flex flex-wrap items-center gap-4">
                      <span>
                        প্রাপ্ত নম্বর:{" "}
                        <strong className="text-[#000080]">
                          {score} / {total}
                        </strong>
                      </span>
                      <span>
                        {r.submittedAt?.toDate
                          ? r.submittedAt.toDate().toLocaleString("bn-BD")
                          : "সম্প্রতি"}
                      </span>
                    </div>
                  </div>

                  {/* অ্যাকশন বাটনসমূহ: শার্প rounded-none ও SVG আইকন */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedResultForReview(r)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#000080] hover:bg-blue-900 text-white border-b-2 border-orange-500 rounded-none text-xs font-black cursor-pointer transition"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        className="w-3.5 h-3.5 text-yellow-300"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                      </svg>
                      <span>উত্তরপত্র দেখুন</span>
                    </button>

                    {isPassed && (
                      <button
                        type="button"
                        onClick={() => setCertResult(r)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-red-600 to-orange-500 hover:from-orange-500 hover:to-red-600 text-white border-b-2 border-[#000080] rounded-none text-xs font-black cursor-pointer transition shadow-xs"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.3"
                          className="w-3.5 h-3.5 text-yellow-200"
                        >
                          <circle cx="12" cy="8" r="7" />
                          <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                        </svg>
                        <span>সনদপত্র</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <AnswerReviewModal
        result={selectedResultForReview}
        onClose={() => setSelectedResultForReview(null)}
      />

      <CertificateModal
        result={certResult}
        onClose={() => setCertResult(null)}
      />

      <Footer />
    </div>
  );
}
