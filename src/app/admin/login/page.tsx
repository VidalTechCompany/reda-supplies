"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "./actions";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(signIn, {});
  const [showPassword, setShowPassword] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const errorId = "login-error";

  useEffect(() => {
    if (state.error) emailRef.current?.focus();
  }, [state.error]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-earth px-4 py-10">
      <div className="leaf-decoration leaf-top-left" aria-hidden />
      <div className="leaf-decoration leaf-bottom-right" aria-hidden />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-lg border border-border bg-card shadow-lg md:grid-cols-2">
        <aside className="hidden flex-col justify-between bg-reda-primary p-8 text-reda-natural md:flex">
          <div className="flex items-center gap-3">
            <Image
              src="/icons/icon-192.png"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 rounded-md"
            />
            <span className="brand-serif text-lg font-semibold">Reda Supplies</span>
          </div>
          <div className="space-y-3">
            <h2 className="brand-serif text-2xl leading-tight text-balance">
              Quality seedlings, managed with care.
            </h2>
            <p className="text-sm text-reda-natural/80">
              Secure staff portal for managing products, orders and content.
            </p>
          </div>
          <p className="flex items-center gap-2 text-xs text-reda-natural/70">
            <ShieldCheck className="h-4 w-4" aria-hidden /> Authorised personnel only
          </p>
        </aside>

        <div className="p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center md:items-start md:text-left">
            <Image
              src="/icons/icon-192.png"
              alt="Reda Supplies"
              width={56}
              height={56}
              className="h-14 w-14 rounded-md border border-border md:hidden"
            />
            <h1 className="brand-serif mt-4 text-2xl font-bold tracking-tight md:mt-0">
              Reda Admin
            </h1>
            <p className="mt-1 text-sm text-muted-foreground text-balance">
              Staff sign in to manage the website.
            </p>
          </div>

          <form action={formAction} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  aria-invalid={!!state.error}
                  aria-describedby={state.error ? errorId : undefined}
                  className="h-11 pl-9 text-base md:text-sm"
                  placeholder="you@redasupplies.co.ke"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  aria-invalid={!!state.error}
                  aria-describedby={state.error ? errorId : undefined}
                  className="h-11 pl-9 pr-11 text-base md:text-sm"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden />
                  )}
                </button>
              </div>
            </div>

            {state.error && (
              <p
                id={errorId}
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                <span aria-hidden className="mt-0.5">⚠</span>
                {state.error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={pending}
              aria-busy={pending}
              className="btn-shine h-11 w-full transition-colors"
            >
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>
        </div>
      </div>

      <p className="relative z-10 mt-4 text-center text-xs text-muted-foreground">
        Access is restricted to authorised Reda Supplies staff.
      </p>
    </div>
  );
}