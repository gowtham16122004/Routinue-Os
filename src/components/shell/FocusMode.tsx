import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useOS } from "@/lib/os-store";

export function FocusMode() {
  const { focusMode, setFocusMode } = useOS();
  const [running, setRunning] = useState(true);
  const initial = useRef(50 * 60);
  const [seconds, setSeconds] = useState(initial.current);

  useEffect(() => {
    if (!focusMode) return;
    setSeconds(initial.current);
    setRunning(true);
  }, [focusMode]);

  useEffect(() => {
    if (!running || !focusMode) return;
    const t = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [running, focusMode]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2,"0")}:${String(s % 60).padStart(2,"0")}`;
  const pct = ((initial.current - seconds) / initial.current) * 100;

  return (
    <AnimatePresence>
      {focusMode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 pointer-events-none"
        >
          {/* Vignette to dim outer chrome */}
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" />
          <div className="absolute inset-0 [background:radial-gradient(ellipse_60%_50%_at_50%_50%,transparent_30%,rgba(0,0,0,0.55)_100%)]" />

          {/* Floating timer hud */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="pointer-events-auto absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-2xl glass-strong ring-soft px-4 py-3"
          >
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary pulse-dot" />
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Focus Session</span>
            </div>
            <div className="font-display text-3xl font-semibold tabular-nums tracking-tight">{fmt(seconds)}</div>
            <div className="w-32 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div animate={{ width: `${pct}%` }} className="h-full rounded-full bg-primary" />
            </div>
            <button
              onClick={() => setRunning(r => !r)}
              className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 ring-1 ring-primary/40 text-foreground hover:bg-primary/25"
            >{running ? <Pause className="h-3.5 w-3.5"/> : <Play className="h-3.5 w-3.5" />}</button>
            <button
              onClick={() => { setSeconds(initial.current); setRunning(false); }}
              className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground ring-1 ring-border/50 hover:bg-white/[0.05]"
            ><RotateCcw className="h-3.5 w-3.5" /></button>
            <button
              onClick={() => setFocusMode(false)}
              className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground ring-1 ring-border/50 hover:bg-white/[0.05]"
            ><X className="h-3.5 w-3.5" /></button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
