import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import AdminHeaderBar from "../../components/shared/AdminHeaderBar";
import Footer from "../../components/shared/Footer";
import {
  createSubjectUnified,
  updateSubjectEverywhere,
  deleteSubjectEverywhere,
} from "../../utils/subjectMasterSync";

const ACADEMIC_CLASSES = [
  "ষষ্ঠ শ্রেণি",
  "সপ্তম শ্রেণি",
  "অষ্টম শ্রেণি",
  "নবম-দশম (সকল বিভাগ)",
  "নবম-দশম (বিজ্ঞান)",
  "নবম-দশম (মানবিক)",
  "নবম-দশম (ব্যবসায় শিক্ষা)",
  "একাদশ-দ্বাদশ (সকল বিভাগ)",
  "একাদশ-দ্বাদশ (বিজ্ঞান)",
  "একাদশ-দ্বাদশ (মানবিক)",
  "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
];

function extractCleanClassTokens(sub) {
  const rawList = [
    ...String(sub?.targetClass || "").split(","),
    ...(Array.isArray(sub?.targetClasses) ? sub.targetClasses : []),
  ];
  return Array.from(
    new Set(
      rawList
        .map((x) => x.normalize("NFC").replace(/য়/g, "য়").trim())
        .filter((x) => x && x !== "all" && x !== "ভর্তি পরীক্ষা (Admission)"),
    ),
  );
}

function getCurriculumRank(subObj) {
  const t = String(subObj?.title || subObj?.name || "")
    .trim()
    .toLowerCase();
  if (
    /বাংলা\s*সাহিত্য|সাহিত্য\s*পাঠ|চারুপাঠ|সপ্তবর্ণা|সাহিত্য\s*কণিকা|বাংলা\s*১ম/.test(
      t,
    )
  )
    return 10;
  if (/সহপাঠ|আনন্দপাঠ/.test(t)) return 11;
  if (/ব্যাকরণ|বাংলা\s*২য়/.test(t)) return 12;
  if (/english\s*for\s*today|english\s*1st/.test(t)) return 20;
  if (/english\s*grammar|english\s*2nd/.test(t)) return 21;
  if (/উচ্চতর\s*গণিত|higher\s*math/.test(t)) return 54;
  if (/গণিত|math/.test(t)) return 30;
  if (/তথ্য\s*ও\s*যোগাযোগ|\bict\b/.test(t)) return 35;
  if (/বাংলাদেশ\s*ও\s*বিশ্বপরিচয়/.test(t)) return 40;
  if (/সাধারণ\s*বিজ্ঞান/.test(t)) return 45;
  if (/পদার্থ|physics/.test(t)) return 50;
  if (/রসায়ন|chemistry/.test(t)) return 51;
  if (/জীববিজ্ঞান|biology/.test(t)) return 52;
  if (/উদ্ভিদ|botany/.test(t)) return 53;
  if (/প্রাণি|zoology/.test(t)) return 54;
  if (/হিসাববিজ্ঞান|accounting/.test(t)) return 60;
  if (/ফিন্যান্স|finance/.test(t)) return 61;
  if (/ব্যবসা|business/.test(t)) return 62;
  if (/ইতিহাস|history/.test(t)) return 70;
  if (/পৌরনীতি|civics/.test(t)) return 71;
  if (/অর্থনীতি|economics/.test(t)) return 72;
  if (/ভূগোল|geography/.test(t)) return 73;
  if (/কৃষি/.test(t)) return 80;
  if (/গার্হস্থ্য/.test(t)) return 81;
  if (/ইসলাম/.test(t)) return 90;
  if (/হিন্দু/.test(t)) return 91;
  if (/বৌদ্ধ/.test(t)) return 92;
  if (/খ্রিষ্ট/.test(t)) return 93;
  return 500;
}

