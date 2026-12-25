import { writeBatch } from "firebase/firestore";
import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";
import tpl from "../../shared/medhaserise/hsc_english_1st_partA.json";

const UNITS = Array.from({ length: 12 }, (_, i) => "Unit " + (i + 1));
const TYPES = [
  ["1", "Item 1: Seen Passage 1 (Pool of MCQs & Q&As)"],
  ["2", "Item 2: Seen Passage 2 + Flow Chart (5 Marks)"],
  ["3", "Item 3: Seen Passage 3 + Summary (10 Marks)"],
  ["4", "Item 4: Cloze Test with Clues (5 Marks)"],
  ["5", "Item 5: Cloze Test without Clues (10 Marks)"],
  ["6", "Item 6: Rearranging Sentences (10 Marks)"],
  ["FULL", "Full Combined 60-Mark Set"],
];
const SAMPLES = {
  1: {
    unit: "Unit 1, Lesson 1",
    text: "Passage 1 text here...",
    item1_mcq: { questions: tpl.seenPassage1.item1_mcq.questions },
    item1_comprehension: {
      questions: tpl.seenPassage1.item1_comprehension.questions,
    },
  },
  2: {
    unit: "Unit 1, Lesson 2",
    text: "Passage 2 text here...",
    item2_flowChart: tpl.seenPassage2.item2_flowChart,
  },
  3: {
    unit: "Unit 8, Lesson 4",
    text: "Passage 3 text here...",
    item3_summary: tpl.seenPassage3.item3_summary,
  },
  4: tpl.item4_clozeWithClues,
  5: tpl.item5_clozeWithoutClues,
  6: tpl.item6_rearrange,
  FULL: tpl,
};

