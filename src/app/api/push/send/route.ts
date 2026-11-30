import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/supabase/auth";
import { sendPushToAll } from "@/lib/push";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const schema = z.object({
  title: z.string().trim().min(2).max(120),
  body: z.string().trim().min(2).max(300),
  url: z.string().trim().max(300).optional(),
});

export async function POST(request: Request) {
  try {
    await requireRole(["admin", "staff"]);
  } catch {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const result = await sendPushToAll({
    title: parsed.data.title,
    body: parsed.data.body,
    url: parsed.data.url || "/",
  });

  try {
    const supabase = await createServerSupabaseClient();
    await supabase.from("activity_logs").insert({
      actor: "push",
      action: "push.send",
      entity: `${result.sent} sent / ${result.failed} failed`,
    });
  } catch {
    /* ignore logging failures */
  }

  return NextResponse.json(result);
}