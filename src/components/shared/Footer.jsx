import { Link } from "react-router-dom";
import MedhaPulseLogo from "./MedhaPulseLogo";

export default function Footer() {
  const email = "hossainmubarak477@gmail.com";
  const sub = "মেধাপালস পোর্টাল সংক্রান্ত তথ্য";
  const gmailUrl =
    "https://mail.google.com/mail/?view=cm&fs=1&to=" +
    email +
    "&su=" +
    encodeURIComponent(sub);
  const mailtoUrl = "mailto:" + email + "?subject=" + encodeURIComponent(sub);
  const waUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent("আসসালামু আলাইকুম, মেধাপালস পোর্টাল সম্পর্কে জানতে চাই।");

  return (
    <footer className="mt-auto w-full border-t-2 border-amber-400 bg-gradient-to-b from-[#000066] to-[#000044] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 text-left md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <MedhaPulseLogo />
            <p className="max-w-md text-xs leading-relaxed text-slate-300 sm:text-sm">
              শিক্ষার্থীদের মেধা যাচাই, অধ্যায়ভিত্তিক অনলাইন কুইজ, পাঠ্যবই ও PDF
              লেকচার শিটের একটি স্মার্ট ডিজিটাল প্ল্যাটফর্ম।
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2">
                <div className="text-xs font-black text-amber-300">
                  🎓 একাডেমিক
                </div>
                <div className="text-[11px] text-blue-100/80">
                  ষষ্ঠ থেকে দ্বাদশ ও ভর্তি
                </div>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2">
                <div className="text-xs font-black text-emerald-300">
                  💼 জব পোর্টাল
                </div>
                <div className="text-[11px] text-blue-100/80">
                  বিসিএস, ব্যাংক ও প্রাইমারি
                </div>
              </div>
            </div>
          </div>

          <div className="hidden space-y-2 md:col-span-3 md:block">
            <h3 className="text-sm font-extrabold text-amber-400">
              গুরুত্বপূর্ণ পেজসমূহ
            </h3>
            <ul className="space-y-1.5 text-xs font-semibold">
              <li>
                <Link to="/home" className="hover:text-amber-300">
                  ◆ বিষয়ভিত্তিক কুইজ ও PDF
                </Link>
              </li>
              <li>
                <Link to="/books" className="hover:text-amber-300">
                  ◆ পাঠ্যবই ও গাইড লাইব্রেরি
                </Link>
              </li>
              <li>
                <Link to="/results" className="hover:text-amber-300">
                  ◆ ফলাফল ও উত্তরপত্র
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-amber-300">
                  ◆ শিক্ষার্থী প্রোফাইল
                </Link>
              </li>
            </ul>
          </div>

          <div className="card relative overflow-hidden rounded-3xl border border-amber-400/70 bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#064e3b] p-5 shadow-2xl md:col-span-4">
            <h3 className="text-base font-black text-amber-300">
              যোগাযোগ ও সহায়তা
            </h3>
            <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-white">
              <span>📍</span>
              <span>নরসিংদী, ঢাকা, বাংলাদেশ</span>
            </div>
            <div className="mt-3 space-y-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm h-11 w-full justify-between rounded-xl border-[#25D366] bg-white px-3 text-emerald-950 hover:bg-emerald-50"
              >
                <span className="flex items-center gap-2 text-xs font-black">
                  <svg
                    xmlns="http://w3.org"
                    viewBox="0 0 48 48"
                    className="h-6 w-6"
                  >
                    <path
                      fill="#25D366"
                      d="M24 4C12.972 4 4 12.972 4 24c0 3.63.978 7.032 2.681 9.969L4 44l10.326-2.633A19.89 19.89 0 0 0 24 44c11.028 0 20-8.972 20-20S35.028 4 24 4z"
                    />
                    <path
                      fill="#FFF"
                      d="M34.614 31.119c-.442 1.244-2.186 2.278-3.575 2.578-.951.203-2.193.365-6.373-1.368-5.349-2.216-8.794-7.651-9.062-8.007-.258-.356-2.162-2.878-2.162-5.489 0-2.611 1.367-3.895 1.852-4.427.485-.532 1.058-.665 1.411-.665.353 0 .705.003 1.014.018.325.016.761-.124 1.191.908.442 1.063 1.501 3.666 1.633 3.932.132.266.22.576.044.932-.176.356-.265.576-.529.887-.265.31-.557.693-.794.93-.265.265-.541.552-.232 1.084.309.532 1.373 2.266 2.948 3.671 2.025 1.806 3.732 2.366 4.262 2.632.529.266.838.222 1.147-.133.309-.355 1.323-1.544 1.676-2.076.353-.532.705-.443 1.191-.266.485.177 3.088 1.457 3.617 1.723.529.266.882.399 1.014.621.132.222.132 1.286-.31 2.53z"
                    />
                  </svg>
                  <span>WhatsApp-এ কথা বলুন</span>
                </span>
                <span className="badge badge-success badge-xs text-white">
                  →
                </span>
              </a>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={gmailUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm rounded-xl border-red-500 bg-white text-xs font-black text-red-700 hover:bg-rose-50"
                >
                  Gmail করুন
                </a>
                <a
                  href={mailtoUrl}
                  className="btn btn-sm btn-warning text-neutral rounded-xl text-xs font-black"
                >
                  Mail অ্যাপ
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-col items-center justify-between gap-1 border-t border-white/15 pt-4 text-xs text-slate-400 sm:flex-row">
          <p>© ২০২৬ মেধাপালস। সর্বস্বত্ব সংরক্ষিত।</p>
          <p className="font-medium text-amber-300/80">
            শিক্ষার্থীদের জন্য একটি স্মার্ট অনলাইন শিক্ষা প্ল্যাটফর্ম
          </p>
        </div>
      </div>
    </footer>
  );
}
