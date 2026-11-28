import { Link } from "react-router-dom";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full relative bg-gradient-to-b from-[#000066] via-[#00004d] to-[#000033] text-slate-300 border-t border-amber-400/30 font-sans overflow-hidden">
      {/* ওপরের প্রিমিয়াম গোল্ডেন হাইলাইট লাইন */}
      <div className="w-full h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-80" />

      {/* ব্যাকগ্রাউন্ড ডেকোরেটিভ গ্লো ইফেক্ট */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#16697a]/20 blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-6 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* কলাম ১: ব্র্যান্ড পরিচিতি (৫ কলাম) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-white tracking-wide leading-tight">
                  একাডেমিক-সমাধান
                </h2>
                <p className="text-[11px] uppercase tracking-[0.2em] text-amber-400 font-semibold">
                  Premium Online Learning Portal
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-300/90 leading-relaxed max-w-md">
              শিক্ষার্থীদের মেধা যাচাই, অধ্যায়ভিত্তিক অনলাইন কুইজ অনুশীলন এবং
              মানসম্মত লেকচার শিট PDF-এর মাধ্যমে স্মার্ট ও আধুনিক শিক্ষার একটি
              বিশ্বস্ত ডিজিটাল প্ল্যাটফর্ম।
            </p>

            {/* সোশ্যাল মিডিয়া প্রিমিয়াম বাটনসমূহ */}
            <div className="flex items-center gap-3 pt-2">
              {[
                { label: "Facebook", icon: "f", href: "#" },
                { label: "YouTube", icon: "▶", href: "#" },
                { label: "Telegram", icon: "✈", href: "#" },
                { label: "Website", icon: "🌐", href: "#" },
              ].map((social, idx) => (
                <a
                  key={idx}
                  href={social.href}
                  aria-label={social.label}
                  className="w-9 h-9 rounded-xl bg-white/5 hover:bg-gradient-to-r hover:from-amber-400 hover:to-orange-500 text-slate-200 hover:text-gray-950 border border-white/10 hover:border-amber-400 flex items-center justify-center text-sm font-bold transition-all duration-300 shadow-sm"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* কলাম ২: দ্রুত লিংকসমূহ (৩ কলাম) */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
              গুরুত্বপূর্ণ লিংক
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/quiz"
                  className="hover:text-amber-300 transition flex items-center gap-2"
                >
                  <span className="text-amber-400 text-xs">◆</span>
                  <span>বিষয়ভিত্তিক কুইজ</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/student/profile"
                  className="hover:text-amber-300 transition flex items-center gap-2"
                >
                  <span className="text-amber-400 text-xs">◆</span>
                  <span>শিক্ষার্থী প্রোফাইল</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/quiz"
                  className="hover:text-amber-300 transition flex items-center gap-2"
                >
                  <span className="text-amber-400 text-xs">◆</span>
                  <span>লেকচার শিট ও PDF</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="hover:text-amber-300 transition flex items-center gap-2"
                >
                  <span className="text-amber-400 text-xs">◆</span>
                  <span>লগইন / রেজিস্ট্রেশন</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* কলাম ৩: যোগাযোগ ও সাপোর্ট কার্ড (৪ কলাম) */}
          <div className="lg:col-span-4">
            <div className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                যোগাযোগ ও সহায়তা
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                কুইজ, অ্যাকাউন্ট বা স্টাডি ম্যাটেরিয়াল সংক্রান্ত যেকোনো তথ্যের
                জন্য আমাদের সাথে যোগাযোগ করুন।
              </p>

              <div className="space-y-2 text-xs text-slate-200 pt-1">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-amber-400/15 text-amber-300 flex items-center justify-center">
                    📍
                  </span>
                  <span>নরসিংদী, ঢাকা, বাংলাদেশ</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-amber-400/15 text-amber-300 flex items-center justify-center">
                    ✉️
                  </span>
                  <span>support@academysolution.edu.bd</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-amber-400/15 text-amber-300 flex items-center justify-center">
                    📞
                  </span>
                  <span>+880 01302265408</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* নিচের কপিরাইট বার */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {currentYear}{" "}
            <span className="text-white font-semibold">একাডেমিক-সমাধান</span>।
            সর্বস্বত্ব সংরক্ষিত।
          </p>

          <div className="flex items-center gap-5">
            <span className="hover:text-amber-300 cursor-pointer transition">
              গোপনীয়তা নীতি (Privacy)
            </span>
            <span className="hover:text-amber-300 cursor-pointer transition">
              শর্তাবলি (Terms)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
