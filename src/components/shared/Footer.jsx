import { Link } from "react-router-dom";
import MedhaPulseLogo from "./MedhaPulseLogo";

export default function Footer() {
  const emailAddress = "hossainmubarak477@gmail.com";
  const emailSubject = "মেধাপালস পোর্টাল সংক্রান্ত তথ্য";
  const emailBody =
    "আসসালামু আলাইকুম,\n\nমেধাপালস পোর্টাল সম্পর্কে আমার কিছু প্রশ্ন/তথ্য জানার ছিল।";

  const gmailParams = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: emailAddress,
    su: emailSubject,
    body: emailBody,
  });
  const gmailWebUrl =
    ["https://mail", "google", "com"].join(".") +
    "/mail/?" +
    gmailParams.toString();

  const mailtoUrl =
    "mailto:" +
    emailAddress +
    "?subject=" +
    encodeURIComponent(emailSubject) +
    "&body=" +
    encodeURIComponent(emailBody);

  const whatsappParams = new URLSearchParams({
    phone: "8801302265408",
    text: "আসসালামু আলাইকুম, মেধাপালস পোর্টাল সম্পর্কে জানতে চাই।",
  });
  const whatsappUrl =
    ["https://api", "whatsapp", "com"].join(".") +
    "/send?" +
    whatsappParams.toString();

  return (
    <footer className="mt-auto w-full border-t-2 border-amber-400 bg-gradient-to-b from-[#000066] to-[#000044] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 text-left md:grid-cols-12">
          {/* ?. ??? ????: ????????? ??????? */}
          <div className="space-y-3 md:col-span-5">
            <div>
              <MedhaPulseLogo />
            </div>

            <p className="max-w-md text-xs leading-relaxed text-slate-300 sm:text-sm">
              শিক্ষার্থীদের মেধা যাচাই, অধ্যায়ভিত্তিক অনলাইন কুইজ অনুশীলন, পাঠ্যবই ও
              গাইড লাইব্রেরি এবং মানসম্মত লেকচার শিট PDF-এর মাধ্যমে স্মার্ট ও আধুনিক
              শিক্ষার একটি বিশ্বস্ত ডিজিটাল প্ল্যাটফর্ম।
            </p>

            <div className="mt-4 mb-2 flex items-center gap-1.5 border-b border-white/15 pb-1 text-left text-xs font-black tracking-wide text-amber-300">
              <span>⚡</span>
              <span>আমাদের সেবাসমূহ</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-left">
              <div className="border border-white/15 bg-white/5 px-2.5 py-2">
                <div className="text-xs font-black text-amber-300">
                  🎓 একাডেমিক
                </div>
                <div className="text-[11px] text-blue-100/80">
                  ষষ্ঠ থেকে দ্বাদশ ও ভর্তি
                </div>
              </div>
              <div className="border border-white/15 bg-white/5 px-2.5 py-2">
                <div className="text-xs font-black text-emerald-300">
                  💼 জব পোর্টাল
                </div>
                <div className="text-[11px] text-blue-100/80">
                  বিসিএস, ব্যাংক ও প্রাইমারি
                </div>
              </div>
              <div className="border border-white/15 bg-white/5 px-2.5 py-2">
                <div className="text-xs font-black text-orange-300">
                  🏅 সনদপত্র
                </div>
                <div className="text-[11px] text-blue-100/80">
                  তাৎক্ষণিক ডিজিটাল সনদ
                </div>
              </div>
              <div className="border border-white/15 bg-white/5 px-2.5 py-2">
                <div className="text-xs font-black text-sky-300">
                  🎬 ভিডিও ও PDF
                </div>
                <div className="text-[11px] text-blue-100/80">
                  অধ্যায়ভিত্তিক লেকচার
                </div>
              </div>
            </div>
          </div>

          {/* ?. ????? ????: ??????? ?????? ????? (hidden md:block), ???????? ?????? */}
          <div className="hidden space-y-3 md:col-span-3 md:block">
            <h3 className="text-sm font-extrabold text-amber-400 sm:text-base">
              গুরুত্বপূর্ণ পেজসমূহ
            </h3>
            <ul className="space-y-2 text-xs font-medium sm:text-sm">
              <li>
                <Link
                  to="/home"
                  className="inline-flex items-center gap-2 text-slate-200 transition hover:text-amber-300"
                >
                  <span className="text-xs text-amber-400">◆</span>
                  <span>বিষয়ভিত্তিক কুইজ ও PDF</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/books"
                  className="inline-flex items-center gap-2 text-slate-200 transition hover:text-amber-300"
                >
                  <span className="text-xs text-amber-400">◆</span>
                  <span>পাঠ্যবই ও গাইড লাইব্রেরি</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/results"
                  className="inline-flex items-center gap-2 text-slate-200 transition hover:text-amber-300"
                >
                  <span className="text-xs text-amber-400">◆</span>
                  <span>ফলাফল ও উত্তরপত্র</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 text-slate-200 transition hover:text-amber-300"
                >
                  <span className="text-xs text-amber-400">◆</span>
                  <span>শিক্ষার্থী প্রোফাইল</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-slate-200 transition hover:text-amber-300"
                >
                  <span className="text-xs text-amber-400">◆</span>
                  <span>লগইন / রেজিস্ট্রেশন</span>
                </Link>
              </li>
            </ul>

            <div className="mt-4 border-l-4 border-amber-400 bg-white/10 p-3 text-left">
              <div className="text-xs font-black text-amber-300">
                ⏰ অনলাইন সাপোর্ট ও পরীক্ষা
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-blue-100/90">
                সপ্তাহে ৭ দিন ২৪ ঘণ্টা অনলাইন মডেল টেস্ট ও কুইজ সক্রিয় থাকে। যেকোনো
                টেকনিক্যাল সহায়তার জন্য সকাল ৯টা থেকে রাত ১০টা পর্যন্ত মেসেজ করুন।
              </p>
            </div>
          </div>

          {/* ?. ??? ????: 3D ???????? ? ??????????? ?????-????????????? ????? */}
          <div className="relative space-y-4 overflow-hidden rounded-none border-t border-r-2 border-b-4 border-l border-amber-400/80 border-white/30 bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#064e3b] p-2 shadow-[0_20px_45px_-10px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.25)] sm:rounded-3xl sm:p-6 md:col-span-4">
            {/* ??????? ???? ? ???? (Blue-Violet-Emerald-Amber) 3D ???? ??????? */}
            <div className="absolute top-0 right-0 left-0 flex h-1.5">
              <div className="flex-1 bg-blue-500" />
              <div className="flex-1 bg-violet-500" />
              <div className="flex-1 bg-emerald-400" />
              <div className="flex-1 bg-amber-400" />
            </div>

            {/* 3D ????????????? ??????????? ???? ??? */}
            <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-violet-600/30 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-14 -left-10 h-40 w-40 rounded-full bg-emerald-500/25 blur-2xl" />

            <div className="relative z-10 space-y-3">
              {/* ??????? */}
              <div className="text-center sm:text-left">
                <h3 style={{ color: "#fde047", WebkitTextFillColor: "#fde047", textShadow: "0 2px 10px rgba(250, 204, 21, 0.35)" }} className="text-base font-black tracking-wide sm:text-lg">
                  যোগাযোগ ও সহায়তা
                </h3>
              </div>

              <p className="text-xs leading-relaxed text-slate-200/90">
                কুইজ, অ্যাকাউন্ট অনুমোদন বা স্টাডি ম্যাটেরিয়াল সংক্রান্ত যেকোনো তথ্যের
                জন্য নিচের বাটনে ক্লিক করে সরাসরি মেসেজ পাঠান।
              </p>

              <div className="space-y-2.5 pt-1 text-xs sm:text-sm">
                {/* 3D ????? ?????? ???? */}
                <div className="flex items-center gap-3 rounded-none border border-white/15 bg-white/[0.07] px-3 py-2 text-slate-100 backdrop-blur-md sm:rounded-xl">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-gradient-to-br from-violet-600 to-indigo-700 text-amber-300 shadow-md">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <span className="font-semibold">নরসিংদী, ঢাকা, বাংলাদেশ</span>
                </div>

                {/* 3D WhatsApp ? Gmail-Mail ???? ????? */}
                <div className="space-y-2.5 pt-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex w-full items-center justify-between gap-3 rounded-none border-t border-b-4 border-[#25D366] border-white bg-linear-to-r from-white via-emerald-50 to-green-100 px-4 py-3 shadow-[0_10px_25px_-5px_rgba(37,211,102,0.4)] transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-50 hover:to-green-200 active:translate-y-0.5 sm:rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      {/* ???????? WhatsApp ???? */}
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#25D366]/40 bg-emerald-500/15 shadow-xs transition-transform duration-300 group-hover:scale-110">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          className="h-7 w-7 shrink-0"
                        >
                          <path
                            fill="#25D366"
                            d="M24 4C12.972 4 4 12.972 4 24c0 3.63.978 7.032 2.681 9.969L4 44l10.326-2.633A19.89 19.89 0 0 0 24 44c11.028 0 20-8.972 20-20S35.028 4 24 4z"
                          />
                          <path
                            fill="#FFFFFF"
                            d="M34.614 31.119c-.442 1.244-2.186 2.278-3.575 2.578-.951.203-2.193.365-6.373-1.368-5.349-2.216-8.794-7.651-9.062-8.007-.258-.356-2.162-2.878-2.162-5.489 0-2.611 1.367-3.895 1.852-4.427.485-.532 1.058-.665 1.411-.665.353 0 .705.003 1.014.018.325.016.761-.124 1.191.908.442 1.063 1.501 3.666 1.633 3.932.132.266.22.576.044.932-.176.356-.265.576-.529.887-.265.31-.557.693-.794.93-.265.265-.541.552-.232 1.084.309.532 1.373 2.266 2.948 3.671 2.025 1.806 3.732 2.366 4.262 2.632.529.266.838.222 1.147-.133.309-.355 1.323-1.544 1.676-2.076.353-.532.705-.443 1.191-.266.485.177 3.088 1.457 3.617 1.723.529.266.882.399 1.014.621.132.222.132 1.286-.31 2.53z"
                          />
                        </svg>
                      </span>

                      {/* ???????? ???? ???? ???? */}
                      <div className="text-left">
                        <span style={{ color: "#064e3b", WebkitTextFillColor: "#064e3b" }} className="block text-xs leading-tight font-black tracking-wide sm:text-sm">
                          WhatsApp-এ সরাসরি কথা বলুন
                        </span>
                        <span style={{ color: "#047857", WebkitTextFillColor: "#047857" }} className="mt-0.5 block text-[10px] font-extrabold">
                          দ্রুত সহায়তা পেতে ক্লিক করুন
                        </span>
                      </div>
                    </div>

                    {/* ??????? Chevron Arrow SVG ???? */}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xs transition-transform group-hover:translate-x-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </span>
                  </a>

                  {/* 3D ???-???? ?????? Gmail ? Mail ????? ???? */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={gmailWebUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center justify-center gap-2 rounded-none border-t border-b-4 border-red-600 border-white bg-gradient-to-b from-white to-slate-100 px-3 py-2.5 text-xs font-extrabold text-slate-900 shadow-[0_6px_16px_rgba(220,38,38,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:to-rose-50 active:translate-y-0.5 sm:rounded-xl"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="h-4.5 w-4.5 shrink-0 transition-transform group-hover:scale-110"
                      >
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      <span style={{ color: "#b91c1c", WebkitTextFillColor: "#b91c1c" }} className="font-black">Gmail করুন</span>
                    </a>

                    <a
                      href={mailtoUrl}
                      className="group inline-flex items-center justify-center gap-2 rounded-none border-t border-b-4 border-amber-100 border-orange-800 bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 px-3 py-2.5 text-xs font-extrabold text-gray-950 shadow-[0_6px_16px_rgba(245,158,11,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:from-amber-200 hover:to-orange-400 active:translate-y-0.5 sm:rounded-xl"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                      <span>Mail অ্যাপ</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ????? ??????? ??? */}
        <div className="mt-5 flex flex-col items-center justify-between gap-1 border-t border-white/15 pt-4 pr-0 text-xs text-slate-400 sm:flex-row sm:pr-10">
          <p>© ২০২৬ মেধাপালস। সর্বস্বত্ব সংরক্ষিত।</p>
          <p className="font-medium text-amber-300/80">
            শিক্ষার্থীদের জন্য একটি স্মার্ট অনলাইন শিক্ষা প্ল্যাটফর্ম
          </p>
        </div>
      </div>
    </footer>
  );
}
