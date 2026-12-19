FJMC TEACHING BOARD + FIREBASE LOGIN SETUP

A. LOCAL APP
1. Install Node.js LTS.
2. Open CMD in the extracted love-main folder (same folder as package.json).
3. Run:
   npm install
   npm start

NOTE: Firebase Google sign-in requires internet. The Electron wrapper currently opens board/index.html.
If Google popup reports auth/unauthorized-domain, add localhost to Firebase Authentication > Settings > Authorized domains
and use the hosted web version (section D) for login testing. Do not disable authentication to bypass this.

B. FIREBASE CONSOLE
1. Open https://console.firebase.google.com/ and select fjmc-teaching.
2. Authentication > Get started > Sign-in method > enable Google.
3. Authentication > Settings > Authorized domains: ensure fjmc-teaching.firebaseapp.com and localhost are listed.
4. Firestore Database > Create database.
5. Project settings > Your apps: the supplied web config is already in board/index.html.
6. For Cloud Functions deployment, switch the Firebase project to the Blaze plan (Cloud Functions deployment may require billing).

C. DEPLOY SECURE DEVICE LOCK + RULES
Install Firebase CLI:
   npm install -g firebase-tools
Then in love-main folder:
   firebase login
   firebase use --add
   (select fjmc-teaching; if no .firebaserc is created, run firebase use fjmc-teaching)
   cd functions
   npm install
   cd ..
   firebase deploy --only functions,firestore:rules

The callable function reserves a Gmail account to one browser installation for 5 days.
The same browser installation can rejoin during those 5 days. Another device is rejected until expiry.
After 5 days, the next successful join can register a new device for another 5 days.

D. AUTHORIZE TEACHERS
1. Firebase Console > Authentication > Users.
2. Sign in once from the teacher login page with the teacher's Google account.
3. Copy that user's UID from Authentication > Users.
4. Firestore Database > Data > Start collection: teachers
   Document ID = exact teacher UID
   Field: active (boolean) = true
5. Only UIDs with teachers/{UID}.active == true can open the teacher board.
To revoke access, set active=false or delete the teacher document.

E. FIRESTORE RULES
The supplied firestore.rules is the complete rules file for this starter:
- teachers can read only their own authorization record.
- studentDeviceLocks cannot be read or written by clients.
- all other paths are denied by default.
The Cloud Function uses Admin SDK and can write the lock document securely.

IMPORTANT LIMITATIONS / SECURITY
- Device identity is a persistent random ID stored in browser local storage. It is not a hardware ID.
  Clearing app/browser data, reinstalling, or using a different browser profile can create a new ID.
  For stronger anti-sharing protection, use App Check + a managed device attestation strategy; ordinary
  websites cannot guarantee a unique physical device identity.
- Student login is Google sign-in (not merely typing an unverified Gmail address).
- Firebase config apiKey is a public web-app identifier, not a server secret. Never put service-account keys
  or LiveKit API secrets in index.html.
- This ZIP contains a PeerJS live board. It does not migrate the live transport to LiveKit.
- The existing Electron wrapper loads board/index.html; the duplicate is included for that path.
