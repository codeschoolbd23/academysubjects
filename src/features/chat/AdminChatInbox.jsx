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

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const usersList = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((usr) => usr.email !== ADMIN_EMAIL);
      setAllUsers(usersList);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, "supportMessages"),
      orderBy("createdAt", "asc"),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAllMessages(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, []);

  const studentMap = {};
  allUsers.forEach((usr) => {
    studentMap[usr.id] = {
      studentId: usr.id,
      studentName: usr.name || usr.fullName || "শিক্ষার্থী",
      studentRoll: usr.rollNumber || usr.roll || "",
      studentClass: usr.studentClass || "",
      studentContact: usr.email || usr.phone || "",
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
      alert("মেসেজ পাঠাতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleUpdateMsg = async (msgId, newText) => {
    try {
      await updateDoc(doc(db, "supportMessages", msgId), {
        text: newText,
        isEdited: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      alert("মেসেজ আপডেট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const handleDeleteMsg = async (msgId) => {
    if (!window.confirm("এই মেসেজটি ডেটাবেজ থেকে স্থায়ীভাবে মুছে ফেলতে চান?"))
      return;
    try {
      await deleteDoc(doc(db, "supportMessages", msgId));
    } catch (err) {
      alert("ডেটাবেজ থেকে মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const handleDeleteConversation = async (stId) => {
    if (!window.confirm("এই শিক্ষার্থীর সম্পূর্ণ চ্যাট মুছে ফেলতে চান?")) return;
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
      alert("মুছতে সমস্যা হয়েছে: " + err.message);
    }
  };

  return (
    <div className="card border-primary/15 bg-base-100 grid min-h-[520px] grid-cols-1 overflow-hidden rounded-2xl border shadow-lg md:grid-cols-12">
      <AdminChatStudentList
        conversations={conversations}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedStudentId={selectedStudentId}
        onSelectStudent={(id) => setSelectedStudentId(id)}
      />

      <div className="bg-base-100 flex flex-col md:col-span-8">
        {!selectedStudentId ? (
          <div className="text-base-content/60 flex flex-1 items-center justify-center text-sm font-bold">
            বামপাশ থেকে একজন শিক্ষার্থী নির্বাচন করুন
          </div>
        ) : (
          <>
            <div
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="flex items-center justify-between px-4 py-2.5 text-left text-white shadow-xs"
            >
              <div>
                <h3 className="text-sm font-semibold">
                  {activeStudent?.studentName}{" "}
                  {activeStudent?.studentRoll
                    ? `(রোল: ${activeStudent.studentRoll})`
                    : ""}
                </h3>
                <p className="text-[11px] font-semibold text-amber-200">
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
                  style={{
                    backgroundColor: "#dc2626",
                    borderColor: "#991b1b",
                    color: "#ffffff",
                  }}
                  className="btn btn-xs btn-error rounded-lg font-semibold text-white shadow-xs"
                >
                  সম্পূর্ণ চ্যাট ডিলিট
                </button>
              )}
            </div>

            <div className="bg-base-200/40 max-h-[360px] flex-1 space-y-2 overflow-y-auto p-3">
              {activeThread.length === 0 ? (
                <div className="space-y-1 py-16 text-center">
                  <p className="text-primary text-sm font-semibold">
                    {activeStudent?.studentName}-এর সাথে এখনো কোনো কথা হয়নি।
                  </p>
                  <p className="text-base-content/60 text-xs font-medium">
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
              className="border-base-300 bg-base-100 flex items-center gap-2 border-t p-3"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`${activeStudent?.studentName || "শিক্ষার্থী"}-কে মেসেজ লিখুন...`}
                className="input input-bordered input-sm sm:input-md border-primary/25 focus:border-primary flex-1 rounded-xl font-bold"
              />
              <button
                type="submit"
                disabled={sending}
                className="btn btn-sm sm:btn-md btn-primary rounded-xl px-5 font-semibold text-white"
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
