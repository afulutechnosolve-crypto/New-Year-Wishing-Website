"use client";

import { useState } from "react";
import Mark from "@/components/Mark";

type Props = {
  /** Called with the signed session token once the server accepts the password. */
  onSuccess: (token: string) => void;
};

export default function AdminLogin({ onSuccess }: Props) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError("Enter the admin password.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => null)) as {
        token?: string;
        error?: string;
      } | null;

      if (res.ok && data?.token) {
        // open the ledger right here — no reload, no redirect
        onSuccess(data.token);
        return;
      }
      setError(
        data?.error ??
          (res.ok ? "The server did not return a session." : "Access denied."),
      );
    } catch {
      setError("Could not reach the server. Check your connection.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-14">
      <form
        onSubmit={submit}
        className="w-full max-w-[420px] rounded-2xl border border-gold/25 bg-cream/[0.04] p-7 backdrop-blur"
      >
        <Mark className="w-24" />
        <p className="label mt-6 text-gold">Restricted</p>
        <h1 className="display mt-2 text-3xl font-light text-cream">
          The Memory Ledger
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-sage">
          Visitor counts, wishes and shares from every device — protected by the
          server-side <span className="text-cream">ADMIN_PASSWORD</span>. You
          can also type that password into the name field on the home screen.
        </p>

        <label htmlFor="pw" className="label mt-7 block text-sage">
          Password
        </label>
        <input
          id="pw"
          type="password"
          value={password}
          autoComplete="current-password"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "pw-error" : undefined}
          className="mt-2 w-full rounded-lg border border-cream/20 bg-ink/60 px-4 py-3 text-cream outline-none transition focus:border-gold"
          placeholder="Admin password"
        />
        {error && (
          <p id="pw-error" role="alert" className="mt-2 text-sm text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="label mt-5 w-full rounded-lg bg-gold px-5 py-3.5 text-ink transition hover:bg-goldlt disabled:opacity-60"
        >
          {busy ? "Checking…" : "Unlock the ledger"}
        </button>

        <a
          href="/"
          className="label mt-5 block text-center text-sage/60 transition hover:text-sage"
        >
          ← Back to the journey
        </a>
      </form>
    </div>
  );
}
