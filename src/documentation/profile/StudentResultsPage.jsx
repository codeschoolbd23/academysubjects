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
    <div className="flex min-h-screen flex-col bg-slate-100 font-sans">
      <header className="sticky top-0 z-50 w-full border-b-3 border-orange-500 bg-linear-to-r from-[#000070] via-[#000080] to-red-900 text-white shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2 sm:px-6">
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              navigate(isJobTrack ? "/job" : "/home");
            }}
            className="group flex min-w-0 cursor-pointer items-center gap-2.5"
          >
            <MedhaPulseLogo
              subtitle="স্মার্ট লার্নিং পোর্টাল"
              badgeText={isJobTrack ? "JOB" : "QUIZ"}
            />
          </div>

          <div className="hidden shrink-0 items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/home")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border-b-2 border-yellow-300 bg-orange-500 px-4 py-1.5 text-xs font-black text-white transition hover:bg-red-600"
            >
              <span>{isJobTrack ? "💼 জব পাতা" : "🏠 হোম পেইজ"}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/profile")}
              title="আমার প্রোফাইল"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-yellow-300 transition hover:bg-orange-500 hover:text-white"
            >
              👤
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="লগআউট"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-amber-400 bg-amber-400 text-xs font-black text-[#000080] transition hover:bg-red-600 hover:text-white"
            >
              ⏻
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm font-black text-yellow-300 md:hidden"
          >
            ⋮
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/15 bg-[#000060] px-4 py-2 md:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(isJobTrack ? "/job" : "/home");
              }}
              className="rounded-full bg-orange-500 px-3 py-1 text-xs font-black text-white"
            >
              {isJobTrack ? "💼 জব পাতা" : "🏠 হোম পেইজ"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/profile");
              }}
              className="rounded-full bg-white/15 px-3 py-1 text-xs font-black text-yellow-300"
            >
              👤 প্রোফাইল
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full bg-red-600 px-3 py-1 text-xs font-black text-white"
            >
              🚪 লগআউট
            </button>
          </div>
        )}
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 space-y-3 px-3.5 py-3 sm:px-6">
        <div className="relative overflow-hidden rounded-none border-2 border-[#000080] bg-gradient-to-r from-[#000070] via-[#1e1b4b] to-red-900 text-white shadow-none">
          <div className="flex h-1 w-full">
            <div className="flex-1 bg-blue-500" />
            <div className="flex-1 bg-amber-400" />
            <div className="flex-1 bg-red-600" />
            <div className="flex-1 bg-emerald-500" />
          </div>

          <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-amber-400/60 bg-red-600 text-sm sm:h-9 sm:w-9 sm:text-base">
                🏆
              </div>
              <h1 className="truncate bg-gradient-to-r from-yellow-300 via-amber-200 to-white bg-clip-text text-sm font-black tracking-tight text-transparent sm:text-xl md:text-2xl">
                পরীক্ষার ফলাফল ও সনদপত্র
              </h1>
            </div>

            <div className="shrink-0">
              <div className="inline-flex items-center gap-1 rounded-none border border-yellow-300/80 bg-gradient-to-r from-red-600 to-orange-500 px-2.5 py-1 text-[11px] font-black text-white sm:px-3.5 sm:py-1.5 sm:text-xs">
                <span>⚡ মোট: {results.length}টি</span>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <MedhaPulseLoader fullScreen={false} text="আপনার ফলাফল লোড হচ্ছে..." />
        ) : results.length === 0 ? (
          <div className="space-y-3 rounded-none border-2 border-dashed border-orange-500 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-600">
              আপনি এখনো কোনো পরীক্ষায় অংশগ্রহণ করেননি।
            </p>
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/home")}
              className="rounded-none border-b-2 border-orange-500 bg-gradient-to-r from-[#000080] to-red-600 px-5 py-2.5 text-xs font-black text-yellow-300"
            >
              এখনই পরীক্ষা দিন →
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {results.map((r) => {
              const score = Number(r.score) || 0;
              const total = Number(r.total) || 1;
              const pct = Math.round((score / total) * 100);
              const isPassed = pct >= 40;

              return (
                <div
                  key={r.id}
                  className="group flex flex-col justify-between gap-3 rounded-none border-2 border-l-4 border-[#000080]/20 border-l-orange-500 bg-white p-3.5 shadow-2xs transition-all hover:border-[#000080] hover:border-l-red-600 sm:flex-row sm:items-center sm:p-4"
                >
                  <div className="min-w-0 space-y-1 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-none bg-[#000080] px-2.5 py-0.5 text-[11px] font-black text-yellow-300">
                        <span>{r.subjectTitle || "সাধারণ বিষয়"}</span>
                      </span>

                      {isPassed ? (
                        <span className="inline-flex items-center gap-1 rounded-none border border-orange-400 bg-orange-50 px-2.5 py-0.5 text-[11px] font-black text-orange-700">
                          ✓ উত্তীর্ণ ({pct}%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-none border border-red-300 bg-red-50 px-2.5 py-0.5 text-[11px] font-black text-red-700">
                          ✕ অনুত্তীর্ণ ({pct}%)
                        </span>
                      )}
                    </div>

                    <h3 className="truncate text-base font-black text-[#000080] sm:text-lg">
                      {r.quizTitle || "মডেল টেস্ট"}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                      <span>
                        প্রাপ্ত নম্বর:{" "}
                        <strong className="font-black text-red-600">
                          {score} / {total}
                        </strong>
                      </span>
                      <span>•</span>
                      <span>
                        {r.submittedAt?.toDate
                          ? r.submittedAt.toDate().toLocaleString("bn-BD")
                          : "সম্প্রতি"}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedResultForReview(r)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-none border-b-2 border-orange-500 bg-[#000080] px-3.5 py-2 text-xs font-black text-white transition hover:bg-blue-900"
                    >
                      📄 উত্তরপত্র দেখুন
                    </button>

                    {isPassed && (
                      <button
                        type="button"
                        onClick={() => setCertResult(r)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-none border-b-2 border-[#000080] bg-gradient-to-r from-red-600 to-orange-500 px-3.5 py-2 text-xs font-black text-white shadow-xs transition hover:from-orange-500 hover:to-red-600"
                      >
                        🏅 সনদপত্র
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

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
