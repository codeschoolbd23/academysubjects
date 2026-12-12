export default function AdminChatStudentList({
  conversations,
  searchQuery,
  setSearchQuery,
  selectedStudentId,
  onSelectStudent,
}) {
  return (
    <div className="flex flex-col border-r  md:col-span-4 bg-transparent">
      {/* ওপরের হেডার ও সার্চ বক্স */}
      <div className="space-y-2.5 p-2 text-left bg-transparent">
        <div className="flex items-center justify-between bg-transparent">
          <h2 className="text-base font-bold ">
            সকল শিক্ষার্থী ({conversations.length})
          </h2>
          <span className="rounded-full  px-2.5 py-0.5 text-[11px] font-bold ">
            ডাইরেক্ট চ্যাট
          </span>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="নাম, রোল বা শ্রেণি খুঁজুন..."
          className="w-full rounded-xl  px-3.5 py-2 text-xs  focus:ring-2  focus:outline-none"
        />
      </div>

      {/* শিক্ষার্থীর তালিকা */}
      <div className="max-h-[430px] flex-1  overflow-y-auto bg-transparent">
        {conversations.length === 0 ? (
          <p className="py-12 text-center text-xs ">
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
                    ? "  border   "
                    : " "
                }`}
              >
                <div className="flex items-center justify-between gap-2 bg-transparent">
                  <p className="truncate text-sm font-bold">
                    {conv.studentName}{" "}
                    {conv.studentRoll ? `(রোল: ${conv.studentRoll})` : ""}
                  </p>
                  {conv.studentClass && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isSelected
                          ? " "
                          : " "
                      }`}
                    >
                      {conv.studentClass}
                    </span>
                  )}
                </div>

                <p
                  className={`mt-1 truncate text-xs ${
                    isSelected
                      ? ""
                      : conv.lastMessage
                        ? "font-medium "
                        : " italic"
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
