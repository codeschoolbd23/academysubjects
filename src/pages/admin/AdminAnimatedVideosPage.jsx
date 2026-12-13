import AdminBannerSlider from "../../components/shared/AdminBannerSlider.jsx";
import AdminHeaderBar from "../../components/shared/AdminHeaderBar";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

const APPS_SCRIPT_URL = atob(
  "aHR0cHM6Ly9zY3JpcHQuZ29vZ2xlLmNvbS9tYWNyb3Mvcy9BS2Z5Y2J4MFNQczB6YkpJSl9hMTVHczJQbTZyRVlKZGZaYXhCNDlQLWpCeDljLWJkNW1qN3J1MGczWXllOFB0TnhLTG00WnEvZXhlYw==",
);

const CLASS_OPTIONS = [
  {
    value: "all",
    label:
      "সকল শ্রেণি / জব / অ্যাডমিশন (All)",
  },
  {
    value: "ষষ্ঠ শ্রেণি",
    label: "ষষ্ঠ শ্রেণি",
  },
  {
    value:
      "সপ্তম শ্রেণি",
    label:
      "সপ্তম শ্রেণি",
  },
  {
    value:
      "অষ্টম শ্রেণি",
    label:
      "অষ্টম শ্রেণি",
  },
  {
    value:
      "নবম-দশম (সকল বিভাগ)",
    label:
      "নবম-দশম (সকল বিভাগ)",
  },
  {
    value:
      "নবম-দশম (বিজ্ঞান)",
    label:
      "নবম-দশম (বিজ্ঞান)",
  },
  {
    value:
      "নবম-দশম (মানবিক)",
    label:
      "নবম-দশম (মানবিক)",
  },
  {
    value:
      "নবম-দশম (ব্যবসায় শিক্ষা)",
    label:
      "নবম-দশম (ব্যবসায় শিক্ষা)",
  },
  {
    value:
      "একাদশ-দ্বাদশ (সকল বিভাগ)",
    label:
      "একাদশ-দ্বাদশ (সকল বিভাগ)",
  },
  {
    value:
      "একাদশ-দ্বাদশ (বিজ্ঞান)",
    label:
      "একাদশ-দ্বাদশ (বিজ্ঞান)",
  },
  {
    value:
      "একাদশ-দ্বাদশ (মানবিক)",
    label:
      "একাদশ-দ্বাদশ (মানবিক)",
  },
  {
    value:
      "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
    label:
      "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
  },
  {
    value: "Job - All",
    label: "Job - সকল চাকরি (All Jobs)",
  },
  {
    value: "Job - BCS",
    label: "Job - বিসিএস (BCS)",
  },
  {
    value: "Job - Bank",
    label: "Job - ব্যাংক (Bank)",
  },
  {
    value: "Job - NTRCA",
    label:
      "Job - এনটিআরসিএ (NTRCA)",
  },
  {
    value: "Job - Primary",
    label:
      "Job - প্রাইমারি (Primary)",
  },
  {
    value: "Admission - All",
    label:
      "Admission - সকল ভর্তি পরীক্ষা (All Admission)",
  },
  {
    value: "medical",
    label: "🏥 মেডিকেল (Medical)",
  },
  {
    value: "engineering",
    label:
      "⚙️ ইঞ্জিনিয়ারিং (BUET/CKRUET)",
  },
  {
    value: "unit_a",
    label:
      "🏛️ ঢাকা বিশ্ববিদ্যালয় (ক ইউনিট / বিজ্ঞান)",
  },
  {
    value: "gst_a",
    label:
      "🎓 GST গুচ্ছ (ক ইউনিট / বিজ্ঞান)",
  },
  {
    value: "unit_b",
    label:
      "📖 বিশ্ববিদ্যালয় (খ ইউনিট / মানবিক)",
  },
  {
    value: "unit_c",
    label:
      "📊 বিশ্ববিদ্যালয় (গ ইউনিট / ব্যবসায়)",
  },
];

function extractFolderId(url) {
  const m =
    url.match(/folders\/([a-zA-Z0-9_-]+)/) ||
    url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return m ? m[1] : null;
}

async function fetchDriveFolderVideos(folderUrl) {
  const folderId = extractFolderId(folderUrl);
  if (!folderId) throw new Error("Invalid Google Drive Folder Link!");

  const res = await fetch(
    `${APPS_SCRIPT_URL}?folderId=${encodeURIComponent(folderId)}&type=video`,
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error);

  const files = Array.isArray(data)
    ? data
    : data.files || data.pdfs || data.items || [];
  console.log("Apps Script Raw Response:", data);
  return files.filter((f) => {
    const m = (f.mimeType || "").toLowerCase();
    const n = (f.name || f.title || "").toLowerCase();
    if (m.includes("pdf") || n.endsWith(".pdf")) return false;
    return true;
  });
}

