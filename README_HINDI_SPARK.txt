FJMC TEACHING BOARD — FIREBASE SPARK COMPATIBLE SETUP

Important: This build does NOT use Cloud Functions or Secret Manager. Do not run `firebase functions:secrets:set` and do not deploy functions. Firebase Authentication + Firestore + Hosting can be used on Spark subject to Firebase quotas and current product limits.

1) Install dependencies in love-main: npm install
2) Firebase CLI: npm install -g firebase-tools
3) Login/select project: firebase login ; firebase use fjmc-teaching
4) Enable Authentication Email/Password and Google in Firebase Console.
5) Create Firestore Database if not already created.
6) Deploy rules and hosting: firebase deploy --only firestore:rules,hosting
7) Create your first Super Admin manually:
   a. Sign in once through the app with the Gmail that should be the owner/admin account.
   b. Firebase Console > Authentication > Users: copy that account's UID.
   c. Firestore Database > Start collection `admins`; document ID = that UID; add field `createdAt` (timestamp) or `email` (string). This marker authorizes the admin.
   d. Also create collection `users`, document ID = the same UID, with fields: `uid` (string UID), `email` (string), `displayName` (string), `role` (string `admin`), `active` (boolean true). The app reads this profile to show the Admin Dashboard.
   e. Sign out and sign in again.
8) Teacher signup creates a pending request. Admin approves from Admin Dashboard and chooses Monthly/Yearly/Lifetime.
9) Teacher creates student accounts from Teacher Dashboard. Student email/password are created with a secondary Firebase Auth app so the teacher stays signed in.
10) Windows app: npm start ; installer: npm run dist. Hosting is required for student mobile links; Electron desktop alone is not a public student website.

Security/limitations:
- The 5-day device lock is based on a browser/app local-storage device ID. It is not hardware attestation and can be reset by clearing app/browser data or reinstalling. Strong hardware binding is not available from ordinary web Firebase Auth.
- Admin role is manually provisioned in Firestore Console. Protect the admin Gmail with 2FA and never give others Firestore Console access.
- Client-side Firebase Auth account creation is used for students; teacher's browser creates the account via a secondary auth instance. Test with a non-production account first.
- Live video transport is still the existing PeerJS/WebRTC implementation; Firebase Hosting/Auth does not itself relay video. NAT/firewall/network limitations may apply.
- This build does not include payment processing. Admin activates plans manually. Spark plan quotas apply; if you exceed free quotas, Firebase may require billing upgrade.
- Existing project data/rules may be affected by publishing these replacement rules. Review before publishing if you already store other collections.
