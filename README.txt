MZ HUB PWA starter v3

Includes public sample posts viewable without login, Download/Install PWA action, responsive service pages, and chat UI with image/video file picker.

IMPORTANT: This is a front-end demo only. Real registration/login, message delivery, file uploads, public post management, admin roles and chat ON/OFF require a secure backend. The selected chat attachment is NOT uploaded. Do not enter real passwords or sensitive files.

Free launch option: static hosting on a free tier such as Cloudflare Pages or GitHub Pages, and Firebase Spark for authentication/database/storage subject to quotas and current terms. Deploy over HTTPS for PWA installation. SMS, custom domains or usage beyond free quotas may cost money.

Admin permissions must be enforced server-side (e.g. Firebase custom claims and Firestore/Storage security rules), never only by hiding buttons in the browser. Public users should read only published posts; only admin can add/edit/delete posts and toggle chat availability.

Local test: python -m http.server 8000, then open http://localhost:8000.
