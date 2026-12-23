import { NextResponse } from "next/server";
import { hasFunctionHourAdminAccess } from "@/lib/adminAccess";
import { getConvexClient } from "@/lib/convex";
import { api } from "@/convex/_generated/api";

export async function GET(request: Request) {
  if (!(await hasFunctionHourAdminAccess())) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const days = Number(new URL(request.url).searchParams.get("days") || 7);
  if (![0, 1, 7, 30, 90].includes(days)) return NextResponse.json({ error: "Invalid range" }, { status: 400 });
  const secret = process.env.STRIPE_WEBHOOK_SHARED_SECRET;
  if (!secret) return NextResponse.json({ error: "Platform monitoring is not configured." }, { status: 503 });
  try {
    const client = getConvexClient();
    const args = { serverSecret: secret, days };
    const [data, engagement] = await Promise.all([
      client.query(api.platformActivity.launchOverview, args),
      client.query(api.platformActivity.watchEngagement, args),
    ]);
    if (!data.commerce) throw new Error("Pending analytics deployment");
    return NextResponse.json({ ...data, engagement }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Monitoring data unavailable." }, { status: 503 });
  }
}
