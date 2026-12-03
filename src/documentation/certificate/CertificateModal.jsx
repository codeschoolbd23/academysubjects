import { useRef } from "react";

function getGradeLabel(percentage) {
  if (percentage >= 80) return "A+ (অসাধারণ সাফল্য)";
  if (percentage >= 70) return "A (উত্তম সাফল্য)";
  if (percentage >= 60) return "A- (প্রশংসনীয়)";
  if (percentage >= 50) return "B (সন্তোষজনক)";
  return "C (উত্তীর্ণ)";
}

export default function CertificateModal({ result, studentName, onClose }) {
  const printRef = useRef(null);

  if (!result) return null;

  const score = Number(result.score) || 0;
  const total = Number(result.total) || 1;
  const percentage = Math.round((score / total) * 100);
  const grade = getGradeLabel(percentage);

  const candidateName =
    studentName || result.studentName || result.userName || "কৃতি শিক্ষার্থী";
  const subjectName = result.subjectTitle || "সাধারণ বিষয়";
  const quizName = result.quizTitle || "মডেল টেস্ট";
  const certId = `CERT-${String(result.id || "2026")
    .slice(0, 8)
    .toUpperCase()}`;

  const examDate = result.submittedAt?.toDate
    ? result.submittedAt.toDate().toLocaleDateString("bn-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : new Date().toLocaleDateString("bn-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  // HTML5 Canvas দিয়ে সরাসরি হাই-কোয়ালিটি PNG সার্টিফিকেট ডাউনলোড
  const handleDownloadPNG = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1400;
    canvas.height = 990;
    const ctx = canvas.getContext("2d");

    // ব্যাকগ্রাউন্ড
    ctx.fillStyle = "#fffdf7";
    ctx.fillRect(0, 0, 1400, 990);

    // বাইরের নেভি ব্লু ও গোল্ডেন বর্ডার
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 18;
    ctx.strokeRect(36, 36, 1328, 918);

    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 5;
    ctx.strokeRect(58, 58, 1284, 874);

    // উপরের ব্যানার
    ctx.fillStyle = "#000080";
    ctx.fillRect(58, 58, 1284, 135);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 40px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("মেধাপালস অনলাইন এক্সাম পোর্টাল", 700, 122);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("CERTIFICATE OF ACHIEVEMENT • সাফল্যের সনদপত্র", 700, 165);

    // মূল শিরোনাম
    ctx.fillStyle = "#dc2626";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText("অভিনন্দন সনদপত্র", 700, 275);

    ctx.fillStyle = "#334155";
    ctx.font = "24px sans-serif";
    ctx.fillText("এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,", 700, 340);

    // শিক্ষার্থীর নাম
    ctx.fillStyle = "#000080";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText(candidateName, 700, 420);

    // নামের নিচে গোল্ডেন আন্ডারলাইন
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(350, 442);
    ctx.lineTo(1050, 442);
    ctx.stroke();

    // পরীক্ষার বিবরণ
    ctx.fillStyle = "#1e293b";
    ctx.font = "26px sans-serif";
    ctx.fillText(
      `বিষয়: "${subjectName}" (${quizName}) পরীক্ষায় সফলভাবে অংশগ্রহণ করে`,
      700,
      510,
    );

    ctx.fillStyle = "#000080";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(
      `মোট ${total} নম্বরের মধ্যে ${score} নম্বর (${percentage}%) — গ্রেড: ${grade}`,
      700,
      568,
    );

    ctx.fillStyle = "#334155";
    ctx.font = "24px sans-serif";
    ctx.fillText(
      "অর্জন করে কৃতিত্বের সাথে উত্তীর্ণ হয়েছেন। আমরা তার উজ্জ্বল ভবিষ্যৎ কামনা করি।",
      700,
      625,
    );

    // গোল্ডেন সিল ব্যাজ
    ctx.beginPath();
    ctx.arc(700, 765, 62, 0, Math.PI * 2);
    ctx.fillStyle = "#facc15";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#dc2626";
    ctx.stroke();

    ctx.fillStyle = "#000080";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("VERIFIED", 700, 760);
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("PASSED", 700, 785);

    // বামপাশে তারিখ ও আইডি
    ctx.textAlign = "left";
    ctx.fillStyle = "#475569";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(`তারিখ: ${examDate}`, 120, 825);
    ctx.fillText(`সনদ আইডি: ${certId}`, 120, 860);

    // ডানপাশে স্বাক্ষর লাইন
    ctx.textAlign = "right";
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1030, 815);
    ctx.lineTo(1280, 815);
    ctx.stroke();

    ctx.fillStyle = "#000080";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("পরীক্ষা নিয়ন্ত্রক ও পরিচালক", 1280, 848);
    ctx.fillStyle = "#64748b";
    ctx.font = "18px sans-serif";
    ctx.fillText("মেধাপালস", 1280, 876);

    const link = document.createElement("a");
    link.download = `Certificate_${candidateName.replace(/\s+/g, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-xs sm:p-5">
      <div className="my-auto w-full max-w-3xl overflow-hidden border-2 border-[#000080] bg-white shadow-2xl">
        {/* মোডাল টপ বার */}
        <div className="flex items-center justify-between bg-[#000080] px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎓</span>
            <h3 className="text-sm font-black text-yellow-300 sm:text-base">
              ডিজিটাল সাফল্যের সনদপত্র (Certificate Preview)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2 text-sm font-black text-white hover:text-yellow-300"
          >
            ✕
          </button>
        </div>

        {/* সার্টিফিকেট প্রিভিউ কার্ড */}
        <div className="bg-slate-100 p-4 sm:p-6">
          <div
            ref={printRef}
            className="relative space-y-4 border-8 border-[#000080] bg-[#fffdf7] p-5 text-center shadow-lg outline-2 -outline-offset-12 outline-yellow-400 sm:p-8"
          >
            <div className="border-b-4 border-yellow-400 bg-[#000080] px-4 py-3 text-white">
              <h4 className="text-base font-black text-yellow-300 sm:text-xl">
                মেধাপালস অনলাইন এক্সাম পোর্টাল
              </h4>
              <p className="mt-0.5 text-[10px] font-bold tracking-widest text-blue-100 uppercase sm:text-xs">
                CERTIFICATE OF ACHIEVEMENT • সাফল্যের সনদপত্র
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <h2 className="text-xl font-black text-red-600 sm:text-2xl">
                অভিনন্দন সনদপত্র
              </h2>
              <p className="text-xs font-semibold text-slate-600 sm:text-sm">
                এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,
              </p>
              <div className="inline-block border-b-2 border-yellow-500 px-6 pb-1">
                <span className="text-xl font-black text-[#000080] sm:text-3xl">
                  {candidateName}
                </span>
              </div>
            </div>

            <p className="mx-auto max-w-xl text-xs leading-relaxed font-medium text-slate-700 sm:text-sm">
              বিষয়: <strong className="text-[#000080]">"{subjectName}"</strong>{" "}
              ({quizName}) পরীক্ষায় সফলভাবে অংশগ্রহণ করে মোট{" "}
              <strong>{total}</strong> নম্বরের মধ্যে{" "}
              <strong className="text-emerald-700">
                {score} নম্বর ({percentage}%)
              </strong>{" "}
              এবং গ্রেড <strong className="text-[#000080]">{grade}</strong> অর্জন
              করে কৃতিত্বের সাথে উত্তীর্ণ হয়েছেন।
            </p>

            {/* ফুটার সিল ও স্বাক্ষর */}
            <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-4 text-xs sm:flex-row">
              <div className="space-y-0.5 text-left font-bold text-slate-600">
                <div>তারিখ: {examDate}</div>
                <div className="text-[#000080]">সনদ আইডি: {certId}</div>
              </div>

              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-3 border-red-600 bg-yellow-400 text-[10px] font-black text-[#000080] shadow-md">
                <span>VERIFIED</span>
                <span className="text-red-600">PASSED</span>
              </div>

              <div className="text-right">
                <div className="border-t-2 border-[#000080] pt-1 font-black text-[#000080]">
                  পরীক্ষা নিয়ন্ত্রক ও পরিচালক
                </div>
                <div className="text-[11px] font-bold text-slate-500">
                  মেধাপালস
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* নিচের অ্যাকশন বাটন */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
          >
            বন্ধ করুন
          </button>

          <button
            type="button"
            onClick={handleDownloadPNG}
            className="flex items-center gap-2 border-b-2 border-yellow-400 bg-linear-to-r from-[#000080] to-indigo-900 px-5 py-2.5 text-xs font-black text-yellow-300 shadow-md transition hover:from-red-600 hover:to-red-700 hover:text-white sm:text-sm"
          >
            <span>⬇️</span>
            <span>সার্টিফিকেট ডাউনলোড করুন (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
