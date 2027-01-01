"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type VisitorRow = {
  id: number;
  name: string;
  device: string;
  createdAt: string;
};
type WishRow = {
  id: number;
  byName: string;
  toName: string;
  channel: string | null;
  createdAt: string;
  sharedAt: string | null;
};
type Stats = {
  totals: { visitors: number; activeNow: number; wishes: number; shared: number };
  daily: { day: string; visitors: number; wishes: number }[];
  visitorLog: VisitorRow[];
  wishLog: WishRow[];
  serverTime: string;
};

const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

function csv(rows: (string | number)[][]) {
  return rows
    .map((r) =>
      r
        .map((c) => `"${String(c).replace(/"/g, '""')}"`)
        .join(","),
    )
    .join("\n");
}

function saveFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function Stat({
  label,
  value,
  hint,
  accent = "gold",
}: {
  label: string;
  value: number | string;
  hint: string;
  accent?: "gold" | "cream" | "blue" | "sage";
}) {
  const color =
    accent === "gold"
      ? "text-gold"
      : accent === "blue"
        ? "text-cardblue2"
        : accent === "sage"
          ? "text-sage"
          : "text-cream";
  return (
    <div className="rounded-xl border border-cream/12 bg-cream/[0.04] p-4 md:p-5">
      <p className="label text-sage">{label}</p>
      <p className={`display tnum mt-2 text-[clamp(1.9rem,5vw,2.7rem)] leading-none ${color}`}>
        {value}
      </p>
      <p className="mt-2 text-xs text-sage/70">{hint}</p>
    </div>
  );
}

