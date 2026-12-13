import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

function matchesUserScope(item, userCls, isJobUser) {
  const sec = String(item.sector || item.category || "").toLowerCase();
  const ic = String(
    item.className || item.class || item.studentClass || "",
  ).trim();
  const icLow = ic.toLowerCase();

  if (isJobUser) {
    return (
      sec.includes("job") ||
      icLow.includes("job") ||
      icLow.includes("bcs") ||
      icLow.includes("bank") ||
      icLow.includes("primary") ||
      icLow.includes("ntrca") ||
      icLow.includes("জব")
    );
  }
  if (sec.includes("job") || icLow.includes("job") || icLow.includes("bcs"))
    return false;
  if (!userCls || !ic) return true;
  return ic === userCls || userCls.includes(ic) || ic.includes(userCls);
}

export async function fetchUserNotifications(
  userCls,
  isJobUser,
  permittedSet = null,
) {
  const [qSnap, pSnap, bSnap] = await Promise.all([
    getDocs(collection(db, "quizBanks")).catch(() => null),
    getDocs(collection(db, "pdfs")).catch(() => null),
    getDocs(collection(db, "books")).catch(() => null),
  ]);

  const items = [];
  const toMs = (t) => (t?.toMillis ? t.toMillis() : Number(t || 0));

  if (qSnap) {
    qSnap.docs.forEach((d) => {
      const data = d.data();
      if (!matchesUserScope(data, userCls, isJobUser)) return;
      if (
        permittedSet &&
        permittedSet.size > 0 &&
        data.subjectId &&
        !permittedSet.has(String(data.subjectId).toLowerCase())
      )
        return;
      items.push({
        id: "quiz_" + d.id,
        type: "NEW",
        badgeColor: "badge-error text-white",
        title: data.title || data.chapterName || "নতুন কুইজ যুক্ত হয়েছে",
        path: isJobUser
          ? "/job/model-test"
          : data.subjectId
            ? `/quiz?subjectId=${data.subjectId}`
            : "/",
        time: toMs(data.createdAt || data.updatedAt),
      });
    });
  }

  if (pSnap) {
    pSnap.docs.forEach((d) => {
      const data = d.data();
      if (!matchesUserScope(data, userCls, isJobUser)) return;
      items.push({
        id: "pdf_" + d.id,
        type: "লেকচার শিট পিডিএফ",
        badgeColor: "badge-secondary text-white",
        title: data.title || data.fileName || "নতুন লেকচার শিট আপলোড হয়েছে",
        path: isJobUser ? "/job/lectures" : "/lecture-pdfs",
        time: toMs(data.createdAt || data.updatedAt),
      });
    });
  }

  if (bSnap) {
    bSnap.docs.forEach((d) => {
      const data = d.data();
      if (!matchesUserScope(data, userCls, isJobUser)) return;
      items.push({
        id: "book_" + d.id,
        type: "পাঠ্যবই ও গাইড",
        badgeColor: "badge-primary text-white",
        title: data.title || data.bookName || "নতুন বই বা গাইড যুক্ত হয়েছে",
        path: "/books",
        time: toMs(data.createdAt || data.updatedAt),
      });
    });
  }

  return items.sort((a, b) => b.time - a.time).slice(0, 15);
}
