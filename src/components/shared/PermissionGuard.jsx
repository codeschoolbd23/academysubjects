import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import { getUserAccessState } from "../../utils/permissionHelper";

export default function PermissionGuard({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (uState) => {
        const isGoogleUser = Boolean(
          uState?.email && !uState.email.endsWith(".local"),
        );
        if (pathname.startsWith("/quiz")) {
          setAllowed(isGoogleUser);
          setChecking(false);
          return;
        }
        if (uState?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          setAllowed(true);
          setChecking(false);
          return;
        }
        const swSnap = await getDoc(
          doc(db, "portalSettings", "courseAccessSwitches"),
        ).catch(() => null);
        const sw = swSnap?.exists() ? swSnap.data() : {};
        const isJob = pathname.startsWith("/job");
        const isAdm = pathname.startsWith("/admission");
        if (
          (isJob && sw.jobPermissionRequired === false) ||
          (isAdm && sw.admissionPermissionRequired === false) ||
          (!isJob && !isAdm && sw.classPermissionRequired === false)
        ) {
          setAllowed(true);
          setChecking(false);
          return;
        }
        if (!uState) {
          setAllowed(false);
          setChecking(false);
          return;
        }
        const snap = await getDoc(doc(db, "users", uState.uid)).catch(
          () => null,
        );
        setAllowed(
          getUserAccessState(snap?.exists() ? snap.data() : {}).hasAccess,
        );
        setChecking(false);
      }),
    [pathname],
  );

  if (
    ["/books", "/locker", "/job/circulars"].some((x) => pathname.startsWith(x))
  )
    return children;
  if (checking) return null;
  if (!allowed) {
    return (
      <div className="bg-base-200 flex min-h-[70vh] items-center justify-center p-4">
        <div className="bg-base-100 border-primary/20 max-w-md space-y-3 rounded-3xl border-2 p-6 text-center shadow-xl">
          <h2 className="text-primary text-lg font-semibold">
            {pathname.startsWith("/quiz")
              ? "কুইজ দিতে Google অ্যাকাউন্ট দিয়ে লগইন করুন"
              : "এই কোর্সে প্রবেশের জন্য অনুমোদন প্রয়োজন"}
          </h2>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="btn btn-primary rounded-full px-6 font-semibold text-white"
          >
            {"লগইন / Google সাইন-ইন করুন"}
          </button>
        </div>
      </div>
    );
  }
  return children;
}