function TrendChart({ daily }: { daily: Stats["daily"] }) {
  const W = 760;
  const H = 230;
  const pad = { l: 34, r: 14, t: 16, b: 34 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  // One shared scale for both series, rounded up to an even number so the
  // 0 / half / top gridlines are exact whole values.
  const peak = Math.max(1, ...daily.map((d) => Math.max(d.visitors, d.wishes)));
  const maxV = Math.max(2, Math.ceil(peak / 2) * 2);
  const maxW = maxV;
  const slot = innerW / Math.max(1, daily.length);
  const barW = Math.max(6, slot * 0.5);

  const points = daily
    .map((d, i) => {
      const x = pad.l + slot * i + slot / 2;
      const y = pad.t + innerH - (d.wishes / maxW) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="rounded-xl border border-cream/12 bg-cream/[0.04] p-4 md:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="label text-gold">Daily trend · last 14 days</p>
        <div className="flex gap-4">
          <span className="label flex items-center gap-2 text-sage">
            <span className="inline-block h-2 w-4 rounded-sm bg-gold" /> Visitors
          </span>
          <span className="label flex items-center gap-2 text-sage">
            <span className="inline-block h-2 w-4 rounded-sm bg-cardblue2" />{" "}
            Wishes
          </span>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-4 h-auto w-full"
        role="img"
        aria-label="Daily visitors and wishes over the last 14 days"
      >
        {[0, 0.5, 1].map((f) => {
          const y = pad.t + innerH - f * innerH;
          return (
            <g key={f}>
              <line
                x1={pad.l}
                y1={y}
                x2={W - pad.r}
                y2={y}
                stroke="rgba(244,235,220,0.12)"
              />
              <text
                x={pad.l - 8}
                y={y + 4}
                textAnchor="end"
                fill="rgba(143,160,151,0.8)"
                fontSize="10"
                fontFamily="Archivo, sans-serif"
              >
                {Math.round(f * maxV)}
              </text>
            </g>
          );
        })}
        {daily.map((d, i) => {
          const h = (d.visitors / maxV) * innerH;
          const x = pad.l + slot * i + (slot - barW) / 2;
          return (
            <g key={d.day}>
              <rect
                x={x}
                y={pad.t + innerH - h}
                width={barW}
                height={h}
                rx={3}
                fill="#c79a3c"
                opacity={0.9}
              >
                <title>{`${d.day} · ${d.visitors} visitors, ${d.wishes} wishes`}</title>
              </rect>
              <text
                x={pad.l + slot * i + slot / 2}
                y={H - 12}
                textAnchor="middle"
                fill="rgba(143,160,151,0.85)"
                fontSize="10"
                fontFamily="Archivo, sans-serif"
              >
                {d.day.slice(8)}
              </text>
            </g>
          );
        })}
        <polyline
          points={points}
          fill="none"
          stroke="#7c9bfb"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {daily.map((d, i) => {
          const x = pad.l + slot * i + slot / 2;
          const y = pad.t + innerH - (d.wishes / maxW) * innerH;
          return (
            <circle key={d.day} cx={x} cy={y} r={3.5} fill="#7c9bfb">
              <title>{`${d.day} · ${d.wishes} wishes`}</title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}

type DashboardProps = {
  /** Signed session token, held in memory by the parent. */
  token: string | null;
  /** The server rejected the session — show the password screen again. */
  onLocked: () => void;
  /** The admin pressed "Sign out". */
  onSignOut: () => void;
};

export default function AdminDashboard({
  token,
  onLocked,
  onSignOut,
}: DashboardProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastSeen, setLastSeen] = useState<string>("—");
  const [vQuery, setVQuery] = useState("");
  const [wQuery, setWQuery] = useState("");
  const [device, setDevice] = useState("All");

  const load = useCallback(async () => {
    try {
      // The token travels in the request body: no cookie, storage, custom
      // header or page navigation is needed for the ledger to load.
      const res = await fetch("/api/stats", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token ? { token } : {}),
      });
      if (res.status === 401) {
        onLocked();
        return;
      }
      if (!res.ok) throw new Error();
      const j: Stats = await res.json();
      setStats(j);
      setLastSeen(
        new Date(j.serverTime).toLocaleTimeString(undefined, {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
      setError(null);
    } catch {
      setError("Live sync interrupted — retrying.");
    }
  }, [token, onLocked]);

  useEffect(() => {
    load();
    const id = window.setInterval(load, 5000);
    return () => window.clearInterval(id);
  }, [load]);

  const visitors = useMemo(() => {
    if (!stats) return [];
    const q = vQuery.trim().toLowerCase();
    return stats.visitorLog.filter(
      (v) =>
        (device === "All" || v.device === device) &&
        (!q ||
          v.name.toLowerCase().includes(q) ||
          v.device.toLowerCase().includes(q)),
    );
  }, [stats, vQuery, device]);

  const wishes = useMemo(() => {
    if (!stats) return [];
    const q = wQuery.trim().toLowerCase();
    return stats.wishLog.filter(
      (w) =>
        !q ||
        w.byName.toLowerCase().includes(q) ||
        w.toName.toLowerCase().includes(q) ||
        (w.channel ?? "").toLowerCase().includes(q),
    );
  }, [stats, wQuery]);

  const logout = async () => {
    try {
      localStorage.removeItem("nyy.admin");
    } catch {
      /* ignore */
    }
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    onSignOut();
  };

  const exportVisitors = () => {
    saveFile(
      "visitors.csv",
      csv([
        ["#", "Name", "Device", "Timestamp"],
        ...visitors.map((v) => [v.id, v.name, v.device, v.createdAt]),
      ]),
    );
  };
  const exportWishes = () => {
    saveFile(
      "wishes.csv",
      csv([
        ["#", "From {by}", "To {name}", "Channel", "Created", "Shared"],
        ...wishes.map((w) => [
          w.id,
          w.byName,
          w.toName,
          w.channel ?? "",
          w.createdAt,
          w.sharedAt ?? "",
        ]),
      ]),
    );
  };

  const devices = ["All", "Mobile", "Desktop", "Tablet"];

  return (
    <div className="min-h-screen px-4 py-8 md:px-8 md:py-10">
      <div className="mx-auto w-full max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-gold/25 pb-5">
          <div>
            <p className="label text-gold">2026 → 2027 · Admin</p>
            <h1 className="display mt-1 text-[clamp(1.8rem,4.5vw,2.8rem)] font-light text-cream">
              The Memory Ledger
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="label flex items-center gap-2 text-sage">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
              </span>
              live · {lastSeen}
            </span>
            <button
              onClick={logout}
              className="label rounded-full border border-cream/25 px-4 py-2 text-cream/80 transition hover:border-gold hover:text-cream"
            >
              Sign out
            </button>
          </div>
        </header>

        {error && (
          <p className="label mt-4 text-red-400">{error}</p>
        )}

        {!stats ? (
          <div className="mt-16 flex flex-col items-center gap-3 text-sage">
            <span className="display text-2xl italic text-cream/70">
              Reading the ledger…
            </span>
            <span className="label">fetching live counts</span>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              <Stat
                label="Total viewers"
                value={stats.totals.visitors}
                hint="names entered at the start"
              />
              <Stat
                label="Active now"
                value={stats.totals.activeNow}
                hint="started in the last 5 minutes"
                accent="cream"
              />
              <Stat
                label="Wishes created"
                value={stats.totals.wishes}
                hint="cards generated in the studio"
                accent="sage"
              />
              <Stat
                label="Wishes shared"
                value={stats.totals.shared}
                hint="sent to a friend"
                accent="blue"
              />
            </div>

            <div className="mt-4">
              <TrendChart daily={stats.daily} />
            </div>

            {/* ---------- visitor log ---------- */}
            <section className="mt-8 rounded-xl border border-cream/12 bg-cream/[0.03] p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="label text-gold">
                  Visitor log · {visitors.length}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={vQuery}
                    onChange={(e) => setVQuery(e.target.value)}
                    placeholder="Search names or devices"
                    className="w-44 rounded-full border border-cream/20 bg-ink/60 px-4 py-2 text-sm text-cream outline-none focus:border-gold"
                  />
                  <div className="flex gap-1">
                    {devices.map((d) => (
                      <button
                        key={d}
                        onClick={() => setDevice(d)}
                        className={`label rounded-full px-3 py-1.5 transition ${
                          device === d
                            ? "bg-gold text-ink"
                            : "border border-cream/20 text-sage hover:border-gold"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={exportVisitors}
                    className="label rounded-full border border-gold/50 px-4 py-2 text-gold transition hover:bg-gold hover:text-ink"
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="label border-b border-cream/12 text-sage">
                      <th className="py-2 pr-3 font-semibold">#</th>
                      <th className="py-2 pr-3 font-semibold">Name {"{by}"}</th>
                      <th className="py-2 pr-3 font-semibold">Device</th>
                      <th className="py-2 font-semibold">Entered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visitors.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-sage/70">
                          {vQuery.trim() || device !== "All"
                            ? "No visitors match that search."
                            : "No visitors yet — the first name entered will appear here."}
                        </td>
                      </tr>
                    )}
                    {visitors.slice(0, 200).map((v) => (
                      <tr
                        key={v.id}
                        className="border-b border-cream/8 text-cream/85 transition hover:bg-cream/[0.05]"
                      >
                        <td className="tnum py-2.5 pr-3 text-sage/70">{v.id}</td>
                        <td className="py-2.5 pr-3 font-medium">{v.name}</td>
                        <td className="py-2.5 pr-3">
                          <span className="label rounded-full border border-cream/20 px-2.5 py-1 text-sage">
                            {v.device}
                          </span>
                        </td>
                        <td className="tnum py-2.5 text-sage/85">
                          {when(v.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ---------- wishes log ---------- */}
            <section className="mt-6 rounded-xl border border-cream/12 bg-cream/[0.03] p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="label text-gold">Wishes log · {wishes.length}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={wQuery}
                    onChange={(e) => setWQuery(e.target.value)}
                    placeholder="Search sender or recipient"
                    className="w-52 rounded-full border border-cream/20 bg-ink/60 px-4 py-2 text-sm text-cream outline-none focus:border-gold"
                  />
                  <button
                    onClick={exportWishes}
                    className="label rounded-full border border-gold/50 px-4 py-2 text-gold transition hover:bg-gold hover:text-ink"
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="label border-b border-cream/12 text-sage">
                      <th className="py-2 pr-3 font-semibold">From {"{by}"}</th>
                      <th className="py-2 pr-3 font-semibold">To {"{name}"}</th>
                      <th className="py-2 pr-3 font-semibold">Channel</th>
                      <th className="py-2 pr-3 font-semibold">Status</th>
                      <th className="py-2 font-semibold">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {wishes.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-sage/70">
                          {wQuery.trim()
                            ? "No wishes match that search."
                            : "No wishes yet — the studio is waiting."}
                        </td>
                      </tr>
                    )}
                    {wishes.slice(0, 200).map((w) => (
                      <tr
                        key={w.id}
                        className="border-b border-cream/8 text-cream/85 transition hover:bg-cream/[0.05]"
                      >
                        <td className="py-2.5 pr-3 font-medium">{w.byName}</td>
                        <td className="py-2.5 pr-3 text-goldlt">{w.toName}</td>
                        <td className="py-2.5 pr-3">
                          <span className="label rounded-full border border-cream/20 px-2.5 py-1 text-sage">
                            {w.channel ?? "—"}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3">
                          {w.sharedAt ? (
                            <span className="label text-cardblue2">shared</span>
                          ) : (
                            <span className="label text-sage/60">created</span>
                          )}
                        </td>
                        <td className="tnum py-2.5 text-sage/85">
                          {when(w.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <p className="label mt-6 text-center text-sage/50">
              Synced every 5 seconds across all devices · ADMIN_PASSWORD
              protected
            </p>
          </>
        )}
      </div>
    </div>
  );
}
