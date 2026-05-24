import { motion, AnimatePresence } from "framer-motion";
import { Brain, Flame, Sparkles, Timer, Zap, AlertTriangle, BookOpen, Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useOS } from "@/lib/os-store";
import { getMonthInfo } from "@/lib/habits";

export function ContextPanel() {
  const { data, habits, rightPanel, setRightPanel, focusMode } = useOS();
  const info = useMemo(() => getMonthInfo(), []);
  const today = new Date().getDate();

  // Live timer state
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(25 * 60);
  const initial = useRef(25 * 60);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => { if (seconds === 0) setRunning(false); }, [seconds]);

  const [notes, setNotes] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("routine-os:quicknotes") ?? "";
  });
  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("routine-os:quicknotes", notes);
  }, [notes]);

  const stats = useMemo(() => {
    let todayDone = 0, todayTotal = habits.length;
    let week = 0;
    for (const h of habits) {
      if (data.cells[`${h.id}:${today}`] === 1) todayDone++;
      for (let d = Math.max(1, today - 6); d <= today; d++) {
        if (data.cells[`${h.id}:${d}`] === 1) week++;
      }
    }
    const momentumScore = Math.min(100, Math.round((week / Math.max(1, habits.length * 7)) * 100));
    return { todayDone, todayTotal, momentumScore };
  }, [data, habits, today]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2,"0")}:${String(s % 60).padStart(2,"0")}`;
  const progress = ((initial.current - seconds) / initial.current) * 100;

  return (
    <AnimatePresence>
      {rightPanel && !focusMode && (
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="hidden xl:block w-[320px] shrink-0"
        >
          <div className="sticky top-4 mr-3 mt-3 h-[calc(100vh-1.5rem)] overflow-y-auto scrollbar-thin rounded-2xl glass-strong ring-soft p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary pulse-dot" />
                <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Context · Live</span>
              </div>
              <button onClick={() => setRightPanel(false)} className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground hover:bg-white/[0.05]">
                <X className="h-3 w-3" />
              </button>
            </div>

            {/* Live momentum */}
            <div className="rounded-xl bg-white/[0.025] ring-1 ring-border/50 p-3">
              <div className="flex items-center justify-between">
                <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">Live Momentum</div>
                <Zap className="h-3 w-3 text-primary" />
              </div>
              <div className="mt-2 flex items-end gap-2">
                <div className="font-display text-2xl font-semibold tracking-tight">{stats.momentumScore}<span className="text-[12px] text-muted-foreground">/100</span></div>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.04]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.momentumScore}%` }}
                  transition={{ duration: 1 }}
                  className="h-full rounded-full bg-gradient-to-r from-primary to-primary/40"
                />
              </div>
              <div className="mt-2 text-[11px] text-muted-foreground">Today: {stats.todayDone}/{stats.todayTotal} habits</div>
            </div>

            {/* Focus session */}
            <div className="rounded-xl bg-white/[0.025] ring-1 ring-border/50 p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider text-muted-foreground">
                  <Timer className="h-3 w-3" /> Deep Work Timer
                </div>
                <select
                  value={initial.current}
                  onChange={(e) => { initial.current = +e.target.value; setSeconds(+e.target.value); setRunning(false); }}
                  className="bg-transparent text-[10.5px] text-muted-foreground outline-none"
                >
                  <option value={25*60}>25 min</option>
                  <option value={50*60}>50 min</option>
                  <option value={90*60}>90 min</option>
                </select>
              </div>
              <div className="mt-2 font-display text-3xl font-semibold tabular-nums tracking-tight">{fmt(seconds)}</div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.04]">
                <motion.div animate={{ width: `${progress}%` }} className="h-full rounded-full bg-primary/70" />
              </div>
              <div className="mt-3 flex items-center gap-1.5">
                <button
                  onClick={() => setRunning(r => !r)}
                  className="flex items-center gap-1.5 rounded-lg bg-primary/15 ring-1 ring-primary/40 px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-primary/25"
                >
                  {running ? <Pause className="h-3 w-3"/> : <Play className="h-3 w-3" />} {running ? "Pause" : "Start"}
                </button>
                <button
                  onClick={() => { setRunning(false); setSeconds(initial.current); }}
                  className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground ring-1 ring-border/50 hover:bg-white/[0.05]"
                  aria-label="Reset"
                ><RotateCcw className="h-3 w-3" /></button>
              </div>
            </div>

            {/* AI nudges */}
            <div className="rounded-xl bg-white/[0.025] ring-1 ring-border/50 p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider text-muted-foreground">
                <Brain className="h-3 w-3 text-primary" /> AI Nudges
              </div>
              <ul className="mt-2 space-y-2 text-[11.5px] leading-relaxed">
                <Nudge icon={Sparkles} text={`Best window detected · 7–10 AM. Stack hardest work here.`} />
                <Nudge icon={Flame} text={`Streak rising. Don't skip tonight's anchor habit.`} />
                <Nudge icon={AlertTriangle} text={`Distraction trend after 8 PM — consider Recovery mode.`} />
              </ul>
            </div>

            {/* Quick notes */}
            <div className="rounded-xl bg-white/[0.025] ring-1 ring-border/50 p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider text-muted-foreground">
                <BookOpen className="h-3 w-3" /> Quick Notes
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Capture a thought…"
                rows={4}
                className="mt-2 w-full resize-none rounded-md bg-white/[0.02] ring-1 ring-border/40 px-2 py-1.5 text-[12px] text-foreground outline-none focus:ring-primary/40 placeholder:text-muted-foreground/60"
              />
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function Nudge({ icon: Icon, text }: { icon: React.ElementType; text: string }) {
  return (
    <li className="flex items-start gap-2 rounded-md bg-white/[0.02] px-2 py-1.5 ring-1 ring-border/30">
      <Icon className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
      <span className="text-foreground/85">{text}</span>
    </li>
  );
}
