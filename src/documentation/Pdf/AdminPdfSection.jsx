import { useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminPdfSection({ activeSubject, pdfs = [] }) {
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [saving, setSaving] = useState(false);

  if (!activeSubject) return null;

  const subjectPdfs = pdfs.filter((p) => p.subjectId === activeSubject.id);

  const handleAddPdf = async (e) => {
    e.preventDefault();
    if (!pdfTitle.trim() || !pdfUrl.trim()) {
      alert("অনুগ্রহ করে PDF-এর নাম এবং লিংক দুটিই দিন।");
      return;
    }

    setSaving(true);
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
      console.error("PDF add error:", err);
      alert("PDF যুক্ত করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePdf = async (pdfId, title) => {
    if (!window.confirm(`আপনি কি "${title}" PDF-টি ডিলিট করতে চান?`)) return;
    try {
      await deleteDoc(doc(db, "subjectPdfs", pdfId));
    } catch (err) {
      console.error("PDF delete error:", err);
      alert("ডিলিট করতে সমস্যা হয়েছে।");
    }
  };

  return (
    <div className="bg-white border-2 border-[#000080]/20 border-b-4 border-b-[#000080] shadow-md overflow-hidden mb-6 text-left">
      {/* ওপরে ৩ রঙের (Navy-Yellow-Red) 3D স্মার্ট স্ট্রিপ */}
      <div className="w-full h-1.5 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* ১. হেডার অংশ */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-blue-100 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 bg-gradient-to-br from-[#000080] to-indigo-900 text-yellow-300 border-b-3 border-red-600 flex items-center justify-center shrink-0 shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="w-5 h-5"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-amber-400 text-[#000080] text-[11px] font-black px-2.5 py-0.5">
                  {activeSubject.title}
                </span>
                <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  STUDY MATERIALS
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-[#000080] leading-tight">
                PDF ও লেকচার শিট লিংক ব্যবস্থাপনা
              </h3>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                Google Drive বা যেকোনো পাবলিক PDF লিংক যুক্ত করলে শিক্ষার্থীরা
                পড়তে ও ডাউনলোড করতে পারবে।
              </p>
            </div>
          </div>

          <span className="bg-blue-50 text-[#000080] border border-blue-200 border-l-4 border-l-orange-500 text-xs font-black px-3 py-1.5 shrink-0 self-start sm:self-center">
            মোট PDF: {subjectPdfs.length}টি
          </span>
        </div>

        {/* ২. নতুন PDF যুক্ত করার ইনপুট ফর্ম */}
        <form
          onSubmit={handleAddPdf}
          className="bg-slate-50 border-2 border-slate-200 p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
        >
          <div className="md:col-span-5">
            <input
              type="text"
              value={pdfTitle}
              onChange={(e) => setPdfTitle(e.target.value)}
              placeholder="PDF-এর নাম (যেমন: অধ্যায় ১ লেকচার শিট)"
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none transition-colors"
            />
          </div>

          <div className="md:col-span-5">
            <input
              type="url"
              value={pdfUrl}
              onChange={(e) => setPdfUrl(e.target.value)}
              placeholder="PDF লিংক পেস্ট করুন (https://google.com...)"
              className="w-full bg-white border-2 border-slate-200 focus:border-[#000080] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#000080] focus:outline-none transition-colors"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-[#000080] hover:bg-red-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black px-4 py-2.5 border-b-2 border-yellow-400 shadow-sm transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <span className="text-base leading-none">+</span>
              <span>{saving ? "যুক্ত হচ্ছে..." : "PDF যুক্ত করুন"}</span>
            </button>
          </div>
        </form>

        {/* ৩. সংরক্ষিত PDF কার্ড তালিকা */}
        {subjectPdfs.length === 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-300 p-8 text-center text-xs sm:text-sm font-bold text-slate-500">
            "{activeSubject.title}" বিষয়ে এখনো কোনো PDF বা লেকচার শিট যুক্ত করা
            হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {subjectPdfs.map((pdf, index) => (
              <div
                key={pdf.id}
                className="group bg-white hover:bg-blue-50/50 border-2 border-slate-200 hover:border-[#000080] border-l-4 border-l-orange-500 p-3.5 flex items-center justify-between gap-3 transition-all shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="w-9 h-9 bg-blue-50 group-hover:bg-[#000080] text-[#000080] group-hover:text-yellow-300 border border-blue-200 flex items-center justify-center font-black text-xs shrink-0 transition-colors">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-black text-[#000080] truncate">
                      {pdf.title}
                    </h4>
                    <a
                      href={pdf.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-extrabold text-orange-600 hover:text-red-600 mt-0.5 transition-colors"
                    >
                      <span>লিংক ওপেন করে দেখুন</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="w-3 h-3"
                      >
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeletePdf(pdf.id, pdf.title)}
                  className="bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 hover:border-red-600 text-xs font-extrabold px-3 py-1.5 transition-colors cursor-pointer shrink-0"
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