export default function AdminEnglishPartABuilder({
  targetClass = "All Classes",
}) {
  const [exams, setExams] = useState([]);
  const [editId, setEditId] = useState(null);
  const [itemType, setItemType] = useState("4");
  const [unit, setUnit] = useState("Unit 1");
  const [lesson, setLesson] = useState("Lesson 1");
  const [jsonText, setJsonText] = useState(() =>
    JSON.stringify(SAMPLES["4"], null, 2),
  );
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(
    () =>
      onSnapshot(
        query(
          collection(db, "englishPartAExams"),
          orderBy("createdAt", "desc"),
        ),
        (s) => setExams(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {},
      ),
    [],
  );

  const handleMultiFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) =>
      f.name.toLowerCase().endsWith(".json"),
    );
    if (!files.length) {
      setMsg("Please select valid .json files!");
      return;
    }
    try {
      const merged = [];
      const names = [];
      for (const f of files) {
        const raw = await f.text();
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) merged.push(...parsed);
        else merged.push(parsed);
        names.push(
          f.name +
            " (" +
            (Array.isArray(parsed) ? parsed.length : 1) +
            " sets)",
        );
      }
      setUploadedFiles(names);
      setJsonText(
        JSON.stringify(merged.length === 1 ? merged[0] : merged, null, 2),
      );
      setMsg(
        "Loaded " +
          files.length +
          " files -> Total " +
          merged.length +
          " question sets ready to publish!",
      );
    } catch (err) {
      setMsg("JSON File Error: " + err.message);
    }
  };

  const buildPayload = (rawObj) => {
    const pObj = rawObj || {};
    const uVal = pObj.unit || unit;
    const lVal = pObj.lessonTitle || pObj.lesson || lesson.trim() || uVal;
    const tag = uVal + ", " + (String(lVal).split(":")[0].trim() || "Lesson 1");
    const payload = {
      itemType,
      unit: uVal,
      lessonTitle: lVal,
      updatedAt: serverTimestamp(),
    };
    if (itemType === "1")
      payload.seenPassage1 = {
        ...tpl.seenPassage1,
        ...(pObj.seenPassage1 || pObj),
        unit: (pObj.seenPassage1 || pObj).unit || tag,
      };
    else if (itemType === "2")
      payload.seenPassage2 = {
        ...tpl.seenPassage2,
        ...(pObj.seenPassage2 || pObj),
        unit: (pObj.seenPassage2 || pObj).unit || tag,
      };
    else if (itemType === "3")
      payload.seenPassage3 = {
        ...tpl.seenPassage3,
        ...(pObj.seenPassage3 || pObj),
        unit: (pObj.seenPassage3 || pObj).unit || tag,
      };
    else if (itemType === "4")
      payload.item4_clozeWithClues = {
        ...tpl.item4_clozeWithClues,
        ...(pObj.item4_clozeWithClues || pObj),
      };
    else if (itemType === "5")
      payload.item5_clozeWithoutClues = {
        ...tpl.item5_clozeWithoutClues,
        ...(pObj.item5_clozeWithoutClues || pObj),
      };
    else if (itemType === "6")
      payload.item6_rearrange = {
        ...tpl.item6_rearrange,
        ...(pObj.item6_rearrange || pObj),
      };
    else
      Object.assign(payload, pObj, {
        itemType: "FULL",
        unit: uVal,
        lessonTitle: lVal,
      });
    return payload;
  };

  const assignAllToHSC = async () => {
    const targets = exams.filter(
      (x) => !x.targetClass || x.targetClass === "All Classes",
    );
    if (!targets.length) {
      setMsg(
        "All sets are already assigned to একাদশ-দ্বাদশ শ্রেণি (Class 11-12 / HSC)!",
      );
      return;
    }
    setSaving(true);
    try {
      for (let i = 0; i < targets.length; i += 400) {
        const batch = writeBatch(db);
        targets.slice(i, i + 400).forEach((item) => {
          batch.update(doc(db, "englishPartAExams", item.id), {
            targetClass: "একাদশ-দ্বাদশ শ্রেণি (Class 11-12 / HSC)",
          });
        });
        await batch.commit();
      }
      setMsg(
        "Successfully assigned " +
          targets.length +
          " sets to একাদশ-দ্বাদশ শ্রেণি (Class 11-12 / HSC)!",
      );
    } catch (e) {
      setMsg("Error: " + e.message);
    }
    setSaving(false);
  };

  const save = async () => {
    setSaving(true);
    try {
      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed)) {
        if (!parsed.length) {
          setMsg("Array is empty!");
          setSaving(false);
          return;
        }
        await Promise.all(
          parsed.map((item) =>
            addDoc(collection(db, "englishPartAExams"), {
              ...buildPayload(item),
              createdAt: serverTimestamp(),
            }),
          ),
        );
        setMsg(
          "Successfully published " +
            parsed.length +
            " sets to Item " +
            itemType +
            " Bank!",
        );
        setUploadedFiles([]);
      } else {
        const payload = buildPayload(parsed);
        if (editId) {
          await updateDoc(doc(db, "englishPartAExams", editId), payload);
          setMsg("Updated Item " + itemType + "!");
        } else {
          await addDoc(collection(db, "englishPartAExams"), {
            ...payload,
            createdAt: serverTimestamp(),
          });
          setMsg("Published Item " + itemType + "!");
        }
      }
    } catch (e) {
      setMsg("Invalid JSON: " + e.message);
    }
    setSaving(false);
  };
  return (
    <div className="mx-auto max-w-6xl space-y-4 p-3 sm:p-5">
      <div
        style={{
          background:
            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="rounded-3xl border-2 border-amber-400/80 p-5 text-white shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="badge badge-warning text-neutral mb-1.5 font-semibold">
              SMART BULK JSON STUDIO
            </span>
            <h2 className="text-lg font-semibold text-amber-300 sm:text-xl">
              HSC English 1st Paper (Part A) Question Bank
            </h2>
            <p className="text-xs font-bold text-white/80">
              Upload single or multiple .json files (100+ sets at once) or paste
              JSON below
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(jsonText);
                setMsg("JSON copied!");
              }}
              className="btn btn-xs sm:btn-sm rounded-full border-0 bg-white/15 font-semibold text-white"
            >
              Copy JSON
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={assignAllToHSC}
              className="btn btn-xs sm:btn-sm rounded-full border-0 bg-emerald-400 font-semibold text-slate-950 shadow-sm"
            >
              Auto-Assign All to HSC (11-12)
            </button>
            <button
              type="button"
              onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(
                  new Blob([jsonText], { type: "application/json" }),
                );
                a.download = "item-" + itemType + ".json";
                a.click();
              }}
              className="btn btn-xs sm:btn-sm rounded-full border-0 bg-white/15 font-semibold text-white"
            >
              Export .json
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={save}
              className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full px-5 font-semibold shadow-md"
            >
              {saving
                ? "Publishing..."
                : editId
                  ? "Update Set"
                  : "Publish to Bank"}
            </button>
          </div>
        </div>
      </div>

      {msg && (
        <div className="alert alert-success rounded-2xl py-2.5 text-xs font-semibold shadow-sm">
          <span>{msg}</span>
        </div>
      )}

      <div className="card bg-base-100 border-primary/15 rounded-3xl border p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="form-control w-full">
            <span className="label-text mb-1 text-xs font-semibold">
              Select Question Item
            </span>
            <select
              value={itemType}
              onChange={(e) => {
                setItemType(e.target.value);
                setEditId(null);
                setJsonText(JSON.stringify(SAMPLES[e.target.value], null, 2));
              }}
              className="select select-bordered select-sm font-semibold"
            >
              {TYPES.map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control w-full">
            <span className="label-text mb-1 text-xs font-semibold">
              Target Unit
            </span>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="select select-bordered select-sm font-semibold"
            >
              {UNITS.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control w-full">
            <span className="label-text mb-1 text-xs font-semibold">
              Lesson / Batch Label
            </span>
            <input
              type="text"
              value={lesson}
              onChange={(e) => setLesson(e.target.value)}
              placeholder="Lesson 1"
              className="input input-bordered input-sm font-bold"
            />
          </label>
        </div>
      </div>

      {/* Multi-File Drag & Drop Upload Zone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleMultiFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-6 text-center transition ${isDragging ? "border-amber-500 bg-amber-50" : "border-primary/30 bg-base-100 hover:bg-base-200/50 hover:border-amber-400"}`}
      >
        <input
          type="file"
          multiple
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            handleMultiFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <span className="badge badge-primary mb-2 font-semibold text-white">
          MULTI-FILE .JSON UPLOADER
        </span>
        <p className="text-sm font-semibold">
          Drag & drop multiple .json files here, or click to select files
        </p>
        <p className="text-base-content/60 mt-0.5 text-xs font-bold">
          Supports multiple files at once (e.g., sets_1_to_25.json +
          sets_26_to_50.json + sets_76_to_100.json)
        </p>
        {uploadedFiles.length > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {uploadedFiles.map((fn, i) => (
              <span
                key={i}
                className="badge badge-success badge-sm font-semibold text-white"
              >
                {fn}
              </span>
            ))}
          </div>
        )}
      </label>

      <div className="card bg-base-100 space-y-2 rounded-3xl border border-amber-400/50 p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-amber-800">
            Bulk JSON Example for Item {itemType} (20-30 objects inside [ ... ])
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(
                  JSON.stringify(
                    [SAMPLES[itemType], SAMPLES[itemType]],
                    null,
                    2,
                  ),
                );
                setMsg("Bulk Example copied!");
              }}
              className="btn btn-xs btn-outline rounded-full font-semibold"
            >
              Copy Example
            </button>
            <button
              type="button"
              onClick={() => {
                setJsonText(
                  JSON.stringify(
                    [SAMPLES[itemType], SAMPLES[itemType]],
                    null,
                    2,
                  ),
                );
                setMsg("Bulk Example loaded!");
              }}
              className="btn btn-xs btn-warning text-neutral rounded-full font-semibold"
            >
              Load Example
            </button>
          </div>
        </div>
        <pre className="bg-base-200 max-h-36 overflow-auto rounded-2xl p-3 font-mono text-[11px]">
          {JSON.stringify([SAMPLES[itemType], SAMPLES[itemType]], null, 2)}
        </pre>
      </div>

      <div className="card bg-base-100 border-primary/15 space-y-2 rounded-3xl border p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-primary text-xs font-semibold">
            Live JSON Payload Editor
          </span>
          <span className="badge badge-ghost badge-sm font-mono font-bold">
            {(() => {
              try {
                const p = JSON.parse(jsonText);
                return Array.isArray(p)
                  ? p.length + " Sets Ready"
                  : "1 Set Ready";
              } catch {
                return "Check JSON";
              }
            })()}
          </span>
        </div>
        <textarea
          rows={12}
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          className="textarea textarea-bordered w-full rounded-2xl font-mono text-xs leading-relaxed"
        />
      </div>

      <div className="card bg-base-100 border-primary/15 space-y-2 rounded-3xl border p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold">
            Published Question Bank ({exams.length} Sets)
          </span>
        </div>
        <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {exams.map((ex) => (
            <div
              key={ex.id}
              className="bg-base-200/60 flex items-center justify-between rounded-2xl px-3.5 py-2 text-xs font-bold"
            >
              <span>
                <span className="badge badge-primary badge-xs mr-1.5 font-semibold text-white">
                  Item {ex.itemType || "FULL"}
                </span>
                <span className="badge badge-secondary badge-xs mr-2 font-semibold text-white">
                  {ex.unit || "Unit 1"}
                </span>
                {ex.lessonTitle}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditId(ex.id);
                    setItemType(ex.itemType || "FULL");
                    setUnit(ex.unit || "Unit 1");
                    setLesson(ex.lessonTitle || "Lesson 1");
                    const body =
                      ex.itemType === "1"
                        ? ex.seenPassage1
                        : ex.itemType === "2"
                          ? ex.seenPassage2
                          : ex.itemType === "3"
                            ? ex.seenPassage3
                            : ex.itemType === "4"
                              ? ex.item4_clozeWithClues
                              : ex.itemType === "5"
                                ? ex.item5_clozeWithoutClues
                                : ex.itemType === "6"
                                  ? ex.item6_rearrange
                                  : ex;
                    setJsonText(JSON.stringify(body || ex, null, 2));
                  }}
                  className="btn btn-xs btn-outline btn-primary rounded-full"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteDoc(doc(db, "englishPartAExams", ex.id))}
                  className="btn btn-xs btn-error btn-outline rounded-full"
                >
                  Del
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
