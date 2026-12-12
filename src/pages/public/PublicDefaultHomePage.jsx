import SceneryBannerSlider from "../../components/shared/SceneryBannerSlider.jsx";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import Footer from "../../components/shared/Footer";

const TRACK_DATA = {
  class: {
    label: "🎓 একাডেমিক (CLASS 1-12)",
    items: [
      { id: "c1", name: "প্রথম শ্রেণি (CLASS 1)", match: "প্রথম", fee: "৳১৯৯" },
      { id: "c2", name: "দ্বিতীয় শ্রেণি (CLASS 2)", match: "দ্বিতীয়", fee: "৳১৯৯" },
      { id: "c3", name: "তৃতীয় শ্রেণি (CLASS 3)", match: "তৃতীয়", fee: "৳১৯৯" },
      { id: "c4", name: "চতুর্থ শ্রেণি (CLASS 4)", match: "চতুর্থ", fee: "৳১৯৯" },
      { id: "c5", name: "পঞ্চম শ্রেণি (CLASS 5)", match: "পঞ্চম", fee: "৳১৯৯" },
      { id: "c6", name: "ষষ্ঠ শ্রেণি (CLASS 6)", match: "ষষ্ঠ", fee: "৳২৪৯" },
      { id: "c7", name: "সপ্তম শ্রেণি (CLASS 7)", match: "সপ্তম", fee: "৳২৪৯" },
      { id: "c8", name: "অষ্টম শ্রেণি (CLASS 8)", match: "অষ্টম", fee: "৳২৪৯" },
      { id: "c9", name: "নবম-দশম (বিজ্ঞান)", match: "নবম-দশম (বিজ্ঞান)", fee: "৳২৯৯" },
      { id: "c10", name: "নবম-দশম (মানবিক)", match: "নবম-দশম (মানবিক)", fee: "৳২৯৯" },
      { id: "c11", name: "নবম-দশম (ব্যবসায়)", match: "নবম-দশম (ব্যবসায়", fee: "৳২৯৯" },
      { id: "c12", name: "একাদশ-দ্বাদশ (বিজ্ঞান)", match: "একাদশ-দ্বাদশ (বিজ্ঞান)", fee: "৳২৯৯" },
      { id: "c13", name: "একাদশ-দ্বাদশ (মানবিক)", match: "একাদশ-দ্বাদশ (মানবিক)", fee: "৳২৯৯" },
      { id: "c14", name: "একাদশ-দ্বাদশ (ব্যবসায়)", match: "একাদশ-দ্বাদশ (ব্যবসায়", fee: "৳২৯৯" }
    ],
    features: [
      { icon: "📝", title: "অধ্যায়ভিত্তিক MCQ কুইজ", desc: "প্রতিটি বিষয়ের অধ্যায়ভিত্তিক মডেল টেস্ট ও ব্যাখ্যাসহ উত্তরপত্র।" },
      { icon: "📄", title: "স্মার্ট লেকচার শিট PDF", desc: "সহজ ভাষায় সাজানো পিডিএফ হ্যান্ডনোট ও সাজেশন।" },
      { icon: "▶️", title: "ভিডিও ও অ্যানিমেটেড ক্লাস", desc: "জটিল টপিক বোঝার জন্য রেকর্ডেড ও অ্যানিমেশন ক্লাস।" },
      { icon: "🏆", title: "লিডারবোর্ড ও সনদপত্র", desc: "নিজ শ্রেণির মেধাতালিকা ও তাৎক্ষণিক ডিজিটাল সার্টিফিকেট।" }
    ]
  },
  admission: {
    label: "🏛️ ভর্তি পরীক্ষা (ADMISSION)",
    items: [
      { id: "univ", name: "বিশ্ববিদ্যালয় (UNIVERSITY A/B/C/GST)", match: "university", fee: "৳৩৯৯" },
      { id: "med", name: "মেডিকেল ও ডেন্টাল (MEDICAL)", match: "medical", fee: "৳৩৯৯" },
      { id: "eng", name: "ইঞ্জিনিয়ারিং (BUET/CKRUET)", match: "engineering", fee: "৳৩৯৯" }
    ],
    features: [
      { icon: "🎯", title: "ভর্তি মানবণ্টন মডেল টেস্ট", desc: "ঢাবি, GST, মেডিকেল ও ইঞ্জিনিয়ারিং নেগেটিভ মার্কিংসহ পরীক্ষা।" },
      { icon: "📖", title: "বিগত বছরের প্রশ্নব্যাংক", desc: "বিগত ১০ বছরের ভর্তি পরীক্ষার প্রশ্ন ও শর্টকাট সমাধান।" },
      { icon: "⚡", title: "স্পেশাল ক্র্যাশ লেকচার শিট", desc: "গুরুত্বপূর্ণ সূত্র, ট্রিকস ও অধ্যায়ভিত্তিক PDF সাজেশন।" },
      { icon: "📊", title: "জাতীয় মেরিট পজিশন", desc: "সকল পরীক্ষার্থীর মধ্যে নিজের মেধাস্থান যাচাই।" }
    ]
  },
  job: {
    label: "💼 চাকরি প্রস্তুতি (JOB)",
    items: [
      { id: "bcs", name: "বিসিএস প্রিলি (BCS)", match: "bcs", fee: "৳৩৯৯" },
      { id: "bank", name: "ব্যাংক জব (BANK)", match: "bank", fee: "৳৩৪৯" },
      { id: "primary", name: "প্রাইমারি শিক্ষক (PRIMARY)", match: "primary", fee: "৳২৯৯" },
      { id: "ntrca", name: "শিক্ষক নিবন্ধন (NTRCA)", match: "ntrca", fee: "৳২৯৯" }
    ],
    features: [
      { icon: "📋", title: "২০০ নম্বরের পূর্ণাঙ্গ মডেল টেস্ট", desc: "বিসিএস, ব্যাংক, NTRCA ও প্রাইমারি সিলেবাস অনুযায়ী পরীক্ষা।" },
      { icon: "🌐", title: "সাম্প্রতিক জিকে ও ডাইজেস্ট", desc: "বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলির আপডেট লেকচার শিট।" },
      { icon: "📢", title: "চাকরির সার্কুলার ও আবেদন", desc: "সকল সরকারি ও বেসরকারি নিয়োগ বিজ্ঞপ্তির সরাসরি আপডেট।" },
      { icon: "🔍", title: "ভুল উত্তর বিশ্লেষণ ও পিডিএফ", desc: "প্রতিটি মডেল টেস্টের প্রশ্নপত্র ডাউনলোড ও ফলাফল চার্ট।" }
    ]
  }
};

