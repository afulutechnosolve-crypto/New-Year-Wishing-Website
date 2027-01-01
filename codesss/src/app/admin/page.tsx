import { cookies } from "next/headers";
import { sessionCookieName, verifySessionToken } from "@/lib/auth";
import AdminGate from "./gate";

export const dynamic = "force-dynamic";
export const metadata = { title: "Memory Ledger · Admin" };

/**
 * Server-side session check on every render. A session that is already valid
 * (signed `?key=` in the URL, or the httpOnly cookie) is handed to the gate
 * as its starting token; otherwise the gate shows the password screen.
 */
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string | string[] }>;
}) {
  const params = await searchParams;
  const key = Array.isArray(params.key) ? params.key[0] : params.key;
  const store = await cookies();
  const cookieToken = store.get(sessionCookieName)?.value;

  const initialToken = verifySessionToken(key)
    ? (key ?? null)
    : verifySessionToken(cookieToken)
      ? (cookieToken ?? null)
      : null;

  return <AdminGate initialToken={initialToken} />;
}
