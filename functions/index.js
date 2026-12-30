const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

initializeApp();

exports.deleteUserAuth = onCall({ cors: true }, async (request) => {
  const callerEmail = String(request.auth?.token?.email || "").toLowerCase();
  if (callerEmail !== "medhapulse24@gmail.com") {
    throw new HttpsError("permission-denied", "Only admin can delete users.");
  }
  const uid = String(request.data?.uid || "").trim();
  if (!uid) {
    throw new HttpsError("invalid-argument", "User UID is required.");
  }
  try {
    await getAuth().deleteUser(uid);
    return { deleted: true, uid };
  } catch (err) {
    if (err && err.code === "auth/user-not-found") {
      return { deleted: true, uid, alreadyDeleted: true };
    }
    throw new HttpsError(
      "internal",
      err?.message || "Failed to delete user auth",
    );
  }
});
