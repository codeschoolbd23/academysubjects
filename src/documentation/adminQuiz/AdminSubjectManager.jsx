import { useState } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function AdminSubjectManager({
  activeTab,
  setActiveTab,
  subjects = [],
  selectedSubject,
  setSelectedSubject,
  quizBanks = [],
  subjectPdfs = [],
  resultsCount = 0,
  studentsCount = 0,
  messagesCount = 0,
}) {
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("");
  const [targetClass, setTargetClass] = useState("all");
  const [saving, setSaving] = useState(false);

  const openAddModal = () => {
    setEditingSubject(null);
    setTitle("");
    setSubtitle("");
    setBadge("");
    setTargetClass("all");
    setShowModal(true);
  };

  const openEditModal = (sub) => {
    setEditingSubject(sub);
    setTitle(sub.title || "");
    setSubtitle(sub.subtitle || "");
    setBadge(sub.badge || "");
    setTargetClass(sub.targetClass || "all");
    setShowModal(true);
  };

  const handleSaveSubject = async (e) => {
    e.preventDefault();
    if (!title.trim()) return alert("বিষয়ের বাংলা নাম লিখুন।");

    const finalBadge = (
      badge.trim() || (subtitle.trim() || title.trim()).charAt(0)
    ).toUpperCase();

    setSaving(true);
    try {
      if (editingSubject) {
        await updateDoc(doc(db, "subjects", editingSubject.id), {
          title: title.trim(),
          subtitle: subtitle.trim(),
          badge: finalBadge,
          targetClass,
        });
      } else {
        await addDoc(collection(db, "subjects"), {
          title: title.trim(),
          subtitle: subtitle.trim(),
          badge: finalBadge,
          targetClass,
          createdAt: serverTimestamp(),
        });
      }
      setShowModal(false);
    } catch (err) {
      console.error(err);
      alert("সংরক্ষণ করতে সমস্যা হয়েছে।");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubject = async (sub) => {
    if (!window.confirm(`আপনি কি "${sub.title}" বিষয়টি মুছে ফেলতে চান?`))
      return;
    try {
      await deleteDoc(doc(db, "subjects", sub.id));
      if (selectedSubject?.id === sub.id) {
        setSelectedSubject(null);
      }
    } catch (err) {
      console.error(err);
      alert("মুছতে সমস্যা হয়েছে।");
    }
  };

  const handleUpdateClass = async (subId, newClass) => {
    try {
      await updateDoc(doc(db, "subjects", subId), {
        targetClass: newClass,
      });
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <div className="space-y-6">
      {/* ১. স্মার্ট 3D অ্যাডমিন ট্যাব বার */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {[
          { id: "quiz", label: "কুইজ ব্যাংক", icon: "📚" },
          { id: "results", label: `ফলাফল (${resultsCount})`, icon: "📊" },
          {
            id: "students",
            label: `শিক্ষার্থী তালিকা (${studentsCount})`,
            icon: "👥",
          },
          {
            id: "messages",
            label:
              messagesCount > 0
                ? `মেসেজ ইনবক্স (${messagesCount})`
                : "মেসেজ ইনবক্স",
            icon: "✉️",
          },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-black border-2 border-b-4 transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-[#000080] text-yellow-300 border-[#000080] border-b-red-600 shadow-[0_10px_25px_-5px_rgba(0,0,128,0.4)] -translate-y-0.5"
                  : "bg-white hover:bg-blue-50 text-[#000080] border-blue-200 border-b-orange-400 hover:-translate-y-0.5 shadow-2xs"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ২. কুইজ ব্যাংক ট্যাবে থাকলে বিষয় নির্বাচন হেডার ও 3D কার্ড গ্রিড দেখাবে */}
      {activeTab === "quiz" && (
        <>
          <div className="bg-white border-2 border-[#000080]/20 border-t-4 border-t-[#000080] p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-left">
              <span className="w-10 h-10 bg-gradient-to-br from-[#000080] to-indigo-800 text-yellow-300 border-b-2 border-red-600 flex items-center justify-center text-lg font-black shrink-0">
                🗂️
              </span>
              <div>
                <h2 className="text-base sm:text-xl font-black text-[#000080] leading-tight">
                  বিষয় নির্বাচন করুন
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  যেকোনো বিষয়ে ক্লিক করে অধ্যায়ভিত্তিক কুইজ ও PDF পরিচালনা করুন
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-red-600 hover:from-[#000080] hover:to-indigo-800 text-white text-xs sm:text-sm font-black px-5 py-2.5 border-b-2 border-yellow-300 shadow-md hover:-translate-y-0.5 transition-all cursor-pointer shrink-0"
            >
              <span className="text-base leading-none">+</span>
              <span>বিষয় যোগ করুন</span>
            </button>
          </div>

          {/* ৩. 3D শার্প-এজ বিষয় কার্ড গ্রিড */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {subjects.map((sub) => {
              const isSelected = selectedSubject?.id === sub.id;
              const quizCount = quizBanks.filter(
                (q) => q.subjectId === sub.id,
              ).length;
              const pdfCount = subjectPdfs.filter(
                (p) => p.subjectId === sub.id,
              ).length;

              return (
                <div
                  key={sub.id}
                  onClick={() => setSelectedSubject(sub)}
                  className={`group relative overflow-hidden border-2 border-b-4 transition-all duration-300 cursor-pointer flex flex-col justify-between text-left ${
                    isSelected
                      ? "bg-gradient-to-br from-[#000080] via-blue-950 to-indigo-950 text-white border-[#000080] border-b-orange-500 shadow-[0_18px_38px_-10px_rgba(0,0,128,0.45)] -translate-y-1"
                      : "bg-white hover:bg-blue-50/40 text-[#000080] border-blue-200 hover:border-[#000080] border-b-[#000080] shadow-sm hover:shadow-lg hover:-translate-y-1"
                  }`}
                >
                  <div className="w-full h-1.5 flex">
                    <div className="flex-1 bg-[#000080]" />
                    <div className="flex-1 bg-yellow-400" />
                    <div className="flex-1 bg-red-600" />
                  </div>

                  <div className="p-4 space-y-3.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`w-9 h-9 font-black text-sm flex items-center justify-center border-b-2 shrink-0 ${
                          isSelected
                            ? "bg-yellow-400 text-[#000080] border-red-600"
                            : "bg-[#000080] text-yellow-300 border-orange-500"
                        }`}
                      >
                        {sub.badge}
                      </span>

                      <span
                        className={`text-[11px] font-extrabold px-2.5 py-1 border ${
                          isSelected
                            ? "bg-white/10 text-amber-200 border-white/20"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {quizCount} কুইজ • {pdfCount} PDF
                      </span>

                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openEditModal(sub)}
                          title="সম্পাদনা করুন"
                          className="w-7 h-7 bg-amber-400 hover:bg-amber-300 text-gray-950 flex items-center justify-center text-xs font-bold cursor-pointer transition"
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSubject(sub)}
                          title="মুছে ফেলুন"
                          className="w-7 h-7 bg-red-600 hover:bg-red-500 text-white flex items-center justify-center text-xs font-black cursor-pointer transition"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3
                        className={`text-lg font-black leading-snug truncate ${
                          isSelected ? "text-white" : "text-[#000080]"
                        }`}
                      >
                        {sub.title}
                      </h3>
                      <p
                        className={`text-xs font-bold uppercase tracking-wider mt-0.5 truncate ${
                          isSelected ? "text-amber-300" : "text-orange-600"
                        }`}
                      >
                        {sub.subtitle}
                      </p>
                    </div>

                    <div onClick={(e) => e.stopPropagation()}>
                      <select
                        value={sub.targetClass || "all"}
                        onChange={(e) =>
                          handleUpdateClass(sub.id, e.target.value)
                        }
                        className={`w-full text-xs font-extrabold px-3 py-2 border-2 border-l-4 focus:outline-none cursor-pointer transition ${
                          isSelected
                            ? "bg-[#000055] text-yellow-300 border-white/25 border-l-yellow-400"
                            : "bg-slate-50 text-[#000080] border-blue-200 border-l-orange-500 hover:bg-blue-50"
                        }`}
                      >
                        <option value="all">একাদশ-দ্বাদশ (সকল বিভাগ)</option>
                        <option value="science">একাদশ-দ্বাদশ (বিজ্ঞান)</option>
                        <option value="arts">একাদশ-দ্বাদশ (মানবিক)</option>
                        <option value="commerce">
                          একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)
                        </option>
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {/* ৪. নতুন বিষয় যোগ / সম্পাদনা পপআপ মোডাল */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#000080] border-b-4 border-b-red-600 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="bg-[#000080] text-white px-5 py-3 flex items-center justify-between border-b-2 border-yellow-400">
              <span className="font-black text-sm">
                {editingSubject
                  ? "✏️ বিষয় সম্পাদনা করুন"
                  : "➕ নতুন বিষয় যোগ করুন"}
              </span>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-yellow-300 font-black text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-extrabold text-[#000080] mb-1">
                  বিষয়ের নাম (বাংলায়) *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="যেমন: রসায়ন"
                  className="w-full bg-slate-50 border-2 border-slate-200 px-3 py-2 text-sm font-bold text-[#000080]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2">
                  <label className="block text-xs font-extrabold text-[#000080] mb-1">
                    ইংরেজি নাম (Subtitle)
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="যেমন: Chemistry"
                    className="w-full bg-slate-50 border-2 border-slate-200 px-3 py-2 text-sm font-bold text-[#000080]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#000080] mb-1">
                    ব্যাজ অক্ষর
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="C"
                    className="w-full bg-slate-50 border-2 border-slate-200 px-3 py-2 text-sm font-black text-center text-[#000080]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#000080] mb-1">
                  শ্রেণি ও বিভাগ
                </label>
                <select
                  value={targetClass}
                  onChange={(e) => setTargetClass(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-200 px-3 py-2 text-xs font-extrabold text-[#000080]"
                >
                  <option value="all">একাদশ-দ্বাদশ (সকল বিভাগ)</option>
                  <option value="science">একাদশ-দ্বাদশ (বিজ্ঞান)</option>
                  <option value="arts">একাদশ-দ্বাদশ (মানবিক)</option>
                  <option value="commerce">
                    একাদশ-দ্বাদশ (ব্যবসায় শিক্ষা)
                  </option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 text-xs font-extrabold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#000080] hover:bg-red-600 text-yellow-300 text-xs font-black border-b-2 border-yellow-400 cursor-pointer transition"
                >
                  {saving ? "সেভ হচ্ছে..." : "সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
