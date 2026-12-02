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
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 z-50 overflow-y-auto">
      <div className="bg-white max-w-3xl w-full border-2 border-[#000080] shadow-2xl overflow-hidden my-auto">
        {/* মোডাল টপ বার */}
        <div className="bg-[#000080] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎓</span>
            <h3 className="text-sm sm:text-base font-black text-yellow-300">
              ডিজিটাল সাফল্যের সনদপত্র (Certificate Preview)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white hover:text-yellow-300 font-black text-sm px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* সার্টিফিকেট প্রিভিউ কার্ড */}
        <div className="p-4 sm:p-6 bg-slate-100">
          <div
            ref={printRef}
            className="bg-[#fffdf7] border-8 border-[#000080] outline-2 outline-yellow-400 -outline-offset-12 p-5 sm:p-8 text-center shadow-lg space-y-4 relative"
          >
            <div className="bg-[#000080] text-white py-3 px-4 border-b-4 border-yellow-400">
              <h4 className="text-base sm:text-xl font-black text-yellow-300">
                মেধাপালস অনলাইন এক্সাম পোর্টাল
              </h4>
              <p className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-blue-100 mt-0.5">
                CERTIFICATE OF ACHIEVEMENT • সাফল্যের সনদপত্র
              </p>
            </div>

            <div className="pt-2 space-y-2">
              <h2 className="text-xl sm:text-2xl font-black text-red-600">
                অভিনন্দন সনদপত্র
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-600">
                এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,
              </p>
              <div className="inline-block border-b-2 border-yellow-500 px-6 pb-1">
                <span className="text-xl sm:text-3xl font-black text-[#000080]">
                  {candidateName}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm font-medium text-slate-700 max-w-xl mx-auto leading-relaxed">
              বিষয়: <strong className="text-[#000080]">"{subjectName}"</strong>{" "}
              ({quizName}) পরীক্ষায় সফলভাবে অংশগ্রহণ করে মোট{" "}
              <strong>{total}</strong> নম্বরের মধ্যে{" "}
              <strong className="text-emerald-700">
                {score} নম্বর ({percentage}%)
              </strong>{" "}
              এবং গ্রেড <strong className="text-[#000080]">{grade}</strong>{" "}
              অর্জন করে কৃতিত্বের সাথে উত্তীর্ণ হয়েছেন।
            </p>

            {/* ফুটার সিল ও স্বাক্ষর */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 text-xs">
              <div className="text-left space-y-0.5 font-bold text-slate-600">
                <div>তারিখ: {examDate}</div>
                <div className="text-[#000080]">সনদ আইডি: {certId}</div>
              </div>

              <div className="w-16 h-16 rounded-full bg-yellow-400 border-3 border-red-600 text-[#000080] flex flex-col items-center justify-center font-black text-[10px] shadow-md shrink-0">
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
        <div className="bg-white px-5 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            বন্ধ করুন
          </button>

          <button
            type="button"
            onClick={handleDownloadPNG}
            className="px-5 py-2.5 bg-linear-to-r from-[#000080] to-indigo-900 hover:from-red-600 hover:to-red-700 text-yellow-300 hover:text-white border-b-2 border-yellow-400 text-xs sm:text-sm font-black shadow-md cursor-pointer transition flex items-center gap-2"
          >
            <span>⬇️</span>
            <span>সার্টিফিকেট ডাউনলোড করুন (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
