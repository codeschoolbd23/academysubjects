import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import JobNavbar from "../../features/job/JobNavbar";
import Footer from "../../components/shared/Footer";

export default function JobLecturesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [subjects, setSubjects] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const [allowedSubjects, setAllowedSubjects] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubSubs = () => {};
    let unsubPdfs = () => {};

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      const adminFlag = u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      setIsAdmin(adminFlag);

      if (!adminFlag) {
        try {
          const snap = await getDoc(doc(db, "users", u.uid));
          if (snap.exists()) {
            setAllowedSubjects(snap.data().allowedSubjects || []);
          }
        } catch {}
      }

      unsubSubs = onSnapshot(collection(db, "subjects"), (snap) => {
        setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });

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
  }, [navigate]);

  const bnDigits = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
  const getChapterOrder = (item) => {
    const raw = `${item.chapter || ""} ${item.title || ""}`.replace(/[০-৯]/g, (d) => bnDigits[d]);
    if (raw.includes("সবগুলো") || raw.toLowerCase().includes("all") || raw.toLowerCase().includes("combined")) {
      return 9999;
    }
    const match = raw.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 5000;
  };

  const jobSubjects = subjects.filter((sub) => {
    const cls = Array.isArray(sub.targetClasses) ? sub.targetClasses.join(" ") : String(sub.targetClass || "");
    const joined = cls.toLowerCase();
    const isJob = ["job", "চাকরি", "bcs", "bank", "primary", "ntrca"].some((k) => joined.includes(k));
    if (!isJob) return false;
    return isAdmin || allowedSubjects.includes(sub.id);
  });

  const seenTitles = new Set();
  const dropdownSubjects = jobSubjects.filter((sub) => {
    const titleStr = String(sub.title || "").trim();
    const metaStr = `${titleStr} ${Array.isArray(sub.targetClasses) ? sub.targetClasses.join(" ") : (sub.targetClass || "")}`.toLowerCase();
    if (titleStr.includes("সাধারণ জ্ঞান")) {
      if (!metaStr.includes("bcs") && !metaStr.includes("বিসিএস")) return false;
    }
    if (seenTitles.has(titleStr)) return false;
    seenTitles.add(titleStr);
    return true;
  });

  const validSubIds = dropdownSubjects.map((s, idx) => s.id);
  const allJobPdfs = pdfs.filter((p) => validSubIds.includes(p.subjectId));
  const filteredPdfs = allJobPdfs
    .filter((p) => selectedSubject === "all" || p.subjectId === selectedSubject)
    .sort((a, b) => {
      const subComp = String(a.subjectId || "").localeCompare(String(b.subjectId || ""));
      if (subComp !== 0) return subComp;
      return getChapterOrder(a) - getChapterOrder(b);
    });

  return (
    <div className="flex min-h-[100dvh] w-full flex-col  text-left font-sans rounded-none shadow-none border-0 bg-transparent">
      <main className="w-full max-w-full flex-1 space-y-0.5.5 sm: m-0 p-0.5 bg-transparent">
        <div className="w-full -4 -[#000080]/20 -red-600 p-2 sm:p-2 space-y-0.5.5 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
          <div className="flex flex-col justify-between gap-0.5.5 pb-3 sm:flex-row sm:items-center rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
            <h1 style={{ fontSize: "19px", lineHeight: "1.3", margin: 0 }} className="font-semibold ">
              📄 চাকরির প্রস্তুতির লেকচার শিট ({filteredPdfs.length})
            </h1>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full cursor-pointer -200  px-3 py-2 text-xs font-semibold  focus:outline-none sm:w-64"
            >
              <option value="all">📘 সব বিষয় ({allJobPdfs.length})</option>
              {dropdownSubjects.map((sub, idx) => {
                const count = allJobPdfs.filter((p) => p.subjectId === sub.id).length;
                return (
                  <option key={sub.id} value={sub.id}>
                    {sub.title} ({count})
                  </option>
                );
              })}
            </select>
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs font-semibold  rounded-none shadow-none border-0 bg-transparent">লেকচার লোড হচ্ছে...</div>
          ) : filteredPdfs.length === 0 ? (
            <p className="py-2 text-center text-xs font-bold ">
              এই বিষয়ে এখনো কোনো লেকচার শিট যুক্ত করা হয়নি।
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-0.5.5 sm:grid-cols-2 lg:grid-cols-3 rounded-none shadow-none border-0 bg-transparent">
              {filteredPdfs.map((pdf) => {
                const parentSub = dropdownSubjects.find((s) => s.id === pdf.subjectId);
                return (
                  <div key={pdf.id} className="flex flex-col justify-between gap-0.5.5 -[1.5px] -[#000080]/15 -red-600 p-3.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                    <div>
                      {parentSub && (
                        <span className="mb-1 inline-block  px-2 py-0.5 text-[10px] font-semibold ">
                          📘 {parentSub.title}
                        </span>
                      )}
                      <h4 className="text-xs font-semibold  sm:text-sm">{pdf.title}</h4>
                      {pdf.chapter && (
                        <p className="mt-0.5 text-[11px] font-semibold ">অধ্যায়: {pdf.chapter}</p>
                      )}
                    </div>
                    {pdf.url && (
                      <button
                        type="button"
                        onClick={() => navigate(`/external?doc=medhapulse-${encodeURIComponent(String(pdf.title || "lecture").trim().replace(/\s+/g, "-"))}`, { state: { url: pdf.url, title: pdf.title } })}
                        className="w-full cursor-pointer bg-linear-to-r   py-1.5 text-center text-xs font-semibold  "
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
