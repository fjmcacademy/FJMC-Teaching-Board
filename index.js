const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();
const LOCK_DAYS = 5;
const LOCK_MS = LOCK_DAYS * 24 * 60 * 60 * 1000;

exports.reserveStudentDevice = onCall({ region: "asia-south1", enforceAppCheck: false }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Please sign in with Google first.");
  const email = (request.auth.token.email || "").toLowerCase();
  if (!email.endsWith("@gmail.com") || request.auth.token.email_verified !== true) {
    throw new HttpsError("permission-denied", "A verified Gmail account is required.");
  }
  const deviceId = request.data && request.data.deviceId;
  if (typeof deviceId !== "string" || deviceId.length < 20 || deviceId.length > 200) {
    throw new HttpsError("invalid-argument", "Invalid device registration.");
  }

  const ref = db.collection("studentDeviceLocks").doc(request.auth.uid);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const now = Date.now();
    if (snap.exists) {
      const data = snap.data();
      const until = data.lockUntil ? data.lockUntil.toMillis() : 0;
      if (until > now && data.deviceId !== deviceId) {
        throw new HttpsError("already-exists",
          "This Gmail is already locked to another device. Try again after the 5-day period.");
      }
      if (until > now && data.deviceId === deviceId) {
        return { allowed: true, lockUntil: data.lockUntil.toDate().toISOString(), reused: true };
      }
    }

    const lockUntil = Timestamp.fromMillis(now + LOCK_MS);
    tx.set(ref, {
      uid: request.auth.uid,
      email,
      deviceId,
      registeredAt: Timestamp.now(),
      lockUntil
    });
    return { allowed: true, lockUntil: lockUntil.toDate().toISOString(), reused: false };
  });
});
