# BTD Firebase Functions Backend Guide

**Project:** `btd-experts`
**Application:** BTD Hospitality Experiences
**Prepared by:** Manus AI
**Functions runtime:** Node.js 22, TypeScript, Cloud Functions 2nd generation
**Functions region:** `us-central1`

## 1. What Has Been Initialized

The repository now contains a standard TypeScript Firebase Functions codebase under `functions/`, a `.firebaserc` alias targeting `btd-experts`, `firebase.json` emulator and deployment configuration, Firestore rules, and explicit composite indexes. Firebase's current documentation supports initializing TypeScript Functions as a separate `functions/` project that compiles before deployment.[1] Node.js 20 and 22 are currently supported, so this workspace uses Node.js 22.[2]

The existing Firestore database is in `nam5`. Firebase recommends placing Functions close to the Firestore database, and maps `nam5` to `us-central1`; therefore every BTD function is configured in `us-central1`.[3]

| Backend area | Firebase implementation |
| --- | --- |
| Identity | Firebase Email/Password Authentication and callable authentication context |
| Customer briefs | `conciergeRequests` collection |
| Orders | `orders` collection |
| Concierge history | `conciergeConversations` collection |
| Staff access | `staffProfiles` collection plus Firebase custom claims |
| Audit history | `staffAuditEvents` collection |
| Reliable email handoff | `emailDispatches` outbox collection and Firestore trigger |
| Duplicate-request protection | `apiIdempotency` collection |

## 2. Exported Backend APIs

Callable Functions automatically carry Firebase Authentication tokens when called through the Firebase client SDK; the backend still explicitly rejects unauthenticated or unauthorized operations.[4]

| Function | Caller | Purpose |
| --- | --- | --- |
| `createBrief` | Authenticated customer | Creates a validated, idempotent customer brief and queues a department alert |
| `getMyBriefs` | Authenticated customer | Returns only the caller's briefs |
| `listBriefs` | Active staff or manager | Lists department-scoped operational briefs |
| `updateBrief` | Active staff or manager | Updates status, assignment, priority, notes, or quotation with version checks |
| `createOrderFromBrief` | Active staff or manager | Creates one order per brief through a Firestore transaction |
| `getMyOrders` | Authenticated customer | Returns only the caller's orders |
| `listOrders` | Active staff or manager | Lists manager-wide or department-scoped orders |
| `updateOrder` | Active staff or manager | Applies controlled order status transitions with version checks |
| `aiconcierge` | Authenticated customer | Calls the configured model endpoint and stores customer-owned conversation history |
| `claimManagerAccess` | Configured bootstrap manager | Creates the first manager profile and custom claim |
| `getStaffContext` | Active staff or manager | Returns the caller's staff role and departments |
| `listStaffProfiles` | Manager only | Lists staff access profiles |
| `upsertStaffProfile` | Manager only | Creates or updates Firebase users, roles, departments, and optional invite email |
| `processEmailDispatch` | Firestore trigger | Sends queued BTD email and records sent or failed delivery metadata |

## 3. Security Model

The browser does not read or write Firestore directly. `firestore.rules` denies all client access, while Cloud Functions and the existing application server use the Firebase Admin SDK. This keeps ownership checks, staff authorization, order transitions, and email credentials on trusted servers.

Customers can read only data queried by their verified Firebase UID. Staff access requires an active `staffProfiles/{uid}` document. Department staff receive only assigned departments, while managers receive all departments and can manage staff. Privileged writes add an audit event with the actor UID, email, action, target, timestamp, department, and non-secret metadata.

Orders use optimistic concurrency through `expectedVersion`; stale updates fail rather than overwrite another staff member's work. Order states can move only through defined forward transitions. Brief creation uses an authenticated idempotency key, and order creation uses the brief ID as its stable order ID.

## 4. Firestore Collections

| Collection | Key fields | Retention/operations note |
| --- | --- | --- |
| `conciergeRequests` | `ownerOpenId`, `assignedDepartment`, `status`, `priority`, `version`, `updatedAt` | Existing customer briefs remain compatible; new Functions add operational fields |
| `orders` | `briefId`, `ownerOpenId`, `department`, `status`, `version`, `updatedAt` | One order document per source brief |
| `conciergeConversations` | `ownerOpenId`, `messages`, `intake`, `updatedAt` | Ownership is checked before updates |
| `staffProfiles` | `email`, `role`, `departments`, `active` | Managers control access; deactivation disables Firebase sign-in |
| `staffAuditEvents` | `actorUid`, `action`, `targetType`, `targetId`, `createdAt` | Append-only through server code |
| `emailDispatches` | `to`, `category`, `status`, `attempts`, `messageId`, `updatedAt` | SMTP password is never stored in Firestore |
| `apiIdempotency` | `ownerUid`, `scope`, `briefId`, `createdAt` | Prevents duplicate brief submission |

The required composite indexes are already declared in `firestore.indexes.json` for customer history and department/status operational views. Deploying the Firestore target creates them; monitor the Firebase Console until each index shows **Enabled**.

## 5. Firebase Console Preparation

