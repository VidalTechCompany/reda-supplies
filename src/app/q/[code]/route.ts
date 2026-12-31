import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return NextResponse.redirect(new URL("/customer-experience", "https://redasupplies.co.ke"));
}
