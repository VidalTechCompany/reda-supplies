'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast, Toaster } from 'sonner';
import { Loader2, Shield, AlertCircle, CheckCircle, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export function SuperAdminBootstrap() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleBootstrap = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/system/bootstrap', {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Bootstrap completed!');
        setCompleted(true);
        // Redirect after a short delay
        setTimeout(() => {
          router.push('/admin/system');
          router.refresh();
        }, 1500);
      } else {
        toast.error(data.error || 'Bootstrap failed');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <CardTitle>Super Admin Setup</CardTitle>
          <CardDescription>
            Initialize the SUPER_ADMIN role for Vidal
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!completed ? (
            <div className="space-y-4">
              <div className="rounded-lg border p-4 bg-muted/50">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertCircle className="h-4 w-4" />
                  <span>This is a one-time setup for the primary Super Administrator</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                This will assign the SUPER_ADMIN role to your account and grant access to all branches and divisions.
              </p>
              <Button 
                onClick={handleBootstrap} 
                disabled={loading} 
                className="w-full"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  <>
                    <Shield className="mr-2 h-4 w-4" />
                    Initialize Super Admin
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold">Setup Complete!</h3>
              <p className="text-sm text-muted-foreground mt-1">
                You now have Super Admin access. Redirecting...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      <Toaster />
    </div>
  );
}

export default SuperAdminBootstrap;