export default function StudentPdfList({ subjectId, subjectPdfs }) {
  const filteredPdfs = subjectPdfs.filter((p) => p.subjectId === subjectId);

  if (filteredPdfs.length === 0) return null;

  const isNewItem = (createdAt) => {
    if (!createdAt?.toMillis) return false;
    return Date.now() - createdAt.toMillis() <= 24 * 60 * 60 * 1000;
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs mb-6">
      <h2 className="text-base font-bold text-gray-900 mb-3">
        📄 লেকচার শিট ও PDF ডাউনলোড
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredPdfs.map((pdf) => (
          <a
            key={pdf.id}
            href={pdf.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between bg-slate-50 hover:bg-amber-50 border border-gray-200 hover:border-amber-300 rounded-xl px-4 py-3 transition"
          >
            <div className="flex items-center gap-2 truncate pr-2">
              <span className="text-sm font-semibold text-gray-800 truncate">
                📑 {pdf.title}
              </span>
              {isNewItem(pdf.createdAt) && (
                <span className="bg-red-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full animate-pulse shrink-0">
                  NEW
                </span>
              )}
            </div>
            <span className="text-xs bg-[#16697a] text-white font-medium px-3 py-1.5 rounded-lg shrink-0">
              পড়ুন / ডাউনলোড
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
