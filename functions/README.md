# BTD Firebase Functions

This TypeScript workspace contains the serverless backend for the `btd-experts` Firebase project. It exports authenticated callable APIs for briefs, orders, staff access, and Concierge chats, plus a Firestore-triggered email outbox processor.

Use the repository-level commands:

```bash
pnpm firebase:functions:build
pnpm firebase:functions:test
pnpm firebase:emulators
pnpm firebase:deploy
```

Production deployment requires Firebase CLI authentication, the Blaze plan, non-secret parameter values, and the `SMTP_PASSWORD` and `CONCIERGE_MODEL_API_KEY` secrets. See `docs/firebase-functions-backend-guide.md` for the complete procedure.
