import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  verifyPasswordResetCode,
  confirmPasswordReset,
  applyActionCode,
} from "firebase/auth";
import { auth } from "../../firebase";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";

export default function AuthActionPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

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
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-left font-sans">
      <div className="w-full max-w-md overflow-hidden border-2 border-b-4 border-[#000080] border-b-red-600 bg-white shadow-2xl">
        <div className="flex h-1.5 w-full">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-yellow-400" />
        </div>

        <div className="border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] via-blue-950 to-red-900 px-5 py-4 text-white">
          <MedhaPulseLogo subtitle="ACCOUNT SECURITY PORTAL" />
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {status === "verifying" && (
            <p className="py-6 text-center text-xs font-black text-[#000080]">
              নিরাপত্তা লিংক যাচাই করা হচ্ছে...
            </p>
          )}

          {status === "invalid" && (
            <div className="space-y-4 text-center">
              <p className="border-l-4 border-red-600 bg-red-50 p-3 text-xs font-black text-red-700">
                {errorMsg}
              </p>
              <button
                type="button"
                onClick={() => navigate("/", { replace: true })}
                className="cursor-pointer bg-[#000080] px-5 py-2.5 text-xs font-black text-yellow-300"
              >
                লগইন পেজে ফিরে যান →
              </button>
            </div>
          )}

          {status === "ready" && (
            <form onSubmit={handleResetSubmit} className="space-y-3">
              <div>
                <h2 className="text-base font-black text-[#000080]">
                  🔐 নতুন পাসওয়ার্ড সেট করুন
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  অ্যাকাউন্ট: <strong className="text-red-600">{email}</strong>
                </p>
              </div>

              {errorMsg && (
                <p className="border-l-4 border-red-600 bg-red-50 p-2.5 text-xs font-bold text-red-700">
                  {errorMsg}
                </p>
              )}

              <div>
                <label className="mb-1 block text-xs font-black text-[#000080]">
                  নতুন পাসওয়ার্ড *
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  required
                  className="w-full border-2 border-[#000080]/20 bg-blue-50/60 p-2.5 text-sm font-bold text-[#000080]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-black text-[#000080]">
                  পাসওয়ার্ড নিশ্চিত করুন *
                </label>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="আবার লিখুন"
                  required
                  className="w-full border-2 border-[#000080]/20 bg-blue-50/60 p-2.5 text-sm font-bold text-[#000080]"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full cursor-pointer border-b-2 border-yellow-400 bg-gradient-to-r from-[#000080] to-red-600 py-2.5 text-xs font-black text-yellow-300 sm:text-sm"
              >
                {saving ? "সেভ হচ্ছে..." : "💾 নতুন পাসওয়ার্ড সেভ করুন"}
              </button>
            </form>
          )}

          {(status === "done" || status === "verified") && (
            <div className="space-y-4 text-center">
              <div className="border-l-4 border-emerald-600 bg-emerald-50 p-3 text-xs font-black text-emerald-800">
                {status === "done"
                  ? "✅ আপনার পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে!"
                  : "✅ আপনার ইমেইল সফলভাবে ভেরিফাই হয়েছে!"}
              </div>
              <button
                type="button"
                onClick={() => navigate("/", { replace: true })}
                className="w-full cursor-pointer bg-[#000080] py-2.5 text-xs font-black text-yellow-300"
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
