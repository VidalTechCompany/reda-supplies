import * as webpush from "web-push";

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
}

export function isPushConfigured() {
  return Boolean(
    process.env.VAPID_PUBLIC_KEY &&
      process.env.VAPID_PRIVATE_KEY &&
      process.env.VAPID_SUBJECT,
  );
}

export function getVapidPublicKey() {
  return process.env.VAPID_PUBLIC_KEY ?? "";
}

/**
 * Sends a web push notification to every stored subscription.
 * Returns a skipped result (never throws) when VAPID keys are missing, so
 * callers can report honestly that delivery is not configured.
 */
export async function sendPushToAll(payload: PushPayload) {
  if (!isPushConfigured()) {
    return { sent: 0, failed: 0, skipped: true as const };
  }

  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT!,
    process.env.VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );

  const { createAdminClient } = await import("@/lib/supabase/server");
  const supabase = createAdminClient();
  const { data } = await supabase.from("push_subscriptions").select("endpoint, keys");

  let sent = 0;
  let failed = 0;

  for (const subscription of data ?? []) {
    try {
      await webpush.sendNotification(
        { endpoint: subscription.endpoint, keys: subscription.keys },
        JSON.stringify(payload),
      );
      sent += 1;
    } catch {
      failed += 1;
      await supabase.from("push_subscriptions").delete().eq("endpoint", subscription.endpoint);
    }
  }

  return { sent, failed, skipped: false as const };
}