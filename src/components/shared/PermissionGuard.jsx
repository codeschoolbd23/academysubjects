import MedhaPulseLoader from "./MedhaPulseLoader";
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

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    if (!u) { setAllowed(false); setChecking(false); return; }
    if (u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      setAllowed(true); setChecking(false); return;
    }
    const snap = await getDoc(doc(db, "users", u.uid)).catch(() => null);
    const state = getUserAccessState(snap?.exists() ? snap.data() : {});
    setAllowed(state.hasAccess);
    setChecking(false);
  }), []);

  if (typeof window !== "undefined" && ["/books", "/locker", "/job/circulars"].some((x) => window.location.pathname.startsWith(x))) return children;
  if (checking) {
    return <div className="p-8 text-center text-xs font-black  bg-transparent">অনুমোদন যাচাই করা হচ্ছে...</div>;
  }

  if (!allowed) {
    return (
      <div className="mx-auto my-8 max-w-lg px-3 bg-transparent">
        <div className="rounded-2xl border-2  p-6 text-center shadow-sm bg-transparent">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full   font-black text-lg bg-transparent">!</div>
          <h2 className="text-base sm:text-lg font-black ">অ্যাডমিন অনুমোদন প্রয়োজন</h2>
          <p className="mt-1.5 text-xs sm:text-sm font-medium ">
            অ্যাডমিন অনুমোদন না দেওয়া পর্যন্ত ভর্তি পরীক্ষা, ভিডিও লেকচার, লেকচার শিট, পাঠ্যবই ও গাইড বন্ধ রয়েছে।
          </p>
          <button type="button" onClick={() => navigate("/home")} className="mt-4 cursor-pointer rounded-lg  px-4 py-2 text-xs font-black  ">
            ড্যাশবোর্ডে ফিরুন
          </button>
        </div>
      </div>
    );
  }

  return children;
}