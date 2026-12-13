import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader";

export default function JobRouteGuard({ children }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (uState) => {
      if (!uState) {
        setStatus("denied");
        return;
      }
      if (uState.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setStatus("allowed");
        return;
      }
      try {
        const userSnap = await getDoc(doc(db, "users", uState.uid));
        const d = userSnap.exists() ? userSnap.data() : {};
        const sp = d.sectionPermissions || {};

        const hasDirectJobPerm =
          Boolean(sp.job) ||
          (Array.isArray(sp.allowedJobSectors) &&
            sp.allowedJobSectors.length > 0);

        if (hasDirectJobPerm) {
          setStatus("allowed");
          return;
        }

        const enrolledStr = Array.isArray(d.enrolledCourses)
          ? d.enrolledCourses.join(" ").toLowerCase()
          : "";
        if (
          /bcs|bank|ntrca|primary|job|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি|চাকরি/.test(
            enrolledStr,
          )
        ) {
          setStatus("allowed");
          return;
        }

        // ???????? ????????? ????? ???? ?? ???? ??? ?? ?? ?????
        const allowedSubIds = new Set(
          Array.isArray(d.allowedSubjects) ? d.allowedSubjects : [],
        );
        if (allowedSubIds.size > 0) {
          const subSnap = await getDocs(collection(db, "subjects"));
          const hasJobSub = subSnap.docs.some((docItem) => {
            if (!allowedSubIds.has(docItem.id)) return false;
            const s = docItem.data();
            const cls = (
              Array.isArray(s.targetClasses)
                ? s.targetClasses.join(" ")
                : String(s.targetClass || "")
            ).toLowerCase();
            return /bcs|bank|ntrca|primary|job|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি|চাকরি/.test(
              cls,
            );
          });
          if (hasJobSub) {
            setStatus("allowed");
            return;
          }
        }

        setStatus("denied");
      } catch {
        setStatus("denied");
      }
    });
    return () => unsub();
  }, []);

  if (status === "checking") {
    return (
      <MedhaPulseLoader fullScreen={true} text="অনুমতি যাচাই করা হচ্ছে..." />
    );
  }

  if (status === "denied") {
    return <Navigate to="/portal" replace />;
  }

  return children;
}
