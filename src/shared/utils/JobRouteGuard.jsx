import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader";
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";

export default function JobRouteGuard({ children }) {
  const [status, setStatus] = useState("checking"); // checking | allowed | denied

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setStatus("denied");
        return;
      }
      if (u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setStatus("allowed");
        return;
      }
      try {
        const userSnap = await getDoc(doc(db, "users", u.uid));
        const d = userSnap.exists() ? userSnap.data() : {};
        const sp = d.sectionPermissions || {};

        const hasDirectJobPerm =
          Boolean(sp.job) ||
          (Array.isArray(sp.allowedJobSectors) && sp.allowedJobSectors.length > 0);

        if (hasDirectJobPerm) {
          setStatus("allowed");
          return;
        }

        // ???????? ????????? ????? ???? ?? ???? ??? ?? ?? ?????
        const allowedSubIds = new Set(Array.isArray(d.allowedSubjects) ? d.allowedSubjects : []);
        if (allowedSubIds.size > 0) {
          const subSnap = await getDocs(collection(db, "subjects"));
          const hasJobSub = subSnap.docs.some((docItem) => {
            if (!allowedSubIds.has(docItem.id)) return false;
            const s = docItem.data();
            const cls = (
              Array.isArray(s.targetClasses) ? s.targetClasses.join(" ") : String(s.targetClass || "")
            ).toLowerCase();
            return (
              cls.includes("bcs") ||
              cls.includes("bank") ||
              cls.includes("ntrca") ||
              cls.includes("primary") ||
              cls.includes("job") ||
              cls.includes("বিসিএস") ||
              cls.includes("ব্যাংক") ||
              cls.includes("নিবন্ধন") ||
              cls.includes("প্রাইমারি") ||
              cls.includes("চাকরি")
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
      <div className="flex min-h-screen items-center justify-center p-4 text-xs font-bold ">
        অনুমতি যাচাই করা হচ্ছে...
      </div>
    );
  }

  if (status === "denied") {
    return <Navigate to="/quiz" replace />;
  }

  return children;
}