export default function PublicDefaultHomePage() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [activeTrack, setActiveTrack] = useState("class");
  const [selectedItem, setSelectedItem] = useState(TRACK_DATA.class.items[8]);
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [enrollTrack, setEnrollTrack] = useState("class");
  const [enrollTarget, setEnrollTarget] = useState(TRACK_DATA.class.items[8].name);

  useEffect(() => {
    getDocs(collection(db, "subjects"))
      .then((snap) => setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch(() => setSubjects([]));
  }, []);

  const handleTrackChange = (trackKey) => {
    setActiveTrack(trackKey);
    setSelectedItem(TRACK_DATA[trackKey].items[0]);
  };

  const openEnrollModal = (trackKey = activeTrack, itemObj = selectedItem) => {
    setEnrollTrack(trackKey);
    setEnrollTarget(itemObj?.name || TRACK_DATA[trackKey].items[0].name);
    setEnrollModalOpen(true);
  };

  const confirmEnrollRedirect = () => {
    try {
      localStorage.setItem("medhapulse_pending_enroll", JSON.stringify({ track: enrollTrack, course: enrollTarget }));
    } catch {}
    setEnrollModalOpen(false);
    navigate("/login");
  };

  const currentTrackObj = TRACK_DATA[activeTrack];
  const matchedSubjects = subjects.filter((s) => {
    const sc = (Array.isArray(s.targetClasses) ? s.targetClasses.join(" ") : String(s.targetClass || "")).toLowerCase();
    return sc.includes(String(selectedItem?.match || "").toLowerCase());
  });

  const freeResources = [
    { icon: "📢", title: "নিয়োগ বিজ্ঞপ্তি", desc: "সরকারি ও বেসরকারি চাকরির সর্বশেষ সার্কুলার", path: "/job/circulars" },
    { icon: "🗄️", title: "স্টাডি লকার", desc: "নোটস, PDF ও শিট সংরক্ষণ করুন", path: "/locker" },
    { icon: "📚", title: "NCTB পাঠ্যবই", desc: "১ম থেকে দ্বাদশ শ্রেণির বোর্ড বই PDF", path: "/books" }
  ];

  return (
    <div className="flex min-h-screen flex-col bg-transparent">
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-12 text-left">
      <SceneryBannerSlider actionLabel="⚡ কোর্স দেখুন" actionPath="/profile/payment" />
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-black uppercase">✨ ডিফল্ট ফ্রি সেবাসমূহ (FREE ACCESS)</div>
          <button type="button" onClick={() => openEnrollModal()} className="!rounded-full h-9 px-5 text-xs font-black uppercase">
            🎓 COURSE ENROLL (এনরোল করুন)
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {freeResources.map((item, idx) => (
            <div key={idx} className="rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-[11px] font-black uppercase opacity-80">FREE</span>
                </div>
                <div className="mt-2.5 text-base font-black uppercase">{item.title}</div>
                <p className="mt-1 text-xs opacity-80">{item.desc}</p>
              </div>
              <div className="mt-4">
                <button type="button" onClick={() => navigate(item.path)} className="!rounded-full h-9 px-4 text-xs font-black uppercase">
                  ফ্রি প্রবেশ করুন →
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-base font-black uppercase sm:text-lg">📚 কোর্স ও শ্রেণি নির্বাচন করুন</div>
              <p className="mt-0.5 text-xs opacity-80">যেকোনো ক্লাস বা কোর্সে ক্লিক করে সেই কোর্সের সব ফিচার ও বিষয়সমূহ দেখুন এবং এনরোল করুন।</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.entries(TRACK_DATA).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleTrackChange(key)}
                  className={`!rounded-full h-9 px-4 text-xs font-black uppercase ${activeTrack === key ? "opacity-100 scale-[1.03]" : "opacity-75"}`}
                >
                  {val.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {currentTrackObj.items.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className={`!rounded-full h-8 px-3.5 text-xs font-black uppercase ${isSelected ? "opacity-100 underline" : "opacity-75"}`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-black uppercase opacity-75">SELECTED COURSE / CLASS FEATURES</div>
                <div className="mt-1 text-lg font-black uppercase">{selectedItem?.name}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase px-3 py-1.5">কোর্স ফি: {selectedItem?.fee}</span>
                <button
                  type="button"
                  onClick={() => openEnrollModal(activeTrack, selectedItem)}
                  className="!rounded-full h-9 px-5 text-xs font-black uppercase"
                >
                  🎓 এই কোর্সে ENROLL করুন →
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {currentTrackObj.features.map((feat, fIdx) => (
                <div key={fIdx} className="rounded-xl p-3.5">
                  <div className="text-xl">{feat.icon}</div>
                  <div className="mt-1.5 text-xs font-black uppercase">{feat.title}</div>
                  <p className="mt-1 text-[11px] leading-relaxed opacity-80">{feat.desc}</p>
                </div>
              ))}
            </div>

            {matchedSubjects.length > 0 && (
              <div className="mt-6">
                <div className="mb-2.5 text-xs font-black uppercase">📖 অন্তর্ভুক্ত বিষয়সমূহ (১ম বিষয় DEFAULT FREE, বাকি PREMIUM)</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {matchedSubjects.map((sub, idx) => {
                    const isFree = idx === 0;
                    return (
                      <div key={sub.id} className="rounded-xl p-3.5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span>{isFree ? "✅" : "🔒"}</span>
                            <span className="text-[10px] font-black uppercase">{isFree ? "DEFAULT FREE" : "PREMIUM"}</span>
                          </div>
                          <div className="mt-1.5 text-xs font-black uppercase">{sub.title || sub.name}</div>
                        </div>
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => isFree ? navigate(`/quiz/subject/${sub.id}`) : openEnrollModal(activeTrack, selectedItem)}
                            className="!rounded-full h-8 px-3.5 text-[11px] font-black uppercase"
                          >
                            {isFree ? "ফ্রি শুরু করুন →" : "🎓 ENROLL করুন"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {enrollModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl p-6 text-left">
            <div className="flex items-center justify-between">
              <div className="text-base font-black uppercase">🎓 COURSE ENROLLMENT</div>
              <button type="button" onClick={() => setEnrollModalOpen(false)} className="!rounded-full h-8 w-8 !p-0 text-xs font-black">✕</button>
            </div>
            <p className="mt-1 text-xs opacity-80">আপনার কাঙ্খিত ক্যাটাগরি এবং কোর্স বা শ্রেণি নির্বাচন করে এনরোল সম্পন্ন করুন।</p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-black uppercase">১. ক্যাটাগরি নির্বাচন করুন (CLASS / ADMISSION / JOB)</label>
                <select
                  value={enrollTrack}
                  onChange={(e) => {
                    const t = e.target.value;
                    setEnrollTrack(t);
                    setEnrollTarget(TRACK_DATA[t].items[0].name);
                  }}
                  className="w-full rounded-xl p-2.5 text-xs font-black uppercase"
                >
                  <option value="class">একাডেমিক শ্রেণি (CLASS 1 - 12)</option>
                  <option value="admission">ভর্তি পরীক্ষা (UNIVERSITY / MEDICAL / ENGINEERING)</option>
                  <option value="job">চাকরি প্রস্তুতি (BCS / BANK / PRIMARY / NTRCA)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-black uppercase">২. নির্দিষ্ট কোর্স বা শ্রেণি নির্বাচন করুন</label>
                <select
                  value={enrollTarget}
                  onChange={(e) => setEnrollTarget(e.target.value)}
                  className="w-full rounded-xl p-2.5 text-xs font-black uppercase"
                >
                  {TRACK_DATA[enrollTrack].items.map((it) => (
                    <option key={it.id} value={it.name}>{it.name} ({it.fee})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setEnrollModalOpen(false)} className="!rounded-full h-9 px-4 text-xs font-black uppercase">
                বাতিল
              </button>
              <button type="button" onClick={confirmEnrollRedirect} className="!rounded-full h-9 px-5 text-xs font-black uppercase">
                লগইন ও ENROLL সম্পন্ন করুন →
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}