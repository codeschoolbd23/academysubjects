import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import { getUserAccessState } from "../../utils/permissionHelper";

export default function PermissionGuard({ children }) {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (uState) => {
        if (!uState) {
          setAllowed(false);
          setChecking(false);
          return;
        }
        if (uState.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          setAllowed(true);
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
    [],
  );

  if (
    typeof window !== "undefined" &&
    ["/books", "/locker", "/job/circulars"].some((x) =>
      window.location.pathname.startsWith(x),
    )
  )
    return children;
  if (checking)
    return (
      <div className="text-primary p-8 text-center text-xs font-black">
        <span className="loading loading-spinner loading-sm mr-2" />
        অনুমোদন যাচাই করা হচ্ছে...
      </div>
    );

  if (!allowed) {
    return (
      <div className="mx-auto my-8 max-w-lg px-3">
        <div className="card border-warning bg-base-100 rounded-3xl border-2 p-6 text-center shadow-xl">
          <div className="bg-warning/20 text-warning mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full text-lg font-black">
            !
          </div>
          <h2 className="text-primary text-base font-black sm:text-lg">
            অ্যাডমিন অনুমোদন প্রয়োজন
          </h2>
          <p className="text-base-content/80 mt-1.5 text-xs font-medium sm:text-sm">
            অ্যাডমিন অনুমোদন না দেওয়া পর্যন্ত ভর্তি পরীক্ষা, ভিডিও লেকচার, লেকচার শিট,
            পাঠ্যবই ও গাইড বন্ধ রয়েছে।
          </p>
          <button
            type="button"
            onClick={() => navigate("/home")}
            className="btn btn-primary btn-sm mt-4 rounded-full font-black"
          >
            ড্যাশবোর্ডে ফিরুন
          </button>
        </div>
      </div>
    );
  }
  return children;
}
