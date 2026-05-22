import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Minus, X, Smile, Meh, Moon } from "lucide-react";
import {
  DEFAULT_HABITS,
  WEEK_COLORS,
  getMonthInfo,
  loadMonth,
  saveMonth,
  type CellState,
  type MonthData,
  type Mood,
} from "@/lib/habits";
import { cn } from "@/lib/utils";

const STATE_CYCLE: CellState[] = [0, 1, 2, 3];

function CellIcon({ state }: { state: CellState }) {
  if (state === 0) return null;
  if (state === 1)
    return (
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center justify-center">
        <Check className="h-3.5 w-3.5 text-emerald-300" strokeWidth={3} />
      </motion.div>
    );
  if (state === 2)
    return <Minus className="h-3 w-3 text-amber-300" strokeWidth={3} />;
  return <X className="h-3 w-3 text-rose-400" strokeWidth={3} />;
}

export interface TrackerProps {
  onProgressChange?: (data: MonthData) => void;
}

export function HabitTracker({ onProgressChange }: TrackerProps) {
  const info = useMemo(() => getMonthInfo(), []);
  const [data, setData] = useState<MonthData>({ cells: {}, meta: {} });

  useEffect(() => {
    setData(loadMonth(info.year, info.month));
  }, [info.year, info.month]);

  useEffect(() => {
    saveMonth(info.year, info.month, data);
    onProgressChange?.(data);
  }, [data, info.year, info.month, onProgressChange]);

  const toggle = (habitId: string, day: number) => {
    setData((prev) => {
      const key = `${habitId}:${day}`;
      const current = prev.cells[key] ?? 0;
      const next = STATE_CYCLE[(STATE_CYCLE.indexOf(current) + 1) % STATE_CYCLE.length];
      const cells = { ...prev.cells };
      if (next === 0) delete cells[key];
      else cells[key] = next;
      return { ...prev, cells };
    });
  };

  const setMood = (day: number, mood: Mood) => {
    setData((prev) => ({
      ...prev,
      meta: { ...prev.meta, [day]: { ...prev.meta[day], mood } },
    }));
  };

  return (
    <div className="glass relative overflow-hidden rounded-2xl">
      <div className="pointer-events-none absolute -top-20 right-10 h-56 w-56 rounded-full bg-fuchsia-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="relative flex items-center justify-between border-b border-border/40 px-6 py-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-glow" />
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Monthly Tracker</p>
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight">
            <span className="neon-text">{info.monthName}</span>{" "}
            <span className="text-muted-foreground/70">{info.year}</span>
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {info.daysInMonth} days · click a cell to cycle <span className="text-emerald-300">done</span> → <span className="text-amber-300">partial</span> → <span className="text-rose-300">missed</span> → empty
          </p>
        </div>
        <div className="hidden gap-3 text-xs text-muted-foreground md:flex">
          <Legend color="bg-emerald-400/80" label="Done" />
          <Legend color="bg-amber-400/80" label="Partial" />
          <Legend color="bg-rose-400/80" label="Missed" />
        </div>
      </div>

      <div className="relative overflow-x-auto scrollbar-thin">
        <table className="w-full border-separate border-spacing-0 text-xs">
          <thead>
            {/* Week header */}
            <tr>
              <th className="sticky left-0 z-30 w-[240px] bg-card/95 px-3 py-2 text-left text-[11px] uppercase tracking-wider text-muted-foreground backdrop-blur">
                Routine
              </th>
              {info.weekGroups.map((w, i) => (
                <th
                  key={w.week}
                  colSpan={w.end - w.start + 1}
                  className={cn(
                    "border-l border-border/40 bg-gradient-to-r px-2 py-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-white",
                    WEEK_COLORS[i % WEEK_COLORS.length],
                  )}
                >
                  Week {w.week}
                </th>
              ))}
            </tr>
            {/* Weekday names */}
            <tr>
              <th className="sticky left-0 z-30 bg-card/95 px-3 py-1 text-left text-[10px] uppercase text-muted-foreground backdrop-blur">
                Day
              </th>
              {info.days.map((d) => (
                <th
                  key={`wd-${d.day}`}
                  className={cn(
                    "grid-cell w-9 px-0 py-1 text-center text-[10px] font-medium uppercase",
                    d.isWeekend ? "text-fuchsia-300/80" : "text-muted-foreground",
                    d.isToday && "bg-primary/20 text-primary-foreground",
                  )}
                >
                  {d.weekday.charAt(0)}
                </th>
              ))}
            </tr>
            {/* Date numbers */}
            <tr>
              <th className="sticky left-0 z-30 bg-card/95 px-3 py-1 text-left text-[10px] uppercase text-muted-foreground backdrop-blur">
                Date
              </th>
              {info.days.map((d) => (
                <th
                  key={`dt-${d.day}`}
                  className={cn(
                    "grid-cell w-9 px-0 py-1 text-center text-[11px] font-mono font-semibold",
                    d.isToday
                      ? "bg-primary text-primary-foreground"
                      : "bg-card/50 text-foreground/80",
                  )}
                >
                  {d.day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DEFAULT_HABITS.map((h, idx) => (
              <tr key={h.id} className="group">
                <td
                  className={cn(
                    "sticky left-0 z-20 border-t border-border/40 bg-card/95 px-3 py-1.5 backdrop-blur",
                    idx % 2 === 0 ? "bg-card/95" : "bg-card/80",
                  )}
                >
                  <div className="flex flex-col">
                    <span className="text-[11px] font-mono text-muted-foreground">{h.time}</span>
                    <span className="text-[13px] font-medium leading-tight text-foreground">{h.label}</span>
                  </div>
                </td>
                {info.days.map((d) => {
                  const key = `${h.id}:${d.day}`;
                  const state = data.cells[key] ?? 0;
                  return (
                    <td
                      key={key}
                      className={cn(
                        "grid-cell h-9 w-9 cursor-pointer p-0 text-center transition-all duration-200",
                        d.isWeekend && "bg-fuchsia-500/[0.04]",
                        d.isToday && "bg-primary/10",
                        state === 1 && "bg-emerald-500/15",
                        state === 2 && "bg-amber-500/15",
                        state === 3 && "bg-rose-500/15",
                        "hover:bg-primary/25 hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--neon)_60%,transparent)]",
                      )}
                      onClick={() => toggle(h.id, d.day)}
                    >
                      <div className="flex h-full w-full items-center justify-center">
                        <AnimatePresence mode="wait">
                          <CellIcon key={state} state={state} />
                        </AnimatePresence>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
            {/* Mood row */}
            <tr>
              <td className="sticky left-0 z-20 border-t border-border/60 bg-card/95 px-3 py-2 text-[11px] uppercase tracking-wider text-muted-foreground backdrop-blur">
                Mood
              </td>
              {info.days.map((d) => {
                const mood = data.meta[d.day]?.mood ?? null;
                return (
                  <td key={`m-${d.day}`} className="grid-cell h-8 w-9 p-0">
                    <button
                      type="button"
                      onClick={() => {
                        const next: Mood = mood === "great" ? "ok" : mood === "ok" ? "low" : mood === "low" ? null : "great";
                        setMood(d.day, next);
                      }}
                      className="flex h-full w-full items-center justify-center text-[14px] hover:bg-primary/20"
                      aria-label={`Mood for day ${d.day}`}
                    >
                      {mood === "great" && <Smile className="h-3.5 w-3.5 text-emerald-300" />}
                      {mood === "ok" && <Meh className="h-3.5 w-3.5 text-amber-300" />}
                      {mood === "low" && <Moon className="h-3.5 w-3.5 text-indigo-300" />}
                    </button>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("h-2.5 w-2.5 rounded-sm", color)} />
      {label}
    </span>
  );
}
