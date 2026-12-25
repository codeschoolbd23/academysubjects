import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import Footer from "../../components/shared/Footer";

export default function JobLecturesPage() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const [allowedSubjects, setAllowedSubjects] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubSubs = () => {};
    let unsubPdfs = () => {};
    const unsubAuth = onAuthStateChanged(auth, async (uState) => {
      if (!uState) return;
      const adminFlag =
        uState.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      setIsAdmin(adminFlag);
      if (!adminFlag) {
        try {
          const snap = await getDoc(doc(db, "users", uState.uid));
          if (snap.exists())
            setAllowedSubjects(snap.data().allowedSubjects || []);
        } catch {}
      }
      unsubSubs = onSnapshot(collection(db, "subjects"), (snap) =>
        setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      );
      unsubPdfs = onSnapshot(
        collection(db, "subjectPdfs"),
        (snap) => {
          setPdfs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          setLoading(false);
        },
        () => setLoading(false),
      );
    });
    return () => {
      unsubAuth();
      unsubSubs();
      unsubPdfs();
    };
  }, []);

  const jobSubjects = subjects.filter((sub) => {
    const cls = Array.isArray(sub.targetClasses)
      ? sub.targetClasses.join(" ")
      : String(sub.targetClass || "");
    const joined = cls.toLowerCase();
    const isJob = ["job", "চাকরি", "bcs", "bank", "primary", "ntrca"].some(
      (k) => joined.includes(k),
    );
    if (!isJob) return false;
    return isAdmin || allowedSubjects.includes(sub.id);
  });

  const seenTitles = new Set();
  const dropdownSubjects = jobSubjects.filter((sub) => {
    const titleStr = String(sub.title || "").trim();
    if (seenTitles.has(titleStr)) return false;
    seenTitles.add(titleStr);
    return true;
  });

  const validSubIds = dropdownSubjects.map((s) => s.id);
  const allJobPdfs = pdfs.filter((p) => validSubIds.includes(p.subjectId));
  const filteredPdfs = allJobPdfs.filter(
    (p) => selectedSubject === "all" || p.subjectId === selectedSubject,
  );

  return (
    <div className="bg-base-200/60 flex min-h-[100dvh] w-full flex-col text-left font-sans">
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-5">
        <div className="card border-primary/15 bg-base-100 space-y-4 rounded-3xl border p-4 shadow-lg sm:p-6">
          <div className="border-base-200 flex flex-col justify-between gap-3 border-b pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <h1 className="text-primary text-base font-semibold sm:text-xl">
                📄 চাকরির প্রস্তুতির লেকচার শিট
              </h1>
              <span className="badge badge-primary badge-md font-semibold text-white">
                {filteredPdfs.length}
              </span>
            </div>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="select select-bordered select-sm sm:select-md border-primary/25 text-primary w-full rounded-xl font-semibold sm:w-72"
            >
              <option value="all">📘 সব বিষয় ({allJobPdfs.length})</option>
              {dropdownSubjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.title} (
                  {allJobPdfs.filter((p) => p.subjectId === sub.id).length})
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="text-primary py-10 text-center text-xs font-semibold">
              <span className="loading loading-spinner loading-sm mr-2" />{" "}
              লেকচার লোড হচ্ছে...
            </div>
          ) : filteredPdfs.length === 0 ? (
            <p className="text-base-content/60 py-8 text-center text-xs font-bold">
              এই বিষয়ে এখনো কোনো লেকচার শিট যুক্ত করা হয়নি।
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPdfs.map((pdf) => {
                const parentSub = dropdownSubjects.find(
                  (s) => s.id === pdf.subjectId,
                );
                return (
                  <div
                    key={pdf.id}
                    className="card border-primary/15 bg-base-100 flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-sm transition-all hover:shadow-md"
                  >
                    <div>
                      {parentSub && (
                        <span className="badge badge-secondary badge-outline badge-xs mb-1.5 font-semibold">
                          📘 {parentSub.title}
                        </span>
                      )}
                      <h4 className="text-primary text-xs font-semibold sm:text-sm">
                        {pdf.title}
                      </h4>
                      {pdf.chapter && (
                        <p className="text-base-content/70 mt-1 text-[11px] font-semibold">
                          অধ্যায়: {pdf.chapter}
                        </p>
                      )}
                    </div>
                    {pdf.url && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/external?doc=medhapulse-${encodeURIComponent(
                              String(pdf.title || "lecture")
                                .trim()
                                .replace(/\s+/g, "-"),
                            )}`,
                            { state: { url: pdf.url, title: pdf.title } },
                          )
                        }
                        className="btn btn-xs sm:btn-sm btn-primary w-full rounded-xl font-semibold text-white"
                      >
                        📖 লেকচার পড়ুন →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
