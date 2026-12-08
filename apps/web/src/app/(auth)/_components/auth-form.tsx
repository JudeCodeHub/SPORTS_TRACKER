"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { authClient } from "@/lib/auth-client";

const RESEND_COOLDOWN_SECONDS = 60;

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_OTP: "That code isn't right. Try again.",
  OTP_EXPIRED: "This code has expired. Send a new one.",
  TOO_MANY_ATTEMPTS: "Too many tries. Send a new code.",
  RATE_LIMITED: "Too many codes sent. Try again in a few minutes.",
  RESEND_COOLDOWN: "Too many codes sent. Try again in a few minutes.",
  EMAIL_FAILED: "We couldn't send the email. Try again.",
};

function messageFor(code: string | undefined): string {
  if (code && ERROR_MESSAGES[code]) {
    return ERROR_MESSAGES[code];
  }
  return "Something went wrong. Try again.";
}

type Phase = "email" | "otp";
type Mode = "sign-in" | "sign-up";

const COPY: Record<Mode, { heading: string; googleLabel: string; switchText: string; switchLabel: string; switchHref: string }> = {
  "sign-in": {
    heading: "Sign in",
    googleLabel: "Continue with Google",
    switchText: "New here?",
    switchLabel: "Create an account",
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
    });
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
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-center text-2xl font-semibold">{copy.heading}</h1>

        {phase === "email" && (
          <>
            <Button type="button" variant="outline" className="w-full" onClick={handleGoogle}>
              {copy.googleLabel}
            </Button>

            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="h-px flex-1 bg-border" />
              <span>or</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3">
              {mode === "sign-up" && (
                <div className="space-y-1">
                  <label htmlFor="name" className="text-sm font-medium">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 w-full rounded-md border border-border px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-md border border-border px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={sendingEmail}>
                {sendingEmail ? "Sending…" : "Send code"}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              {copy.switchText}{" "}
              <Link href={copy.switchHref} className="text-primary underline-offset-4 hover:underline">
                {copy.switchLabel}
              </Link>
            </p>
          </>
        )}

        {phase === "otp" && (
          <div className="space-y-4">
            <p className="text-center text-sm text-muted-foreground">
              Enter the 6-digit code sent to {email}
            </p>

            <div className="flex justify-center">
              <label htmlFor="otp-input" className="sr-only">
                6-digit {mode === "sign-up" ? "sign-up" : "sign-in"} code
              </label>
              <InputOTP
                id="otp-input"
                maxLength={6}
                value={otp}
                onChange={handleOtpChange}
                disabled={verifying}
              >
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot key={i} index={i} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            {error && (
              <p role="alert" className="text-center text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="flex flex-col items-center gap-2 text-sm">
              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0 || sendingEmail}
                className="text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
              >
                {cooldown > 0 ? `Resend code (${cooldown}s)` : "Resend code"}
              </button>
              <button
                type="button"
                onClick={handleUseDifferentEmail}
                className="text-muted-foreground underline-offset-4 hover:underline"
              >
                Use a different email
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
