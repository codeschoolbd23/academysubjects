export default function AdminChatStudentList({
  conversations,
  searchQuery,
  setSearchQuery,
  selectedStudentId,
  onSelectStudent,
}) {
  return (
    <div className="border-base-300 bg-base-200/50 flex flex-col border-b md:col-span-4 md:border-r md:border-b-0">
      <div className="border-base-300 bg-base-100 space-y-2.5 border-b p-3 text-left">
        <div className="flex items-center justify-between">
          <h2 className="text-primary text-sm font-semibold sm:text-base">
            সকল শিক্ষার্থী ({conversations.length})
          </h2>
          <span className="badge badge-secondary badge-sm font-semibold text-white">
            ডাইরেক্ট চ্যাট
          </span>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="নাম, রোল বা শ্রেণি খুঁজুন..."
          className="input input-bordered input-sm border-primary/25 bg-base-100 focus:border-primary w-full rounded-xl text-xs font-bold"
        />
      </div>

      <div className="divide-base-200 max-h-[430px] flex-1 divide-y overflow-y-auto">
        {conversations.length === 0 ? (
          <p className="text-base-content/60 py-12 text-center text-xs font-semibold">
            কোনো শিক্ষার্থী পাওয়া যায়নি।
          </p>
        ) : (
          conversations.map((conv) => {
            const isSelected = conv.studentId === selectedStudentId;
            return (
              <div
                key={conv.studentId}
                onClick={() => onSelectStudent(conv.studentId)}
                className={`cursor-pointer p-3.5 text-left transition-all ${
                  isSelected
                    ? "border-l-secondary bg-primary border-l-4 text-white shadow-xs"
                    : "bg-base-100/70 hover:bg-base-200/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`truncate text-xs font-semibold sm:text-sm ${isSelected ? "text-white" : "text-primary"}`}
                  >
                    {conv.studentName}{" "}
                    {conv.studentRoll ? `(রোল: ${conv.studentRoll})` : ""}
                  </p>
                  {conv.studentClass && (
                    <span
                      className={`badge badge-xs shrink-0 font-bold ${
                        isSelected
                          ? "badge-warning text-neutral"
                          : "badge-primary badge-outline"
                      }`}
                    >
                      {conv.studentClass}
                    </span>
                  )}
                </div>

                <p
                  className={`mt-1 truncate text-xs ${
                    isSelected
                      ? "text-slate-100"
                      : conv.lastMessage
                        ? "text-base-content/80 font-semibold"
                        : "text-base-content/50 italic"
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
