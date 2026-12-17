"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Eye, EyeOff, Loader2, Lock, Mail, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { signIn } from "./actions";
import { cn } from "@/lib/utils";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(signIn, {});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const errorId = "login-error";
  const isSubmitting = pending;

  useEffect(() => {
    if (state.error) {
      emailRef.current?.focus();
    } else if (!state.error && isSubmitting) {
      passwordRef.current?.focus();
    }
  }, [state.error, isSubmitting]);

  const validateField = (name: string, value: string) => {
    if (name === "email") {
      if (!value) return "Email is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address";
    }
    if (name === "password") {
      if (!value) return "Password is required";
      if (value.length < 6) return "Password must be at least 6 characters";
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailError = validateField("email", (e.target as HTMLFormElement).email.value);
    const passwordError = validateField("password", (e.target as HTMLFormElement).password.value);
    
    if (emailError || passwordError) {
      setFieldErrors({ email: emailError, password: passwordError });
      if (emailError) emailRef.current?.focus();
      else passwordRef.current?.focus();
      return;
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 py-10">
      {/* Animated background elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-reda-primary/10 blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-reda-accent/10 blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 w-[200px] h-[200px] rounded-full bg-reda-growth/10 blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Brand header - centered on mobile, integrated in card on desktop */}
        <div className="hidden md:flex md:justify-center md:mb-8">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 rounded-xl bg-gradient-to-br from-reda-primary to-reda-growth flex items-center justify-center">
              <Image src="/icons/icon-192.png" alt="" width={32} height={32} className="h-8 w-8" />
            </div>
            <span className="brand-serif text-xl font-bold text-foreground">Reda Supplies</span>
          </div>
        </div>

        {/* Main card */}
        <div className="rounded-2xl border border-border/60 bg-card/80 backdrop-blur-xl shadow-xl overflow-hidden">
          {/* Desktop brand header inside card */}
          <div className="md:hidden p-6 border-b border-border/60">
            <div className="flex items-center gap-3 mx-auto max-w-xs">
              <div className="relative h-12 w-12 rounded-xl bg-gradient-to-br from-reda-primary to-reda-growth flex items-center justify-center">
                <Image src="/icons/icon-192.png" alt="" width={32} height={32} className="h-8 w-8" />
              </div>
              <span className="brand-serif text-xl font-bold text-foreground">Reda Supplies</span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-reda-primary/10 text-reda-primary mb-4">
                <Shield className="h-7 w-7" aria-hidden="true" />
              </div>
              <h1 className="brand-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto">
                Sign in to access the Reda Supplies staff portal and manage your catalogue, orders, and content.
              </p>
            </div>

            {/* Error alert */}
            {state.error && (
              <div
                id={errorId}
                role="alert"
                aria-live="assertive"
                className="mb-6 flex items-start gap-3 rounded-lg bg-destructive/10 border border-destructive/20 p-3.5 animate-in slide-in-from-top-2 duration-300"
              >
                <div className="flex-shrink-0 mt-0.5">
                  <svg className="h-5 w-5 text-destructive" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-destructive">Unable to sign in</p>
                  <p className="mt-0.5 text-sm text-destructive/90">{state.error}</p>
                </div>
              </div>
            )}

            {/* Form */}
            <form action={formAction} onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Email field */}
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-foreground">
                  Email address
                </Label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground transition-colors duration-200"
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
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-xs text-muted-foreground hover:text-foreground p-0 h-auto"
                    onClick={() => { /* Forgot password handler */ }}
                  >
                    Forgot password?
                  </Button>
                </div>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground transition-colors duration-200"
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
              <div className="flex items-center justify-between">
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
              </div>

              {/* Submit button */}
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className={cn(
                  "btn-shine h-12 w-full transition-all duration-200",
                  "hover:shadow-lg hover:shadow-reda-primary/20",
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
                  <>
                    Sign in
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>

            {/* Footer note */}
            <div className="mt-8 pt-6 border-t border-border/60">
              <p className="text-center text-xs text-muted-foreground/70">
                <Shield className="h-3.5 w-3.5 inline mr-1" aria-hidden="true" />
                Authorised personnel only. Your session is encrypted and secure.
              </p>
            </div>

            {/* Support link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Need help?{" "}
                <a
                  href="mailto:info@redasupplies.co.ke"
                  className="text-reda-primary hover:text-reda-primary/80 font-medium underline-offset-2 hover:underline transition-colors"
                >
                  Contact support
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Brand footer */}
        <p className="mt-6 text-center text-xs text-muted-foreground/60">
          Reda Supplies &mdash; Quality seedlings for Kenyan farms
        </p>
      </div>
    </div>
  );
}