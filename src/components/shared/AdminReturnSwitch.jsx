import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
export default function AdminReturnSwitch() {
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(
    () =>
      onAuthStateChanged(auth, (user) =>
        setIsAdmin(user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()),
      ),
    [],
  );
  if (!isAdmin || location.pathname.startsWith("/admin")) return null;
  return (
    <div className="fixed bottom-5 left-4 z-50">
      <button
        type="button"
        onClick={() => navigate("/admin")}
        className="btn btn-primary btn-sm rounded-full border-2 border-amber-400 shadow-xl"
      >
        <span className="badge badge-warning badge-xs font-semibold">
          ADMIN
        </span>
        <span className="text-xs font-semibold">অ্যাডমিন প্যানেলে ফিরুন</span>
      </button>
    </div>
  );
}
