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
import tpl from "../../shared/grammar/hsc_eng2_grammar.json";

const ITEMS = [
  ["1", "Q. 1: Articles (0.5x10 = 5)"],
  ["2", "Q. 2: Prepositions (0.5x10 = 5)"],
  ["3", "Q. 3: Special Words / Phrases (0.5x10 = 5)"],
  ["4", "Q. 4: Completing Sentences (0.5x10 = 5)"],
  ["5", "Q. 5: Right Form of Verbs (0.5x10 = 5)"],
  ["6", "Q. 6: Changing Sentences (1x5 = 5)"],
  ["7", "Q. 7: Narrative Style / Narration (5)"],
  ["8", "Q. 8: Pronoun Referencing (1x5 = 5)"],
  ["9", "Q. 9: Use of Modifiers (0.5x10 = 5)"],
  ["10", "Q. 10: Sentence Connectors (0.5x10 = 5)"],
  ["11", "Q. 11: Synonym and Antonym (0.5x10 = 5)"],
  ["12", "Q. 12: Punctuation (0.5x10 = 5)"],
  ["FULL", "Full 60-Mark Paper (1-12)"],
];
const getSample = (t) =>
  t === "FULL"
    ? tpl
    : (tpl.questions || []).find((q) => String(q.qNo) === String(t)) ||
      tpl.questions[0];

