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
    ? result.submittedAt
        .toDate()
        .toLocaleDateString("bn-BD", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
    : new Date().toLocaleDateString("bn-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  const handleDownloadPNG = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1400;
    canvas.height = 990;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#fffdf7";
    ctx.fillRect(0, 0, 1400, 990);

    ctx.strokeStyle = "#090d3a";
    ctx.lineWidth = 18;
    ctx.strokeRect(36, 36, 1328, 918);

    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 5;
    ctx.strokeRect(58, 58, 1284, 874);

    ctx.fillStyle = "#090d3a";
    ctx.fillRect(58, 58, 1284, 135);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("মেধাপালস অনলাইন এক্সাম পোর্টাল", 700, 122);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("CERTIFICATE OF ACHIEVEMENT • সাফল্যের সনদপত্র", 700, 165);

    ctx.fillStyle = "#000080";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText("অভিনন্দন সনদপত্র", 700, 275);

    ctx.fillStyle = "#334155";
    ctx.font = "24px sans-serif";
    ctx.fillText("এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,", 700, 340);

    ctx.fillStyle = "#86198f";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText(candidateName, 700, 420);

    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(350, 442);
    ctx.lineTo(1050, 442);
    ctx.stroke();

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

    ctx.beginPath();
    ctx.arc(700, 765, 62, 0, Math.PI * 2);
    ctx.fillStyle = "#fef08a";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#ca8a04";
    ctx.stroke();

    ctx.fillStyle = "#090d3a";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("VERIFIED", 700, 760);
    ctx.fillStyle = "#059669";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("PASSED", 700, 785);

    ctx.textAlign = "left";
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(`তারিখ: ${examDate}`, 120, 825);
    ctx.fillText(`সনদ আইডি: ${certId}`, 120, 860);

    ctx.textAlign = "right";
    ctx.strokeStyle = "#090d3a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1030, 815);
    ctx.lineTo(1280, 815);
    ctx.stroke();

    ctx.fillStyle = "#090d3a";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("পরীক্ষা নিয়ন্ত্রক ও পরিচালক", 1280, 848);
    ctx.fillStyle = "#6d28d9";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("মেধাপালস", 1280, 876);

    const link = document.createElement("a");
    link.download = `Certificate_${candidateName.replace(/\s+/g, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-2 py-3">
      <div className="card bg-base-100 mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border-2 border-amber-400 shadow-2xl">
        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="flex items-center justify-between px-4 py-3 text-white"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">🎓</span>
            <h3 className="text-sm font-black sm:text-base">
              ডিজিটাল সাফল্যের সনদপত্র (Certificate Preview)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-xs btn-circle btn-ghost text-white"
          >
            ✕
          </button>
        </div>

        <div className="bg-amber-50/40 p-4 sm:p-6">
          <div
            ref={printRef}
            className="border-primary relative space-y-3 rounded-2xl border-4 bg-[#fffdf7] p-5 text-center shadow-lg outline-2 -outline-offset-8 outline-amber-400 sm:p-7"
          >
            <div className="bg-primary rounded-xl px-4 py-3 text-white">
              <h4 className="text-base font-black sm:text-xl">
                মেধাপালস অনলাইন এক্সাম পোর্টাল
              </h4>
              <p className="mt-0.5 text-[10px] font-bold tracking-widest text-amber-300 uppercase sm:text-xs">
                CERTIFICATE OF ACHIEVEMENT • সাফল্যের সনদপত্র
              </p>
            </div>

            <div className="space-y-1.5 pt-2">
              <h2 className="text-primary text-xl font-black sm:text-2xl">
                অভিনন্দন সনদপত্র
              </h2>
              <p className="text-base-content/75 text-xs font-semibold sm:text-sm">
                এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,
              </p>
              <div className="inline-block border-b-2 border-amber-400 px-6 pb-1">
                <span className="text-secondary text-xl font-black sm:text-3xl">
                  {candidateName}
                </span>
              </div>
            </div>

            <p className="text-base-content mx-auto max-w-xl text-xs leading-relaxed font-medium sm:text-sm">
              বিষয়: <strong className="text-primary">"{subjectName}"</strong> (
              {quizName}) পরীক্ষায় সফলভাবে অংশগ্রহণ করে মোট{" "}
              <strong>{total}</strong> নম্বরের মধ্যে{" "}
              <strong className="text-primary">
                {score} নম্বর ({percentage}%)
              </strong>{" "}
              এবং গ্রেড <strong className="text-emerald-700">{grade}</strong>{" "}
              অর্জন করে কৃতিত্বের সাথে উত্তীর্ণ হয়েছেন।
            </p>

            <div className="flex flex-col items-center justify-between gap-3 pt-4 text-xs sm:flex-row">
              <div className="text-base-content/80 space-y-0.5 text-left font-bold">
                <div>তারিখ: {examDate}</div>
                <div>সনদ আইডি: {certId}</div>
              </div>

              <div className="text-primary flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 border-amber-500 bg-amber-100 text-[10px] font-black shadow-md">
                <span>VERIFIED</span>
                <span className="text-emerald-700">PASSED</span>
              </div>

              <div className="text-right">
                <div className="border-primary text-primary border-t-2 pt-1 font-black">
                  পরীক্ষা নিয়ন্ত্রক ও পরিচালক
                </div>
                <div className="text-secondary text-[11px] font-bold">
                  মেধাপালস
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-base-300 bg-base-200/70 flex flex-wrap items-center justify-end gap-2.5 border-t px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-ghost rounded-xl font-bold"
          >
            বন্ধ করুন
          </button>
          <button
            type="button"
            onClick={handleDownloadPNG}
            className="btn btn-sm btn-primary rounded-xl font-black text-white shadow-md"
          >
            <span>⬇️</span>
            <span>সার্টিফিকেট ডাউনলোড করুন (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
