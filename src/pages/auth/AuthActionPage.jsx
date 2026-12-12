import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import {
  verifyPasswordResetCode,
  confirmPasswordReset,
  applyActionCode,
} from "firebase/auth";
import { auth } from "../../firebase";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function AuthActionPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const mode = searchParams.get("mode") || "";
  const oobCode = searchParams.get("oobCode") || "";

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [status, setStatus] = useState("verifying");
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!oobCode || !mode) {
      setStatus("invalid");
      setErrorMsg("অবৈধ অথবা মেয়াদোত্তীর্ণ লিংক।");
      return;
    }

    if (mode === "resetPassword") {
      verifyPasswordResetCode(auth, oobCode)
        .then((userEmail) => {
          setEmail(userEmail);
          setStatus("ready");
        })
        .catch(() => {
          setStatus("invalid");
          setErrorMsg("এই পাসওয়ার্ড রিসেট লিংকটির মেয়াদ শেষ হয়ে গেছে।");
        });
    } else if (mode === "verifyEmail") {
      applyActionCode(auth, oobCode)
        .then(() => setStatus("verified"))
        .catch(() => {
          setStatus("invalid");
          setErrorMsg("ইমেইল ভেরিফিকেশন লিংকটি অবৈধ বা ব্যবহৃত হয়েছে।");
        });
    } else {
      setStatus("invalid");
      setErrorMsg("অজানা অনুরোধ।");
    }
  }, [mode, oobCode]);

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setErrorMsg("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (newPassword !== confirmPass) {
      setErrorMsg("দুটি পাসওয়ার্ড একরকম হয়নি।");
      return;
    }

    setSaving(true);
    setErrorMsg("");
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      setStatus("done");
    } catch (err) {
      setErrorMsg("পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-2 text-left font-sans bg-transparent">
      <div className="w-full max-w-md overflow-hidden border-2 -4  -red-600 shadow-2xl bg-transparent">
        <div className="flex h-1.5 w-full bg-transparent">
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
          <div className="flex-1  bg-transparent" />
        </div>

        <div className="bg-linear- ] px-2.5 py-2  bg-transparent">
          <MedhaPulseLogo subtitle="ACCOUNT SECURITY PORTAL" />
        </div>

        <div className="space-y-1.5 p-2 sm:p-2.5 bg-transparent">
          {status === "verifying" && (
            <p className="py-2 text-center text-xs font-black ">
              নিরাপত্তা লিংক যাচাই করা হচ্ছে...
            </p>
          )}

          {status === "invalid" && (
            <div className="space-y-1.5 text-center bg-transparent">
              <p className="border-l-4   p-3 text-xs font-black ">
                {errorMsg}
              </p>
              <button
                type="button"
                onClick={() => navigate("/", { replace: true })}
                className="cursor-pointer  px-2.5 py-2.5 text-xs font-black "
              >
                লগইন পেজে ফিরে যান →
              </button>
            </div>
          )}

          {status === "ready" && (
            <form onSubmit={handleResetSubmit} className="space-y-1.5">
              <div>
                <h2 className="text-base font-black ">
                  🔐 নতুন পাসওয়ার্ড সেট করুন
                </h2>
                <p className="mt-0.5 text-xs ">
                  অ্যাকাউন্ট: <strong className="">{email}</strong>
                </p>
              </div>

              {errorMsg && (
                <p className="border-l-4   p-2.5 text-xs font-bold ">
                  {errorMsg}
                </p>
              )}

              <div>
                <label className="mb-1 block text-xs font-black ">
                  নতুন পাসওয়ার্ড *
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  required
                  className="w-full border-2   p-2.5 text-sm font-bold "
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-black ">
                  পাসওয়ার্ড নিশ্চিত করুন *
                </label>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="আবার লিখুন"
                  required
                  className="w-full border-2   p-2.5 text-sm font-bold "
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full cursor-pointer ] py-2.5 font-black sm: transition-all duration-200 -300 hover: active:scale-[0.99] !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
              >
                {saving ? "সেভ হচ্ছে..." : "💾 নতুন পাসওয়ার্ড সেভ করুন"}
              </button>
            </form>
          )}

          {(status === "done" || status === "verified") && (
            <div className="space-y-1.5 text-center bg-transparent">
              <div className="border-l-4  p-3 text-xs font-black  bg-transparent">
                {status === "done"
                  ? "✅ আপনার পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে!"
                  : "✅ আপনার ইমেইল সফলভাবে ভেরিফাই হয়েছে!"}
              </div>
              <button
                type="button"
                onClick={() => navigate("/", { replace: true })}
                className="w-full cursor-pointer  py-2.5 text-xs font-black "
              >
                এখন লগইন করুন →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
