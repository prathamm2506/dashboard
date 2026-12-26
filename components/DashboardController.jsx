"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { initDashboard } from "@/lib/dashboard";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";

/**
 * Attaches all dashboard interactivity once the server-rendered markup
 * is on the page, and cleans up on unmount (safe under React Strict Mode).
 */
export default function DashboardController() {
  const router = useRouter();
  const [status, setStatus] = useState("Checking your session…");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasSupabaseConfig) {
      setStatus("Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.");
      return undefined;
    }

    let cleanupDashboard;
    let active = true;
    const initialize = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error) {
        setStatus(`Unable to check session: ${error.message}`);
        return;
      }
      if (!data.session) {
        router.replace("/login");
        return;
      }
      cleanupDashboard = initDashboard(supabase, data.session.user.id);
      setReady(true);
    };
    initialize();

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") router.replace("/login");
    });
    return () => {
      active = false;
      cleanupDashboard?.();
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  if (ready) return null;
  return (
    <div role="status" style={{ position: "fixed", inset: 0, zIndex: 10000, display: "grid", placeItems: "center", padding: 24, background: "#f7f8fa", color: "#333", font: "14px system-ui", textAlign: "center" }}>
      <div>{status}</div>
    </div>
  );
}
