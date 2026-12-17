import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

function normalizeClassArray(targetClass, targetClasses) {
  const arr =
    Array.isArray(targetClasses) && targetClasses.length > 0
      ? targetClasses
      : String(targetClass || "").split(",");
  const cleaned = Array.from(
    new Set(arr.map((x) => String(x || "").trim()).filter(Boolean)),
  );
  return cleaned.length > 0 ? cleaned : ["all"];
}

export async function createSubjectUnified({
  title,
  targetClass,
  targetClasses,
  badge,
  order,
}) {
  const cleanTitle = String(title || "").trim();
  if (!cleanTitle) throw new Error("বিষয়ের নাম দিন।");
  const clsList = normalizeClassArray(targetClass, targetClasses);
  const orderNum =
    order !== undefined && order !== "" && !Number.isNaN(Number(order))
      ? Number(order)
      : 500;

  return addDoc(collection(db, "subjects"), {
    title: cleanTitle,
    name: cleanTitle,
    targetClass: clsList.join(", "),
    targetClasses: clsList,
    badge: String(badge || "").trim() || cleanTitle.slice(0, 2).toUpperCase(),
    order: orderNum,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateSubjectEverywhere(
  subId,
  { title, targetClass, targetClasses, badge, order },
) {
  const cleanId = String(subId || "").trim();
  const cleanTitle = String(title || "").trim();
  if (!cleanId || !cleanTitle) return;
  const clsList = normalizeClassArray(targetClass, targetClasses);
  const orderNum =
    order !== undefined && order !== "" && !Number.isNaN(Number(order))
      ? Number(order)
      : null;

  await updateDoc(doc(db, "subjects", cleanId), {
    title: cleanTitle,
    name: cleanTitle,
    targetClass: clsList.join(", "),
    targetClasses: clsList,
    badge: String(badge || "").trim() || cleanTitle.slice(0, 2).toUpperCase(),
    ...(orderNum !== null ? { order: orderNum } : {}),
    updatedAt: serverTimestamp(),
  });

  const linkedCols = ["quizBanks", "subjectPdfs", "subjectVideos"];
  for (const colName of linkedCols) {
    try {
      const snap = await getDocs(
        query(collection(db, colName), where("subjectId", "==", cleanId)),
      );
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((d) =>
          batch.update(d.ref, { subjectName: cleanTitle }),
        );
        await batch.commit();
      }
    } catch {}
  }
}

export async function deleteSubjectEverywhere(subId) {
  const cleanId = String(subId || "").trim();
  if (!cleanId) return;

  await deleteDoc(doc(db, "subjects", cleanId));

  const linkedCols = ["quizBanks", "subjectPdfs", "subjectVideos"];
  for (const colName of linkedCols) {
    try {
      const snap = await getDocs(
        query(collection(db, colName), where("subjectId", "==", cleanId)),
      );
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
    } catch {}
  }

  try {
    const usersSnap = await getDocs(
      query(
        collection(db, "users"),
        where("allowedSubjects", "array-contains", cleanId),
      ),
    );
    if (!usersSnap.empty) {
      const batch = writeBatch(db);
      usersSnap.docs.forEach((uDoc) => {
        const prev = Array.isArray(uDoc.data()?.allowedSubjects)
          ? uDoc.data().allowedSubjects
          : [];
        batch.update(uDoc.ref, {
          allowedSubjects: prev.filter((id) => id !== cleanId),
        });
      });
      await batch.commit();
    }
  } catch {}
}
