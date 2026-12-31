"use client";

import { useState } from "react";
import { Shield, QrCode, Check, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { createBrowserClient } from "@/lib/supabase/client";

export default function MfaSetupPage() {
  const [step, setStep] = useState<"idle" | "enrolling" | "verifying" | "done">("idle");
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabase = createBrowserClient();

  const enroll = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: "totp" });
      if (enrollError) throw enrollError;
      if (!data) throw new Error("No enrollment data returned");
      setFactorId(data.id);
      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
      // Create challenge
      const { data: challengeData, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: data.id });
      if (challengeError) throw challengeError;
      setChallengeId(challengeData.id);
      setStep("enrolling");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enrollment failed");
    } finally {
      setLoading(false);
    }
  };

  const verify = async () => {
    if (!factorId || !challengeId || !code) return;
    setLoading(true);
    setError(null);
    try {
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code,
      });
      if (verifyError) throw verifyError;
      setStep("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6 pb-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Security</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Multi-factor authentication</h1>
        <p className="mt-1 text-sm text-muted-foreground">Add an extra layer of security to your account using an authenticator app.</p>
      </div>

      {step === "idle" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" /> Enable MFA</CardTitle>
            <CardDescription>Use an authenticator app (Google Authenticator, Authy, 1Password) to generate time-based codes.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={enroll} disabled={loading} className="w-full">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <QrCode className="mr-2 h-4 w-4" />}
              {loading ? "Setting up..." : "Set up authenticator"}
            </Button>
            {error && (
              <div className="mt-3 flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {step === "enrolling" && qrCode && (
        <Card>
          <CardHeader>
            <CardTitle>Scan QR code</CardTitle>
            <CardDescription>Scan this QR code with your authenticator app, then enter the 6-digit code below.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrCode} alt="MFA QR Code" className="h-48 w-48 rounded-lg border border-border" />
            </div>
            {secret && (
              <div className="rounded-md bg-muted p-3 text-center">
                <p className="text-xs text-muted-foreground">Or enter this secret manually:</p>
                <p className="mt-1 font-mono text-sm font-semibold">{secret}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="code">Verification code</Label>
              <Input
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="000000"
                maxLength={6}
                className="text-center text-lg tracking-widest"
              />
            </div>
            {error && (
              <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}
            <Button onClick={verify} disabled={loading || code.length < 6} className="w-full">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
              {loading ? "Verifying..." : "Verify & enable"}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "done" && (
        <Card>
          <CardContent className="flex flex-col items-center py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">MFA enabled</h2>
            <p className="mt-1 text-sm text-muted-foreground">Your account is now protected with two-factor authentication.</p>
            <Button onClick={() => (window.location.href = "/admin/super-admin")} className="mt-4">
              Back to dashboard
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
