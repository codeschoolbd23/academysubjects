export function detectUserSide(d = {}) {
  const sec = String(d.sector || d.category || "").toLowerCase();
  const cls = String(d.studentClass || d.class || d.selectedClass || "").toLowerCase();
  if (sec.includes("job") || cls.includes("job") || cls.includes("bcs") || cls.includes("bank") || cls.includes("primary") || cls.includes("ntrca") || cls.includes("জব") || cls.includes("বিসিএস")) return "job";
  if (sec.includes("admission") || cls.includes("admission") || cls.includes("ভর্তি")) return "admission";
  return "academic";
}

export const HOME_CONFIGS = {
  academic: {
    badge: "একাডেমিক ড্যাশবোর্ড",
    title: "একাডেমিক প্রস্তুতি কেন্দ্র",
    bannerBg: "  ",
    cards: [
      { title: "একাডেমিক কুইজ", desc: "অধ্যায়ভিত্তিক মডেল কুইজ ও ফলাফল", path: "/quiz", accent: "", tag: "পরীক্ষা" },
      { title: "পাঠ্যবই ও গাইড", desc: "বোর্ড বই ও স্পেশাল গাইড পড়ুন", path: "/books", accent: "", tag: "বই" },
      { title: "ভিডিও লেকচার", desc: "অভিজ্ঞ শিক্ষকদের ভিডিও ক্লাস", path: "/videos", accent: "", tag: "ক্লাস" },
      { title: "অ্যানিমেটেড ক্লাস", desc: "অ্যানিমেশনে জটিল বিষয় বুঝুন", path: "/animated-lectures", accent: "", tag: "অ্যানিমেশন" },
      { title: "লেকচার শিট PDF", desc: "বিষয়ভিত্তিক লেকচার শিট ও নোটস পড়ুন", path: "/lecture-pdfs", accent: "", tag: "শিট" },
      { title: "শ্রেণি লিডারবোর্ড", desc: "নিজ শ্রেণির মেধাতালিকা দেখুন", path: "/leaderboard", accent: "", tag: "র‍্যাংকিং" },
    ],
  },
  admission: {
    badge: "ভর্তি পরীক্ষা প্রস্তুতি",
    title: "বিশ্ববিদ্যালয়, মেডিকেল ও ইঞ্জিনিয়ারিং",
    bannerBg: "  ",
    cards: [
      { title: "ভর্তি পরীক্ষা মডেল টেস্ট", desc: "ভার্সিটি ও মেডিকেল মডেল পরীক্ষা", path: "/admission", accent: "", tag: "ভর্তি" },
      { title: "বিষয়ভিত্তিক কুইজ", desc: "একাদশ-দ্বাদশ ও অ্যাডমিশন কুইজ", path: "/quiz", accent: "", tag: "কুইজ" },
      { title: "স্পেশাল লেকচার শিট", desc: "শর্টকাট টেকনিক ও সাজেশন শিট", path: "/lecture-pdfs", accent: "", tag: "শিট" },
      { title: "ভর্তি লিডারবোর্ড", desc: "ভর্তি পরীক্ষার্থীদের মেধাতালিকা", path: "/leaderboard", accent: "", tag: "র‍্যাংকিং" },
      { title: "ভিডিও লেকচার", desc: "কনসেপ্ট ক্লিয়ার ভিডিও ক্লাস", path: "/videos", accent: "", tag: "ক্লাস" },
      { title: "ফলাফল ও সনদ", desc: "মডেল টেস্টের বিশ্লেষণ ও সনদ", path: "/results", accent: "", tag: "ফলাফল" },
    ],
  },
  job: {
    badge: "জব ও বিসিএস প্রস্তুতি",
    title: "BCS, Bank, Primary ও NTRCA পোর্টাল",
    bannerBg: "  ",
    cards: [
      { title: "জব মডেল টেস্ট", desc: "BCS, Bank, Primary ও NTRCA পূর্ণাঙ্গ পরীক্ষা", path: "/job/model-test", accent: "", tag: "মডেল টেস্ট" },
      { title: "চলমান নিয়োগ বিজ্ঞপ্তি", desc: "সরকারি ও বেসরকারি সর্বশেষ চাকরির খবর", path: "/job/circulars", accent: "", tag: "নিয়োগ" },
      { title: "জব লেকচার ও নোট", desc: "বিষয়ভিত্তিক জব প্রস্তুতি লেকচার", path: "/job/lectures", accent: "", tag: "লেকচার" },
      { title: "জব লিডারবোর্ড", desc: "জব পরীক্ষার্থীদের মেধাতালিকা", path: "/leaderboard", accent: "", tag: "র‍্যাংকিং" },
      { title: "কোর্স ও প্রিমিয়াম প্যাক", desc: "আপনার পছন্দের জব কোর্স অনলক করুন", path: "/payment", accent: "", tag: "কোর্স" },
      { title: "আমার প্রোফাইল ও ফলাফল", desc: "কেনা কোর্স ও পরীক্ষার রেকর্ড", path: "/profile", accent: "", tag: "প্রোফাইল" },
    ],
  },
};