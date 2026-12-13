import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import {
  STUDENT_CLASSES,
  ADMISSION_TRACKS,
  JOB_SECTORS,
} from "../../core/platformCatalog";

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
      allowedJobSectors: [],
    },
  });

  useEffect(() => {
    let unsubDoc = null;
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      if (unsubDoc) unsubDoc();
      if (!u) {
        setState((s) => ({
          ...s,
          loading: false,
          user: null,
          profile: null,
          isAdmin: false,
        }));
        return;
      }
      const adminFlag = u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      unsubDoc = onSnapshot(doc(db, "users", u.uid), (snap) => {
        const d = snap.exists() ? snap.data() : {};
        const multi = d.sectionPermissions || {};
        const enrolledList = Array.isArray(d.enrolledCourses)
          ? d.enrolledCourses
          : [];
        const combinedText =
          `${d.studentClass || ""} ${d.selectedClass || ""} ${d.sector || ""} ${d.category || ""} ${enrolledList.join(" ")}`.toLowerCase();

        const approved =
          adminFlag ||
          Boolean(
            d.isApproved ||
            d.isPremium ||
            d.premiumMember ||
            (Array.isArray(d.allowedSubjects) && d.allowedSubjects.length > 0),
          );

        const detectedClasses = new Set(
          Array.isArray(multi.allowedClasses) ? multi.allowedClasses : [],
        );
        const detectedAdmission = new Set(
          Array.isArray(multi.allowedAdmissionTracks)
            ? multi.allowedAdmissionTracks
            : [],
        );
        const detectedJob = new Set(
          Array.isArray(multi.allowedJobSectors) ? multi.allowedJobSectors : [],
        );

        if (approved) {
          STUDENT_CLASSES.forEach((c) => {
            if (
              combinedText.includes(c.id.toLowerCase()) ||
              combinedText.includes(c.title.toLowerCase())
            ) {
              detectedClasses.add(c.id);
            }
          });
          ADMISSION_TRACKS.forEach((t) => {
            if (
              combinedText.includes(t.id.toLowerCase()) ||
              combinedText.includes(t.title.toLowerCase())
            ) {
              detectedAdmission.add(t.id);
            }
          });
          JOB_SECTORS.forEach((j) => {
            if (
              combinedText.includes(j.id.toLowerCase()) ||
              combinedText.includes(j.title.toLowerCase())
            ) {
              detectedJob.add(j.id);
            }
          });
        }

        const hasStudent =
          adminFlag ||
          Boolean(multi.student || multi.academic) ||
          detectedClasses.size > 0 ||
          (approved &&
            /class|শ্রেণি|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম|একাদশ|দ্বাদশ|\b([1-9]|1[0-2])\b/.test(
              combinedText,
            ));

        const hasAdmission =
          adminFlag ||
          Boolean(multi.admission) ||
          detectedAdmission.size > 0 ||
          (approved &&
            /admission|ভর্তি|medical|engineering|university/.test(combinedText));

        const hasJob =
          adminFlag ||
          Boolean(multi.job) ||
          detectedJob.size > 0 ||
          (approved && /job|চাকরি|bcs|bank|ntrca|primary/.test(combinedText));

        setState({
          loading: false,
          user: u,
          profile: d,
          isAdmin: adminFlag,
          permissions: {
            student: hasStudent,
            admission: hasAdmission,
            job: hasJob,
            allowedClasses: Array.from(detectedClasses),
            allowedAdmissionTracks: Array.from(detectedAdmission),
            allowedJobSectors: Array.from(detectedJob),
          },
        });
      });
    });
    return () => {
      unsubAuth();
      if (unsubDoc) unsubDoc();
    };
  }, []);

  return state;
}
