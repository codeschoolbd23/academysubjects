import { useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminPdfSection({ activeSubject, pdfs }) {
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!activeSubject) return null;

  const subjectPdfs = pdfs.filter((p) => p.subjectId === activeSubject.id);

  const handleAddPdf = async (e) => {
    e.preventDefault();
    if (!pdfTitle.trim() || !pdfUrl.trim()) return;

    setIsSaving(true);
    try {
      await addDoc(collection(db, "subjectPdfs"), {
        subjectId: activeSubject.id,
        title: pdfTitle.trim(),
        url: pdfUrl.trim(),
        createdAt: serverTimestamp(),
      });
      setPdfTitle("");
      setPdfUrl("");
    } catch (err) {
      alert("PDF লিংক সেভ করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePdf = async (id, title) => {
    if (!window.confirm(`আপনি কি "${title}" PDF লিংকটি মুছে ফেলতে চান?`))
      return;
    try {
      await deleteDoc(doc(db, "subjectPdfs", id));
    } catch (err) {
      alert("মুছে ফেলতে সমস্যা হয়েছে: " + err.message);
    }
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-amber-50/50 via-white to-blue-50/40 rounded-3xl p-6 sm:p-7 border border-amber-300/60 shadow-[0_12px_35px_-10px_rgba(245,158,11,0.12)] mb-6">
      {/* ব্যাকগ্রাউন্ড ডেকোরেটিভ গ্লো */}
      <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
      <div className="absolute -left-12 -bottom-12 w-40 h-40 rounded-full bg-[#16697a]/10 blur-2xl pointer-events-none" />

      {/* সেকশন হেডার (বামপাশে 3D আইকন ও শিরোনাম) */}
      <div className="relative z-10 flex items-center gap-3.5 text-left pb-5 mb-5 border-b border-amber-200/60">
        <div className="relative shrink-0">
          <div className="absolute inset-0 rounded-2xl bg-[#000080]/20 rotate-6" />
          <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-gray-950 font-black text-lg flex items-center justify-center shadow-md">
            📄
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-amber-500/20 border border-amber-400/40 text-amber-950 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
              {activeSubject.title}
            </span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Study Materials
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
            PDF ও লেকচার শিট লিংক ব্যবস্থাপনা
          </h3>
          <p className="text-xs text-slate-500">
            Google Drive বা যেকোনো পাবলিক PDF লিংক যুক্ত করলে শিক্ষার্থীরা পড়তে
            ও ডাউনলোড করতে পারবে।
          </p>
        </div>
      </div>

      {/* লিংক যোগ করার স্মার্ট ফর্ম */}
      <form
        onSubmit={handleAddPdf}
        className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-3 mb-5"
      >
        <input
          type="text"
          value={pdfTitle}
          onChange={(e) => setPdfTitle(e.target.value)}
          placeholder="PDF-এর নাম (যেমন: অধ্যায় ১ লেকচার শিট)"
          required
          className="md:col-span-5 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition"
        />
        <input
          type="url"
          value={pdfUrl}
          onChange={(e) => setPdfUrl(e.target.value)}
          placeholder="PDF লিংক পেস্ট করুন (https://google.com...)"
          required
          className="md:col-span-5 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition"
        />
        <button
          type="submit"
          disabled={isSaving}
          className="md:col-span-2 bg-gradient-to-r from-[#000080] via-[#16697a] to-[#0f5260] hover:from-[#0a1960] hover:to-[#16697a] text-white font-bold text-sm px-4 py-3 rounded-xl shadow-md shadow-blue-950/20 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
        >
          <span className="text-amber-300 font-black">+</span>
          <span>{isSaving ? "সেভ হচ্ছে..." : "PDF যুক্ত করুন"}</span>
        </button>
      </form>

      {/* যুক্ত করা PDF-এর তালিকা */}
      <div className="relative z-10">
        {subjectPdfs.length === 0 ? (
          <div className="bg-white/70 rounded-2xl py-4 px-5 text-center border border-dashed border-slate-300 text-xs font-medium text-slate-500">
            এই বিষয়ে এখনো কোনো PDF লিংক যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {subjectPdfs.map((item) => (
              <div
                key={item.id}
                className="group flex items-center justify-between bg-white hover:bg-amber-50/60 border border-slate-200/90 hover:border-amber-400 rounded-2xl px-4 py-3 shadow-2xs transition-all"
              >
                <div className="flex items-center gap-3 truncate pr-2 text-left">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-base shrink-0">
                    📑
                  </div>
                  <div className="truncate">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {item.title}
                    </p>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#16697a] hover:underline truncate block"
                    >
                      লিংক ওপেন করে দেখুন ↗
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeletePdf(item.id, item.title)}
                  title="PDF মুছে ফেলুন"
                  className="text-xs bg-red-50 hover:bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-xl transition cursor-pointer shrink-0"
                >
                  ডিলিট
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
