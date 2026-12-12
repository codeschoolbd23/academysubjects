import JobNavbar from "../../features/job/JobNavbar";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
import AnswerReviewModal from "../../features/modals/AnswerReviewModal";
import CertificateModal from "../../features/modals/CertificateModal";
import Footer from "../../components/shared/Footer";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";
import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader";

export default function StudentResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  // RESULT_LOAD_SAFETY_TIMEOUT
  useEffect(() => { const t = setTimeout(() => setLoading(false), 1500); return () => clearTimeout(t); }, []);
  const [selectedResultForReview, setSelectedResultForReview] = useState(null);
  const [certResult, setCertResult] = useState(null);
  const [isJobTrack, setIsJobTrack] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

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
    <div className="flex min-h-screen flex-col font-sans bg-transparent">
      <div className="mx-auto w-full max-w-full flex-1 space-y-1.5 px-3.5 py-1.5 sm:px-2.5 bg-transparent">
        <div className="relative overflow-hidden rounded-none border-0  bg-gradient- ]  shadow-none bg-transparent">
          <div className="flex h-1 w-full bg-transparent">
            <div className="flex-1 bg-transparent" />
            <div className="flex-1 bg-transparent" />
            <div className="flex-1  bg-transparent" />
            <div className="flex-1 bg-transparent" />
          </div>

          <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-2.5 sm:py-1.5 bg-transparent">

            <div className="shrink-0 bg-transparent">
              <div className="inline-flex items-center gap-1 rounded-none border-0  bg-gradient- px-2.5 py-1 text-[11px] font-black  sm:px-3.5 sm:py-1.5 sm:text-xs bg-transparent">
                <span>⚡ মোট: {results.length}টি</span>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <MedhaPulseLoader fullScreen={false} text="আপনার ফলাফল লোড হচ্ছে..." />
        ) : results.length === 0 ? (
          <div className="space-y-1.5 rounded-none border-0 border-0  p-2.5 text-center bg-transparent">
            <p className="text-sm font-bold ">
              আপনি এখনো কোনো পরীক্ষায় অংশগ্রহণ করেননি।
            </p>
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/home")}
              className="rounded-none -2     px-2.5 py-2.5 text-xs font-black "
            >
              এখনই পরীক্ষা দিন →
            </button>
          </div>
        ) : (
          <div className="space-y-2.5 bg-transparent">
            {results.map((r) => {
              const score = Number(r.score) || 0;
              const total = Number(r.total) || 1;
              const pct = Math.round((score / total) * 100);
              const isPassed = pct >= 40;

              return (
                <div
                  key={r.id}
                  className="group flex flex-col justify-between gap-1.5 rounded-none border-0 border-0-4  border-0-orange-500 p-3.5 shadow-2xs transition-all  hover:border-0-red-600 sm:flex-row sm:items-center sm:p-2 bg-transparent"
                >
                  <div className="min-w-0 space-y-1 text-left bg-transparent">
                    <div className="flex flex-wrap items-center gap-2 bg-transparent">
                      <span className="inline-flex items-center gap-1 rounded-none  px-2.5 py-0.5 text-[11px] font-black ">
                        <span>{r.subjectTitle || "সাধারণ বিষয়"}</span>
                      </span>

                      {isPassed ? (
                        <span className="inline-flex items-center gap-1 rounded-none border-0   px-2.5 py-0.5 text-[11px] font-black ">
                          ✓ উত্তীর্ণ ({pct}%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-none border-0   px-2.5 py-0.5 text-[11px] font-black ">
                          ✕ অনুত্তীর্ণ ({pct}%)
                        </span>
                      )}
                    </div>

                    <h3 className="truncate text-base font-black  sm:text-lg">
                      {r.quizTitle || "মডেল টেস্ট"}
                    </h3>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold  bg-transparent">
                      <span>
                        প্রাপ্ত নম্বর:{" "}
                        <strong className="font-black ">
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

                  <div className="flex shrink-0 flex-wrap items-center gap-2 bg-transparent">
                    <button
                      type="button"
                      onClick={() => navigate(`/results/answer-sheet/${r.id}`, { state: { result: r } })}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-none -2   px-3.5 py-2 text-xs font-black  transition "
                    >
                      📄 উত্তরপত্র দেখুন
                    </button>

                    {isPassed && (
                      <button
                        type="button"
                        onClick={() => setCertResult(r)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-none -2     px-3.5 py-2 text-xs font-black  shadow-xs transition hover: hover:"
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