function toNum(str) {
  const map = {
    "০": "0",
    "১": "1",
    "২": "2",
    "৩": "3",
    "৪": "4",
    "৫": "5",
    "৬": "6",
    "৭": "7",
    "৮": "8",
    "৯": "9",
  };
  const en = String(str).replace(/[০-৯]/g, (d) => map[d]);
  const m = en.match(/\d+/);
  return m ? parseInt(m[0], 10) : 9999;
}

export default function AdminAnimatedVideosPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [importingFolder, setImportingFolder] = useState(false);
  const [savingSingle, setSavingSingle] = useState(false);

  const [targetClass, setTargetClass] = useState(
    "একাদশ-দ্বাদশ (সকল বিভাগ)",
  );
  const [dbSubjects, setDbSubjects] = useState([]);
  const [dbChapters, setDbChapters] = useState([]);
  const [subject, setSubject] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [chapter, setChapter] = useState("");
  const [customChapter, setCustomChapter] = useState("");
  const [folderUrl, setFolderUrl] = useState("");
  const [singleTitle, setSingleTitle] = useState("");
  const [singleUrl, setSingleUrl] = useState("");
  const [filterCls, setFilterCls] = useState("all");

  const loadVideos = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "animatedLectures"),
        orderBy("createdAt", "desc"),
      );
      const snap = await getDocs(q);
      setVideos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
    Promise.all([
      getDocs(collection(db, "subjects")).catch(() => ({ docs: [] })),
      getDocs(collection(db, "subjectPdfs")).catch(() => ({ docs: [] })),
      getDocs(collection(db, "quizBanks")).catch(() => ({ docs: [] })),
      getDocs(collection(db, "quizzes")).catch(() => ({ docs: [] })),
      getDocs(collection(db, "chapters")).catch(() => ({ docs: [] })),
    ]).then(([sSnap, pdfSnap, qbSnap, qzSnap, chSnap]) => {
      setDbSubjects(sSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      const allExtra = [
        ...pdfSnap.docs.map((d) => d.data()),
        ...qbSnap.docs.map((d) => d.data()),
        ...qzSnap.docs.map((d) => d.data()),
        ...chSnap.docs.map((d) => d.data()),
      ];
      setDbChapters(allExtra);
    });
  }, []);

  const matchedSubjects = dbSubjects.filter((s) => {
    if (targetClass === "all") return true;
    const sc = (s.studentClass || s.targetClass || s.track || "")
      .trim()
      .toLowerCase();
    const tc = targetClass.trim().toLowerCase();
    if (!sc) return false;
    if (sc === tc) return true;

    const base = tc.split("(")[0].trim();
    const allGroup = "সকল বিভাগ";

    if (base && sc.startsWith(base)) {
      if (tc.includes(allGroup)) return true;
      if (sc.includes(allGroup) || sc === base) return true;
    }
    return false;
  });

  const selectedSubObj = matchedSubjects.find(
    (s) => (s.title || s.name) === subject,
  );
  const inlineChapters = Array.isArray(selectedSubObj?.chapters)
    ? selectedSubObj.chapters.map((ch) =>
        typeof ch === "string"
          ? ch
          : ch.title || ch.name || ch.chapterName || "",
      )
    : [];
  const colChapters = dbChapters
    .filter((ch) => {
      if (!selectedSubObj) return false;
      const subMatch =
        ch.subjectId === selectedSubObj.id ||
        (ch.subject || ch.subjectName || "").toLowerCase() ===
          subject.toLowerCase();
      return subMatch;
    })
    .map((ch) => ch.title || ch.name || ch.chapterName || "");
  const availableChapters = [
    ...new Set(
      [...inlineChapters, ...colChapters]
        .map((s, idx) =>
          String(s)
            .replace(/^[\s.\-•]+/, "")
            .trim(),
        )
        .filter(Boolean),
    ),
  ].sort((a, b) => toNum(a) - toNum(b) || a.localeCompare(b));
  const finalSubject =
    subject === "__custom__" ? customSubject.trim() : subject.trim();
  const finalChapter =
    chapter === "__custom__" ? customChapter.trim() : chapter.trim();

  const handleFolderImport = async (e) => {
    e.preventDefault();
    if (!folderUrl.trim()) return;
    setImportingFolder(true);
    try {
      const files = await fetchDriveFolderVideos(folderUrl.trim());
      if (files.length === 0) {
        alert("No videos found!");
        setImportingFolder(false);
        return;
      }
      const viewBase = atob("aHR0cHM6Ly9kcml2ZS5nb29nbGUuY29tL2ZpbGUvZC8=");
      for (const f of files) {
        const cleanName = f.name.replace(/\.[^/.]+$/, "");
        await addDoc(collection(db, "animatedLectures"), {
          title: cleanName,
          targetClass,
          subject: finalSubject || "General",
          chapter: finalChapter || "Chapter 1",
          driveUrl:
            f.url && f.url.includes("/file/d/")
              ? f.url
              : `https://${["drive", "google", "com"].join(".")}/file/d/${f.id}/view`,
          createdAt: serverTimestamp(),
        });
      }
      alert(`Imported ${files.length} videos!`);
      setFolderUrl("");
      await loadVideos();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setImportingFolder(false);
    }
  };

  const handleSingleAdd = async (e) => {
    e.preventDefault();
    if (!singleTitle.trim() || !singleUrl.trim()) return;
    setSavingSingle(true);
    try {
      await addDoc(collection(db, "animatedLectures"), {
        title: singleTitle.trim(),
        targetClass,
        subject: finalSubject || "General",
        chapter: finalChapter || "Chapter 1",
        driveUrl: singleUrl.trim(),
        createdAt: serverTimestamp(),
      });
      setSingleTitle("");
      setSingleUrl("");
      await loadVideos();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setSavingSingle(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this video?")) return;
    await deleteDoc(doc(db, "animatedLectures", id));
    await loadVideos();
  };

  const shownVideos =
    filterCls === "all"
      ? videos
      : videos.filter((v) => (v.targetClass || "all") === filterCls);

  return (
    <div className="min-h-screen pb-12 bg-transparent">
      <div className="w-full mt-2"><AdminBannerSlider /></div>
        <AdminHeaderBar CLASS_OPTIONS={CLASS_OPTIONS} />

      <main className="max-w-full w-full space-y-2 m-0 p-0.5 pt-[60px] bg-transparent">
        <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-none border-2 -4 border-l-8 -[#000080] border-l-red-600 bg-gradient- px-2.5 py-2 shadow-xs bg-transparent">
          <div className="flex items-center gap-1.5.5 text-left bg-transparent">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none border-2   text-xl  shadow-2xs bg-transparent">
              {"🎥"}
            </div>
            <div>
              <div className="flex items-center gap-2 bg-transparent">
                <span className=" px-2 py-0.5 text-[10px] font-black tracking-wider  uppercase">
                  VIDEO STUDIO
                </span>
                <span className=" px-2 py-0.5 text-[10px] font-black  uppercase">
                  DRIVE SYNC
                </span>
              </div>
              <div className="mt-1 text-base font-black tracking-tight  sm:text-lg bg-transparent">
                {
                  "অ্যানিমেটেড ভিডিও ম্যানেজমেন্ট"
                }
              </div>
              <div className="text-xs font-bold  bg-transparent">
                {
                  "শ্রেণি, বিষয় ও অধ্যায় নির্বাচন করে Google Drive ফোল্ডার বা ভিডিও যুক্ত করুন"
                }
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 border-l-2  pl-4 bg-transparent">
            <div className="text-right bg-transparent">
              <span className="block text-[10px] font-black tracking-wider  uppercase">
                {"মোট ভিডিও"}
              </span>
              <span className="text-2xl font-black ">
                {videos.length}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-none border-2 -orange-500 p-2 shadow-xs sm:p-2 bg-transparent">
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 bg-transparent">
            <div>
              <label className="mb-1.5 block text-left text-xs font-black tracking-wide ">
                {"শ্রেণি / জব / অ্যাডমিশন *"}
              </label>
              <select
                value={targetClass}
                onChange={(e) => {
                  setTargetClass(e.target.value);
                  setFilterCls(e.target.value);
                  setSubject("");
                  setChapter("");
                }}
                className="w-full rounded-none border-2   px-3 py-2 text-xs font-black "
              >
                {CLASS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-left text-xs font-black tracking-wide ">
                {
                  "বিষয় নির্বাচন (Subject) *"
                }
              </label>
              <select
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setChapter("");
                }}
                className="w-full rounded-none border-2   px-3 py-2 text-xs font-black "
              >
                <option value="">
                  {
                    "-- বিষয় সিলেক্ট করুন --"
                  }
                </option>
                {matchedSubjects.map((s, idx) => {
                  const t = s.title || s.name;
                  return (
                    <option key={s.id} value={t}>
                      {t}
                    </option>
                  );
                })}
                <option value="__custom__">
                  {
                    "+ নতুন বিষয় লিখুন..."
                  }
                </option>
              </select>
              {subject === "__custom__" && (
                <input
                  type="text"
                  placeholder="বিষয়ের নাম লিখুন..."
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="mt-2 w-full rounded-none border  px-3 py-1.5 text-xs font-bold"
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-left text-xs font-black tracking-wide ">
                {
                  "অধ্যায় নির্বাচন (Chapter) *"
                }
              </label>
              <select
                value={chapter}
                disabled={!subject}
                onChange={(e) => setChapter(e.target.value)}
                className="w-full rounded-none border-2   px-3 py-2 text-xs font-black  disabled: disabled:"
              >
                <option value="">
                  {subject
                    ? "-- অধ্যায় সিলেক্ট করুন --"
                    : "-- আগে বিষয় সিলেক্ট করুন --"}
                </option>
                {availableChapters.map((ch, idx) => (
                  <option key={idx} value={ch}>
                    {ch}
                  </option>
                ))}
                <option value="__custom__">
                  {
                    "+ নতুন অধ্যায় লিখুন..."
                  }
                </option>
              </select>
              {chapter === "__custom__" && (
                <input
                  type="text"
                  placeholder="অধ্যায়ের নাম লিখুন..."
                  value={customChapter}
                  onChange={(e) => setCustomChapter(e.target.value)}
                  className="mt-2 w-full rounded-none border  px-3 py-1.5 text-xs font-bold"
                />
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 bg-transparent">
          <form
            onSubmit={handleFolderImport}
            className="space-y-1.5 rounded-none border-2 -[#000080]  p-2 shadow-xs"
          >
            <h2 className="text-left text-sm font-black tracking-wide  uppercase">
              {"📂 Google Drive ফোল্ডার থেকে সব ভিডিও ইম্পোর্ট"}
            </h2>
            <div>
              <label className="mb-1 block text-[11px] font-bold ">
                {"Google Drive ফোল্ডার লিংক:"}
              </label>
              <input
                type="url"
                placeholder="https://google.com..."
                value={folderUrl}
                onChange={(e) => setFolderUrl(e.target.value)}
                required
                className="w-full rounded-none border  px-3 py-2 text-xs font-bold placeholder:font-normal placeholder:"
              />
            </div>
            <button
              type="submit"
              disabled={importingFolder}
              className="w-full cursor-pointer  py-2.5 font-black transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              {importingFolder ? "Importing..." : "+ ফোল্ডারের সব ভিডিও যুক্ত করুন"}
            </button>
          </form>

          <form
            onSubmit={handleSingleAdd}
            className="space-y-1.5 rounded-none border-2 -red-600  p-2 shadow-xs"
          >
            <h2 className="text-sm font-black ">
              {"🎬 একক (Single) ভিডিও যুক্ত করুন"}
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 bg-transparent">
              <div>
                <label className="mb-1 block text-[11px] font-bold ">
                  {"ভিডিও শিরোনাম (Title):"}
                </label>
                <input
                  type="text"
                  placeholder="যেমন: লেকচার-০১"
                  value={singleTitle}
                  onChange={(e) => setSingleTitle(e.target.value)}
                  required
                  className="w-full rounded-none border  px-3 py-2 text-xs font-bold placeholder:font-normal placeholder:"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold ">
                  {"Google Drive ভিডিও লিংক:"}
                </label>
                <input
                  type="url"
                  placeholder="https://google.com..."
                  value={singleUrl}
                  onChange={(e) => setSingleUrl(e.target.value)}
                  required
                  className="w-full rounded-none border  px-3 py-2 text-xs font-bold placeholder:font-normal placeholder:"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingSingle}
              className="w-full cursor-pointer py-2.5 font-black transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              {savingSingle ? "Saving..." : "✓ ভিডিও সেভ করুন"}
            </button>
          </form>
        </div>

        <div className="rounded-none border-2 -orange-500 p-2 shadow-xs bg-transparent">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 bg-transparent">
            <h3 className="text-left text-sm font-black tracking-wide  uppercase">
              {"আপলোড করা ভিডিও তালিকা ("}
              {shownVideos.length}
              {")"}
            </h3>
            <select
              value={filterCls}
              onChange={(e) => setFilterCls(e.target.value)}
              className="rounded-none border  px-2.5 py-1.5 text-xs font-bold "
            >
              {CLASS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          {loading ? (
            <p className="text-xs font-bold ">Loading...</p>
          ) : shownVideos.length === 0 ? (
            <p className="py-2 text-center text-xs font-bold ">
              {"এই শ্রেণিতে এখনো কোনো ভিডিও যুক্ত করা হয়নি।"}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 bg-transparent">
              {shownVideos.map((v) => (
                <div
                  key={v.id}
                  className="rounded-none border-2  p-3  bg-transparent"
                >
                  <div className="flex items-center justify-between gap-1 bg-transparent">
                    <span className="rounded  px-2 py-0.5 text-[10px] font-black ">
                      {v.targetClass || "all"}
                    </span>
                    <button
                      onClick={() => handleDelete(v.id)}
                      className="cursor-pointer rounded  px-2 py-0.5 text-[10px] font-bold    delete-btn-red"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="mt-1.5 text-[11px] font-bold ">
                    {v.subject} {"•"} {v.chapter}
                  </p>
                  <p className="mt-1 text-xs font-black ">
                    {v.title}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
