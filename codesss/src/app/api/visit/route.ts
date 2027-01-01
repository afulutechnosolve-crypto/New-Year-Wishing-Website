import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { visitors } from "@/db/schema";
import { deviceFromUserAgent } from "@/lib/device";
import {
  checkPassword,
  createSessionToken,
  sessionCookieName,
  sessionCookieOptions,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Two doors, one field:
 *  - typing a visitor's name logs the visit and starts the journey;
 *  - typing the ADMIN_PASSWORD (checked here, server-side, never shipped to
 *    the browser) returns a signed session token and opens the ledger instead.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}) as Record<string, unknown>);
    const raw = typeof body.name === "string" ? body.name.trim() : "";
    if (!raw) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }
    const name = raw.slice(0, 80);

    // --- admin gate: password typed into the name field ---
    if (checkPassword(name)) {
      const token = createSessionToken();
      try {
        const store = await cookies();
        store.set(sessionCookieName, token, sessionCookieOptions(req));
      } catch {
        /* the token in the response body is enough on its own */
      }
      return NextResponse.json({ ok: true, admin: true, token });
    }

    // --- ordinary visitor ---
    const device = deviceFromUserAgent(req.headers.get("user-agent"));
    const [row] = await db
      .insert(visitors)
      .values({ name, device })
      .returning({ id: visitors.id });

    return NextResponse.json({ ok: true, id: row?.id ?? null, admin: false });
  } catch (err) {
    console.error("POST /api/visit failed", err);
    return NextResponse.json(
      { error: "Could not save your visit." },
      { status: 500 },
    );
  }
}
