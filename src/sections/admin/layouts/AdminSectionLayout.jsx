import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../../firebase";
import IsolatedSectionShell from "../../../shared/layouts/IsolatedSectionShell";
import { useMultiSectionAccess } from "../../../shared/utils/useMultiSectionAccess";
import {
  STUDENT_CLASSES,
  ADMISSION_TRACKS,
  JOB_SECTORS,
} from "../../../core/platformCatalog";

export default function AdminSectionLayout() {
  const navigate = useNavigate();
  const { permissions, isAdmin } = useMultiSectionAccess();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const [draftClasses, setDraftClasses] = useState([]);
  const [draftAdmission, setDraftAdmission] = useState([]);
  const [draftJob, setDraftJob] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    return onSnapshot(collection(db, "users"), (snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const openEditor = (uObj) => {
    const sp = uObj.sectionPermissions || {};
    setSelectedUser(uObj);
    setDraftClasses(Array.isArray(sp.allowedClasses) ? sp.allowedClasses : []);
    setDraftAdmission(
      Array.isArray(sp.allowedAdmissionTracks) ? sp.allowedAdmissionTracks : [],
    );
    setDraftJob(
      Array.isArray(sp.allowedJobSectors) ? sp.allowedJobSectors : [],
    );
    setSavedMsg("");
  };

  const toggleItem = (list, setList, id) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleSaveAllPermissions = async () => {
    if (!selectedUser) return;
    setSaving(true);
    setSavedMsg("");
    try {
      const nextSp = {
        ...(selectedUser.sectionPermissions || {}),
        allowedClasses: draftClasses,
        allowedAdmissionTracks: draftAdmission,
        allowedJobSectors: draftJob,
        student: draftClasses.length > 0,
        academic: draftClasses.length > 0,
        admission: draftAdmission.length > 0,
        job: draftJob.length > 0,
      };
      const hasAny = nextSp.student || nextSp.admission || nextSp.job;

      // ????????? ??????????? ???? ?????? ?????????????? ?????? ???? (subjects) ????? ???
      const subsSnap = await getDocs(collection(db, "subjects"));
      const allSubjects = subsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const tokens = [...draftClasses, ...draftAdmission, ...draftJob].map(
        (t) => String(t).toLowerCase(),
      );

      const autoSubjectIds = allSubjects
        .filter((sub) => {
          const targetStr = (
            Array.isArray(sub.targetClasses)
              ? sub.targetClasses.join(" ")
              : String(sub.targetClass || "")
          ).toLowerCase();
          if (targetStr.includes("all")) return hasAny;
          if (draftAdmission.length > 0 && /admission|ভর্তি/.test(targetStr))
            return true;
          if (draftJob.length > 0 && /job|চাকরি/.test(targetStr)) return true;
          return tokens.some((tk) => tk.length > 1 && targetStr.includes(tk));
        })
        .map((s) => s.id);

      const existingAllowed = Array.isArray(selectedUser.allowedSubjects)
        ? selectedUser.allowedSubjects
        : [];
      const mergedSubjects = Array.from(
        new Set([...existingAllowed, ...autoSubjectIds]),
      );

      await updateDoc(doc(db, "users", selectedUser.id), {
        isApproved: hasAny ? true : Boolean(selectedUser.isApproved),
        isPremium: hasAny ? true : Boolean(selectedUser.isPremium),
        allowedSubjects: mergedSubjects,
        sectionPermissions: nextSp,
        updatedAt: serverTimestamp(),
      });
      setSavedMsg(
        `✅ সকল পারমিশন ও ${autoSubjectIds.length}টি বিষয় সফলভাবে সেভ হয়েছে!`,
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter((uObj) =>
    `${uObj.name || ""} ${uObj.email || ""} ${uObj.phone || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <IsolatedSectionShell
      sectionKey="admin"
      title="একসাথে মাল্টি-ক্লাস, অ্যাডমিশন ও জব পারমিশন"
      subtitle="যেকোনো ইউজার সিলেক্ট করে একসাথে একাধিক Class, Admission ও Job অনুমতি দিন"
      badge="MULTI-SELECT PERMISSION"
      permissions={permissions}
      isAdmin={isAdmin}
    >
      <div className="grid grid-cols-1 gap-4 text-left lg:grid-cols-12">
        {/* ??? ????: ????? ?????? */}
        <div className="space-y-3 lg:col-span-5">
          <div className="card border-primary/15 bg-base-100 space-y-2.5 rounded-2xl border p-3.5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-primary text-xs font-black">
                👥 ইউজার তালিকা ({filteredUsers.length})
              </span>
              <button
                type="button"
                onClick={() => navigate("/admin")}
                className="btn btn-xs btn-outline btn-primary rounded-full font-black"
              >
                ← অ্যাডমিন প্যানেল
              </button>
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, ইমেইল বা ফোন দিয়ে খুঁজুন..."
              className="input input-bordered input-sm border-primary/25 w-full rounded-xl font-bold"
            />
          </div>

          <div className="max-h-[65vh] space-y-2 overflow-y-auto pr-1">
            {filteredUsers.slice(0, 50).map((uObj) => {
              const sp = uObj.sectionPermissions || {};
              const active = selectedUser?.id === uObj.id;
              return (
                <div
                  key={uObj.id}
                  onClick={() => openEditor(uObj)}
                  className={`card cursor-pointer rounded-2xl border p-3 transition ${
                    active
                      ? "border-secondary bg-primary text-white shadow-md"
                      : "border-base-300 bg-base-100 text-primary hover:border-primary/40 hover:bg-base-200/60"
                  }`}
                >
                  <div className="truncate text-sm font-black">
                    {uObj.name || "Unnamed User"}
                  </div>
                  <div
                    className={`truncate text-[11px] font-semibold ${active ? "text-amber-200" : "text-base-content/70"}`}
                  >
                    {uObj.email || uObj.phone || uObj.id}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span
                      className={`badge badge-xs font-black ${active ? "badge-warning text-neutral" : "badge-primary badge-outline"}`}
                    >
                      Class: {(sp.allowedClasses || []).length}
                    </span>
                    <span
                      className={`badge badge-xs font-black ${active ? "badge-warning text-neutral" : "badge-secondary badge-outline"}`}
                    >
                      Admission: {(sp.allowedAdmissionTracks || []).length}
                    </span>
                    <span
                      className={`badge badge-xs font-black ${active ? "badge-warning text-neutral" : "badge-accent badge-outline"}`}
                    >
                      Job: {(sp.allowedJobSectors || []).length}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ??? ????: ??????-????? ??????? ????? */}
        <div className="lg:col-span-7">
          {!selectedUser ? (
            <div className="card border-primary/30 bg-base-100 text-base-content/75 rounded-3xl border border-dashed p-10 text-center text-xs font-bold shadow-sm sm:text-sm">
              👈 বামপাশ থেকে যেকোনো ইউজার সিলেক্ট করে একসাথে Class, Admission ও
              Job পারমিশন দিন।
            </div>
          ) : (
            <div className="card border-primary/15 bg-base-100 space-y-4 rounded-3xl border p-4 shadow-lg sm:p-5">
              <div className="border-base-200 flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <h2 className="text-primary text-base font-black sm:text-lg">
                    {selectedUser.name || "User"}
                  </h2>
                  <p className="text-base-content/70 text-xs font-semibold">
                    {selectedUser.email || selectedUser.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraftClasses(STUDENT_CLASSES.map((c) => c.id));
                    setDraftAdmission(ADMISSION_TRACKS.map((t) => t.id));
                    setDraftJob(JOB_SECTORS.map((j) => j.id));
                  }}
                  className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full font-black"
                >
                  ✨ সবগুলো সিলেক্ট করুন (All)
                </button>
              </div>

              {/* ?. Student Classes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-primary text-xs font-black">
                    ১. Student Classes (ষষ্ঠ - দ্বাদশ শ্রেণি):
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftClasses(
                        draftClasses.length === STUDENT_CLASSES.length
                          ? []
                          : STUDENT_CLASSES.map((c) => c.id),
                      )
                    }
                    className="btn btn-xs btn-ghost text-secondary font-black"
                  >
                    {draftClasses.length === STUDENT_CLASSES.length
                      ? "সব বাদ দিন"
                      : "সব সিলেক্ট করুন"}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {STUDENT_CLASSES.map((c) => {
                    const checked = draftClasses.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          checked
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-base-300 bg-base-100 text-base-content hover:bg-base-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleItem(draftClasses, setDraftClasses, c.id)
                          }
                          className="checkbox checkbox-primary checkbox-xs"
                        />
                        <span className="truncate">{c.title}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* ?. Admission Tracks */}
              <div className="space-y-2">
                <span className="text-primary block text-xs font-black">
                  ২. Admission Section (University, Engineering, Medical):
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {ADMISSION_TRACKS.map((t) => {
                    const checked = draftAdmission.includes(t.id);
                    return (
                      <label
                        key={t.id}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          checked
                            ? "border-secondary bg-secondary/10 text-secondary"
                            : "border-base-300 bg-base-100 text-base-content hover:bg-base-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleItem(draftAdmission, setDraftAdmission, t.id)
                          }
                          className="checkbox checkbox-secondary checkbox-xs"
                        />
                        <span>{t.title}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* ?. Job Sectors */}
              <div className="space-y-2">
                <span className="text-primary block text-xs font-black">
                  ৩. Job Section (BCS, Bank, NTRCA, Primary):
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {JOB_SECTORS.map((j) => {
                    const checked = draftJob.includes(j.id);
                    return (
                      <label
                        key={j.id}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          checked
                            ? "border-accent bg-accent/15 text-primary"
                            : "border-base-300 bg-base-100 text-base-content hover:bg-base-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleItem(draftJob, setDraftJob, j.id)
                          }
                          className="checkbox checkbox-accent checkbox-xs"
                        />
                        <span className="truncate">{j.title}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* ??? ? ????? ???? */}
              <div className="border-base-200 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <div>
                  {savedMsg && (
                    <span className="badge badge-success badge-md font-black text-white">
                      {savedMsg}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftClasses([]);
                      setDraftAdmission([]);
                      setDraftJob([]);
                    }}
                    className="btn btn-xs sm:btn-sm btn-ghost text-error rounded-full font-bold"
                  >
                    সব ক্লিয়ার করুন
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveAllPermissions}
                    style={{
                      background:
                        "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="btn btn-xs sm:btn-sm rounded-full border-amber-400/70 px-5 font-black text-white shadow-md"
                  >
                    {saving ? "সেভ হচ্ছে..." : "💾 সকল পারমিশন সেভ করুন"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </IsolatedSectionShell>
  );
}
