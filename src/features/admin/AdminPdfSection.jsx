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
    <div className="bg-base-100 border-primary/15 mb-2 overflow-hidden rounded-2xl border-2 text-left shadow-md shadow-sm">
      {/* ওপরে ৩ রঙের (Navy-Yellow-Red) 3D স্মার্ট স্ট্রিপ */}
      <div className="flex h-1.5 w-full bg-transparent">
        <div className="flex-1 bg-transparent" />
        <div className="flex-1 bg-transparent" />
        <div className="flex-1 bg-transparent" />
      </div>

      <div className="space-y-2 bg-transparent p-2 p-2.5">
        {/* ১. হেডার অংশ */}
        <div className="flex flex-col flex-row items-center justify-between gap-1.5 bg-transparent pb-4">
          <div className="flex items-center gap-2 bg-transparent">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-transparent shadow-sm">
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
              <div className="mb-1 flex items-center gap-2 bg-transparent">
                <span className="px-2.5 py-0.5 text-[11px] font-semibold">
                  {activeSubject.title}
                </span>
                <span className="text-[11px] font-extrabold tracking-widest uppercase">
                  STUDY MATERIALS
                </span>
              </div>
              <h3 className="text-lg text-xl leading-tight font-semibold">
                PDF ও লেকচার শিট লিংক ব্যবস্থাপনা
              </h3>
              <p className="mt-0.5 text-xs font-medium">
                Google Drive বা যেকোনো পাবলিক PDF লিংক যুক্ত করলে শিক্ষার্থীরা পড়তে
                ও ডাউনলোড করতে পারবে।
              </p>
            </div>
          </div>

          <span className="shrink-0 self-center self-start border border-l-4 border-l-orange-500 px-3 py-1.5 text-xs font-semibold">
            মোট PDF: {subjectPdfs.length}টি
          </span>
        </div>

        {/* ২. নতুন PDF যুক্ত করার ইনপুট ফর্ম */}
        <form
          onSubmit={handleAddPdf}
          className="grid grid-cols-1 items-center gap-1.5 border-2 p-2 p-3.5 md:grid-cols-12"
        >
          <div className="bg-transparent md:col-span-5">
            <input
              type="text"
              value={pdfTitle}
              onChange={(e) => setPdfTitle(e.target.value)}
              placeholder="PDF-এর নাম (যেমন: অধ্যায় ১ লেকচার শিট)"
              className="w-full border-2 px-3.5 py-2.5 text-sm text-xs font-bold transition-colors focus:outline-none"
            />
          </div>

          <div className="bg-transparent md:col-span-5">
            <input
              type="url"
              value={pdfUrl}
              onChange={(e) => setPdfUrl(e.target.value)}
              placeholder="PDF লিংক পেস্ট করুন (https://google.com...)"
              className="w-full border-2 px-3.5 py-2.5 text-sm text-xs font-bold transition-colors focus:outline-none"
            />
          </div>

          <div className="bg-transparent md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-sm btn-primary inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-semibold whitespace-nowrap text-white shadow-sm shadow-xs transition-all duration-200 disabled:opacity-50"
            >
              <span className="text-base leading-none">+</span>
              <span>{saving ? "যুক্ত হচ্ছে..." : "PDF যুক্ত করুন"}</span>
            </button>
          </div>
        </form>

        {/* ৩. সংরক্ষিত PDF কার্ড তালিকা */}
        {subjectPdfs.length === 0 ? (
          <div className="bg-base-100 border-primary/15 rounded-2xl border-2 border-dashed p-2.5 text-center text-sm text-xs font-bold shadow-sm">
            "{activeSubject.title}" বিষয়ে এখনো কোনো PDF বা লেকচার শিট যুক্ত করা
            হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 bg-transparent md:grid-cols-2">
            {subjectPdfs.map((pdf, index) => (
              <div
                key={pdf.id}
                className="group bg-base-100 border-primary/15 flex items-center justify-between gap-1.5 rounded-2xl border-2 border-l-4 border-l-orange-500 p-3.5 shadow-2xs shadow-sm transition-all"
              >
                <div className="flex min-w-0 flex-1 items-center gap-1.5 bg-transparent">
                  <span className="group- flex h-9 w-9 shrink-0 items-center justify-center border text-xs font-semibold transition-colors">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1 bg-transparent">
                    <h4 className="truncate text-sm font-semibold">
                      {pdf.title}
                    </h4>
                    <a
                      href={pdf.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-extrabold transition-colors"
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
                  className="btn btn-xs btn-error delete-btn-red shrink-0 rounded-lg border px-3 py-1.5 text-xs font-extrabold font-semibold text-white transition-colors"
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
