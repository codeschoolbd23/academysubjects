import { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

function buildKeywordsForRequest(req) {
  const raw =
    `${req.courseId || ""} ${req.courseTitle || ""} ${req.studentClass || ""}`.toLowerCase();
  const kws = new Set();

  if (req.courseId) kws.add(String(req.courseId).toLowerCase().trim());
  if (req.courseTitle) kws.add(String(req.courseTitle).toLowerCase().trim());

  if (/ষষ্ঠ|class\s*6|\b6\b/.test(raw))
    ["ষষ্ঠ", "class 6", "six"].forEach((k) => kws.add(k));
  if (/সপ্তম|class\s*7|\b7\b/.test(raw))
    ["সপ্তম", "class 7", "seven"].forEach((k) => kws.add(k));
  if (/অষ্টম|class\s*8|\b8\b|jsc/.test(raw))
    ["অষ্টম", "class 8", "eight", "jsc"].forEach((k) => kws.add(k));
  if (/নবম|দশম|ssc|class\s*9|class\s*10/.test(raw))
    ["নবম", "দশম", "ssc", "class 9", "class 10"].forEach((k) => kws.add(k));
  if (/একাদশ|দ্বাদশ|hsc|class\s*11|class\s*12|xi|xii/.test(raw)) {
    ["একাদশ", "দ্বাদশ", "hsc", "class 11", "class 12", "xi", "xii"].forEach(
      (k) => kws.add(k),
    );
  }

  if (/medical|মেডিকেল/.test(raw))
    ["medical", "মেডিকেল", "admission"].forEach((k) => kws.add(k));
  if (/engineering|ইঞ্জিনিয়ারিং/.test(raw))
    ["engineering", "ইঞ্জিনিয়ারিং", "admission"].forEach((k) => kws.add(k));
  if (/university|বিশ্ববিদ্যালয়|gst/.test(raw))
    ["university", "বিশ্ববিদ্যালয়", "gst", "admission"].forEach((k) =>
      kws.add(k),
    );

  if (/bcs|বিসিএস/.test(raw))
    ["bcs", "বিসিএস", "job", "চাকরি"].forEach((k) => kws.add(k));
  if (/bank|ব্যাংক/.test(raw))
    ["bank", "ব্যাংক", "job", "চাকরি"].forEach((k) => kws.add(k));
  if (/ntrca|নিবন্ধন/.test(raw))
    ["ntrca", "নিবন্ধন", "job", "চাকরি"].forEach((k) => kws.add(k));
  if (/primary|প্রাইমারি/.test(raw))
    ["primary", "প্রাইমারি", "job", "চাকরি"].forEach((k) => kws.add(k));

  return Array.from(kws).filter((k) => k.length > 1);
}

function matchSubjectsForCourse(allSubjects, req) {
  const keywords = buildKeywordsForRequest(req);
  const rawReq = `${req.courseId || ""} ${req.courseTitle || ""}`.toLowerCase();

  const wantScience = /বিজ্ঞান|science/.test(rawReq);
  const wantHumanities = /মানবিক|humanities|arts/.test(rawReq);
  const wantBusiness = /ব্যবসা|business|commerce/.test(rawReq);
  const hasGroupFilter = wantScience || wantHumanities || wantBusiness;

  const strictMatched = allSubjects.filter((sub) => {
    const targetStr = (
      Array.isArray(sub.targetClasses)
        ? sub.targetClasses.join(" ")
        : String(sub.targetClass || "")
    ).toLowerCase();

    if (targetStr.includes("all")) return true;

    const levelMatched = keywords.some((kw) => targetStr.includes(kw));
    if (!levelMatched) return false;

    if (hasGroupFilter) {
      const subHasGroup =
        /বিজ্ঞান|science|মানবিক|humanities|ব্যবসা|business|সব বিভাগ/.test(
          targetStr,
        );
      if (!subHasGroup || targetStr.includes("সব বিভাগ")) return true;
      if (wantScience && /বিজ্ঞান|science/.test(targetStr)) return true;
      if (wantHumanities && /মানবিক|humanities/.test(targetStr)) return true;
      if (wantBusiness && /ব্যবসা|business/.test(targetStr)) return true;
      return false;
    }

    return true;
  });

  if (strictMatched.length > 0) return strictMatched;

  return allSubjects.filter((sub) => {
    const targetStr = (
      Array.isArray(sub.targetClasses)
        ? sub.targetClasses.join(" ")
        : String(sub.targetClass || "")
    ).toLowerCase();
    return (
      targetStr.includes("all") || keywords.some((kw) => targetStr.includes(kw))
    );
  });
}

export default function AdminPaymentsTab() {
  const [requests, setRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [processingId, setProcessingId] = useState("");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "paymentRequests"), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0),
      );
      setRequests(list);
    });
    return () => unsub();
  }, []);

  const handleGrantCourseAndSubjects = async (req, isResync = false) => {
    const confirmText = isResync
      ? `${req.studentName}-এর "${req.courseTitle}" কোর্সের সকল বিষয়ের পারমিশন ও অ্যাক্সেস পুনরায় সিঙ্ক করতে চান?`
      : `আপনি কি ${req.studentName}-এর "${req.courseTitle}" (৳${req.amount}) পেমেন্ট Approve করে কোর্স, সব বিষয়ের পারমিশন ও প্রিমিয়াম অ্যাক্সেস চালু করতে চান?`;

    if (!window.confirm(confirmText)) return;
    setProcessingId(req.id);
    try {
      await updateDoc(doc(db, "paymentRequests", req.id), {
        status: "approved",
        approvedAt: serverTimestamp(),
      });

      let targetUserId = req.userId || "";
      if (!targetUserId && req.userEmail) {
        const usersSnap = await getDocs(collection(db, "users"));
        const foundUser = usersSnap.docs.find(
          (d) =>
            String(d.data()?.email || "").toLowerCase() ===
            String(req.userEmail).toLowerCase(),
        );
        if (foundUser) targetUserId = foundUser.id;
      }

      if (targetUserId) {
        const userRef = doc(db, "users", targetUserId);
        const userSnap = await getDoc(userRef);
        const uData = userSnap.exists() ? userSnap.data() : {};

        const subsSnap = await getDocs(collection(db, "subjects"));
        const allSubjects = subsSnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        const matchedSubs = matchSubjectsForCourse(allSubjects, req);

        const existingAllowed = Array.isArray(uData.allowedSubjects)
          ? uData.allowedSubjects
          : [];
        const explicitIds = Array.isArray(req.subjectIds) ? req.subjectIds : [];
        const mergedSubjects = Array.from(
          new Set([
            ...existingAllowed,
            ...explicitIds,
            ...matchedSubs.map((s) => s.id),
          ]),
        );

        const subjectPermMap = { ...(uData.subjectPermissions || {}) };
        mergedSubjects.forEach((sid) => {
          subjectPermMap[sid] = true;
        });

        const existingCourses = Array.isArray(uData.enrolledCourses)
          ? uData.enrolledCourses
          : [];
        const updatedCourses = Array.from(
          new Set([...existingCourses, req.courseTitle].filter(Boolean)),
        );

        const prevSec = uData.sectionPermissions || {};
        const nextSec = { ...prevSec };
        const rawTitle = String(req.courseTitle || "").toLowerCase();
        const cat = String(req.courseCategory || "").toLowerCase();
        const cid = String(req.courseId || "").toLowerCase();

        if (
          cat === "admission" ||
          /admission|ভর্তি|medical|engineering|university/.test(rawTitle)
        ) {
          nextSec.admission = true;
          const tracks = Array.isArray(prevSec.allowedAdmissionTracks)
            ? prevSec.allowedAdmissionTracks
            : [];
          const detectedTrack = rawTitle.includes("medical")
            ? "medical"
            : rawTitle.includes("engineering")
              ? "engineering"
              : "university";
          nextSec.allowedAdmissionTracks = Array.from(
            new Set([...tracks, cid || detectedTrack]),
          );
        } else if (
          cat === "job" ||
          /bcs|bank|ntrca|primary|বিসিএস|ব্যাংক|প্রাইমারি/.test(rawTitle)
        ) {
          nextSec.job = true;
          const sectors = Array.isArray(prevSec.allowedJobSectors)
            ? prevSec.allowedJobSectors
            : [];
          const detectedSector = rawTitle.includes("bank")
            ? "bank"
            : rawTitle.includes("ntrca")
              ? "ntrca"
              : rawTitle.includes("primary")
                ? "primary"
                : "bcs";
          nextSec.allowedJobSectors = Array.from(
            new Set([...sectors, cid || detectedSector]),
          );
        } else {
          nextSec.academic = true;
        }

        const finalClass =
          cat === "academic" || (!cat && !nextSec.admission && !nextSec.job)
            ? req.courseTitle || req.courseId || uData.studentClass || ""
            : uData.studentClass || req.courseTitle || "";

        await setDoc(
          userRef,
          {
            isApproved: true,
            isPremium: true,
            premiumMember: true,
            membershipType: "PREMIUM MEMBER",
            paymentStatus: "approved",
            studentClass: finalClass,
            allowedSubjects: mergedSubjects,
            approvedSubjects: mergedSubjects,
            permittedSubjects: mergedSubjects,
            subjectPermissions: subjectPermMap,
            enrolledCourses: updatedCourses,
            sectionPermissions: nextSec,
            approvedCourseTitle: req.courseTitle || "",
            approvedAt: serverTimestamp(),
          },
          { merge: true },
        );

        alert(
          `✅ সফল! "${req.courseTitle}" কোর্সের ${matchedSubs.length}টি বিষয়ের পারমিশন, শ্রেণি এবং প্রিমিয়াম অ্যাক্সেস ${req.studentName}-এর প্রোফাইলে যুক্ত হয়েছে!`,
        );
      }
    } catch (err) {
      alert("অনুমোদন করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setProcessingId("");
    }
  };

  const handleRejectPayment = async (reqId) => {
    if (!window.confirm("আপনি কি এই পেমেন্ট রিকয়েস্টটি বাতিল (Reject) করতে চান?"))
      return;
    try {
      await updateDoc(doc(db, "paymentRequests", reqId), {
        status: "rejected",
      });
    } catch (err) {
      alert("অপারেশন ব্যর্থ হয়েছে: " + err.message);
    }
  };

  const handleDeleteRequest = async (reqId) => {
    if (!window.confirm("এই পেমেন্ট রেকর্ডটি স্থায়ীভাবে মুছে ফেলতে চান?")) return;
    try {
      await deleteDoc(doc(db, "paymentRequests", reqId));
    } catch (err) {
      alert("ডিলিট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const filtered = requests.filter(
    (r) => filterStatus === "all" || r.status === filterStatus,
  );
  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-4 text-left">
      <div className="card border-primary/15 bg-base-100 flex-col justify-between gap-3 rounded-3xl border p-4 shadow-md sm:flex-row sm:items-center">
        <div>
          <h2 className="text-primary text-base font-semibold sm:text-lg">
            💳 শিক্ষার্থী পেমেন্ট এবং অটো-সাবজেক্ট পারমিশন
          </h2>
          <p className="text-base-content/75 mt-0.5 text-xs font-semibold">
            অপেক্ষমান (Pending):{" "}
            <strong className="text-error font-semibold">
              {pendingCount}টি
            </strong>{" "}
            • Approve করলেই কোর্স, সব বিষয়ের পারমিশন ও প্রিমিয়াম অ্যাক্সেস
            স্বয়ংক্রিয়ভাবে চালু হবে
          </p>
        </div>

        <div className="join flex-wrap">
          {[
            { id: "all", label: `সব (${requests.length})` },
            { id: "pending", label: `Pending (${pendingCount})` },
            { id: "approved", label: "Approved" },
            { id: "rejected", label: "Rejected" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`btn btn-xs sm:btn-sm join-item font-semibold ${filterStatus === tab.id ? "btn-primary text-white" : "btn-outline btn-primary"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card border-base-300 bg-base-100 text-base-content/60 rounded-3xl border p-8 text-center text-xs font-bold">
          এই ক্যাটাগরিতে কোনো পেমেন্ট রিকয়েস্ট নেই।
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="card border-primary/15 border-l-secondary bg-base-100 space-y-3 rounded-2xl border border-l-4 p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`badge badge-xs font-semibold uppercase ${req.status === "approved" ? "badge-success text-white" : req.status === "rejected" ? "badge-error text-white" : "badge-warning text-neutral"}`}
                  >
                    {req.status === "approved"
                      ? "✓ APPROVED & SUBJECTS PERMITTED"
                      : req.status === "rejected"
                        ? "✕ REJECTED"
                        : "⏳ PENDING REVIEW"}
                  </span>
                  <h3 className="text-primary mt-1.5 text-sm font-semibold sm:text-base">
                    {req.studentName}
                  </h3>
                  <p className="text-base-content/70 text-[11px] font-semibold">
                    {req.userEmail}
                  </p>
                </div>
                <span className="badge badge-lg badge-primary font-semibold text-white">
                  ৳{req.amount}
                </span>
              </div>

              <div className="border-base-300 bg-base-200/70 space-y-1 rounded-2xl border p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-primary font-semibold">
                    📘 নির্বাচিত কোর্স:
                  </span>
                  <span className="badge badge-secondary badge-sm font-semibold text-white">
                    {req.courseTitle}
                  </span>
                </div>
                <div className="text-base-content pt-1 font-bold">
                  মাধ্যম: <span className="text-primary">{req.method}</span> •
                  নম্বর: <span className="text-primary">{req.senderNumber}</span>
                </div>
                <div className="text-secondary font-semibold">
                  TrxID:{" "}
                  <span className="font-mono tracking-wider uppercase">
                    {req.trxId}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {req.status !== "approved" ? (
                  <button
                    type="button"
                    disabled={processingId === req.id}
                    onClick={() => handleGrantCourseAndSubjects(req, false)}
                    className="btn btn-xs sm:btn-sm btn-success rounded-full font-semibold text-white shadow-xs"
                  >
                    {processingId === req.id
                      ? "..."
                      : "✅ Approve & Grant All Subjects"}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={processingId === req.id}
                    onClick={() => handleGrantCourseAndSubjects(req, true)}
                    className="btn btn-xs sm:btn-sm btn-outline btn-primary rounded-full font-semibold"
                  >
                    {processingId === req.id
                      ? "..."
                      : "🔄 Re-Sync Subjects & Access"}
                  </button>
                )}

                {req.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => handleRejectPayment(req.id)}
                    className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full font-semibold"
                  >
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteRequest(req.id)}
                  style={{
                    backgroundColor: "#dc2626",
                    borderColor: "#991b1b",
                    color: "#ffffff",
                  }}
                  className="btn btn-xs sm:btn-sm btn-error rounded-full font-semibold text-white"
                >
                  ডিলিট
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
