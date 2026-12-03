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
    <div className="mb-6 overflow-hidden border-2 border-b-4 border-[#000080]/20 border-b-[#000080] bg-white text-left shadow-md">
      {/* ওপরে ৩ রঙের (Navy-Yellow-Red) 3D স্মার্ট স্ট্রিপ */}
      <div className="flex h-1.5 w-full">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* ১. হেডার অংশ */}
        <div className="flex flex-col justify-between gap-3 border-b-2 border-blue-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-b-3 border-red-600 bg-gradient-to-br from-[#000080] to-indigo-900 text-yellow-300 shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="h-5 w-5"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>

            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="bg-amber-400 px-2.5 py-0.5 text-[11px] font-black text-[#000080]">
                  {activeSubject.title}
                </span>
                <span className="text-[11px] font-extrabold tracking-widest text-slate-400 uppercase">
                  STUDY MATERIALS
                </span>
              </div>
              <h3 className="text-lg leading-tight font-black text-[#000080] sm:text-xl">
                PDF ও লেকচার শিট লিংক ব্যবস্থাপনা
              </h3>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Google Drive বা যেকোনো পাবলিক PDF লিংক যুক্ত করলে শিক্ষার্থীরা পড়তে
                ও ডাউনলোড করতে পারবে।
              </p>
            </div>
          </div>

          <span className="shrink-0 self-start border border-l-4 border-blue-200 border-l-orange-500 bg-blue-50 px-3 py-1.5 text-xs font-black text-[#000080] sm:self-center">
            মোট PDF: {subjectPdfs.length}টি
          </span>
        </div>

        {/* ২. নতুন PDF যুক্ত করার ইনপুট ফর্ম */}
        <form
          onSubmit={handleAddPdf}
          className="grid grid-cols-1 items-center gap-3 border-2 border-slate-200 bg-slate-50 p-3.5 sm:p-4 md:grid-cols-12"
        >
          <div className="md:col-span-5">
            <input
              type="text"
              value={pdfTitle}
              onChange={(e) => setPdfTitle(e.target.value)}
              placeholder="PDF-এর নাম (যেমন: অধ্যায় ১ লেকচার শিট)"
              className="w-full border-2 border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#000080] transition-colors focus:border-[#000080] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="md:col-span-5">
            <input
              type="url"
              value={pdfUrl}
              onChange={(e) => setPdfUrl(e.target.value)}
              placeholder="PDF লিংক পেস্ট করুন (https://google.com...)"
              className="w-full border-2 border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#000080] transition-colors focus:border-[#000080] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-1.5 border-b-2 border-yellow-400 bg-[#000080] px-4 py-2.5 text-xs font-black whitespace-nowrap text-yellow-300 shadow-sm transition-all hover:bg-red-600 hover:text-white disabled:opacity-50 sm:text-sm"
            >
              <span className="text-base leading-none">+</span>
              <span>{saving ? "যুক্ত হচ্ছে..." : "PDF যুক্ত করুন"}</span>
            </button>
          </div>
        </form>

        {/* ৩. সংরক্ষিত PDF কার্ড তালিকা */}
        {subjectPdfs.length === 0 ? (
          <div className="border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs font-bold text-slate-500 sm:text-sm">
            "{activeSubject.title}" বিষয়ে এখনো কোনো PDF বা লেকচার শিট যুক্ত করা
            হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {subjectPdfs.map((pdf, index) => (
              <div
                key={pdf.id}
                className="group flex items-center justify-between gap-3 border-2 border-l-4 border-slate-200 border-l-orange-500 bg-white p-3.5 shadow-2xs transition-all hover:border-[#000080] hover:bg-blue-50/50"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-blue-200 bg-blue-50 text-xs font-black text-[#000080] transition-colors group-hover:bg-[#000080] group-hover:text-yellow-300">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-black text-[#000080]">
                      {pdf.title}
                    </h4>
                    <a
                      href={pdf.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-extrabold text-orange-600 transition-colors hover:text-red-600"
                    >
                      <span>লিংক ওপেন করে দেখুন</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="h-3 w-3"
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
                  className="shrink-0 border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-extrabold text-red-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white"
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
