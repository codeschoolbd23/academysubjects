export default function AdminChatStudentList({
  conversations,
  searchQuery,
  setSearchQuery,
  selectedStudentId,
  onSelectStudent,
}) {
  return (
    <div className="md:col-span-4 border-r border-gray-200 bg-slate-50 flex flex-col">
      {/* ওপরের হেডার ও সার্চ বক্স */}
      <div className="p-4 border-b border-gray-200 bg-white space-y-2.5 text-left">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">
            সকল শিক্ষার্থী ({conversations.length})
          </h2>
          <span className="text-[11px] bg-blue-50 text-[#000080] font-bold px-2.5 py-0.5 rounded-full">
            ডাইরেক্ট চ্যাট
          </span>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="নাম, রোল বা শ্রেণি খুঁজুন..."
          className="w-full bg-slate-100 rounded-xl px-3.5 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#16697a]"
        />
      </div>

      {/* শিক্ষার্থীর তালিকা */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100 max-h-[430px]">
        {conversations.length === 0 ? (
          <p className="text-center text-xs text-gray-500 py-12">
            কোনো শিক্ষার্থী পাওয়া যায়নি।
          </p>
        ) : (
          conversations.map((conv) => {
            const isSelected = conv.studentId === selectedStudentId;
            return (
              <div
                key={conv.studentId}
                onClick={() => onSelectStudent(conv.studentId)}
                className={`p-3.5 cursor-pointer transition text-left ${
                  isSelected
                    ? "bg-[#000080] text-white"
                    : "hover:bg-slate-100 text-gray-800"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-sm truncate">
                    {conv.studentName}{" "}
                    {conv.studentRoll ? `(রোল: ${conv.studentRoll})` : ""}
                  </p>
                  {conv.studentClass && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 font-semibold ${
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
                  className={`text-xs truncate mt-1 ${
                    isSelected
                      ? "text-blue-200"
                      : conv.lastMessage
                        ? "text-gray-600 font-medium"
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
