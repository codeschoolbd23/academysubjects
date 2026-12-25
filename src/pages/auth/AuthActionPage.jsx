import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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
    <div
      style={{
        background:
          "linear-gradient(135deg, #eef2ff 0%, #f5f3ff 50%, #fdf2f8 100%)",
      }}
      className="flex min-h-screen items-center justify-center p-3 text-left font-sans"
    >
      <div className="card border-primary/20 bg-base-100 w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl">
        <div className="flex h-1.5 w-full">
          <div className="bg-primary flex-1" />
          <div className="bg-secondary flex-1" />
          <div className="bg-accent flex-1" />
        </div>

        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="px-5 py-4"
        >
          <MedhaPulseLogo subtitle="ACCOUNT SECURITY PORTAL" />
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {status === "verifying" && (
            <div className="text-primary flex items-center justify-center gap-2 py-4 text-xs font-semibold">
              <span className="loading loading-spinner loading-sm" />
              <span>নিরাপত্তা লিংক যাচাই করা হচ্ছে...</span>
            </div>
          )}

          {status === "invalid" && (
            <div className="space-y-3 text-center">
              <div className="alert alert-error rounded-xl text-xs font-semibold text-white">
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate("/login", { replace: true })}
                className="btn btn-sm btn-primary rounded-full px-5 font-semibold text-white"
              >
                লগইন পেজে ফিরে যান →
              </button>
            </div>
          )}

          {status === "ready" && (
            <form onSubmit={handleResetSubmit} className="space-y-3.5">
              <div>
                <h2 className="text-primary text-base font-semibold sm:text-lg">
                  🔐 নতুন পাসওয়ার্ড সেট করুন
                </h2>
                <p className="text-base-content/75 mt-0.5 text-xs font-semibold">
                  অ্যাকাউন্ট: <strong className="text-secondary">{email}</strong>
                </p>
              </div>

              {errorMsg && (
                <div className="alert alert-error rounded-xl py-2 text-xs font-bold text-white">
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  নতুন পাসওয়ার্ড *
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  required
                  className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-primary mb-1 block text-xs font-semibold">
                  পাসওয়ার্ড নিশ্চিত করুন *
                </label>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="আবার লিখুন"
                  required
                  className="input input-bordered input-sm sm:input-md border-primary/25 w-full rounded-xl font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn btn-sm sm:btn-md btn-primary w-full rounded-full font-semibold text-white shadow-md"
              >
                {saving ? "সেভ হচ্ছে..." : "💾 নতুন পাসওয়ার্ড সেভ করুন"}
              </button>
            </form>
          )}

          {(status === "done" || status === "verified") && (
            <div className="space-y-3 text-center">
              <div className="alert alert-success rounded-xl text-xs font-semibold text-white">
                <span>
                  {status === "done"
                    ? "✅ আপনার পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে!"
                    : "✅ আপনার ইমেইল সফলভাবে ভেরিফাই হয়েছে!"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate("/login", { replace: true })}
                className="btn btn-sm btn-primary w-full rounded-full font-semibold text-white"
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
