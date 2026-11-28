import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  writeBatch,
  getDocs,
  where,
} from "firebase/firestore";
import { db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import AdminChatStudentList from "./AdminChatStudentList";
import ChatMessageBubble from "./ChatMessageBubble";

export default function AdminChatInbox() {
  const [allMessages, setAllMessages] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  // ১. সব নিবন্ধিত শিক্ষার্থী লোড করা
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const usersList = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((u) => u.email !== ADMIN_EMAIL);
      setAllUsers(usersList);
    });
    return () => unsubscribe();
  }, []);

  // ২. সব চ্যাট মেসেজ লোড করা
  useEffect(() => {
    const q = query(
      collection(db, "supportMessages"),
      orderBy("createdAt", "asc"),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setAllMessages(list);
    });
    return () => unsubscribe();
  }, []);

  // ৩. শিক্ষার্থী ও মেসেজ একত্রিত করা
  const studentMap = {};
  allUsers.forEach((u) => {
    studentMap[u.id] = {
      studentId: u.id,
      studentName: u.name || u.fullName || "শিক্ষার্থী",
      studentRoll: u.rollNumber || u.roll || "",
      studentClass: u.studentClass || "",
      studentContact: u.email || u.phone || "",
      lastMessage: "",
      lastSender: "",
      lastTime: 0,
    };
  });

  allMessages.forEach((msg) => {
    const timeMs = msg.createdAt?.toMillis
      ? msg.createdAt.toMillis()
      : Date.now();
    if (!studentMap[msg.studentId]) {
      studentMap[msg.studentId] = {
        studentId: msg.studentId,
        studentName: msg.studentName || "শিক্ষার্থী",
        studentRoll: msg.studentRoll || "",
        studentClass: "",
        studentContact: msg.studentContact || "",
        lastMessage: msg.text,
        lastSender: msg.senderRole,
        lastTime: timeMs,
      };
    } else {
      studentMap[msg.studentId].lastMessage = msg.text;
      studentMap[msg.studentId].lastSender = msg.senderRole;
      studentMap[msg.studentId].lastTime = timeMs;
    }
  });

  const conversations = Object.values(studentMap)
    .sort((a, b) => b.lastTime - a.lastTime)
    .filter((item) => {
      const term = searchQuery.toLowerCase();
      return (
        item.studentName.toLowerCase().includes(term) ||
        String(item.studentRoll).toLowerCase().includes(term) ||
        item.studentClass.toLowerCase().includes(term)
      );
    });

  useEffect(() => {
    if (!selectedStudentId && conversations.length > 0) {
      setSelectedStudentId(conversations[0].studentId);
    }
  }, [conversations, selectedStudentId]);

  const activeThread = allMessages.filter(
    (m) => m.studentId === selectedStudentId,
  );
  const activeStudent =
    conversations.find((c) => c.studentId === selectedStudentId) ||
    studentMap[selectedStudentId];

  // নতুন মেসেজ পাঠানো
  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedStudentId) return;

    setSending(true);
    try {
      await addDoc(collection(db, "supportMessages"), {
        studentId: selectedStudentId,
        studentName: activeStudent?.studentName || "শিক্ষার্থী",
        studentRoll: activeStudent?.studentRoll || "",
        studentContact: activeStudent?.studentContact || "",
        senderRole: "admin",
        text: replyText.trim(),
        createdAt: serverTimestamp(),
      });
      setReplyText("");
    } catch (err) {
      alert("মেসেজ পাঠাতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSending(false);
    }
  };

  // মেসেজ আপডেট করা
  const handleUpdateMsg = async (msgId, newText) => {
    try {
      await updateDoc(doc(db, "supportMessages", msgId), {
        text: newText,
        isEdited: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      alert("মেসেজ আপডেট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // একক মেসেজ ডিলিট করা
  // একক মেসেজ ডেটাবেজ থেকে স্থায়ীভাবে ডিলিট করা
  const handleDeleteMsg = async (msgId) => {
    if (
      !window.confirm("এই মেসেজটি ডেটাবেজ থেকে স্থায়ীভাবে মুছে ফেলতে চান?")
    ) {
      return;
    }
    try {
      await deleteDoc(doc(db, "supportMessages", msgId));
    } catch (err) {
      console.error("Admin delete message error:", err);
      alert("ডেটাবেজ থেকে মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // সম্পূর্ণ চ্যাট ডিলিট করা
  const handleDeleteConversation = async (stId) => {
    if (!window.confirm("এই শিক্ষার্থীর সম্পূর্ণ চ্যাট মুছে ফেলতে চান?"))
      return;
    try {
      const snap = await getDocs(
        query(
          collection(db, "supportMessages"),
          where("studentId", "==", stId),
        ),
      );
      const batch = writeBatch(db);
      snap.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    } catch (err) {
      alert("মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
      {/* বামপাশ: সকল শিক্ষার্থীর তালিকা */}
      <AdminChatStudentList
        conversations={conversations}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedStudentId={selectedStudentId}
        onSelectStudent={(id) => setSelectedStudentId(id)}
      />

      {/* ডানপাশ: চ্যাট উইন্ডো */}
      <div className="md:col-span-8 flex flex-col">
        {!selectedStudentId ? (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
            বামপাশ থেকে একজন শিক্ষার্থী নির্বাচন করুন
          </div>
        ) : (
          <>
            <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white text-left">
              <div>
                <h3 className="font-bold text-gray-900 text-sm">
                  {activeStudent?.studentName}{" "}
                  {activeStudent?.studentRoll
                    ? `(রোল: ${activeStudent.studentRoll})`
                    : ""}
                </h3>
                <p className="text-xs text-gray-500">
                  {activeStudent?.studentClass
                    ? `${activeStudent.studentClass} • `
                    : ""}
                  {activeStudent?.studentContact}
                </p>
              </div>

              {activeThread.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleDeleteConversation(selectedStudentId)}
                  className="text-xs bg-red-100 hover:bg-red-200 text-red-700 font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  সম্পূর্ণ চ্যাট ডিলিট
                </button>
              )}
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 max-h-[360px]">
              {activeThread.length === 0 ? (
                <div className="text-center py-14 space-y-1">
                  <p className="text-sm font-semibold text-gray-600">
                    {activeStudent?.studentName}-এর সাথে এখনো কোনো কথা হয়নি।
                  </p>
                  <p className="text-xs text-gray-400">
                    নিচের বক্সে লিখে সরাসরি মেসেজ পাঠান।
                  </p>
                </div>
              ) : (
                activeThread.map((msg) => {
                  const isAdmin = msg.senderRole === "admin";
                  return (
                    <ChatMessageBubble
                      key={msg.id}
                      msg={msg}
                      isOwnMessage={isAdmin}
                      senderLabel={isAdmin ? "আপনি (Admin)" : msg.studentName}
                      canEdit={isAdmin}
                      canDelete={true}
                      onUpdate={handleUpdateMsg}
                      onDelete={handleDeleteMsg}
                    />
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSendReply}
              className="p-3 bg-white border-t border-gray-200 flex gap-2"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`${activeStudent?.studentName || "শিক্ষার্থী"}-কে মেসেজ লিখুন...`}
                className="flex-1 bg-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16697a]"
              />
              <button
                type="submit"
                disabled={sending}
                className="bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer shrink-0"
              >
                {sending ? "..." : "পাঠান"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
