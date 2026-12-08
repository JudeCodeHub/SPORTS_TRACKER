"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Mail, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { authClient } from "@/lib/auth-client";
import { useSetAuthBackground } from "./auth-background-context";

const RESEND_COOLDOWN_SECONDS = 60;

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_OTP: "That code isn't right. Try again.",
  OTP_EXPIRED: "This code has expired. Send a new one.",
  TOO_MANY_ATTEMPTS: "Too many tries. Send a new code.",
  RATE_LIMITED: "Too many codes sent. Try again in a few minutes.",
  RESEND_COOLDOWN: "Too many codes sent. Try again in a few minutes.",
  EMAIL_FAILED: "We couldn't send the email. Try again.",
  NO_ACCOUNT_FOUND: "No account found with that email. Try creating one instead.",
};

function messageFor(code: string | undefined): string {
  if (code && ERROR_MESSAGES[code]) {
    return ERROR_MESSAGES[code];
  }
  return "Something went wrong. Try again.";
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className}>
      <path
        fill="#FFC107"
        d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
      />
      <path
        fill="#FF3D00"
        d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
      />
      <path
        fill="#1976D2"
        d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
      />
    </svg>
  );
}

type Phase = "email" | "otp";
type Mode = "sign-in" | "sign-up";

const COPY: Record<Mode, { heading: string; googleLabel: string; switchText: string; switchLabel: string; switchHref: string }> = {
  "sign-in": {
    heading: "Sign in",
    googleLabel: "Continue with Google",
    switchText: "New here?",
    switchLabel: "Sign up",
    switchHref: "/sign-up",
  },
  "sign-up": {
    heading: "Create your account",
    googleLabel: "Sign up with Google",
    switchText: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/sign-in",
  },
};

export function AuthForm({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const setBackground = useSetAuthBackground();
  const [phase, setPhase] = useState<Phase>("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setBackground(phase === "otp" ? "otp" : "auth");
  }, [phase, setBackground]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function startCooldown() {
    setCooldown(RESEND_COOLDOWN_SECONDS);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  async function sendCode(targetEmail: string) {
    setError(null);
    setSendingEmail(true);
    const { error: sendError } = await authClient.emailOtp.sendVerificationOtp({
      email: targetEmail,
      type: "sign-in",
      // Tells the server which page this came from: email-OTP is one shared flow under the
      // hood, so sign-in needs this to reject unregistered emails instead of silently
      // registering a new account for them.
      intent: mode,
    } as Parameters<typeof authClient.emailOtp.sendVerificationOtp>[0]);
    setSendingEmail(false);

    if (sendError) {
      setError(messageFor(sendError.code));
      return false;
    }

    setPhase("otp");
    startCooldown();
    return true;
  }

  async function handleEmailSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await sendCode(email);
  }

  async function handleResend() {
    if (cooldown > 0 || sendingEmail) return;
    await sendCode(email);
  }

  function handleUseDifferentEmail() {
    setPhase("email");
    setOtp("");
    setError(null);
    setCooldown(0);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }

  async function verifyCode(code: string) {
    setError(null);
    setVerifying(true);
    const { error: verifyError } = await authClient.signIn.emailOtp({
      email,
      otp: code,
      ...(mode === "sign-up" && name.trim() ? { name: name.trim() } : {}),
    });
    setVerifying(false);

    if (verifyError) {
      setError(messageFor(verifyError.code));
      setOtp("");
      return;
    }

    // Full navigation so the proxy (middleware) decides where the user lands.
    window.location.href = "/";
  }

  async function handleOtpChange(value: string) {
    setOtp(value);
    if (value.length === 6 && !verifying) {
      await verifyCode(value);
    }
  }

  async function handleGoogle() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
      errorCallbackURL: `/${mode}`,
    });
  }

  return (
    <div className="w-full max-w-md space-y-8 rounded-3xl border border-white/10 bg-neutral-950/60 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
      <h1 className="text-center text-3xl font-bold tracking-tight text-white">
        {phase === "otp" ? "Enter your code" : copy.heading}
      </h1>

      <AnimatePresence mode="wait" initial={false}>
        {phase === "email" ? (
          <motion.div
            key="email"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="space-y-6"
          >
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {mode === "sign-up" && (
                <div>
                  <label htmlFor="name" className="mb-2.5 block text-sm font-medium text-white/80">
                    Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-11 w-full rounded-md border border-white/15 bg-white/5 pl-9 pr-3 text-sm text-white placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="email" className="mb-2.5 block text-sm font-medium text-white/80">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-md border border-white/15 bg-white/5 pl-9 pr-3 text-sm text-white placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="mt-2 h-11 w-full bg-brand text-brand-foreground hover:bg-brand/90"
                disabled={sendingEmail}
              >
                {sendingEmail ? "Sending…" : "Send code"}
              </Button>
            </form>

            <div className="flex items-center gap-3 text-sm text-white/50">
              <div className="h-px flex-1 bg-white/15" />
              <span>or</span>
              <div className="h-px flex-1 bg-white/15" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="h-11 w-full gap-2 border-white/20 bg-white/5 text-white hover:bg-white/10"
              onClick={handleGoogle}
            >
              <GoogleIcon className="h-4 w-4" />
              {copy.googleLabel}
            </Button>

            <p className="text-center text-sm text-white/50">
              {copy.switchText}{" "}
              <Link href={copy.switchHref} className="text-white underline-offset-4 hover:underline">
                {copy.switchLabel}
              </Link>
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="otp"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="space-y-6"
          >
            <p className="text-center text-sm text-white/50">Enter the 6-digit code sent to {email}</p>

            <div className="flex justify-center">
              <label htmlFor="otp-input" className="sr-only">
                6-digit {mode === "sign-up" ? "sign-up" : "sign-in"} code
              </label>
              <InputOTP id="otp-input" maxLength={6} value={otp} onChange={handleOtpChange} disabled={verifying}>
                <InputOTPGroup className="gap-3">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot
                      key={i}
                      index={i}
                      className="h-12 w-11 border-white/15 bg-white/5 text-base text-white"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            {error && (
              <p role="alert" className="text-center text-sm text-red-400">
                {error}
              </p>
            )}

            <div className="flex flex-col items-center gap-2 text-sm">
              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0 || sendingEmail}
                className="text-white underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-white/40 disabled:no-underline"
              >
                {cooldown > 0 ? `Resend code (${cooldown}s)` : "Resend code"}
              </button>
              <button
                type="button"
                onClick={handleUseDifferentEmail}
                className="text-white/50 underline-offset-4 hover:underline"
              >
                Use a different email
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
