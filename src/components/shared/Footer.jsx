import { Link } from "react-router-dom";
import MedhaPulseLogo from "./MedhaPulseLogo";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* ?? ????: ????????? ? ???? ????? */}
          <div className="space-y-3.5 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <MedhaPulseLogo size="sm" />
            </div>
            <p className="max-w-md text-xs leading-relaxed opacity-85 sm:text-sm">
              শিক্ষার্থীদের মেধা যাচাই, অনলাইন কুইজ অনুশীলন, পাঠ্যবই ও গাইড লাইব্রেরি এবং লেকচার শিট PDF-এর মাধ্যমে স্মার্ট শিক্ষার একটি বিশ্বস্ত ডিজিটাল প্ল্যাটফর্ম।
            </p>
            <div className="grid max-w-md grid-cols-2 gap-2 pt-1">
              <Link to="/quiz" className="footer-card block px-3 py-2">
                <div className="text-xs font-extrabold">একাডেমিক</div>
                <div className="text-[11px] opacity-75">১ম থেকে দ্বাদশ ও ভর্তি</div>
              </Link>
              <Link to="/admission/portal" className="footer-card block px-3 py-2">
                <div className="text-xs font-extrabold">ভর্তি পোর্টাল</div>
                <div className="text-[11px] opacity-75">বিশ্ববিদ্যালয়, মেডিকেল ও ইঞ্জিনিয়ারিং</div>
              </Link>
              <Link to="/results" className="footer-card block px-3 py-2">
                <div className="text-xs font-extrabold">সনদপত্র</div>
                <div className="text-[11px] opacity-75">তাৎক্ষণিক ডিজিটাল সনদ</div>
              </Link>
              <Link to="/videos" className="footer-card block px-3 py-2">
                <div className="text-xs font-extrabold">ভিডিও ও PDF</div>
                <div className="text-[11px] opacity-75">স্মার্ট লেকচার শিট</div>
              </Link>
            </div>
          </div>

          {/* ?? ????: ???????????? ??????? */}
          <div className="space-y-3 md:col-span-3">
            <div className="text-xs font-black uppercase tracking-wider opacity-90">
              গুরুত্বপূর্ণ পেজসমূহ
            </div>
            <ul className="space-y-2 text-xs font-semibold">
              <li><Link to="/quiz" className="opacity-85 hover:opacity-100 hover:underline">› বিষয়ভিত্তিক কুইজ ও PDF</Link></li>
              <li><Link to="/books" className="opacity-85 hover:opacity-100 hover:underline">› পাঠ্যবই ও গাইড লাইব্রেরি</Link></li>
              <li><Link to="/results" className="opacity-85 hover:opacity-100 hover:underline">› ফলাফল ও উত্তরপত্র</Link></li>
              <li><Link to="/profile" className="opacity-85 hover:opacity-100 hover:underline">› শিক্ষার্থী প্রোফাইল</Link></li>
              <li><Link to="/preface" className="opacity-85 hover:opacity-100 hover:underline">› Medha Sir Preface</Link></li>
            </ul>
            <div className="pt-1 text-[11px] leading-relaxed opacity-80">
              <div className="font-bold">● ২৪/৭ অনলাইন সাপোর্ট ও পরীক্ষা</div>
              <p>সকাল ৯টা থেকে রাত ১০টা পর্যন্ত সহায়তা সক্রিয় থাকে।</p>
            </div>
          </div>

          {/* ?? ????: ??????? ? ?????? */}
          <div className="space-y-3 md:col-span-4">
            <div className="text-xs font-black uppercase tracking-wider opacity-90">
              যোগাযোগ ও সহায়তা
            </div>
            <p className="text-xs opacity-80">
              কুইজ, অ্যাকাউন্ট অনুমোদন বা স্টাডি ম্যাটেরিয়াল সংক্রান্ত তথ্যের জন্য সরাসরি যোগাযোগ করুন।
            </p>
            <div className="space-y-2 text-xs">
              <a href="mailto:hossainmubarak477@gmail.com" className="footer-card flex items-center gap-2.5 px-3 py-2 font-semibold">
                <span>✉</span>
                <span className="truncate">hossainmubarak477@gmail.com</span>
              </a>
              <a href="https://wa.me" target="_blank" rel="noreferrer" className="footer-card flex items-center justify-between px-3 py-2 font-semibold">
                <div>
                  <div className="font-bold">💬 কথা বলুন</div>
                  <div className="text-[10px] opacity-75">দ্রুত সহায়তা পেতে ক্লিক করুন</div>
                </div>
                <span>→</span>
              </a>
              <div className="flex items-center gap-2 pt-0.5 text-xs opacity-80">
                <span>📍</span>
                <span>নরসিংদী, ঢাকা, বাংলাদেশ</span>
              </div>
            </div>
          </div>
        </div>

        {/* ????? ??????? ??? */}
        <div className="mt-7 flex flex-col items-center justify-between gap-2 pt-4 text-xs opacity-80 sm:flex-row" style={{ borderTop: "1px solid color-mix(in srgb, CanvasText 14%, transparent)" }}>
          <div>© {year} মেধাপালস (MedhaPulse)। সর্বস্বত্ব সংরক্ষিত।</div>
          <div className="font-semibold">শিক্ষার্থীদের জন্য একটি স্মার্ট অনলাইন শিক্ষা প্ল্যাটফর্ম</div>
        </div>
      </div>
    </footer>
  );
}