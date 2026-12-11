import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { verifyFirebaseIdToken } from "../firebase";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

function firebaseUserFromClaims(claims: Awaited<ReturnType<typeof verifyFirebaseIdToken>>): User {
  const now = new Date();
  const email = claims.email ?? null;
  const adminEmails = (process.env.ADMIN_EMAILS ?? process.env.FIREBASE_ADMIN_EMAILS ?? "")
    .split(",")
    .map(value => value.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = claims.admin === true || (!!email && adminEmails.includes(email.toLowerCase()));

  return {
    id: 0,
    openId: claims.uid,
    name: claims.name ?? email ?? "BTD customer",
    email,
    loginMethod: "firebase",
    role: isAdmin ? "admin" : "user",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
}

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;
  const authHeader = opts.req.headers.authorization;

  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    try {
      const claims = await verifyFirebaseIdToken(authHeader.slice(7));
      user = firebaseUserFromClaims(claims);
    } catch (error) {
      console.warn("[Firebase Auth] ID token verification failed", String(error));
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