Open the [Firebase Console](https://console.firebase.google.com/project/btd-experts/overview) and confirm the project ID is `btd-experts`. Email/Password Authentication and Firestore already exist for this website. To deploy Cloud Functions, Firebase requires the project to use the Blaze plan.[2]

In **Build → Authentication → Sign-in method**, keep Email/Password enabled. In **Build → Firestore Database**, verify that the default database remains in `nam5`. Do not try to change this location; Firestore database locations are immutable after provisioning.[5]

In **Project settings → General → Your apps**, keep the existing Web App configuration. The browser SDK values are identifiers, not Admin credentials. The service-account JSON and all email/model secrets must remain server-side.

## 6. Local Development

From the repository root, run:

```bash
pnpm firebase:functions:build
pnpm firebase:functions:test
pnpm firebase:emulators
```

The emulator configuration starts Authentication on port `9099`, Firestore on `8080`, Functions on `5001`, and the Emulator UI on `4000`. Firebase recommends compiling TypeScript before emulation and supports testing callable, HTTP, Auth, Firestore, and background triggers locally.[1] [6]

To make the website call local Functions during development, set `VITE_USE_FIREBASE_EMULATORS=true` through the website's environment management. Do not enable that flag in production.

## 7. Production Parameters and Secrets

Copy `functions/env.example` to `functions/.env.btd-experts` on the deployment machine and replace placeholders. The non-secret values are:

| Parameter | Required value |
| --- | --- |
| `SMTP_HOST` | `mail.btdhospitality.co.ke` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | `info@btdhospitality.co.ke` |
| `SMTP_SECURE` | `true` |
| `BOOTSTRAP_MANAGER_EMAIL` | The first manager's Firebase login email |
| `CONCIERGE_MODEL_API_URL` | An approved OpenAI-compatible chat-completions endpoint |
| `CONCIERGE_MODEL` | The approved model ID, currently `gpt-5-mini` if supported by that endpoint |

Firebase recommends parameterized configuration for deploy-time validation and Secret Manager for passwords and API keys.[7] Authenticate the CLI and set the two secrets from the repository root:

```bash
pnpm --dir functions exec firebase login
pnpm --dir functions exec firebase functions:secrets:set SMTP_PASSWORD --project btd-experts
pnpm --dir functions exec firebase functions:secrets:set CONCIERGE_MODEL_API_KEY --project btd-experts
```

Never paste secret values into source files, `.firebaserc`, `firebase.json`, Firestore, or this guide. After rotating a secret, redeploy every function that references it.[7]

## 8. Deployment

After authenticating the Firebase CLI with an account that has deployment permission, run:

```bash
pnpm firebase:functions:build
pnpm firebase:functions:test
pnpm firebase:deploy
```

The deployment script targets only `btd-experts` and deploys Functions, Firestore rules, and indexes. Deployment is intentionally not automatic from the website hosting checkpoint because Firebase uses a separate Google Cloud runtime and requires the Firebase account owner to authorize billing, IAM, parameters, and Secret Manager.

After deployment, verify the Functions list in **Build → Functions**, confirm the composite indexes are **Enabled**, and inspect **Functions → Logs** for initialization errors. Do not test with real customer data until `claimManagerAccess`, a test brief, order creation, and email delivery have all been validated using internal BTD accounts.

## 9. First Manager Setup

Set `BOOTSTRAP_MANAGER_EMAIL` to the intended manager's exact Firebase login email before deployment. The manager should create or sign in to that Firebase account, call `claimManagerAccess` once, then refresh the Firebase ID token by signing out and back in. The function creates `staffProfiles/{uid}` and sets manager custom claims.

After the first manager is active, use `upsertStaffProfile` to create staff users, assign one or more departments, activate or deactivate access, and optionally queue a password-setup email. Staff members use the same Firebase login system as customers, but access to operations APIs depends on their active staff profile.

## 10. Controlled Website Migration

The live website currently uses its existing tRPC server for Concierge and account workflows. It should not switch to Cloud Functions until the Functions are deployed and configured, because doing so earlier would break live requests. A typed adapter now exists at `client/src/lib/firebaseFunctions.ts`.

Use this migration sequence:

| Step | Website workflow | Firebase callable |
| --- | --- | --- |
| 1 | Staff platform authentication and context | `claimManagerAccess`, `getStaffContext` |
| 2 | Staff request and order management | `listBriefs`, `updateBrief`, `createOrderFromBrief`, `listOrders`, `updateOrder` |
| 3 | Customer account history | `getMyBriefs`, `getMyOrders` |
| 4 | New brief submission | `createBrief` |
| 5 | Concierge chat | `aiconcierge` |
| 6 | Retire duplicate tRPC mutations | Only after production verification and rollback readiness |

This staged approach preserves one Firestore system of record while preventing duplicate writes, duplicate emails, or a sudden customer-facing outage.

## 11. Operational Checklist

| Check | Expected result |
| --- | --- |
| Functions build | TypeScript compiles without errors |
| Functions tests | 17 tests pass |
| Emulator export loading | All 14 Functions exports initialize |
| Firestore rules | Direct browser reads/writes remain denied |
| Index deployment | All declared indexes become **Enabled** |
| Manager bootstrap | Configured email obtains manager profile and refreshed token |
| Staff authorization | Department staff cannot read another department |
| Idempotency | Repeating the same brief key returns the original brief |
| Order concurrency | Stale `expectedVersion` updates fail |
| Email outbox | Each dispatch records `queued`, `sending`, then `sent` or `failed` |
| Concierge provider | Model endpoint returns validated JSON and conversation history persists |

## References

[1]: https://firebase.google.com/docs/functions/typescript "Use TypeScript for Cloud Functions"
[2]: https://firebase.google.com/docs/functions/get-started "Get started: write, test, and deploy your first functions"
[3]: https://firebase.google.com/docs/functions/locations "Cloud Functions locations"
[4]: https://firebase.google.com/docs/functions/callable "Call functions from your app"
[5]: https://firebase.google.com/docs/firestore/locations "Cloud Firestore locations"
[6]: https://firebase.google.com/docs/functions/local-emulator "Run functions locally"
[7]: https://firebase.google.com/docs/functions/config-env "Configure your environment"
