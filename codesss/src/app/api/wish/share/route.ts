import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { wishes } from "@/db/schema";

export const dynamic = "force-dynamic";

const ALLOWED = new Set([
  "whatsapp",
  "instagram",
  "telegram",
  "facebook",
  "copy",
  "native",
]);

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}) as Record<string, unknown>);
    const id = Number(body.id);
    const channel =
      typeof body.channel === "string" && ALLOWED.has(body.channel)
        ? body.channel
        : "native";

    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Unknown wish." }, { status: 400 });
    }

    const [row] = await db
      .update(wishes)
      .set({ channel, sharedAt: new Date() })
      .where(eq(wishes.id, id))
      .returning({ id: wishes.id });

    if (!row) {
      return NextResponse.json({ error: "Unknown wish." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/wish/share failed", err);
    return NextResponse.json(
      { error: "Could not record the share." },
      { status: 500 },
    );
  }
}
