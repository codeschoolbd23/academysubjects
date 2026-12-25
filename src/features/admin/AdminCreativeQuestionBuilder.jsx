import { compareSubjectsStandard } from "../../utils/subjectSorter";
import { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";
import { subjectMatchesSection } from "../../constants/portalSections";

export default function AdminCreativeQuestionBuilder({
  targetClass = "All Classes",
}) {
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [quizBanks, setQuizBanks] = useState([]);
  const [cqList, setCqList] = useState([]);
  const [subId, setSubId] = useState("");
  const [chapId, setChapId] = useState("");
  const [customChap, setCustomChap] = useState("");
  const [uddipok, setUddipok] = useState("");
  const [qA, setQA] = useState("");
  const [ansA, setAnsA] = useState("");
  const [qB, setQB] = useState("");
  const [ansB, setAnsB] = useState("");
  const [qC, setQC] = useState("");
  const [ansC, setAnsC] = useState("");
  const [qD, setQD] = useState("");
  const [ansD, setAnsD] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const u1 = onSnapshot(collection(db, "subjects"), (s) =>
      setSubjects(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const u2 = onSnapshot(collection(db, "chapters"), (s) =>
      setChapters(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const u3 = onSnapshot(collection(db, "quizBanks"), (s) =>
      setQuizBanks(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const u4 = onSnapshot(collection(db, "creativeQuestions"), (s) =>
      setCqList(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const filteredSubs = subjects
    .filter((s) => {
      const classArr = Array.isArray(s.targetClasses)
        ? s.targetClasses
        : [s.targetClass || s.studentClass || s.className || s.class || ""];
      const joined = classArr.join(" ").toLowerCase();
      const titleLow = String(s.title || s.name || "").toLowerCase();
      const combined = joined + " " + titleLow;

      const isNonAcademic = [
        "job",
        "চাকরি",
        "bcs",
        "bank",
        "primary",
        "ntrca",
        "admission",
        "ভর্তি",
        "varsity",
        "gst",
      ].some((k) => combined.includes(k));
      if (isNonAcademic) return false;

      if (!targetClass || targetClass === "All Classes") return true;
      try {
        if (subjectMatchesSection(s, targetClass)) return true;
      } catch {}
      const baseTarget = targetClass.split("(")[0].trim().toLowerCase();
      return joined.includes(baseTarget);
    })
    .sort(compareSubjectsStandard);

  const activeSub = subjects.find((s) => s.id === subId) || filteredSubs[0];
  const activeSubId = activeSub?.id || "";
  const availChaps = [
    ...chapters.filter((c) => c.subjectId === activeSubId),
    ...quizBanks.filter((q) => q.subjectId === activeSubId),
  ];

  const [jsonInput, setJsonInput] = useState("");
  const [selectedJsonFiles, setSelectedJsonFiles] = useState([]);
  const [bulkStatus, setBulkStatus] = useState("");

  const sampleJsonTemplate = JSON.stringify(
    [
      {
        chapterTitle:
          customChap.trim() ||
          availChaps.find((ch) => ch.id === chapId)?.title ||
          availChaps.find((ch) => ch.id === chapId)?.name ||
          "১ম অধ্যায়: ভেক্টর ও ম্যাট্রিক্স",
        uddipok:
          "দুটি ভেক্টর রাশি $\\vec{A} = 2\\hat{i} + 3\\hat{j} - \\hat{k}$ এবং $\\vec{B} = \\hat{i} - 2\\hat{j} + 4\\hat{k}$ পরস্পর একই সমতলে ক্রিয়াশীল।",
        qA: "একক ভেক্টর কাকে বলে?",
        ansA: "যে ভেক্টরের মান এক (1) তাকে একক ভেক্টর বলে, যেমন: $\\hat{a} = \\frac{\\vec{A}}{|\\vec{A}|}$",
        qB: "$\\vec{A} \\cdot \\vec{B}$ এর মান নির্ণয় কর।",
        ansB: "$\\vec{A} \\cdot \\vec{B} = (2)(1) + (3)(-2) + (-1)(4) = 2 - 6 - 4 = -8$",
        qC: "ভেক্টরদ্বয়ের মধ্যবর্তী কোণ $\\theta$ নির্ণয় কর।",
        ansC: "$\\cos\\theta = \\frac{\\vec{A} \\cdot \\vec{B}}{|\\vec{A}||\\vec{B}|} = \\frac{-8}{\\sqrt{14}\\sqrt{21}} \\Rightarrow \\theta = 117.8^\\circ$",
        qD: "ভেক্টরদ্বয় পরস্পর লম্ব কি না গাণিতিকভাবে যাচাই কর।",
        ansD: "যেহেতু $\\vec{A} \\cdot \\vec{B} = -8 \\neq 0$, তাই ভেক্টরদ্বয় পরস্পর লম্ব নয়।",
      },
      {
        chapterTitle:
          customChap.trim() ||
          availChaps.find((ch) => ch.id === chapId)?.title ||
          availChaps.find((ch) => ch.id === chapId)?.name ||
          "১ম অধ্যায়: ভেক্টর ও ম্যাট্রিক্স",
        uddipok:
          "একটি ম্যাট্রিক্স $M = \\begin{pmatrix} 4 & 3 \\\\ 5 & 4 \\end{pmatrix}$ এবং একটি ত্রিকোণমিতিক সমীকরণ $\\sin^2\\theta + \\cos^2\\theta = 1$ দেওয়া আছে।",
        qA: "ব্যতিক্রমী ম্যাট্রিক্স কাকে বলে?",
        ansA: "যে বর্গ ম্যাট্রিক্সের নির্ণায়কের মান শূন্য ($|M| = 0$) তাকে ব্যতিক্রমী ম্যাট্রিক্স বলে।",
        qB: "$M^{-1}$ নির্ণয় কর।",
        ansB: "$|M| = 16 - 15 = 1$, সুতরাং $M^{-1} = \\begin{pmatrix} 4 & -3 \\\\ -5 & 4 \\end{pmatrix}$",
        qC: "প্রমাণ কর যে, $\\sqrt{\\frac{1 + \\cos\\theta}{1 - \\cos\\theta}} = \\csc\\theta + \\cot\\theta$",
        ansC: "লব ও হরকে $(1 + \\cos\\theta)$ দ্বারা গুণ করে পাই, $\\frac{1 + \\cos\\theta}{\\sin\\theta} = \\csc\\theta + \\cot\\theta$",
        qD: "$0 \\le \\theta \\le 2\\pi$ ব্যবধিতে $2\\sin^2\\theta - 3\\sin\\theta + 1 = 0$ সমীকরণটি সমাধান কর।",
        ansD: "$\\sin\\theta = 1$ অথবা $\\sin\\theta = \\frac{1}{2} \\Rightarrow \\theta = \\frac{\\pi}{6}, \\frac{\\pi}{2}, \\frac{5\\pi}{6}$",
      },
    ],
    null,
    2,
  );

  const normalizeCqArray = (parsed) => {
    const arr = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.questions)
        ? parsed.questions
        : Array.isArray(parsed?.cqs)
          ? parsed.cqs
          : parsed && typeof parsed === "object"
            ? [parsed]
            : [];
    return arr
      .map((item) => ({
        chapterTitle: String(item.chapterTitle || item.chapter || "").trim(),
        uddipok: String(item.uddipok || item.stem || item.passage || "").trim(),
        qA: String(item.qA || item.ka || item.a || "").trim(),
        ansA: String(item.ansA || item.kaAns || item.ans_a || "").trim(),
        qB: String(item.qB || item.kha || item.b || "").trim(),
        ansB: String(item.ansB || item.khaAns || item.ans_b || "").trim(),
        qC: String(item.qC || item.ga || item.c || "").trim(),
        ansC: String(item.ansC || item.gaAns || item.ans_c || "").trim(),
        qD: String(item.qD || item.gha || item.d || "").trim(),
        ansD: String(item.ansD || item.ghaAns || item.ans_d || "").trim(),
      }))
      .filter((x) => x.uddipok);
  };

  const handleBulkJsonSubmit = async () => {
    if (!activeSubId) return;
    setSaving(true);
    setBulkStatus("");
    try {
      let allItems = [];
      for (const file of selectedJsonFiles) {
        const txt = await file.text();
        const parsed = JSON.parse(txt);
        allItems = allItems.concat(normalizeCqArray(parsed));
      }
      if (jsonInput.trim()) {
        const parsedText = JSON.parse(jsonInput.trim());
        allItems = allItems.concat(normalizeCqArray(parsedText));
      }
      if (allItems.length === 0) {
        setBulkStatus("No valid CQ items found in JSON.");
        return;
      }
      const chObj = availChaps.find((ch) => ch.id === chapId);
      const defaultChap =
        customChap.trim() || chObj?.title || chObj?.name || "";
      const batch = writeBatch(db);
      allItems.forEach((cq) => {
        const ref = doc(collection(db, "creativeQuestions"));
        batch.set(ref, {
          subjectId: activeSubId,
          subjectTitle: activeSub?.title || activeSub?.name || "",
          chapterId: chapId || "",
          chapterTitle: cq.chapterTitle || defaultChap,
          targetClass,
          ...cq,
          createdAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setSelectedJsonFiles([]);
      setJsonInput("");
      setBulkStatus(
        `Successfully uploaded ${allItems.length} Creative Questions!`,
      );
    } catch (err) {
      setBulkStatus("Invalid JSON format: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!activeSubId || !uddipok.trim()) return;
    setSaving(true);
    try {
      const chObj = availChaps.find((c) => c.id === chapId);
      await addDoc(collection(db, "creativeQuestions"), {
        subjectId: activeSubId,
        subjectTitle: activeSub?.title || activeSub?.name || "",
        chapterId: chapId || "",
        chapterTitle: customChap.trim() || chObj?.title || chObj?.name || "",
        targetClass,
        uddipok: uddipok.trim(),
        qA: qA.trim(),
        ansA: ansA.trim(),
        qB: qB.trim(),
        ansB: ansB.trim(),
        qC: qC.trim(),
        ansC: ansC.trim(),
        qD: qD.trim(),
        ansD: ansD.trim(),
        createdAt: serverTimestamp(),
      });
      setUddipok("");
      setQA("");
      setAnsA("");
      setQB("");
      setAnsB("");
      setQC("");
      setAnsC("");
      setQD("");
      setAnsD("");
    } finally {
      setSaving(false);
    }
  };
  const subCqs = cqList.filter(
    (i) => !activeSubId || i.subjectId === activeSubId,
  );
  return (
    <div className="mx-auto mt-5 max-w-6xl space-y-6 px-3 sm:px-5">
      <form
        onSubmit={handleSave}
        className="card bg-base-100 border-primary/20 space-y-4 rounded-3xl border-2 p-5 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            {
              "\u09B8\u09C3\u099C\u09A8\u09B6\u09C0\u09B2 (CQ) \u09AA\u09CD\u09B0\u09B6\u09CD\u09A8 \u0993 \u0989\u09A4\u09CD\u09A4\u09B0"
            }
          </h2>
          <span className="badge badge-primary font-bold">
            {activeSub?.title ||
              activeSub?.name ||
              activeSub?.subjectName ||
              "Select Subject"}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <select
            value={activeSubId}
            onChange={(e) => {
              setSubId(e.target.value);
              setChapId("");
            }}
            className="select select-bordered select-sm w-full font-bold"
          >
            {filteredSubs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title || s.name || s.subjectName || s.id}
              </option>
            ))}
          </select>
          <select
            value={chapId}
            onChange={(e) => setChapId(e.target.value)}
            className="select select-bordered select-sm w-full font-bold"
          >
            <option value="">-- Select Chapter --</option>
            {availChaps.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.title || ch.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={customChap}
            onChange={(e) => setCustomChap(e.target.value)}
            placeholder="Custom Chapter Name"
            className="input input-bordered input-sm w-full font-bold"
          />
        </div>
        <textarea
          rows={3}
          required
          value={uddipok}
          onChange={(e) => setUddipok(e.target.value)}
          placeholder="Uddipok / Stem..."
          className="textarea textarea-bordered w-full text-sm"
        />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="space-y-1.5 rounded-2xl border bg-slate-50 p-3">
            <input
              type="text"
              value={qA}
              onChange={(e) => setQA(e.target.value)}
              placeholder="(ক) Question"
              className="input input-bordered input-sm w-full"
            />
            <textarea
              rows={2}
              value={ansA}
              onChange={(e) => setAnsA(e.target.value)}
              placeholder="(ক) Answer"
              className="textarea textarea-bordered w-full text-xs"
            />
          </div>
          <div className="space-y-1.5 rounded-2xl border bg-slate-50 p-3">
            <input
              type="text"
              value={qB}
              onChange={(e) => setQB(e.target.value)}
              placeholder="(খ) Question"
              className="input input-bordered input-sm w-full"
            />
            <textarea
              rows={2}
              value={ansB}
              onChange={(e) => setAnsB(e.target.value)}
              placeholder="(খ) Answer"
              className="textarea textarea-bordered w-full text-xs"
            />
          </div>
          <div className="space-y-1.5 rounded-2xl border bg-slate-50 p-3">
            <input
              type="text"
              value={qC}
              onChange={(e) => setQC(e.target.value)}
              placeholder="(গ) Question"
              className="input input-bordered input-sm w-full"
            />
            <textarea
              rows={2}
              value={ansC}
              onChange={(e) => setAnsC(e.target.value)}
              placeholder="(গ) Answer"
              className="textarea textarea-bordered w-full text-xs"
            />
          </div>
          <div className="space-y-1.5 rounded-2xl border bg-slate-50 p-3">
            <input
              type="text"
              value={qD}
              onChange={(e) => setQD(e.target.value)}
              placeholder="(ঘ) Question"
              className="input input-bordered input-sm w-full"
            />
            <textarea
              rows={2}
              value={ansD}
              onChange={(e) => setAnsD(e.target.value)}
              placeholder="(ঘ) Answer"
              className="textarea textarea-bordered w-full text-xs"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary w-full rounded-xl font-semibold text-white"
        >
          {saving ? "Saving..." : "Save Creative Question (CQ)"}
        </button>
      </form>

      {/* MULTI-FILE JSON & BULK JSON FORMAT UPLOADER */}
      <div className="card bg-base-100 space-y-3 rounded-3xl border-2 border-indigo-200 p-5 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
          <div>
            <h3 className="text-sm font-semibold text-indigo-950">
              JSON Format &amp; Multi-File CQ Upload
            </h3>
            <p className="text-[11px] font-semibold text-slate-600">
              Select multiple .json files at once or paste JSON array below
            </p>
          </div>
          <button
            type="button"
            onClick={() => setJsonInput(sampleJsonTemplate)}
            className="btn btn-xs btn-outline btn-primary rounded-full font-semibold"
          >
            Load Sample JSON Format
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-3.5">
            <label className="mb-1.5 block text-xs font-semibold text-indigo-950">
              Select Multiple JSON Files (.json)
            </label>
            <input
              type="file"
              accept=".json,application/json"
              multiple
              onChange={(e) =>
                setSelectedJsonFiles(Array.from(e.target.files || []))
              }
              className="file-input file-input-bordered file-input-primary file-input-sm w-full font-bold"
            />
            {selectedJsonFiles.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedJsonFiles.map((f, i) => (
                  <span
                    key={i}
                    className="badge badge-primary badge-sm font-bold"
                  >
                    {f.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-800">
              Or Paste JSON Array Directly
            </label>
            <textarea
              rows={4}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder='[{"chapterTitle":"?? ??????","uddipok":"...","qA":"...","ansA":"...","qB":"...","ansB":"...","qC":"...","ansC":"...","qD":"...","ansD":"..."}]'
              className="textarea textarea-bordered w-full font-mono text-xs"
            />
          </div>
        </div>

        {bulkStatus && (
          <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
            {bulkStatus}
          </div>
        )}

        <button
          type="button"
          disabled={
            saving || (selectedJsonFiles.length === 0 && !jsonInput.trim())
          }
          onClick={handleBulkJsonSubmit}
          className="btn btn-secondary w-full rounded-xl font-semibold text-white shadow-sm"
        >
          {saving
            ? "Uploading JSON..."
            : `Submit JSON Files (${selectedJsonFiles.length} files)`}
        </button>
      </div>
      <div className="card bg-base-100 space-y-2 rounded-3xl border p-5 shadow-sm">
        <h3 className="text-sm font-semibold">Saved CQs ({subCqs.length})</h3>
        {subCqs.map((it, i) => (
          <div
            key={it.id}
            className="flex items-start justify-between gap-2 rounded-xl border bg-amber-50/40 p-3 text-xs"
          >
            <div>
              <div className="font-semibold">
                {i + 1}. {it.chapterTitle || it.subjectTitle}
              </div>
              <div>{it.uddipok}</div>
            </div>
            <button
              type="button"
              onClick={() => deleteDoc(doc(db, "creativeQuestions", it.id))}
              className="btn btn-xs btn-error text-white"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
