import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../firebase";
import IsolatedSectionShell from "../../../shared/layouts/IsolatedSectionShell";
import { useMultiSectionAccess } from "../../../shared/utils/useMultiSectionAccess";
import { STUDENT_CLASSES, ADMISSION_TRACKS, JOB_SECTORS } from "../../../core/platformCatalog";

export default function AdminSectionLayout() {
  const navigate = useNavigate();
  const { permissions, isAdmin } = useMultiSectionAccess();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  // ?????? ??????? ???? ???? ?????? ?????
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

  const openEditor = (u) => {
    const sp = u.sectionPermissions || {};
    setSelectedUser(u);
    setDraftClasses(Array.isArray(sp.allowedClasses) ? sp.allowedClasses : []);
    setDraftAdmission(Array.isArray(sp.allowedAdmissionTracks) ? sp.allowedAdmissionTracks : []);
    setDraftJob(Array.isArray(sp.allowedJobSectors) ? sp.allowedJobSectors : []);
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
        admission: draftAdmission.length > 0,
        job: draftJob.length > 0
      };
      const hasAny = nextSp.student || nextSp.admission || nextSp.job;

      await updateDoc(doc(db, "users", selectedUser.id), {
        isApproved: hasAny ? true : Boolean(selectedUser.isApproved),
        sectionPermissions: nextSp,
        updatedAt: serverTimestamp()
      });
      setSavedMsg("✅ ?????? ??????? ?????? ??? ?????!");
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter((u) =>
    `${u.name || ""} ${u.email || ""} ${u.phone || ""}`.toLowerCase().includes(search.toLowerCase())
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* ??? ????: ????? ?????? */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">????? ???????? ???? ({filteredUsers.length})</span>
              <button type="button" onClick={() => navigate("/admin")}>??? ????????</button>
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, ইমেইল বা ফোন..."
              className="w-full px-3 py-1.5 text-xs"
            />
          </div>

          <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-1">
            {filteredUsers.slice(0, 50).map((u) => {
              const sp = u.sectionPermissions || {};
              const active = selectedUser?.id === u.id;
              return (
                <div
                  key={u.id}
                  onClick={() => openEditor(u)}
                  className={`cursor-pointer rounded-2xl p-3 transition ${active ? "ring-2 " : ""}`}
                >
                  <div className="text-sm font-black truncate">{u.name || "Unnamed User"}</div>
                  <div className="text-[11px] truncate">{u.email || u.phone || u.id}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1 text-[10px]">
                    <span className="rounded px-1.5 py-0.5">Class: {(sp.allowedClasses || []).length}</span>
                    <span className="rounded px-1.5 py-0.5">Admission: {(sp.allowedAdmissionTracks || []).length}</span>
                    <span className="rounded px-1.5 py-0.5">Job: {(sp.allowedJobSectors || []).length}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ??? ????: ?????? ??????-??????? ??????? ???? */}
        <div className="lg:col-span-7">
          {!selectedUser ? (
            <div className="rounded-2xl p-8 text-center text-xs">
              ?????? ???? ?????? ???? ??????? ??? ????? ??? ?????? ?????? Class, Admission ? Job ??????? ????
            </div>
          ) : (
            <div className="rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b  pb-3">
                <div>
                  <h2 className="text-base font-black">{selectedUser.name || "User"}</h2>
                  <p className="text-xs">{selectedUser.email || selectedUser.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraftClasses(STUDENT_CLASSES.map((c) => c.id));
                    setDraftAdmission(ADMISSION_TRACKS.map((t) => t.id));
                    setDraftJob(JOB_SECTORS.map((j) => j.id));
                  }}
                >
                  ✨ ?????? ??????? ???? (All)
                </button>
              </div>

              {/* ?. Student Classes (1 to 12) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">?. Student Classes (Class 1?12):</span>
                  <button type="button" onClick={() => setDraftClasses(draftClasses.length === STUDENT_CLASSES.length ? [] : STUDENT_CLASSES.map((c) => c.id))}>
                    {draftClasses.length === STUDENT_CLASSES.length ? "?? ??? ???" : "?? ????? ???"}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
                  {STUDENT_CLASSES.map((c) => {
                    const checked = draftClasses.includes(c.id);
                    return (
                      <label key={c.id} className="flex cursor-pointer items-center gap-1.5 rounded-xl border  px-2.5 py-1.5 text-xs font-semibold">
                        <input type="checkbox" checked={checked} onChange={() => toggleItem(draftClasses, setDraftClasses, c.id)} />
                        <span>{c.title.split(" ")[0]}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* ?. Admission Tracks */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold block">?. Admission Section (University, Engineering, Medical):</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  {ADMISSION_TRACKS.map((t) => {
                    const checked = draftAdmission.includes(t.id);
                    return (
                      <label key={t.id} className="flex cursor-pointer items-center gap-1.5 rounded-xl border  px-2.5 py-1.5 text-xs font-semibold">
                        <input type="checkbox" checked={checked} onChange={() => toggleItem(draftAdmission, setDraftAdmission, t.id)} />
                        <span>{t.id.toUpperCase()}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* ?. Job Sectors */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold block">?. Job Section (BCS, Bank, NTRCA, Primary, Other):</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {JOB_SECTORS.map((j) => {
                    const checked = draftJob.includes(j.id);
                    return (
                      <label key={j.id} className="flex cursor-pointer items-center gap-1.5 rounded-xl border  px-2.5 py-1.5 text-xs font-semibold">
                        <input type="checkbox" checked={checked} onChange={() => toggleItem(draftJob, setDraftJob, j.id)} />
                        <span>{j.title.split(" ")[0]}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* ?? ?????? ?? ??? ???? */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t ">
                <span className="text-xs font-bold ">{savedMsg}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setDraftClasses([]); setDraftAdmission([]); setDraftJob([]); }}
                  >
                    ?? ????? ????
                  </button>
                  <button type="button" disabled={saving} onClick={handleSaveAllPermissions}>
                    {saving ? "??? ?????..." : "💾 ?????? ?? ??????? ??? ????"}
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