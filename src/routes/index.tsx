import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HabitTracker } from "@/components/HabitTracker";
import { StatsDashboard } from "@/components/StatsDashboard";
import { IntelligenceHero } from "@/components/IntelligenceHero";
import { InsightsPanel } from "@/components/InsightsPanel";
import { FloatingNav } from "@/components/FloatingNav";
import { CommandPalette } from "@/components/CommandPalette";
import type { MonthData } from "@/lib/habits";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Routine OS — Behavioral Operating System" },
      { name: "description", content: "Mission control for human performance. AI-aware monthly habit and focus tracking." },
    ],
  }),
});

function Index() {
  const [data, setData] = useState<MonthData>({ cells: {}, meta: {} });
  const [cmd, setCmd] = useState(false);
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmd(c => !c);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Ambient atmosphere */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="fog float-y" style={{ top: -120, left: "10%", width: 520, height: 520 }} />
        <div className="fog float-y" style={{ bottom: -160, right: "10%", width: 600, height: 600, animationDelay: "2s" }} />
        <div className="light-streak" style={{ top: "22%", left: "-10%", width: "120%", height: 1 }} />
        <div className="light-streak" style={{ top: "68%", left: "-10%", width: "120%", height: 1, opacity: 0.3 }} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,color-mix(in_oklab,var(--background)_70%,transparent)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1600px] px-4 pt-4 pb-10 md:px-8">
        <FloatingNav
          onOpenCommand={() => setCmd(true)}
          onToggleFocus={() => setFocus(f => !f)}
          focusMode={focus}
        />

        <AnimatePresence>
          {!focus && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4 }}
              className="space-y-5"
            >
              <IntelligenceHero data={data} />
              <InsightsPanel data={data} />
              <StatsDashboard data={data} />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.section
          layout
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={focus ? "mt-2" : "mt-5"}
        >
          <HabitTracker onProgressChange={setData} />
        </motion.section>

        <footer className="mt-10 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
          <span className="h-1 w-1 rounded-full bg-primary/70" />
          Press <kbd className="kbd">⌘</kbd><kbd className="kbd">K</kbd> to open the command bar
        </footer>
      </div>

      <CommandPalette open={cmd} onClose={() => setCmd(false)} />
    </div>
  );
}
