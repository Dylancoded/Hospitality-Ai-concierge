import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { useCallback, useEffect, useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { firebaseAuth, setCurrentIdToken, signOutFirebase } from "@/lib/firebaseAuth";

export type AuthUser = {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: "firebase";
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
};

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

function fallbackUser(firebaseUser: FirebaseUser): AuthUser {
  const now = new Date();
  return {
    id: 0,
    openId: firebaseUser.uid,
    name: firebaseUser.displayName ?? firebaseUser.email ?? "BTD customer",
    email: firebaseUser.email,
    loginMethod: "firebase",
    role: "user",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
}

export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath } = options ?? {};
  const utils = trpc.useUtils();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(firebaseAuth, async nextUser => {
      setFirebaseUser(nextUser);
      setCurrentIdToken(nextUser ? await nextUser.getIdToken() : null);
      setAuthLoading(false);
      await utils.auth.me.invalidate();
    });
  }, [utils]);

  const meQuery = trpc.auth.me.useQuery(undefined, {
    enabled: Boolean(firebaseUser) && !authLoading,
    retry: false,
    refetchOnWindowFocus: false,
  });


  const logout = useCallback(async () => {
    await signOutFirebase();
    utils.auth.me.setData(undefined, null);
  }, [utils]);

  const user = useMemo(() => {
    if (meQuery.data) return meQuery.data;
    return firebaseUser ? fallbackUser(firebaseUser) : null;
  }, [firebaseUser, meQuery.data]);

  useEffect(() => {
    if (!redirectOnUnauthenticated || authLoading || firebaseUser) return;
    if (typeof window === "undefined") return;
    if (redirectPath && window.location.pathname === redirectPath) return;
    window.location.href = redirectPath ?? "/login";
  }, [authLoading, firebaseUser, redirectOnUnauthenticated, redirectPath]);

  return {
    user,
    loading: authLoading || meQuery.isLoading,
    error: meQuery.error ?? null,
    isAuthenticated: Boolean(firebaseUser),
    refresh: () => meQuery.refetch(),
    logout,
  };
}
