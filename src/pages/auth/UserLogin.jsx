import { FiEye, FiEyeOff } from "react-icons/fi";
import { useState } from "react";
export default function UserLogin({
  identifier,
  setIdentifier,
  loading,
  smsHref,
  onUserSubmit,
  onFindRoll,
  foundRollInfo,
  onForgotPassword,
  onSwitchToRegister,
  resetTargetUser,
  resetRollLabel,
  onDirectPasswordSave,
  onCancelReset,
  onGoogleLogin,
}) {
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showFindRoll, setShowFindRoll] = useState(false);
  const [findRollQuery, setFindRollQuery] = useState("");
  const [newResetPass, setNewResetPass] = useState("");
  const [confirmResetPass, setConfirmResetPass] = useState("");
  const handleSubmit = (e) => {
    e.preventDefault();
    if (identifier.trim() && password)
      onUserSubmit(identifier.trim(), password);
  };
  if (resetTargetUser) {
    return (
      <div className="space-y-3 rounded-2xl border-2 border-indigo-600/30 bg-indigo-50/50 p-4">
        <div className="text-xs font-extrabold text-indigo-950">
          🔑 সরাসরি নতুন পাসওয়ার্ড সেট করুন ({resetRollLabel})
        </div>
        <input
          type="password"
          value={newResetPass}
          onChange={(e) => setNewResetPass(e.target.value)}
          placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
          className="w-full rounded-xl border-2 border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-900 outline-none focus:border-indigo-700"
        />
        <input
          type="password"
          value={confirmResetPass}
          onChange={(e) => setConfirmResetPass(e.target.value)}
          placeholder="পাসওয়ার্ড নিশ্চিত করুন"
          className="w-full rounded-xl border-2 border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-900 outline-none focus:border-indigo-700"
        />
        <div className="flex gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => onDirectPasswordSave(newResetPass, confirmResetPass)}
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="btn btn-sm flex-1 rounded-full border border-amber-400 font-semibold text-white"
          >
            {loading ? "সেভ হচ্ছে..." : "পাসওয়ার্ড আপডেট করুন"}
          </button>
          <button
            type="button"
            onClick={onCancelReset}
            className="btn btn-sm btn-ghost rounded-full font-semibold"
          >
            বাতিল
          </button>
        </div>
      </div>
    );
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setShowFindRoll((v) => !v)}
          className="badge badge-sm cursor-pointer border-amber-400 bg-indigo-950 text-[11px] font-semibold text-amber-200"
        >
          রোল ভুলে গেছেন?
        </button>
      </div>
      <input
        type="text"
        required
        value={
          String(identifier || "")
            .trim()
            .toLowerCase() === "admin"
            ? ""
            : identifier
        }
        autoComplete="off"
        onChange={(e) => setIdentifier(e.target.value)}
        placeholder="রোল / রেজিস্ট্রেশন নম্বর"
        className="w-full rounded-2xl border-2 border-slate-300 bg-slate-50/80 px-4 py-3 text-sm font-bold text-slate-900 shadow-xs transition-all outline-none placeholder:font-medium placeholder:text-slate-400 focus:border-indigo-700 focus:bg-white focus:ring-4 focus:ring-indigo-600/15"
      />
      {showFindRoll && (
        <div className="space-y-2 rounded-2xl border-2 border-amber-400/70 bg-amber-50/40 p-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={findRollQuery}
              onChange={(e) => setFindRollQuery(e.target.value)}
              placeholder="Mobile number / Gmail"
              className="input input-xs sm:input-sm input-bordered flex-1 rounded-xl font-bold"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => onFindRoll(findRollQuery)}
              className="btn btn-xs sm:btn-sm btn-primary rounded-xl font-semibold text-white"
            >
              search
            </button>
          </div>
          {foundRollInfo && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-950">
              <div>
                {foundRollInfo.name && <div>নাম: {foundRollInfo.name}</div>}
                <div className="text-sm font-black text-indigo-950">
                  রোল: {foundRollInfo.roll}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard?.writeText(foundRollInfo.roll)
                }
                className="btn btn-xs btn-primary rounded-lg text-white"
              >
                Copy
              </button>
            </div>
          )}
          {smsHref && (
            <a
              href={smsHref}
              className="btn btn-xs btn-success w-full rounded-xl font-semibold text-white"
            >
              মোবাইলে SMS পাঠান
            </a>
          )}
        </div>
      )}
      <div className="relative">
        <input
          type={showPass ? "text" : "password"}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="password"
          className="w-full rounded-2xl border-2 border-slate-300 bg-slate-50/80 px-4 py-3 pr-11 text-sm font-bold text-slate-900 shadow-xs transition-all outline-none placeholder:font-medium placeholder:text-slate-400 focus:border-indigo-700 focus:bg-white focus:ring-4 focus:ring-indigo-600/15"
        />
        <button
          type="button"
          onClick={() => setShowPass((v) => !v)}
          className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-slate-500 transition-colors hover:text-indigo-700"
        >
          {showPass ? (
            <FiEyeOff className="text-base" />
          ) : (
            <FiEye className="text-base" />
          )}
        </button>
      </div>
      <div className="text-right">
        <button
          type="button"
          disabled={loading}
          onClick={() => onForgotPassword(identifier)}
          className="text-primary text-xs font-semibold hover:underline"
        >
          forgot password?
        </button>
      </div>
      <button
        type="submit"
        disabled={loading}
        style={{
          background:
            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="btn group relative w-full cursor-pointer overflow-hidden rounded-full border-2 border-amber-400/80 font-semibold text-white shadow-lg transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.025] hover:border-amber-300 hover:shadow-[0_12px_28px_-4px_rgba(251,191,36,0.45)] hover:brightness-115 active:translate-y-0 active:scale-[0.98]"
      >
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-200/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />
        {loading ? "verifying..." : "login now"}
      </button>
      <div className="pt-2 text-center text-xs font-semibold text-slate-600">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="cursor-pointer font-extrabold text-indigo-800 underline underline-offset-2 transition-colors hover:text-fuchsia-700"
        >
          Create Account
        </button>
      </div>
    </form>
  );
}
