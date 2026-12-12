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
    ctx.fillStyle = "";
    ctx.fillRect(0, 0, 1400, 990);

    // বাইরের নেভি ব্লু ও গোল্ডেন বর্ডার
    ctx.strokeStyle = "";
    ctx.lineWidth = 18;
    ctx.strokeRect(36, 36, 1328, 918);

    ctx.strokeStyle = "";
    ctx.lineWidth = 5;
    ctx.strokeRect(58, 58, 1284, 874);

    // উপরের ব্যানার
    ctx.fillStyle = "";
    ctx.fillRect(58, 58, 1284, 135);

    ctx.fillStyle = "";
    ctx.font = "bold 40px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("মেধাপালস অনলাইন এক্সাম পোর্টাল", 700, 122);

    ctx.fillStyle = "";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("CERTIFICATE OF ACHIEVEMENT • সাফল্যের সনদপত্র", 700, 165);

    // মূল শিরোনাম
    ctx.fillStyle = "";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText("অভিনন্দন সনদপত্র", 700, 275);

    ctx.fillStyle = "";
    ctx.font = "24px sans-serif";
    ctx.fillText("এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,", 700, 340);

    // শিক্ষার্থীর নাম
    ctx.fillStyle = "";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText(candidateName, 700, 420);

    // নামের নিচে গোল্ডেন আন্ডারলাইন
    ctx.strokeStyle = "";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(350, 442);
    ctx.lineTo(1050, 442);
    ctx.stroke();

    // পরীক্ষার বিবরণ
    ctx.fillStyle = "";
    ctx.font = "26px sans-serif";
    ctx.fillText(
      `বিষয়: "${subjectName}" (${quizName}) পরীক্ষায় সফলভাবে অংশগ্রহণ করে`,
      700,
      510,
    );

    ctx.fillStyle = "";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(
      `মোট ${total} নম্বরের মধ্যে ${score} নম্বর (${percentage}%) — গ্রেড: ${grade}`,
      700,
      568,
    );

    ctx.fillStyle = "";
    ctx.font = "24px sans-serif";
    ctx.fillText(
      "অর্জন করে কৃতিত্বের সাথে উত্তীর্ণ হয়েছেন। আমরা তার উজ্জ্বল ভবিষ্যৎ কামনা করি।",
      700,
      625,
    );

    // গোল্ডেন সিল ব্যাজ
    ctx.beginPath();
    ctx.arc(700, 765, 62, 0, Math.PI * 2);
    ctx.fillStyle = "";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "";
    ctx.stroke();

    ctx.fillStyle = "";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("VERIFIED", 700, 760);
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("PASSED", 700, 785);

    // বামপাশে তারিখ ও আইডি
    ctx.textAlign = "left";
    ctx.fillStyle = "";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(`তারিখ: ${examDate}`, 120, 825);
    ctx.fillText(`সনদ আইডি: ${certId}`, 120, 860);

    // ডানপাশে স্বাক্ষর লাইন
    ctx.textAlign = "right";
    ctx.strokeStyle = "";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1030, 815);
    ctx.lineTo(1280, 815);
    ctx.stroke();

    ctx.fillStyle = "";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("পরীক্ষা নিয়ন্ত্রক ও পরিচালক", 1280, 848);
    ctx.fillStyle = "";
    ctx.font = "18px sans-serif";
    ctx.fillText("মেধাপালস", 1280, 876);

    const link = document.createElement("a");
    link.download = `Certificate_${candidateName.replace(/\s+/g, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  return (
    <div className="w-full max-w-4xl mx-auto px-2 py-3 bg-transparent">
      <div className="my-auto w-full max-w-3xl overflow-hidden border-2  shadow-2xl bg-transparent">
        {/* মোডাল টপ বার */}
        <div className="flex items-center justify-between  px-2 py-1.5  bg-transparent">
          <div className="flex items-center gap-2 bg-transparent">
            <span className="text-lg">🎓</span>
            <h3 className="text-sm font-black  sm:text-base">
              ডিজিটাল সাফল্যের সনদপত্র (Certificate Preview)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2 font-black transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            ✕
          </button>
        </div>

        {/* সার্টিফিকেট প্রিভিউ কার্ড */}
        <div className="p-2 sm:p-2.5 bg-transparent">
          <div
            ref={printRef}
            className="relative space-y-1.5 border-8   p-2 text-center shadow-lg outline-2 -outline-offset-12  sm:p-2.5 bg-transparent"
          >
            <div className=" px-2 py-1.5  bg-transparent">
              <h4 className="text-base font-black  sm:text-xl">
                মেধাপালস অনলাইন এক্সাম পোর্টাল
              </h4>
              <p className="mt-0.5 text-[10px] font-bold tracking-widest  uppercase sm:text-xs">
                CERTIFICATE OF ACHIEVEMENT • সাফল্যের সনদপত্র
              </p>
            </div>

            <div className="space-y-2 pt-2 bg-transparent">
              <h2 className="text-xl font-black  sm:text-2xl">
                অভিনন্দন সনদপত্র
              </h2>
              <p className="text-xs font-semibold  sm:text-sm">
                এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,
              </p>
              <div className="inline-block px-2.5 pb-1 bg-transparent">
                <span className="text-xl font-black  sm:text-3xl">
                  {candidateName}
                </span>
              </div>
            </div>

            <p className="mx-auto max-w-xl text-xs leading-relaxed font-medium  sm:text-sm">
              বিষয়: <strong className="">"{subjectName}"</strong>{" "}
              ({quizName}) পরীক্ষায় সফলভাবে অংশগ্রহণ করে মোট{" "}
              <strong>{total}</strong> নম্বরের মধ্যে{" "}
              <strong className="">
                {score} নম্বর ({percentage}%)
              </strong>{" "}
              এবং গ্রেড <strong className="">{grade}</strong> অর্জন
              করে কৃতিত্বের সাথে উত্তীর্ণ হয়েছেন।
            </p>

            {/* ফুটার সিল ও স্বাক্ষর */}
            <div className="flex flex-col items-center justify-between gap-1.5 pt-4 text-xs sm:flex-row bg-transparent">
              <div className="space-y-0.5 text-left font-bold  bg-transparent">
                <div>তারিখ: {examDate}</div>
                <div className=" bg-transparent">সনদ আইডি: {certId}</div>
              </div>

              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-3   text-[10px] font-black  shadow-md bg-transparent">
                <span>VERIFIED</span>
                <span className="">PASSED</span>
              </div>

              <div className="text-right bg-transparent">
                <div className="-2  pt-1 font-black  bg-transparent">
                  পরীক্ষা নিয়ন্ত্রক ও পরিচালক
                </div>
                <div className="text-[11px] font-bold  bg-transparent">
                  মেধাপালস
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* নিচের অ্যাকশন বাটন */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 px-2.5 py-2 bg-transparent">
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-2 font-bold transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            বন্ধ করুন
          </button>

          <button
            type="button"
            onClick={handleDownloadPNG}
            className="flex items-center gap-2 bg-linear- ] px-2.5 py-2.5 font-black transition sm: transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            <span>⬇️</span>
            <span>সার্টিফিকেট ডাউনলোড করুন (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
