import { NextResponse } from "next/server";
import { desc, gte, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { visitors, wishes } from "@/db/schema";
import { isAuthedRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

const DAY = 24 * 60 * 60 * 1000;

async function buildStats() {
  const since = new Date(Date.now() - 14 * DAY);
  const activeSince = new Date(Date.now() - 5 * 60 * 1000);

  const [visitorTotal] = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(visitors);
  const [activeRows] = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(visitors)
    .where(gte(visitors.createdAt, activeSince));
  const [wishTotal] = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(wishes);
  const [sharedTotal] = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(wishes)
    .where(isNotNull(wishes.sharedAt));

  const visitorDaily = await db
    .select({
      day: sql<string>`to_char(date_trunc('day', ${visitors.createdAt}), 'YYYY-MM-DD')`,
      count: sql<number>`count(*)::int`,
    })
    .from(visitors)
    .where(gte(visitors.createdAt, since))
    .groupBy(sql`1`)
    .orderBy(sql`1`);

  const wishDaily = await db
    .select({
      day: sql<string>`to_char(date_trunc('day', ${wishes.createdAt}), 'YYYY-MM-DD')`,
      count: sql<number>`count(*)::int`,
    })
    .from(wishes)
    .where(gte(wishes.createdAt, since))
    .groupBy(sql`1`)
    .orderBy(sql`1`);

  const visitorLog = await db
    .select()
    .from(visitors)
    .orderBy(desc(visitors.createdAt))
    .limit(1000);

  const wishLog = await db
    .select()
    .from(wishes)
    .orderBy(desc(wishes.createdAt))
    .limit(1000);

  // Zero-fill the 14-day window so the trend chart never has holes.
  const daily: { day: string; visitors: number; wishes: number }[] = [];
  const vMap = new Map(visitorDaily.map((r) => [r.day, r.count]));
  const wMap = new Map(wishDaily.map((r) => [r.day, r.count]));
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * DAY);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    daily.push({
      day: key,
      visitors: vMap.get(key) ?? 0,
      wishes: wMap.get(key) ?? 0,
    });
  }

  return {
    totals: {
      visitors: visitorTotal?.c ?? 0,
      activeNow: activeRows?.c ?? 0,
      wishes: wishTotal?.c ?? 0,
      shared: sharedTotal?.c ?? 0,
    },
    daily,
    visitorLog,
    wishLog,
    serverTime: new Date().toISOString(),
  };
}

async function respond(authed: boolean) {
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return NextResponse.json(await buildStats());
  } catch (err) {
    console.error("/api/stats failed", err);
    return NextResponse.json({ error: "Query failed." }, { status: 500 });
  }
}

/** Cookie / header / ?key= sessions. */
export async function GET(req: Request) {
  return respond(await isAuthedRequest(req));
}

/**
 * Primary path for the dashboard: the signed token travels in the JSON body,
 * so it works even where cookies, storage and custom headers are unavailable.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}) as Record<string, unknown>);
  const token = typeof body.token === "string" ? body.token : null;
  return respond(await isAuthedRequest(req, token));
}
