"use client";

import { useActionState } from "react";
import Image from "next/image";
import { Loader2, LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "./actions";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(signIn, {});

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-earth px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image
            src="/icons/icon-192.png"
            alt="Reda Supplies"
            width={64}
            height={64}
            className="h-16 w-16 rounded-2xl shadow-soft"
          />
          <h1 className="mt-4 text-xl font-bold tracking-tight">Reda Admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">Staff sign in to manage the website.</p>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-leaf">
          <form action={formAction} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  className="h-11 pl-9"
                  placeholder="you@redasupplies.co.ke"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="h-11 pl-9"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {state.error && (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {state.error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={pending} className="h-11 w-full">
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Access is restricted to authorised Reda Supplies staff.
        </p>
      </div>
    </div>
  );
}