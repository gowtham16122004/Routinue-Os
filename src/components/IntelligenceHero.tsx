import { motion } from "framer-motion";
import { useMemo } from "react";
import { Brain, TrendingUp, TrendingDown, Flame, Zap, Sun, ShieldCheck, Sparkles } from "lucide-react";
import { DEFAULT_HABITS, getMonthInfo, type MonthData } from "@/lib/habits";
import { AnimatedCounter, Sparkline, CircularProgress } from "@/components/ui/data-viz";
import { cn } from "@/lib/utils";

interface Props { data: MonthData }

export function IntelligenceHero({ data }: Props) {
  const info = useMemo(() => getMonthInfo(), []);
  const today = new Date().getDate();

  const m = useMemo(() => {
    const perDay: number[] = Array(info.daysInMonth + 1).fill(0);
    let done = 0;
    DEFAULT_HABITS.forEach((h) => {
      for (let d = 1; d <= info.daysInMonth; d++) {
        if (data.cells[`${h.id}:${d}`] === 1) { done++; perDay[d]++; }
      }
    });
    const total = DEFAULT_HABITS.length * info.daysInMonth;
    const completion = Math.round((done / Math.max(1, total)) * 100);

    const threshold = Math.ceil(DEFAULT_HABITS.length * 0.7);
    let streak = 0, run = 0;
    for (let d = 1; d <= today; d++) {
      if (perDay[d] >= threshold) { run++; streak = run; } else run = 0;
    }

    const last7 = perDay.slice(Math.max(1, today - 6), today + 1).reduce((a,b)=>a+b,0);
    const prev7 = perDay.slice(Math.max(1, today - 13), Math.max(1, today - 6)).reduce((a,b)=>a+b,0);
    const momentum = prev7 === 0 ? (last7 > 0 ? 100 : 0) : Math.round(((last7 - prev7)/prev7)*100);

    const morning = ["wake","ai-am","comm-1"].reduce((acc,id) => {
      let c=0; for (let d=1; d<=today; d++) if (data.cells[`${id}:${d}`]===1) c++; return acc+c;
    }, 0);
    const evening = ["adv","workout","movie"].reduce((acc,id) => {
      let c=0; for (let d=1; d<=today; d++) if (data.cells[`${id}:${d}`]===1) c++; return acc+c;
    }, 0);
    const peakWindow = morning >= evening ? "7–10 AM" : "6–9 PM";

    const discipline = Math.min(100, Math.round(completion * 0.55 + Math.min(streak, 14)/14 * 45));
    const focus = Math.min(100, Math.round((last7 / Math.max(1, DEFAULT_HABITS.length*7)) * 100));
    const burnoutRisk = momentum < -25 ? "Elevated" : focus > 85 ? "Low" : "Moderate";
    const energy = focus > 70 ? "Peak" : focus > 40 ? "Steady" : "Recharging";

    return {
      completion, streak, momentum, peakWindow,
      discipline, focus, burnoutRisk, energy,
      spark: perDay.slice(1, today + 1),
    };
  }, [data, info.daysInMonth, today]);

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* AI Daily Briefing — feature card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="glass relative col-span-12 overflow-hidden rounded-2xl p-6 lg:col-span-7"
      >
        <div className="light-streak" style={{ top: "20%", left: "-20%", width: "140%", height: 1 }} />
        <div className="fog" style={{ top: -120, right: -120, width: 360, height: 360 }} />

        <div className="relative flex items-start gap-4">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 ring-1 ring-primary/30 breathe">
            <Brain className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              <span className="h-1 w-1 rounded-full bg-primary pulse-dot" />
              AI Briefing · {new Date().toLocaleDateString("en-US",{weekday:"long"})}
            </div>
            <h2 className="mt-2 font-display text-[26px] leading-tight tracking-tight md:text-[30px]">
              {buildBriefing(m)}
            </h2>
            <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
              {buildSubBriefing(m)}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Chip icon={Sun} label={`Peak window · ${m.peakWindow}`} />
              <Chip icon={ShieldCheck} label={`Burnout · ${m.burnoutRisk}`} />
              <Chip icon={Zap} label={`Energy · ${m.energy}`} />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Discipline / Focus ring */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05 }}
        className="glass relative col-span-12 overflow-hidden rounded-2xl p-6 sm:col-span-6 lg:col-span-3"
      >
        <div className="fog" style={{ top: -80, left: -60, width: 240, height: 240 }} />
        <div className="relative flex items-center justify-between">
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Discipline</div>
          <Sparkles className="h-3.5 w-3.5 text-primary/70" />
        </div>
        <div className="relative mt-4 flex items-center gap-4">
          <CircularProgress value={m.discipline} size={84} stroke={6}>
            <div className="text-center">
              <div className="font-display text-xl font-semibold leading-none">
                <AnimatedCounter value={m.discipline} />
              </div>
              <div className="mt-0.5 text-[9px] uppercase tracking-wider text-muted-foreground">index</div>
            </div>
          </CircularProgress>
          <div className="flex-1">
            <Row label="Focus" value={`${m.focus}%`} />
            <Row label="Streak" value={`${m.streak}d`} />
            <Row label="Momentum" value={`${m.momentum >= 0 ? "+" : ""}${m.momentum}%`} tone={m.momentum >= 0 ? "up" : "down"} />
          </div>
        </div>
      </motion.div>

      {/* Momentum sparkline */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="glass relative col-span-12 overflow-hidden rounded-2xl p-6 sm:col-span-6 lg:col-span-2"
      >
        <div className="relative flex items-center justify-between">
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Momentum</div>
          <span className={cn(
            "flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
            m.momentum >= 0 ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300",
          )}>
            {m.momentum >= 0 ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
            {Math.abs(m.momentum)}%
          </span>
        </div>
        <div className="relative mt-3 font-display text-2xl font-semibold leading-none tracking-tight">
          <AnimatedCounter value={m.completion} suffix="%" />
        </div>
        <p className="text-[11px] text-muted-foreground">{info.monthName} completion</p>
        <div className="relative mt-3 -mx-2">
          <Sparkline values={m.spark.length ? m.spark : [0,0]} width={180} height={42} color="var(--primary)" />
        </div>
      </motion.div>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" }) {
  return (
    <div className="flex items-center justify-between py-1 text-[11px]">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn(
        "font-mono font-medium",
        tone === "up" && "text-emerald-300",
        tone === "down" && "text-rose-300",
        !tone && "text-foreground/90",
      )}>{value}</span>
    </div>
  );
}

function Chip({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] px-2.5 py-1 text-[11px] text-foreground/80 ring-1 ring-border/60">
      <Icon className="h-3 w-3 text-primary/80" />
      {label}
    </span>
  );
}

function buildBriefing(m: { completion: number; streak: number; momentum: number; peakWindow: string }) {
  if (m.completion === 0) return "Begin today. One tick starts the curve.";
  if (m.streak >= 5) return `You're ${m.streak} days deep. Protect the streak — start with your hardest block.`;
  if (m.momentum > 20) return `Momentum is compounding. Lock in another ${m.peakWindow} session.`;
  if (m.momentum < -20) return "A slight dip. One clean morning resets the trajectory.";
  return `Operating at ${m.completion}% this month. Push one more block today to break average.`;
}
function buildSubBriefing(m: { peakWindow: string; energy: string; burnoutRisk: string }) {
  return `Peak performance window detected at ${m.peakWindow}. Energy is ${m.energy.toLowerCase()}, burnout risk is ${m.burnoutRisk.toLowerCase()}. AI is watching for distraction patterns and will surface anomalies in real time.`;
}
