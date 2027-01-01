"use client";

import { useCallback, useEffect, useState } from "react";
import AdminDashboard from "./dashboard";
import AdminLogin from "./login";

type State = "checking" | "open" | "locked";

const remember = (token: string | null) => {
  try {
    if (token) localStorage.setItem("nyy.admin", token);
    else localStorage.removeItem("nyy.admin");
  } catch {
    /* storage refused — the token lives in memory instead */
  }
};

/**
 * Decides between the dashboard and the password screen — entirely in place.
 *
 * The signed token is held in React state, so nothing here depends on
 * cookies, storage, redirects or reloads. A correct password swaps the form
 * for the dashboard on the spot.
 */
export default function AdminGate({
  initialToken,
}: {
  initialToken: string | null;
}) {
  const [token, setToken] = useState<string | null>(initialToken);
  const [state, setState] = useState<State>(
    initialToken ? "open" : "checking",
  );

  useEffect(() => {
    // tidy the signed key out of the address bar once the server has used it
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("key")) {
        url.searchParams.delete("key");
        window.history.replaceState(null, "", url.pathname + url.search);
      }
    } catch {
      /* ignore */
    }

    if (initialToken) {
      remember(initialToken);
      return;
    }

    // no server-verified session: offer a remembered token, if there is one
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("nyy.admin");
    } catch {
      /* storage refused */
    }
    if (!stored) {
      setState("locked");
      return;
    }

    let cancelled = false;
    const candidate = stored;
    (async () => {
      try {
        const res = await fetch("/api/stats", {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: candidate }),
        });
        if (cancelled) return;
        if (res.ok) {
          setToken(candidate);
          setState("open");
        } else {
          remember(null);
          setState("locked");
        }
      } catch {
        if (!cancelled) setState("locked");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [initialToken]);

  const unlock = useCallback((next: string) => {
    remember(next);
    setToken(next);
    setState("open");
  }, []);

  const lock = useCallback(() => {
    remember(null);
    setToken(null);
    setState("locked");
  }, []);

  if (state === "open") {
    return <AdminDashboard token={token} onLocked={lock} onSignOut={lock} />;
  }
  if (state === "locked") return <AdminLogin onSuccess={unlock} />;

  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="text-center">
        <p className="display text-2xl italic text-cream/75">
          Checking access…
        </p>
        <p className="label mt-3 text-sage">verifying the ledger key</p>
      </div>
    </div>
  );
}
