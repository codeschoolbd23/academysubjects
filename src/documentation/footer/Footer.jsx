import { Link } from "react-router-dom";

export default function Footer() {
  const emailAddress = "hossainmubarak477@gmail.com";
  const emailSubject = "একাডেমিক-সমাধান পোর্টাল সংক্রান্ত তথ্য";
  const emailBody =
    "আসসালামু আলাইকুম,\n\nএকাডেমিক-সমাধান পোর্টাল সম্পর্কে আমার কিছু প্রশ্ন/তথ্য জানার ছিল।";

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
    text: "আসসালামু আলাইকুম, একাডেমিক-সমাধান পোর্টাল সম্পর্কে জানতে চাই।",
  });
  const whatsappUrl =
    ["https://api", "whatsapp", "com"].join(".") +
    "/send?" +
    whatsappParams.toString();

  return (
    <footer className="w-full bg-gradient-to-b from-[#000066] to-[#000044] text-slate-200 border-t-2 border-amber-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-left">
          {/* ১. বাম কলাম: ব্র্যান্ড পরিচিতি */}
          <div className="md:col-span-5 space-y-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-wide">
                একাডেমিক-সমাধান
              </h2>
              <p className="text-[11px] font-bold text-amber-400 uppercase tracking-[0.2em] mt-0.5">
                PREMIUM ONLINE LEARNING PORTAL
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
              শিক্ষার্থীদের মেধা যাচাই, অধ্যায়ভিত্তিক অনলাইন কুইজ অনুশীলন,
              পাঠ্যবই ও গাইড লাইব্রেরি এবং মানসম্মত লেকচার শিট PDF-এর মাধ্যমে
              স্মার্ট ও আধুনিক শিক্ষার একটি বিশ্বস্ত ডিজিটাল প্ল্যাটফর্ম।
            </p>
          </div>
          {/* ২. মাঝের কলাম: মোবাইলে লুকানো থাকবে (hidden md:block), ডেস্কটপে দেখাবে */}
          <div className="hidden md:block md:col-span-3 space-y-3">
            <h3 className="text-sm sm:text-base font-extrabold text-amber-400">
              গুরুত্বপূর্ণ পেজসমূহ
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm font-medium">
              <li>
                <Link
                  to="/quiz"
                  className="inline-flex items-center gap-2 text-slate-200 hover:text-amber-300 transition"
                >
                  <span className="text-amber-400 text-xs">◆</span>
                  <span>বিষয়ভিত্তিক কুইজ ও PDF</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/student/books"
                  className="inline-flex items-center gap-2 text-slate-200 hover:text-amber-300 transition"
                >
                  <span className="text-amber-400 text-xs">◆</span>
                  <span>পাঠ্যবই ও গাইড লাইব্রেরি</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/student/results"
                  className="inline-flex items-center gap-2 text-slate-200 hover:text-amber-300 transition"
                >
                  <span className="text-amber-400 text-xs">◆</span>
                  <span>ফলাফল ও উত্তরপত্র</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/student/profile"
                  className="inline-flex items-center gap-2 text-slate-200 hover:text-amber-300 transition"
                >
                  <span className="text-amber-400 text-xs">◆</span>
                  <span>শিক্ষার্থী প্রোফাইল</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-slate-200 hover:text-amber-300 transition"
                >
                  <span className="text-amber-400 text-xs">◆</span>
                  <span>লগইন / রেজিস্ট্রেশন</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* ৩. ডান কলাম: স্মার্ট SVG আইকনসহ যোগাযোগ ও সহায়তা */}
          {/* ৩. ডান কলাম: 3D ডাইমেনশন ও মাল্টিকালার গ্লাস-গ্র্যাডিয়েন্ট কার্ড */}
          <div className="relative overflow-hidden md:col-span-4 rounded-none sm:rounded-3xl p-2 sm:p-6 bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#064e3b] border-t border-l border-white/30 border-b-4 border-r-2 border-amber-400/80 shadow-[0_20px_45px_-10px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.25)] space-y-4">
            {/* কার্ডের ওপরে ৪ রঙের (Blue-Violet-Emerald-Amber) 3D গ্লো স্ট্রিপ */}
            <div className="absolute top-0 left-0 right-0 h-1.5 flex">
              <div className="flex-1 bg-blue-500" />
              <div className="flex-1 bg-violet-500" />
              <div className="flex-1 bg-emerald-400" />
              <div className="flex-1 bg-amber-400" />
            </div>

            {/* 3D ব্যাকগ্রাউন্ড মাল্টিকালার আলোর আভা */}
            <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-violet-600/30 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-14 -left-10 w-40 h-40 rounded-full bg-emerald-500/25 blur-2xl" />

            <div className="relative z-10 space-y-3">
              {/* শিরোনাম */}
              <div className="text-center sm:text-left">
                <h3 className="text-base sm:text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-orange-300 drop-shadow-xs">
                  যোগাযোগ ও সহায়তা
                </h3>
              </div>

              <p className="text-xs text-slate-200/90 leading-relaxed">
                কুইজ, অ্যাকাউন্ট অনুমোদন বা স্টাডি ম্যাটেরিয়াল সংক্রান্ত যেকোনো
                তথ্যের জন্য নিচের বাটনে ক্লিক করে সরাসরি মেসেজ পাঠান।
              </p>

              <div className="space-y-2.5 pt-1 text-xs sm:text-sm">
                {/* 3D গ্লাস লোকেশন বক্স */}
                <div className="flex items-center gap-3 bg-white/[0.07] backdrop-blur-md border border-white/15 px-3 py-2 rounded-none sm:rounded-xl text-slate-100">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-700 text-amber-300 flex items-center justify-center shrink-0 shadow-md border border-white/20">
                    <svg
                      xmlns="http://w3.org"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <span className="font-semibold">নরসিংদী, ঢাকা, বাংলাদেশ</span>
                </div>

                {/* 3D গ্লাস ইমেইল ঠিকানা বক্স */}
                <a
                  href={mailtoUrl}
                  className="group flex items-center gap-3 bg-white/[0.07] hover:bg-white/[0.14] backdrop-blur-md border border-white/15 hover:border-amber-300/50 px-3 py-2 rounded-none sm:rounded-xl text-slate-100 hover:text-amber-300 transition-all break-all"
                >
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 shadow-md border border-white/25 group-hover:scale-105 transition-transform">
                    <svg
                      xmlns="http://w3.org"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <span className="font-semibold">{emailAddress}</span>
                </a>
                {/* 3D WhatsApp ও Gmail-Mail বাটন গ্রুপ */}
                <div className="pt-2 space-y-2.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group w-full flex items-center justify-between gap-3 bg-gradient-to-r from-white via-emerald-50 to-green-100 hover:from-emerald-50 hover:to-green-200 px-4 py-3 rounded-none sm:rounded-xl border-t border-white border-b-4 border-[#25D366] shadow-[0_10px_25px_-5px_rgba(37,211,102,0.4)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5"
                  >
                    <div className="flex items-center gap-3">
                      {/* অফিশিয়াল WhatsApp লোগো */}
                      <span className="w-11 h-11 rounded-full bg-emerald-500/15 border border-[#25D366]/40 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 transition-transform duration-300">
                        <svg
                          xmlns="http://w3.org"
                          viewBox="0 0 48 48"
                          className="w-7 h-7 shrink-0"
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

                      {/* অফিশিয়াল সবুজ রঙের লেখা */}
                      <div className="text-left">
                        <span className="block text-xs sm:text-sm font-black text-[#075E54] tracking-wide leading-tight">
                          WhatsApp-এ সরাসরি কথা বলুন
                        </span>
                        <span className="block text-[10px] text-[#128C7E] font-bold mt-0.5">
                          দ্রুত সহায়তা পেতে ক্লিক করুন
                        </span>
                      </div>
                    </div>

                    {/* তীর চিহ্নের বদলে স্মার্ট Chevron Arrow SVG আইকন */}
                    <span className="w-7 h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:translate-x-1 transition-transform">
                      <svg
                        xmlns="http://w3.org"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </span>
                  </a>

                  {/* 3D পুশ-বাটন স্টাইল Gmail ও Mail অ্যাপ বাটন */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={gmailWebUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center justify-center gap-2 bg-gradient-to-b from-white to-slate-100 hover:to-rose-50 text-slate-900 font-extrabold text-xs px-3 py-2.5 rounded-none sm:rounded-xl border-t border-white border-b-4 border-red-600 shadow-[0_6px_16px_rgba(220,38,38,0.28)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5"
                    >
                      <svg
                        xmlns="http://w3.org"
                        viewBox="0 0 24 24"
                        className="w-4.5 h-4.5 shrink-0 group-hover:scale-110 transition-transform"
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
                      <span className="text-red-700">Gmail করুন</span>
                    </a>

                    <a
                      href={mailtoUrl}
                      className="group inline-flex items-center justify-center gap-2 bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-gray-950 font-extrabold text-xs px-3 py-2.5 rounded-none sm:rounded-xl border-t border-amber-100 border-b-4 border-orange-800 shadow-[0_6px_16px_rgba(245,158,11,0.3)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5"
                    >
                      <svg
                        xmlns="http://w3.org"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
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

        {/* নিচের কপিরাইট বার */}
        <div className="mt-5 pt-4 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-1 text-xs text-slate-400 pr-0 sm:pr-10">
          <p>© ২০২৬ একাডেমিক-সমাধান। সর্বস্বত্ব সংরক্ষিত।</p>
          <p className="text-amber-300/80 font-medium">
            শিক্ষার্থীদের জন্য একটি স্মার্ট অনলাইন শিক্ষা প্ল্যাটফর্ম
          </p>
        </div>
      </div>
    </footer>
  );
}
