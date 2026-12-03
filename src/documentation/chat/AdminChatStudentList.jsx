export default function AdminChatStudentList({
  conversations,
  searchQuery,
  setSearchQuery,
  selectedStudentId,
  onSelectStudent,
}) {
  return (
    <div className="flex flex-col border-r border-gray-200 bg-slate-50 md:col-span-4">
      {/* ওপরের হেডার ও সার্চ বক্স */}
      <div className="space-y-2.5 border-b border-gray-200 bg-white p-4 text-left">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">
            সকল শিক্ষার্থী ({conversations.length})
          </h2>
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#000080]">
            ডাইরেক্ট চ্যাট
          </span>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="নাম, রোল বা শ্রেণি খুঁজুন..."
          className="w-full rounded-xl bg-slate-100 px-3.5 py-2 text-xs text-gray-800 focus:ring-2 focus:ring-[#16697a] focus:outline-none"
        />
      </div>

      {/* শিক্ষার্থীর তালিকা */}
      <div className="max-h-[430px] flex-1 divide-y divide-gray-100 overflow-y-auto">
        {conversations.length === 0 ? (
          <p className="py-12 text-center text-xs text-gray-500">
            কোনো শিক্ষার্থী পাওয়া যায়নি।
          </p>
        ) : (
          conversations.map((conv) => {
            const isSelected = conv.studentId === selectedStudentId;
            return (
              <div
                key={conv.studentId}
                onClick={() => onSelectStudent(conv.studentId)}
                className={`p-3.5 text-left transition ${
                  isSelected
                    ? "bg-[#000080] text-white"
                    : "text-gray-800 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold">
                    {conv.studentName}{" "}
                    {conv.studentRoll ? `(রোল: ${conv.studentRoll})` : ""}
                  </p>
                  {conv.studentClass && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isSelected
                          ? "bg-amber-400 text-gray-950"
                          : "bg-slate-200 text-gray-700"
                      }`}
                    >
                      {conv.studentClass}
                    </span>
                  )}
                </div>

                <p
                  className={`mt-1 truncate text-xs ${
                    isSelected
                      ? "text-blue-200"
                      : conv.lastMessage
                        ? "font-medium text-gray-600"
                        : "text-gray-400 italic"
                  }`}
                >
                  {conv.lastMessage || "নতুন মেসেজ পাঠাতে ক্লিক করুন..."}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
