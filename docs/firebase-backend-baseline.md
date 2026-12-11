# BTD Firebase Backend Baseline

## Purpose

This document records the BTD Hospitality Experiences backend state before the staff management platform is expanded. Firebase is the operational system of record for customer-facing and staff-managed business data. The browser does not receive Firebase Admin credentials and does not read Firestore directly.

## Current Firebase Authentication

The website uses Firebase Email/Password Authentication for customer registration, sign-in, password reset, token refresh, and sign-out. The browser obtains a Firebase ID token and attaches it as a Bearer token to tRPC requests. The server verifies the token with the Firebase Admin SDK before constructing the authenticated BTD identity.

Current authorization distinguishes ordinary customers from administrators. The staff platform must extend this into server-controlled manager and departmental staff profiles stored in Firestore, while retaining Firebase Authentication as the identity provider.

## Current Firestore Collections

| Collection | Purpose | Ownership/access boundary |
| --- | --- | --- |
| `conciergeRequests` | Customer briefs, conversation history, request status, internal notes, quotations, attached traveller summaries, timestamps | Created and managed through the server. Customers receive only records matching their Firebase UID. Administrators can list and update all records. |
| `customerProfiles` | Customer contact preferences and profile details | Document ID is the authenticated Firebase UID. Access is mediated by the server. |
| `customerTravellers` | Saved traveller details | Every record contains `ownerOpenId`, which is the authenticated Firebase UID. Server operations enforce ownership. |

## Current Firestore Queries and Indexes

The current application uses document-ID lookups, a single-field `submittedAt` descending query, and single-field equality filters on `ownerOpenId`. Firestore's automatic single-field indexes cover these queries. No manual composite index is currently required.

The staff platform will introduce compound operational queries such as department plus status plus update time. Exact composite indexes will be declared in `firestore.indexes.json` alongside those queries instead of creating speculative indexes.

## Firebase Admin SDK Boundary

The server initializes Firebase Admin from `FIREBASE_SERVICE_ACCOUNT_JSON`. It uses Admin Auth to verify ID tokens and Admin Firestore for all database reads and writes. The service-account value remains a server-side environment secret and must never be embedded in frontend code, committed to source control, or copied into client-visible configuration.

Firestore rules deny all direct browser reads and writes. This is intentional: the server is the authorization boundary for customer ownership, staff permissions, quotations, internal notes, audit events, and email actions.

## Current Email Boundary

Outbound email uses the configured cPanel SMTP mailbox on port 465 with implicit TLS. Quotations route to `info@btdhospitality.co.ke`; department alerts route to the approved Tours, Events, Catering, or Consulting mailbox. Firestore persistence completes before email delivery is attempted, so a temporary SMTP failure does not lose a customer request.

The staff platform will expose server-controlled compose and reply actions. Credentials will stay in server-side environment variables. Email delivery outcomes and staff actions will be recorded in Firestore. Inbound mailbox access requires an IMAP connection and will use on-demand requests so the current autoscaled hosting mode does not require a continuous background process.

## Staff Platform Gaps to Complete

The remaining work is to add `staffProfiles`, request assignment fields, internal activity records, email audit records, manager-controlled staff provisioning, department-scoped server procedures, operational metrics, and responsive staff pages. The manager bootstrap email must be configured before the first manager can access team administration.

## Security Principles

1. Firebase Authentication proves identity; Firestore staff profiles and server middleware determine authorization.
2. Customers can access only their own profile, travellers, requests, conversations, and quotations.
3. Department staff can access only assigned departments and approved operational actions.
4. Managers can access all departments and administer staff access.
5. Mailbox passwords, service-account credentials, and SMTP/IMAP settings remain server-side.
6. Every privileged mutation records actor, action, target, timestamp, and relevant non-secret metadata in Firestore.
7. Direct client access to Firestore remains denied unless a future feature receives a separate rule review.
