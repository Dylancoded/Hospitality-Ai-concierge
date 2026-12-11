# BTD commercial-readiness database audit

Audit date: 2026-08-29.

## Persistence split

| Feature | Current system of record | Status |
|---|---|---|
| Manus OAuth identity, email, role, sign-in timestamps | SQL `users` table via `DATABASE_URL` | Connected and required by the current authentication callback |
| Customer profile | Firebase Firestore `customerProfiles` | Connected through the Firebase Admin SDK |
| Saved traveller details | Firebase Firestore `customerTravellers` | Connected and owner-scoped |
| Submitted concierge requests | Firebase Firestore `conciergeRequests` | Connected; includes intake, conversation captured at submission, quotation, status, and traveller summaries |
| Customer request history | Firebase Firestore `conciergeRequests` | Connected through an owner-scoped server procedure |
| BTD team request review and quotation updates | Firebase Firestore `conciergeRequests` | Connected through admin-only procedures |
| Pre-submission public chat | Not persisted | Conversation is retained only when the visitor submits a request |
| Owner alerts | Manus notification service | Operational integration, not a database |

## Security posture

Firestore is accessed only by the server-side Firebase Admin SDK. The checked-in `firestore.rules` file denies all direct client reads and writes, so the browser cannot query customer records directly. Server procedures enforce the authenticated `openId` for customer data and the admin role for team request management.

## Launch decision required

The website is not configured as a single-Firebase data architecture because the current Manus OAuth system persists authentication identities in the platform SQL database. Keeping that split is the lowest-risk commercial-launch path; moving identities to Firebase would require a separate Firebase Authentication migration and an explicit provider decision.

## Commercial launch gaps to resolve

1. Confirm whether the platform SQL `users` table may remain as the authentication identity store. If yes, no database migration is required for current features.
2. Rotate the Firebase service-account private key before commercial launch because the original credential was shared during setup, then update the project secret with the replacement key.
3. Confirm the production domain and business contact/notification destination. The current published domain is `btdexperts-6c5dsrwz.manus.space`.
4. Confirm the business privacy policy, terms, data-retention period, and customer consent wording with the business owner/legal reviewer.
5. Confirm who will monitor and respond to new quotation requests; the current workflow is human-reviewed and does not claim live inventory or automatic booking.

## Current email-routing status

BTD has confirmed that cPanel uses SMTP port 465 and does not provide port 587. The application can resolve `mail.btdhospitality.co.ke` and reach the configured TCP endpoint, but the SMTP verification on port 465 times out before the server greeting. This indicates an external hosting/firewall or relay reachability issue, not a verified mailbox-authentication failure. Department email routing is therefore paused until the cPanel provider confirms an externally reachable relay or allows port 465 from the application host.

The current safe fallback is unchanged: submitted requests are written to Firebase, and the existing project-owner notification path may alert the BTD owner. The site must not report department email delivery as successful until the SMTP verification test passes.
