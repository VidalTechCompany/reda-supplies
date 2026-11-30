"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}

export function PushSettings({ canSend }: { canSend: boolean }) {
  const [supported, setSupported] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("unsupported");

  useEffect(() => {
    const available = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    setSupported(available);
    setPermission(available ? Notification.permission : "unsupported");

    if (available) {
      navigator.serviceWorker.ready
        .then((registration) => registration.pushManager.getSubscription())
        .then((subscription) => setSubscribed(Boolean(subscription)))
        .catch(() => undefined);
    }
  }, []);

  const enable = async () => {
    if (!supported) {
      toast.error("This browser does not support web notifications.");
      return;
    }
    setBusy(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") {
        toast.error("Notifications were not allowed. You can enable them in your browser settings.");
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      const subscription =
        existing ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? ""),
        }));

      const response = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });
      if (!response.ok) {
        toast.error("Could not save your notification preference.");
        return;
      }
      setSubscribed(true);
      toast.success("Notifications enabled");
    } catch {
      toast.error("Notifications could not be enabled on this device.");
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      await subscription?.unsubscribe();
      await fetch("/api/push/subscribe", { method: "DELETE" });
      setSubscribed(false);
      toast.success("Notifications disabled");
    } catch {
      toast.error("Could not disable notifications.");
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    setBusy(true);
    try {
      const response = await fetch("/api/push/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Reda Supplies",
          body: "This is a test notification from the Reda Supplies admin dashboard.",
          url: "/",
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.error ?? "Could not send the test notification.");
      } else if (result.skipped) {
        toast.error("Push delivery is not configured. Set the VAPID environment variables on the server.");
      } else {
        toast.success(`Test sent to ${result.sent} device(s)`);
      }
    } catch {
      toast.error("Could not send the test notification.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
      <div>
        <h2 className="text-sm font-semibold">Web notifications</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {supported
            ? "Visitors can opt in to new product and nursery announcements. Permission is only requested when they tap enable."
            : "This browser does not support web notifications."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-reda-soft px-2.5 py-1 font-semibold text-reda-primary">
          Permission: {permission}
        </span>
        <span className="rounded-full bg-reda-soft px-2.5 py-1 font-semibold text-reda-primary">
          {subscribed ? "Subscribed on this device" : "Not subscribed"}
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        {subscribed ? (
          <Button variant="outline" onClick={disable} disabled={busy} className="h-10">
            <BellOff className="mr-2 h-4 w-4" />
            Disable
          </Button>
        ) : (
          <Button onClick={enable} disabled={busy || !supported} className="h-10">
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bell className="mr-2 h-4 w-4" />}
            Enable notifications
          </Button>
        )}
        {canSend && (
          <Button variant="outline" onClick={sendTest} disabled={busy} className="h-10">
            <Send className="mr-2 h-4 w-4" />
            Send test
          </Button>
        )}
      </div>

      <p className="text-[11px] text-muted-foreground">
        Delivery requires the server VAPID keys (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT).
        Without them the app never reports a notification as delivered.
      </p>
    </div>
  );
}