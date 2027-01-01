import { NextResponse } from "next/server";
import { db } from "@/db";
import { wishes } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}) as Record<string, unknown>);
    const by = typeof body.by === "string" ? body.by.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!by || !name) {
      return NextResponse.json(
        { error: "Both a sender and a recipient are required." },
        { status: 400 },
      );
    }

    const [row] = await db
      .insert(wishes)
      .values({ byName: by.slice(0, 80), toName: name.slice(0, 80) })
      .returning({ id: wishes.id });

    return NextResponse.json({ ok: true, id: row?.id ?? null });
  } catch (err) {
    console.error("POST /api/wish failed", err);
    return NextResponse.json(
      { error: "Could not record the wish." },
      { status: 500 },
    );
  }
}
