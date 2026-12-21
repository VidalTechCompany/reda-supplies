"use client";

import dynamic from "next/dynamic";
import { useActionState, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { signIn } from "./actions";
import { cn } from "@/lib/utils";

const BackToTop = dynamic(() => import("./back-to-top").then((mod) => mod.BackToTop), {
  loading: () => null,
  ssr: false,
});

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(signIn, {});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const errorId = "login-error";
  const isSubmitting = pending;

  const validateField = (name: string, value: string) => {
    if (name === "email") {
      if (!value) return "Email is required";
      if (!isValidEmail(value)) return "Enter a valid email address";
    }
    if (name === "password") {
      if (!value) return "Password is required";
      if (!isValidPassword(value)) return "Password must be at least 6 characters";
    }
    return "";
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const error = validateField(e.target.name, e.target.value);
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: error }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const error = validateField(e.target.name, e.target.value);
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: error }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const emailError = validateField("email", e.currentTarget.email.value);
    const passwordError = validateField("password", e.currentTarget.password.value);

    if (emailError || passwordError) {
      e.preventDefault();
      setFieldErrors({ email: emailError, password: passwordError });
      if (emailError) emailRef.current?.focus();
      else passwordRef.current?.focus();
    }
  };

  return (
    <>
      <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
        <div className="w-full max-w-sm">
          {/* Logo - centered, prominent */}
          <div className="flex justify-center mb-10">
            <Link href="/" className="flex items-center gap-2" aria-label="Reda Supplies home">
              <Image
                src="/reda logo.png"
                alt="Reda Supplies logo"
                className="h-12 w-auto"
                width={611}
                height={408}
                priority
              />
            </Link>
          </div>

          {/* Main card - clean, no unnecessary effects */}
          <div className="rounded-xl border border-border bg-card shadow-sm">
            <div className="p-6 sm:p-8">
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="brand-serif text-2xl font-bold tracking-tight text-foreground">
                  Sign in to Reda Admin
                </h1>
                <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto">
                  Staff portal for managing products, orders and content.
                </p>
              </div>

              {/* Error alert */}
              {state.error && (
                <div
                  id={errorId}
                  role="alert"
                  aria-live="assertive"
                  className="mb-6 rounded-lg bg-destructive/10 border border-destructive/20 p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <svg className="h-5 w-5 text-destructive" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-destructive">Unable to sign in</p>
                      <p className="mt-1 text-sm text-destructive/90">{state.error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Form */}
              <form action={formAction} onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Email field */}
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-sm font-medium text-foreground">
                    Email
                  </Label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      ref={emailRef}
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete={rememberMe ? "email" : "off"}
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      disabled={isSubmitting}
                      aria-invalid={!!fieldErrors.email}
                      aria-describedby={fieldErrors.email ? "email-error" : undefined}
                      className={cn(
                        "h-12 pl-11 text-base",
                        fieldErrors.email && "border-destructive/50 focus:border-destructive focus:ring-destructive/20"
                      )}
                      placeholder="you@redasupplies.co.ke"
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p id="email-error" role="alert" className="text-sm text-destructive flex items-center gap-1">
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                {/* Password field */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-medium text-foreground">
                      Password
                    </Label>
                    <button
                      type="button"
                      className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2"
                      onClick={() => { /* Forgot password */ }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      ref={passwordRef}
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={rememberMe ? "current-password" : "off"}
                      required
                      disabled={isSubmitting}
                      aria-invalid={!!fieldErrors.password}
                      aria-describedby={fieldErrors.password ? "password-error" : showPassword ? "password-hint" : undefined}
                      className={cn(
                        "h-12 pl-11 pr-12 text-base",
                        fieldErrors.password && "border-destructive/50 focus:border-destructive focus:ring-destructive/20"
                      )}
                      placeholder="••••••••"
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-5 w-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p id="password-error" role="alert" className="text-sm text-destructive flex items-center gap-1">
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      {fieldErrors.password}
                    </p>
                  )}
                  {showPassword && !fieldErrors.password && (
                    <p id="password-hint" className="text-xs text-muted-foreground/70">Password is visible</p>
                  )}
                </div>

                {/* Remember me */}
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    disabled={isSubmitting}
                    className="data-[state=checked]:bg-reda-primary data-[state=checked]:border-reda-primary focus-visible:ring-reda-primary"
                  />
                  <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                    Remember me for 30 days
                  </Label>
                </div>

                {/* Submit button */}
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className={cn(
                    "btn-shine h-12 w-full transition-colors",
                    "hover:shadow-md hover:shadow-reda-primary/20",
                    "focus-visible:ring-2 focus-visible:ring-reda-primary/50",
                    isSubmitting && "opacity-90"
                  )}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" />
                      Signing in…
                    </>
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </form>

              {/* Footer */}
              <div className="mt-3 pt-2 border-t border-border text-center space-y-1">
                <p className="text-xs text-muted-foreground/70">
                  Authorised personnel only. Your session is encrypted.
                </p>
                <p className="text-xs text-muted-foreground">
                  Need help?{" "}
                  <a
                    href="mailto:info@redasupplies.co.ke"
                    className="text-reda-primary hover:text-reda-primary/80 font-medium underline-offset-1 hover:underline transition-colors"
                  >
                    Contact support
                  </a>
                </p>
                <p className="text-xs text-muted-foreground/60">
                  Reda Supplies &mdash; Quality seedlings for Kenyan farms
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <BackToTop />
    </>
  );
}