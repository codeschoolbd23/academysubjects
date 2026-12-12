import {
  collection,
  query,
  where,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";

export async function recoverPreviousQuizResults(user) {
  if (!user?.uid || !user?.email) return 0;

  const rawEmail = user.email.trim();
  const lowerEmail = rawEmail.toLowerCase();

  try {
    const qExact = query(
      collection(db, "results"),
      where("userEmail", "==", rawEmail),
    );
    const snap = await getDocs(qExact);

    if (snap.empty) return 0;

    const batch = writeBatch(db);
    let updatedCount = 0;

    snap.docs.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.userId !== user.uid) {
        batch.update(docSnap.ref, {
          userId: user.uid,
          userEmail: lowerEmail,
        });
        updatedCount += 1;
      }
    });

    if (updatedCount > 0) {
      await batch.commit();
    }

    return updatedCount;
  } catch (err) {
    console.error("Result recovery error:", err);
    return 0;
  }
}
