FJMC TEACHING BOARD — MULTI-TEACHER SAAS PACKAGE

PROJECT
- Firebase project ID: fjmc-teaching
- Windows desktop app: npm install, npm start, npm run dist
- Student website: https://fjmc-teaching.web.app

IMPORTANT: This package adds a secure role-based SaaS foundation. Existing accounts must be bootstrapped/approved as teachers by Super Admin before opening the board. New signups enter the pending teacher queue. Teachers create student Firebase email/password accounts from their dashboard.

1) FIREBASE CONSOLE
- Authentication: enable Email/Password and Google providers.
- Authentication > Settings > Authorized domains: add localhost and fjmc-teaching.web.app.
- Create/enable Cloud Firestore in production mode.
- Ensure Firebase project has Blaze billing enabled if required for Cloud Functions deployment in your region/project.
- Set up Firebase Functions runtime Node.js 22.

2) DEPLOY BACKEND + RULES + WEBSITE
Open CMD in this folder (the folder containing firebase.json):
  npm install
  npm install -g firebase-tools
  firebase login
  firebase use fjmc-teaching
  cd functions
  npm install
  cd ..
  firebase functions:secrets:set ADMIN_BOOTSTRAP_KEY
  firebase deploy --only functions,firestore:rules,hosting
When asked for ADMIN_BOOTSTRAP_KEY, enter a long private secret and keep it safe. Do not put it in the HTML or share it.

3) CREATE YOUR SUPER ADMIN
- Open the Windows app or https://fjmc-teaching.web.app.
- Sign up / sign in using the Gmail that should own Super Admin.
- After sign-in, the pending screen shows First-time Super Admin setup. Enter the private ADMIN_BOOTSTRAP_KEY and click Activate this account as Super Admin.
- The app signs you out after activation. Sign in again; the Super Admin dashboard will load.

4) TEACHER SALES / APPROVAL
- Each teacher creates their own account with Gmail/password or Google Sign-In and presses Request Teacher Access.
- Super Admin opens Teacher Accounts and approves the teacher as Monthly, Yearly, or Lifetime.
- This version records manual plan activation. It does not collect online payments or auto-renew subscriptions.

5) TEACHER / STUDENT
- Active teacher opens Teacher Dashboard > Open FJMC Teaching Board.
- Teacher creates student account with student's email and a temporary password (minimum 8 characters). Share credentials privately; student can later change password using Firebase password reset flow (not yet surfaced in dashboard).
- Student signs in with that email/password and can join only an active Live Class link belonging to the teacher who created the student account.
- Teacher and student accounts remain separated by tenantId in Firebase.

6) WINDOWS INSTALLER
From this folder:
  npm install
  npm start
  npm run dist
Installer output is in dist/.

7) DEVICE LOCK LIMITATION
The current 5-day one-device control uses a browser/device-local identifier and Firestore lock. It is not hardware attestation; clearing app/browser data or reinstalling can reset the local identifier. For high-assurance enforcement, add platform attestation/App Check and a managed device identity workflow.

8) LIVE CLASS LIMITATION
The existing PeerJS/WebRTC transport is preserved. It is peer-to-peer and teacher upload bandwidth increases with each student. For large classes, deploy an SFU such as LiveKit and integrate its token service; the sample livekit folder is not wired into the current transport.

9) API KEY
Firebase web apiKey is a public client identifier, not a server secret. Never expose the Admin SDK service account key or bootstrap secret in frontend files.
