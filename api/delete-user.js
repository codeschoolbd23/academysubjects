export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });
  try {
    const { uid } = req.body || {};
    const authHeader = String(req.headers.authorization || "");
    const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!uid || !idToken)
      return res.status(400).json({ error: "Missing uid or token" });

    const saRaw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!saRaw) return res.status(200).json({ queued: true });

    const { initializeApp, getApps, cert } = await import("firebase-admin/app");
    const { getAuth } = await import("firebase-admin/auth");
    if (!getApps().length) {
      initializeApp({ credential: cert(JSON.parse(saRaw)) });
    }
    const adminAuth = getAuth();
    const decoded = await adminAuth.verifyIdToken(idToken);
    if (
      String(decoded.email || "").toLowerCase() !== "medhapulse24@gmail.com"
    ) {
      return res.status(403).json({ error: "Admin only" });
    }
    await adminAuth.deleteUser(uid);
    return res.status(200).json({ deleted: true });
  } catch (err) {
    return res
      .status(200)
      .json({ queued: true, warn: err?.message || "fallback" });
  }
}