export default function AdminSubjectsPage() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sectorTab, setSectorTab] = useState("all");
  const [selectedClass, setSelectedClass] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newClasses, setNewClasses] = useState(["একাদশ-দ্বাদশ (সকল বিভাগ)"]);
  const [newBadge, setNewBadge] = useState("");
  const [newOrder, setNewOrder] = useState("");
  const [creating, setCreating] = useState(false);

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editClasses, setEditClasses] = useState([]);
  const [editBadge, setEditBadge] = useState("");
  const [editOrder, setEditOrder] = useState("");
  const [savingId, setSavingId] = useState("");

  useEffect(() => {
    let unsubSubs = () => {};
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      if (!u || u.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        navigate("/");
        return;
      }
      unsubSubs = onSnapshot(collection(db, "subjects"), (snap) => {
        setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      });
    });
    return () => {
      unsubAuth();
      unsubSubs();
    };
  }, [navigate]);

  const categorizedGroups = useMemo(() => {
    const academic = new Set(
      ACADEMIC_CLASSES.map((x) => x.normalize("NFC").replace(/য়/g, "য়").trim()),
    );
    const admission = new Set();
    const job = new Set();

    subjects.forEach((s) => {
      extractCleanClassTokens(s).forEach((tok) => {
        const low = tok.toLowerCase();
        if (low.includes("admission") || tok.includes("ভর্তি")) {
          admission.add(tok);
        } else if (/job|bcs|bank|ntrca|primary/.test(low)) {
          job.add(tok);
        } else {
          academic.add(tok);
        }
      });
    });

    return {
      academic: Array.from(academic),
      admission: Array.from(admission),
      job: Array.from(job),
      all: [
        ...Array.from(academic),
        ...Array.from(admission),
        ...Array.from(job),
      ],
    };
  }, [subjects]);

  const visiblePills = useMemo(() => {
    if (sectorTab === "academic") return categorizedGroups.academic;
    if (sectorTab === "admission") return categorizedGroups.admission;
    if (sectorTab === "job") return categorizedGroups.job;
    return categorizedGroups.all;
  }, [sectorTab, categorizedGroups]);

  const filteredAndSortedSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjects
      .filter((sub) => {
        const tokens = extractCleanClassTokens(sub);
        const joinedLow = tokens.join(" ").toLowerCase();

        if (
          sectorTab === "admission" &&
          !joinedLow.includes("admission") &&
          !joinedLow.includes("ভর্তি")
        )
          return false;
        if (
          sectorTab === "job" &&
          !/job|bcs|bank|ntrca|primary/.test(joinedLow)
        )
          return false;
        if (
          sectorTab === "academic" &&
          /admission|ভর্তি|job|bcs|bank|ntrca|primary/.test(joinedLow)
        )
          return false;

        if (selectedClass !== "all") {
          const directMatch = tokens.includes(selectedClass);
          const common910 =
            selectedClass.includes("নবম-দশম") &&
            tokens.includes("নবম-দশম (সকল বিভাগ)");
          const common1112 =
            selectedClass.includes("একাদশ-দ্বাদশ") &&
            tokens.includes("একাদশ-দ্বাদশ (সকল বিভাগ)");
          if (!directMatch && !common910 && !common1112) return false;
        }

        if (q) {
          const title = String(sub.title || sub.name || "").toLowerCase();
          return title.includes(q) || joinedLow.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        const diff = getCurriculumRank(a) - getCurriculumRank(b);
        if (diff !== 0) return diff;
        return String(a.title || a.name || "").localeCompare(
          String(b.title || b.name || ""),
          "bn",
        );
      });
  }, [subjects, sectorTab, selectedClass, searchQuery]);

  const handleQuickCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || newClasses.length === 0) return;
    setCreating(true);
    try {
      await createSubjectUnified({
        title: newTitle,
        targetClasses: newClasses,
        badge: newBadge,
        order: newOrder,
      });
      setNewTitle("");
      setNewBadge("");
      setNewOrder("");
      setShowQuickAdd(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setCreating(false);
    }
  };

  const startEditing = (sub) => {
    const tokens = extractCleanClassTokens(sub);
    setEditingId(sub.id);
    setEditTitle(sub.title || sub.name || "");
    setEditClasses(tokens.length > 0 ? tokens : ["একাদশ-দ্বাদশ (সকল বিভাগ)"]);
    setEditBadge(sub.badge || "");
    setEditOrder(typeof sub.order === "number" ? String(sub.order) : "");
  };

  const handleSaveUpdate = async (subId) => {
    if (!editTitle.trim() || editClasses.length === 0) return;
    setSavingId(subId);
    try {
      await updateSubjectEverywhere(subId, {
        title: editTitle,
        targetClasses: editClasses,
        badge: editBadge,
        order: editOrder,
      });
      setEditingId(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingId("");
    }
  };

  const handleDelete = async (sub) => {
    const name = sub.title || sub.name || "এই বিষয়টি";
    if (
      !window.confirm(
        `আপনি কি "${name}" এবং এর সাথে যুক্ত সব ডাটা সব জায়গা থেকে মুছে ফেলতে চান?`,
      )
    )
      return;
    try {
      await deleteSubjectEverywhere(sub.id);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="bg-base-200/60 flex min-h-[100dvh] w-full flex-col font-sans">
      <AdminHeaderBar
        CLASS_OPTIONS={ACADEMIC_CLASSES}
        counts={{ subjects: subjects.length }}
      />

      <div className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-3 pt-16 pb-16 sm:px-6 lg:pt-28">
        <div
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="card overflow-hidden rounded-3xl border-2 border-amber-400/80 p-4 text-white shadow-2xl sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-warning badge-sm text-neutral font-semibold">
                  ✨ UNIFIED SUBJECTS CONTROLLER
                </span>
                <span className="badge badge-outline badge-sm border-amber-300/60 font-bold text-amber-200">
                  SCIENCE ? ARTS ? COMMERCE SYNCED
                </span>
              </div>
              <h1 className="mt-2 text-lg font-semibold sm:text-2xl">
                🗂️ শ্রেণি ও কমন বিষয় ব্যবস্থাপনা
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-lg badge-warning text-neutral font-semibold">
                {filteredAndSortedSubjects.length} / {subjects.length}টি বিষয়
              </span>
              <button
                type="button"
                onClick={() => setShowQuickAdd((s) => !s)}
                className="btn btn-sm sm:btn-md btn-warning text-neutral rounded-full font-semibold shadow-lg"
              >
                {showQuickAdd ? "✕ ফর্ম বন্ধ করুন" : "+ কমন / নতুন বিষয় যোগ"}
              </button>
            </div>
          </div>

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          {showQuickAdd && (
            <form
              onSubmit={handleQuickCreate}
              className="bg-base-100 text-primary mt-4 space-y-3 rounded-2xl border border-amber-400/70 p-4 shadow-xl"
            >
              <div className="border-base-200 flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                <span className="text-primary text-sm font-semibold">
                  ✨ কমন বা বিভাগীয় বিষয় যোগ করুন
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNewClasses(["নবম-দশম (সকল বিভাগ)"])}
                    className="btn btn-xs btn-outline btn-primary rounded-full font-semibold"
                  >
                    নবম-দশম কমন (সকল বিভাগ)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewClasses(["একাদশ-দ্বাদশ (সকল বিভাগ)"])}
                    className="btn btn-xs btn-outline btn-secondary rounded-full font-semibold"
                  >
                    একাদশ-দ্বাদশ কমন (সকল বিভাগ)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="mb-1 block text-[11px] font-semibold">
                    বিষয়ের নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="যেমন: বাংলা ১ম পত্র / English / ICT"
                    className="input input-bordered input-sm border-primary/30 w-full rounded-xl font-semibold"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-semibold">
                    শর্ট ব্যাজ
                  </label>
                  <input
                    type="text"
                    value={newBadge}
                    onChange={(e) => setNewBadge(e.target.value)}
                    placeholder="BN / EN / ICT"
                    className="input input-bordered input-sm border-primary/30 w-full rounded-xl font-bold"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-semibold">
                    সিরিয়াল (Order)
                  </label>
                  <input
                    type="number"
                    value={newOrder}
                    onChange={(e) => setNewOrder(e.target.value)}
                    placeholder="1, 2, 3..."
                    className="input input-bordered input-sm border-primary/30 w-full rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold">
                  কোন শ্রেণি / বিভাগে যুক্ত হবে (একাধিক টিক দিতে পারেন):
                </label>
                <div className="border-primary/15 bg-base-200/50 flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-xl border p-2">
                  {categorizedGroups.all.map((cls) => {
                    const active = newClasses.includes(cls);
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() =>
                          setNewClasses((prev) =>
                            prev.includes(cls)
                              ? prev.filter((x) => x !== cls)
                              : [...prev, cls],
                          )
                        }
                        className={`btn btn-xs rounded-full font-semibold ${
                          active
                            ? "btn-primary text-white"
                            : "bg-base-100 text-primary border-primary/20"
                        }`}
                      >
                        {active ? "✓ " : ""}
                        {cls}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={creating}
                style={{
                  background:
                    "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                }}
                className="btn btn-sm btn-primary w-full rounded-full border-amber-400 font-semibold text-white"
              >
                {creating ? "..." : "✓ সব জায়গায় বিষয়টি যোগ করুন →"}
              </button>
            </form>
          )}

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div className="mt-4 flex flex-col gap-3 border-t border-white/15 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: "🌐 সব সেক্টর" },
                { id: "academic", label: "🎓 একাডেমিক শ্রেণি (6-12)" },
                { id: "admission", label: "🏛️ ভর্তি পরীক্ষা" },
                { id: "job", label: "💼 চাকরি (Job)" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSectorTab(tab.id);
                    setSelectedClass("all");
                  }}
                  className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${
                    sectorTab === tab.id
                      ? "btn-warning text-neutral"
                      : "border-white/25 bg-white/10 text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 বিষয় খুঁজুন..."
              className="input input-bordered input-sm bg-base-100 text-primary w-full rounded-full border-amber-400/70 font-bold lg:w-64"
            />
          </div>

          <div className="mt-3 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto rounded-2xl border border-white/10 bg-black/20 p-2.5">
            <button
              type="button"
              onClick={() => setSelectedClass("all")}
              className={`btn btn-xs rounded-full font-semibold ${
                selectedClass === "all"
                  ? "btn-warning text-neutral"
                  : "border-white/20 bg-white/10 text-white"
              }`}
            >
              সব শ্রেণি ({subjects.length})
            </button>
            {visiblePills.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClass(cls)}
                className={`btn btn-xs rounded-full font-semibold ${
                  selectedClass === cls
                    ? "btn-warning text-neutral"
                    : "border-white/20 bg-white/10 text-white"
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="card bg-base-100 rounded-3xl p-12 text-center shadow-md">
            <span className="loading loading-spinner loading-lg text-primary mx-auto" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredAndSortedSubjects.map((sub, idx) => {
              const isEditing = editingId === sub.id;
              const cleanTokens = extractCleanClassTokens(sub);

              return (
                <div
                  key={sub.id}
                  className={`card overflow-hidden rounded-3xl border-2 text-left transition-all ${
                    isEditing
                      ? "bg-base-100 border-amber-400 shadow-2xl ring-2 ring-amber-400/40"
                      : "border-primary/15 bg-base-100 shadow-sm hover:border-amber-400 hover:shadow-lg"
                  }`}
                >
                  <div className="flex h-1.5 w-full">
                    <div className="bg-primary flex-1" />
                    <div className="bg-secondary flex-1" />
                    <div className="flex-1 bg-amber-400" />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <div className="text-secondary text-xs font-semibold">
                          ✏️ বিষয় ও বিভাগ আপডেট
                        </div>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="input input-bordered input-sm border-primary/30 text-primary w-full rounded-xl font-semibold"
                        />
                        <div className="border-primary/20 bg-base-200/50 max-h-28 space-y-1 overflow-y-auto rounded-xl border p-2">
                          {categorizedGroups.all.map((cls) => {
                            const checked = editClasses.includes(cls);
                            return (
                              <button
                                key={cls}
                                type="button"
                                onClick={() =>
                                  setEditClasses((prev) =>
                                    prev.includes(cls)
                                      ? prev.filter((x) => x !== cls)
                                      : [...prev, cls],
                                  )
                                }
                                className={`btn btn-xs mr-1 mb-1 rounded-full font-semibold ${
                                  checked
                                    ? "btn-primary text-white"
                                    : "bg-base-100 text-primary"
                                }`}
                              >
                                {checked ? "✓ " : ""}
                                {cls}
                              </button>
                            );
                          })}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editBadge}
                            onChange={(e) => setEditBadge(e.target.value)}
                            placeholder="Badge"
                            className="input input-bordered input-xs border-primary/30 rounded-xl font-bold"
                          />
                          <input
                            type="number"
                            value={editOrder}
                            onChange={(e) => setEditOrder(e.target.value)}
                            placeholder="Order"
                            className="input input-bordered input-xs border-primary/30 rounded-xl font-bold"
                          />
                        </div>
                        <div className="flex justify-end gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="btn btn-xs btn-ghost rounded-full font-semibold"
                          >
                            বাতিল
                          </button>
                          <button
                            type="button"
                            disabled={savingId === sub.id}
                            onClick={() => handleSaveUpdate(sub.id)}
                            className="btn btn-xs btn-success rounded-full font-semibold text-white"
                          >
                            {savingId === sub.id ? "..." : "✓ আপডেট"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start gap-3">
                          <div
                            style={{
                              background:
                                "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                            }}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-400/80 text-sm font-semibold text-amber-300"
                          >
                            {idx + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-primary line-clamp-2 text-base font-semibold">
                              {sub.title || sub.name}
                            </h3>
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {(cleanTokens.length > 0
                                ? cleanTokens
                                : ["all"]
                              ).map((tk) => (
                                <span
                                  key={tk}
                                  className="badge badge-warning badge-xs text-neutral font-semibold"
                                >
                                  {tk}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="border-base-200 mt-4 flex items-center justify-end gap-1.5 border-t pt-2.5">
                          <button
                            type="button"
                            onClick={() => startEditing(sub)}
                            className="btn btn-xs btn-outline btn-primary rounded-full font-semibold"
                          >
                            ✏️ এডিট
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(sub)}
                            className="btn btn-xs btn-error rounded-full font-semibold text-white"
                          >
                            🗑️ ডিলিট
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
