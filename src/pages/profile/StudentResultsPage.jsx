import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import AnswerReviewModal from "../../features/modals/AnswerReviewModal";
import CertificateModal from "../../features/modals/CertificateModal";
import Footer from "../../components/shared/Footer";
import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader";

export default function StudentResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResultForReview, setSelectedResultForReview] = useState(null);
  const [certResult, setCertResult] = useState(null);
  const [isJobTrack, setIsJobTrack] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) return;
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        const cls = String(snap.data()?.studentClass || "").toLowerCase();
        setIsJobTrack(
          cls.includes("job") || cls.includes("চাকরি") || cls.includes("bcs"),
        );
      } catch {}
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let unsubResults = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setResults([]);
        setLoading(false);
        return;
      }
      const q = query(
        collection(db, "results"),
        where("userId", "==", user.uid),
      );
      unsubResults = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort(
          (a, b) =>
            (b.submittedAt?.toMillis ? b.submittedAt.toMillis() : 0) -
            (a.submittedAt?.toMillis ? a.submittedAt.toMillis() : 0),
        );
        setResults(list);
        setLoading(false);
      });
    });
    return () => {
      unsubAuth();
      if (unsubResults) unsubResults();
    };
  }, []);

  return (
    <div className="bg-base-200/60 flex min-h-screen flex-col font-sans">
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-3 py-5 sm:px-5">
        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="card overflow-hidden rounded-3xl border border-amber-400/50 text-white shadow-lg"
        >
          <div className="flex h-1.5 w-full">
            <div className="bg-primary flex-1" />
            <div className="bg-secondary flex-1" />
            <div className="bg-accent flex-1" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <div className="text-left">
              <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-black uppercase">
                EXAM PERFORMANCE & CERTIFICATES
              </span>
              <h1 className="mt-1 text-base font-black sm:text-xl">
                📊 আপনার পরীক্ষার ফলাফল ও সনদপত্র
              </h1>
            </div>
            <span className="badge badge-lg badge-warning text-neutral px-4 py-3 text-xs font-black shadow-xs">
              ⚡ মোট পরীক্ষা: {results.length}টি
            </span>
          </div>
        </div>

        {loading ? (
          <MedhaPulseLoader fullScreen={false} text="আপনার ফলাফল লোড হচ্ছে..." />
        ) : results.length === 0 ? (
          <div className="card border-primary/15 bg-base-100 space-y-3 rounded-3xl border p-8 text-center shadow-sm">
            <p className="text-base-content/75 text-sm font-bold">
              আপনি এখনো কোনো পরীক্ষায় অংশগ্রহণ করেননি।
            </p>
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/home")}
              className="btn btn-sm btn-primary mx-auto rounded-full px-6 font-black text-white"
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
                  className="card border-primary/15 border-l-secondary bg-base-100 flex-col justify-between gap-3 rounded-2xl border border-l-4 p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      {(r.isBasicStudent || r.examMode === "Basic Student") && (
                        <span className="badge badge-info badge-sm font-black text-white">
                          Basic Student
                        </span>
                      )}
                      <span className="badge badge-primary badge-sm font-black text-white">
                        {r.subjectTitle || "সাধারণ বিষয়"}
                      </span>
                      {isPassed ? (
                        <span className="badge badge-success badge-sm font-black text-white">
                          ✓ উত্তীর্ণ ({pct}%)
                        </span>
                      ) : (
                        <span className="badge badge-error badge-sm font-black text-white">
                          ✕ অনুত্তীর্ণ ({pct}%)
                        </span>
                      )}
                    </div>

                    <h3 className="text-primary truncate text-base font-black sm:text-lg">
                      {r.quizTitle || "মডেল টেস্ট"}
                    </h3>

                    <div className="text-base-content/75 flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span>
                        প্রাপ্ত নম্বর:{" "}
                        <strong className="text-secondary font-black">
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
                      onClick={() =>
                        navigate(`/results/answer-sheet/${r.id}`, {
                          state: { result: r },
                        })
                      }
                      className="btn btn-xs sm:btn-sm btn-outline btn-primary rounded-full font-black"
                    >
                      📄 উত্তরপত্র দেখুন
                    </button>

                    {isPassed && (
                      <button
                        type="button"
                        onClick={() => setCertResult(r)}
                        className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full font-black shadow-xs"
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