export default function AdminEnglishSecondPaperBuilder({
  targetClass = "All Classes",
}) {
  const [exams, setExams] = useState([]);
  const [editId, setEditId] = useState(null);
  const [itemType, setItemType] = useState("1");
  const [filterQ, setFilterQ] = useState("ALL");
  const [label, setLabel] = useState("Board / Model Set");
  const [jsonText, setJsonText] = useState(() =>
    JSON.stringify([getSample("1"), getSample("1")], null, 2),
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(
    () =>
      onSnapshot(
        query(
          collection(db, "englishSecondPaperExams"),
          orderBy("createdAt", "desc"),
        ),
        (s) => setExams(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {},
      ),
    [],
  );

  const buildPayload = (raw, idx = 0) => {
    const obj = raw || {};
    const t =
      itemType === "FULL" && Array.isArray(obj.questions)
        ? "FULL"
        : String(obj.qNo || itemType);
    const setTag = obj.label || label + (idx > 0 ? " #" + (idx + 1) : "");
    if (t === "FULL")
      return {
        itemType: "FULL",
        label: setTag,
        questions: obj.questions,
        updatedAt: serverTimestamp(),
      };
    return {
      itemType: t,
      label: setTag,
      questionData: { ...getSample(t), ...obj, qNo: Number(t) },
      updatedAt: serverTimestamp(),
    };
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
          parsed.map((it, i) =>
            addDoc(collection(db, "englishSecondPaperExams"), {
              ...buildPayload(it, i),
              createdAt: serverTimestamp(),
            }),
          ),
        );
        setMsg(
          "Successfully added " +
            parsed.length +
            " sets for Q. " +
            itemType +
            "!",
        );
      } else if (editId) {
        await updateDoc(
          doc(db, "englishSecondPaperExams", editId),
          buildPayload(parsed),
        );
        setMsg("Updated Q. " + itemType + "!");
      } else {
        await addDoc(collection(db, "englishSecondPaperExams"), {
          ...buildPayload(parsed),
          createdAt: serverTimestamp(),
        });
        setMsg("Published 1 set for Q. " + itemType + "!");
      }
    } catch (e) {
      setMsg("Invalid JSON: " + e.message);
    }
    setSaving(false);
  };
  const bulkSample = JSON.stringify(
    [getSample(itemType), getSample(itemType)],
    null,
    2,
  );
  const shownList =
    filterQ === "ALL"
      ? exams
      : exams.filter((x) => String(x.itemType) === String(filterQ));

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-3 sm:p-5">
      <div
        style={{
          background:
            "linear-gradient(125deg, #1e3a8a 0%, #1d4ed8 45%, #dc2626 100%)",
        }}
        className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-amber-400 p-5 text-white shadow-xl"
      >
        <div>
          <span className="badge badge-warning text-neutral mb-1 font-semibold">
            BULK GRAMMAR JSON STUDIO
          </span>
          <h2 className="text-lg font-semibold text-amber-300 sm:text-xl">
            English 2nd Paper (Q. 1 to Q. 12) Question Bank
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="btn btn-xs sm:btn-sm cursor-pointer rounded-full bg-emerald-400 font-semibold text-slate-950">
            Upload .json Files
            <input
              type="file"
              multiple
              accept=".json,application/json"
              className="hidden"
              onChange={async (e) => {
                const fsList = Array.from(e.target.files || []);
                const out = [];
                for (const f of fsList) {
                  const p = JSON.parse(await f.text());
                  Array.isArray(p) ? out.push(...p) : out.push(p);
                }
                setJsonText(JSON.stringify(out, null, 2));
                setMsg(
                  "Loaded " +
                    out.length +
                    " sets from " +
                    fsList.length +
                    " file(s)!",
                );
                e.target.value = "";
              }}
            />
          </label>
          <button
            type="button"
            disabled={saving}
            onClick={save}
            className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full px-5 font-semibold"
          >
            {saving ? "Saving..." : editId ? "Update Set" : "Publish All Sets"}
          </button>
        </div>
      </div>

      {msg && (
        <div className="alert alert-success rounded-2xl py-2 text-xs font-semibold">
          <span>{msg}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFilterQ("ALL")}
          className={`btn btn-xs rounded-full font-semibold ${filterQ === "ALL" ? "btn-primary text-white" : "btn-outline"}`}
        >
          All ({exams.length})
        </button>
        {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((n) => {
          const cnt = exams.filter((x) => String(x.itemType) === n).length;
          return (
            <button
              key={n}
              type="button"
              onClick={() => {
                setFilterQ(n);
                setItemType(n);
                setEditId(null);
                setJsonText(
                  JSON.stringify([getSample(n), getSample(n)], null, 2),
                );
              }}
              className={`btn btn-xs rounded-full font-semibold ${filterQ === n ? "btn-error text-white" : "btn-outline"}`}
            >
              Q.{n} ({cnt})
            </button>
          );
        })}
      </div>

      <div className="card bg-base-100 grid grid-cols-1 gap-3 rounded-3xl border p-4 sm:grid-cols-2">
        <label className="form-control">
          <span className="label-text mb-1 text-xs font-semibold">
            Select Question No (1 to 12)
          </span>
          <select
            value={itemType}
            onChange={(e) => {
              setItemType(e.target.value);
              setEditId(null);
              setJsonText(
                JSON.stringify(
                  [getSample(e.target.value), getSample(e.target.value)],
                  null,
                  2,
                ),
              );
            }}
            className="select select-bordered select-sm font-semibold"
          >
            {ITEMS.map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="form-control">
          <span className="label-text mb-1 text-xs font-semibold">
            Batch / Board Label
          </span>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="input input-bordered input-sm font-bold"
          />
        </label>
      </div>

      <div className="card bg-base-100 space-y-2 rounded-3xl border border-amber-400/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-amber-800">
            JSON Example for Q. {itemType} (Add 20-50 sets inside [ ... ] at
            once)
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(bulkSample);
                setMsg("Copied Q." + itemType + " JSON Example!");
              }}
              className="btn btn-xs btn-outline rounded-full font-semibold"
            >
              Copy Example
            </button>
            <button
              type="button"
              onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(
                  new Blob([bulkSample], { type: "application/json" }),
                );
                a.download = "eng2-q" + itemType + "-sample.json";
                a.click();
              }}
              className="btn btn-xs btn-outline rounded-full font-semibold"
            >
              Download Sample .json
            </button>
            <button
              type="button"
              onClick={() => setJsonText(bulkSample)}
              className="btn btn-xs btn-warning text-neutral rounded-full font-semibold"
            >
              Load Example
            </button>
          </div>
        </div>
        <pre className="bg-base-200 max-h-36 overflow-auto rounded-2xl p-3 font-mono text-[11px]">
          {bulkSample}
        </pre>
      </div>

      <div className="card bg-base-100 space-y-1.5 rounded-3xl border p-4">
        <div className="flex items-center justify-between">
          <span className="text-primary text-xs font-semibold">
            Paste Bulk JSON Array [ ... ] or Single Object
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
          className="textarea textarea-bordered w-full rounded-2xl font-mono text-xs"
        />
      </div>

      <div className="card bg-base-100 space-y-1.5 rounded-3xl border p-4">
        <div className="text-xs font-semibold">
          Published Grammar Questions ({shownList.length})
        </div>
        <div className="max-h-64 space-y-1 overflow-y-auto">
          {shownList.map((ex) => (
            <div
              key={ex.id}
              className="bg-base-200/60 flex items-center justify-between rounded-xl px-3 py-1.5 text-xs font-bold"
            >
              <span>
                <span className="badge badge-error badge-xs mr-2 text-white">
                  Q. {ex.itemType}
                </span>
                {ex.label}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditId(ex.id);
                    setItemType(ex.itemType || "1");
                    setLabel(ex.label || "");
                    setJsonText(JSON.stringify(ex.questionData || ex, null, 2));
                  }}
                  className="btn btn-xs btn-outline btn-primary"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    deleteDoc(doc(db, "englishSecondPaperExams", ex.id))
                  }
                  className="btn btn-xs btn-error btn-outline"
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
