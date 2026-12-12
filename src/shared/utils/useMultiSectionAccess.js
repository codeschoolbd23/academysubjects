import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";

export function useMultiSectionAccess() {
  const [state, setState] = useState({
    loading: true,
    user: null,
    profile: null,
    isAdmin: false,
    permissions: {
      student: false,
      admission: false,
      job: false,
      allowedClasses: [],
      allowedAdmissionTracks: [],
      allowedJobSectors: []
    }
  });

  useEffect(() => {
    let unsubDoc = null;
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      if (unsubDoc) unsubDoc();
      if (!u) {
        setState((s) => ({ ...s, loading: false, user: null, profile: null, isAdmin: false }));
        return;
      }
      const adminFlag = u.email === ADMIN_EMAIL;
      unsubDoc = onSnapshot(doc(db, "users", u.uid), (snap) => {
        const d = snap.exists() ? snap.data() : {};
        const multi = d.sectionPermissions || {};
        const cls = String(d.studentClass || d.selectedClass || "").toLowerCase();
        const sec = String(d.sector || d.category || "").toLowerCase();
        const approved = adminFlag || Boolean(d.isApproved);

        setState({
          loading: false,
          user: u,
          profile: d,
          isAdmin: adminFlag,
          permissions: {
            student: adminFlag || Boolean(multi.student) || (approved && (cls.includes("class") || cls.includes("শ্রেণি") || /\b([1-9]|1[0-2])\b/.test(cls))),
            admission: adminFlag || Boolean(multi.admission) || (approved && (sec.includes("admission") || cls.includes("admission") || cls.includes("ভর্তি"))),
            job: adminFlag || Boolean(multi.job) || (approved && (sec.includes("job") || cls.includes("job") || cls.includes("bcs") || cls.includes("bank") || cls.includes("ntrca") || cls.includes("primary"))),
            allowedClasses: Array.isArray(multi.allowedClasses) ? multi.allowedClasses : [],
            allowedAdmissionTracks: Array.isArray(multi.allowedAdmissionTracks) ? multi.allowedAdmissionTracks : [],
            allowedJobSectors: Array.isArray(multi.allowedJobSectors) ? multi.allowedJobSectors : []
          }
        });
      });
    });
    return () => { unsubAuth(); if (unsubDoc) unsubDoc(); };
  }, []);

  return state;
}