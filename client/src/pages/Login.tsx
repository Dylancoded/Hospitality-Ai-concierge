import { confirmPasswordReset, createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { ArrowRight, KeyRound, LogIn, Mail, UserPlus } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { firebaseAuth } from "@/lib/firebaseAuth";
import { getPostLoginPath } from "@/lib/loginRedirect";
import { executeRecaptcha } from "@/lib/recaptcha";
import { SiteLayout } from "@/components/SiteLayout";

export type LoginMode = "login" | "register" | "reset";
export type LoginAuthApi = {
  reset: (email: string) => Promise<unknown>;
  register: (email: string, password: string) => Promise<{ user: unknown }>;
  updateProfile: (user: unknown, profile: { displayName: string }) => Promise<unknown>;
  signIn: (email: string, password: string) => Promise<unknown>;
};

const firebaseLoginApi: LoginAuthApi = {
  reset: email => sendPasswordResetEmail(firebaseAuth, email),
  register: (email, password) => createUserWithEmailAndPassword(firebaseAuth, email, password),
  updateProfile: (user, profile) => updateProfile(user as Parameters<typeof updateProfile>[0], profile),
  signIn: (email, password) => signInWithEmailAndPassword(firebaseAuth, email, password),
};

export async function submitLogin(mode: LoginMode, values: { name: string; email: string; password: string; confirmPassword: string }, api: LoginAuthApi = firebaseLoginApi) {
  const email = values.email.trim();
  if (mode === "reset") {
    await api.reset(email);
    return;
  }
  if (mode === "register") {
    if (values.password !== values.confirmPassword) throw new Error("Passwords do not match.");
    const credential = await api.register(email, values.password);
    if (values.name.trim()) await api.updateProfile(credential.user, { displayName: values.name.trim() });
    return;
  }
  await api.signIn(email, values.password);
}

function friendlyAuthError(error: unknown) {
  const code = (error as { code?: string })?.code;
  const messages: Record<string, string> = {
    "auth/invalid-credential": "That email or password is not recognised.",
    "auth/email-already-in-use": "An account already exists for this email.",
    "auth/weak-password": "Choose a stronger password with at least six characters.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/network-request-failed": "The connection was interrupted. Check your internet and try again.",
  };
  return messages[code ?? ""] ?? "We could not complete that request. Please try again.";
}

export default function Login() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<LoginMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      await executeRecaptcha(mode === "register" ? "REGISTER" : mode === "reset" ? "PASSWORD_RESET" : "LOGIN");
      await submitLogin(mode, { name, email, password, confirmPassword });
      if (mode === "reset") {
        toast.success("Password reset email sent.");
        setMode("login");
        return;
      }
      toast.success(mode === "register" ? "Your BTD account is ready." : "Welcome back to BTD.");
      navigate(getPostLoginPath(window.location.search));
    } catch (error) {
      const message = error instanceof Error && error.message === "Passwords do not match." ? error.message : friendlyAuthError(error);
      toast.error(message);
    } finally {
      setPending(false);
    }
  }

  const title = mode === "register" ? "Create your BTD account." : mode === "reset" ? "Reset your password." : "Keep the whole route in view.";
  const submitLabel = mode === "register" ? "Create account" : mode === "reset" ? "Send reset email" : "Sign in";

  return <SiteLayout><section className="auth-page"><div className="auth-page-copy"><p className="eyebrow eyebrow-magenta">BTD customer access</p><h1>{title}</h1><p>{mode === "reset" ? "We’ll send a secure reset link to the email attached to your account." : "Track your briefs, keep traveller details ready, and view quotations from the BTD team in one place."}</p><div className="auth-page-route"><span>01</span><span>Secure Firebase account</span></div></div><div className="auth-card"><div className="auth-card-heading"><div className="auth-card-mark">{mode === "register" ? <UserPlus size={20} /> : mode === "reset" ? <KeyRound size={20} /> : <LogIn size={20} />}</div><div><p className="eyebrow eyebrow-sun">{mode === "register" ? "New customer" : mode === "reset" ? "Account recovery" : "Returning customer"}</p><h2>{submitLabel}</h2></div></div><form onSubmit={handleSubmit} className="auth-form">{mode === "register" && <label>Name<input required value={name} onChange={event => setName(event.target.value)} autoComplete="name" placeholder="Your name" /></label>}<label><span>Email</span><span className="auth-input-wrap"><Mail size={16} /><input required type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" /></span></label>{mode !== "reset" && <label>Password<input required minLength={6} type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} placeholder="At least 6 characters" /></label>}{mode === "register" && <label>Confirm password<input required minLength={6} type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} autoComplete="new-password" placeholder="Repeat your password" /></label>}<button className="button button-magenta auth-submit" type="submit" disabled={pending}>{pending ? "Working…" : submitLabel} <ArrowRight size={17} /></button></form><div className="auth-switches">{mode === "login" && <button type="button" onClick={() => setMode("reset")}>Forgot password?</button>}{mode === "reset" && <button type="button" onClick={() => setMode("login")}>Back to sign in</button>}{mode !== "register" && mode !== "reset" && <button type="button" onClick={() => setMode("register")}>Create a new account</button>}{mode === "register" && <button type="button" onClick={() => setMode("login")}>Already have an account?</button>}</div><p className="auth-card-note">By continuing, you agree to use this account for your BTD requests and quotations.</p></div></section></SiteLayout>;
}
