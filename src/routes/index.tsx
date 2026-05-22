import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { BackgroundPaths } from "@/components/ui/background-paths";
import { HabitTracker } from "@/components/HabitTracker";
import { StatsDashboard } from "@/components/StatsDashboard";
import type { MonthData } from "@/lib/habits";
import { Activity } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Routine OS — Monthly Habit Tracker" },
      { name: "description", content: "A premium tick-based monthly habit tracker that recycles automatically every month." },
    ],
  }),
});

function Index() {
  const [data, setData] = useState<MonthData>({ cells: {}, meta: {} });

  return (
    <div className="relative min-h-screen overflow-hidden">
      <BackgroundPaths />
      <div className="ambient-orb float-y" style={{ width: 420, height: 420, top: -80, left: -120, background: "radial-gradient(circle, color-mix(in oklab, var(--neon) 50%, transparent), transparent 70%)" }} />
      <div className="ambient-orb float-y" style={{ width: 480, height: 480, bottom: -120, right: -140, animationDelay: "1.5s", background: "radial-gradient(circle, color-mix(in oklab, var(--neon-2) 45%, transparent), transparent 70%)" }} />



      <div className="relative z-10 mx-auto max-w-[1600px] px-4 py-6 md:px-8 md:py-10">
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-wrap items-end justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-cyan-500 shadow-lg shadow-fuchsia-500/30">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
                Routine <span className="neon-text">OS</span>
              </h1>
              <p className="text-sm text-muted-foreground">
                Your operating system for daily discipline. Auto-recycles every month.
              </p>
            </div>
          </div>
          <div className="glass rounded-full px-4 py-2 text-xs text-muted-foreground">
            <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Locally synced · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
          </div>
        </motion.header>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <StatsDashboard data={data} />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <HabitTracker onProgressChange={setData} />
        </motion.section>

        <footer className="mt-8 text-center text-xs text-muted-foreground">
          Tick the cells daily · cycle through done, partial, missed · build your streak.
        </footer>
      </div>
    </div>
  );
}
