"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Welcome from "@/components/Welcome";
import LogoIntro from "@/components/LogoIntro";
import Timeline from "@/components/Timeline";
import WishStudio from "@/components/WishStudio";
import AdminDashboard from "@/app/admin/dashboard";

type Phase = "entry" | "intro" | "journey" | "wish" | "admin";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("entry");
  const [byName, setByName] = useState("");
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("nyy.by");
      if (saved) setByName(saved);
      if (saved && window.location.hash === "#studio") setPhase("wish");
    } catch {
      /* storage blocked — carry on */
    }
  }, []);

  const begin = useCallback(async (name: string) => {
    let token: string | null = null;
    try {
      const res = await fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await res.json().catch(() => null)) as {
        admin?: boolean;
        token?: string;
      } | null;
      if (data?.admin === true && typeof data.token === "string") {
        token = data.token;
      }
    } catch {
      /* offline: the journey still begins */
    }

    // The admin password was typed into the name field → open the ledger
    // right here. The signed token stays in memory: no redirect, no reload,
    // no cookie or storage required.
    if (token) {
      try {
        sessionStorage.removeItem("nyy.by");
      } catch {
        /* ignore */
      }
      try {
        localStorage.setItem("nyy.admin", token);
      } catch {
        /* ignore — only used to remember the session on /admin */
      }
      setByName("");
      setAdminToken(token);
      setPhase("admin");
      window.scrollTo({ top: 0 });
      return;
    }

    setByName(name);
    try {
      sessionStorage.setItem("nyy.by", name);
    } catch {
      /* ignore */
    }
    setPhase("intro");
  }, []);

  const startJourney = useCallback(() => setPhase("journey"), []);
  const finish = useCallback(() => setPhase("wish"), []);
  const skip = useCallback(() => setPhase("wish"), []);
  const restart = useCallback(() => {
    try {
      sessionStorage.removeItem("nyy.by");
    } catch {
      /* ignore */
    }
    setByName("");
    setPhase("entry");
    window.scrollTo({ top: 0 });
  }, []);

  const leaveAdmin = useCallback(() => {
    try {
      localStorage.removeItem("nyy.admin");
    } catch {
      /* ignore */
    }
    setAdminToken(null);
    setPhase("entry");
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <main className="min-h-screen bg-ink">
      <AnimatePresence mode="wait">
        {phase === "entry" && (
          <motion.div
            key="entry"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Welcome onBegin={begin} />
          </motion.div>
        )}

        {phase === "admin" && (
          <motion.div
            key="admin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <AdminDashboard
              token={adminToken}
              onLocked={leaveAdmin}
              onSignOut={leaveAdmin}
            />
          </motion.div>
        )}

        {phase === "intro" && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <LogoIntro onFinish={startJourney} />
          </motion.div>
        )}

        {phase === "journey" && (
          <motion.div
            key="journey"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Timeline byName={byName} onFinish={finish} onSkip={skip} />
          </motion.div>
        )}

        {phase === "wish" && (
          <motion.div
            key="wish"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
          >
            <WishStudio byName={byName} onRestart={restart} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
