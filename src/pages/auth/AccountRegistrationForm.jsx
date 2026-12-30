import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
const ACADEMIC_LIST = [
  "ষষ্ঠ শ্রেণি",
  "সপ্তম শ্রেণি",
  "অষ্টম শ্রেণি",
  "নবম-দশম (বিজ্ঞান)",
  "নবম-দশম (মানবিক)",
  "নবম-দশম (ব্যবসায় শিক্ষা)",
  "একাদশ-দ্বাদশ (বিজ্ঞান)",
  "একাদশ-দ্বাদশ (মানবিক)",
  "একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)",
];
const ADMISSION_LIST = [
  "Admission - মেডিকেল (Medical)",
  "Admission - ইঞ্জিনিয়ারিং (Engineering)",
  "Admission - বিশ্ববিদ্যালয় ক ইউনিট",
  "Admission - বিশ্ববিদ্যালয় খ ইউনিট",
  "Admission - বিশ্ববিদ্যালয় গ ইউনিট",
  "Admission - বিশ্ববিদ্যালয় ঘ ইউনিট",
];
const JOB_LIST = [
  "Job - বিসিএস (BCS)",
  "Job - শিক্ষক নিবন্ধন (NTRCA)",
  "Job - প্রাইমারি শিক্ষক নিয়োগ",
  "Job - ব্যাংক নিয়োগ (Bank)",
  "Job - অন্যান্য সরকারি চাকরি",
];
export default function AccountRegistrationForm({
  generatedAutoRoll,
  regName,
  setRegName,
  regInstitution,
  setRegInstitution,
  regClassSection,
  setRegClassSection,
  regPhone,
  setRegPhone,
  regPassword,
  setRegPassword,
  loading,
  onCompleteRegistration,
  onSwitchToLogin,
}) {
  const [cat, setCat] = useState("");
  const handleCatChange = (val) => {
    setCat(val);
    if (val === "diploma")
      setRegClassSection?.("ডিপ্লোমা ও আইসিটি কোর্স (Diploma & ICT)");
    else setRegClassSection?.("");
  };
  const clsInp =
    "w-full rounded-xl border-2 border-slate-300 bg-slate-50/80 px-3.5 py-2.5 text-xs font-bold text-slate-900 shadow-xs outline-none transition-all placeholder:font-medium placeholder:text-slate-400 focus:border-indigo-700 focus:bg-white focus:ring-4 focus:ring-indigo-600/15";
  const subList =
    cat === "academic"
      ? ACADEMIC_LIST
      : cat === "admission"
        ? ADMISSION_LIST
        : cat === "job"
          ? JOB_LIST
          : [];
  return (
    <form onSubmit={onCompleteRegistration} className="space-y-3">
      {generatedAutoRoll && (
        <div className="rounded-xl border border-amber-400 bg-amber-50 px-3 py-2 text-center text-xs font-bold text-amber-950">
          আপনার নির্ধারিত রোল নম্বর: {generatedAutoRoll}
        </div>
      )}
      <input
        type="text"
        required
        value={regName}
        onChange={(e) => setRegName(e.target.value)}
        placeholder="শিক্ষার্থীর পূর্ণ নাম *"
        className={clsInp}
      />
      <input
        type="text"
        required
        value={regInstitution}
        onChange={(e) => setRegInstitution(e.target.value)}
        placeholder="শিক্ষাপ্রতিষ্ঠানের নাম *"
        className={clsInp}
      />
      <select
        required
        value={cat}
        onChange={(e) => handleCatChange(e.target.value)}
        className={clsInp}
      >
        <option value="">-- ক্যাটাগরি নির্বাচন করুন --</option>
        <option value="academic">স্কুল ও কলেজ (Academic)</option>
        <option value="admission">ভর্তি প্রস্তুতি (Admission)</option>
        <option value="job">চাকরি প্রস্তুতি (Job Preparation)</option>
        <option value="diploma">ডিপ্লোমা ও আইসিটি কোর্স (Diploma & ICT)</option>
      </select>
      {subList.length > 0 && (
        <select
          required
          value={regClassSection || ""}
          onChange={(e) => setRegClassSection?.(e.target.value)}
          className={clsInp}
        >
          <option value="">-- শ্রেণি / সেকশন নির্বাচন করুন * --</option>
          {subList.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      )}
      {regClassSection && (
        <div className="rounded-xl border border-emerald-400/60 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-950">
          ✓ নির্বাচিত: {regClassSection}
        </div>
      )}
      <input
        type="tel"
        required
        value={regPhone}
        onChange={(e) => setRegPhone(e.target.value)}
        placeholder="মোবাইল নম্বর (01XXXXXXXXX) *"
        className={clsInp}
      />
      <input
        type="password"
        required
        minLength={6}
        value={regPassword}
        onChange={(e) => setRegPassword(e.target.value)}
        placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *"
        className={clsInp}
      />
      <button
        type="submit"
        disabled={loading}
        style={{
          background:
            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="group relative flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border-2 border-amber-400/80 font-semibold text-white shadow-lg transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.025] hover:border-amber-300 hover:shadow-[0_12px_28px_-4px_rgba(251,191,36,0.45)] hover:brightness-115 active:translate-y-0 active:scale-[0.98]"
      >
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-200/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-xs">
          <FcGoogle className="text-base" />
        </span>
        {loading ? "Registering..." : "Register Now"}
      </button>
      <div className="pt-1 text-center text-xs font-semibold text-slate-600">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="cursor-pointer font-extrabold text-indigo-800 underline underline-offset-2 transition-colors hover:text-fuchsia-700"
        >
          Login
        </button>
      </div>
    </form>
  );
}
