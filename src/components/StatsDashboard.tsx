import { motion } from "framer-motion";
import { TrendingUp, Flame, Trophy, Brain, Code, Dumbbell, Target, Sparkles } from "lucide-react";
import { useMemo } from "react";
import { DEFAULT_HABITS, getMonthInfo, type MonthData } from "@/lib/habits";
import { cn } from "@/lib/utils";

interface Props {
  data: MonthData;
}

export function StatsDashboard({ data }: Props) {
  const info = useMemo(() => getMonthInfo(), []);
  const today = new Date().getDate();

  const stats = useMemo(() => {
    const total = DEFAULT_HABITS.length * info.daysInMonth;
    let doneAll = 0;
    let todayDone = 0;
    const perHabit: Record<string, number> = {};
    const perDay: number[] = Array(info.daysInMonth + 1).fill(0);
    let aiHours = 0;
    let codingHours = 0;

    DEFAULT_HABITS.forEach((h) => {
      perHabit[h.id] = 0;
      for (let d = 1; d <= info.daysInMonth; d++) {
        const s = data.cells[`${h.id}:${d}`];
        if (s === 1) {
          doneAll++;
          perHabit[h.id]++;
          perDay[d]++;
          if (h.id === "ai-am") aiHours += 2.5;
          if (h.id === "adv") aiHours += 1;
          if (h.id === "code" || h.id === "proj-am") codingHours += h.id === "code" ? 2 : 2.5;
        }
        if (d === today && s === 1) todayDone++;
      }
    });

    // streak: consecutive days where >= 70% habits done
    const threshold = Math.ceil(DEFAULT_HABITS.length * 0.7);
    let currentStreak = 0;
    let bestStreak = 0;
    let run = 0;
    for (let d = 1; d <= info.daysInMonth; d++) {
      if (perDay[d] >= threshold) {
        run++;
        bestStreak = Math.max(bestStreak, run);
        if (d <= today) currentStreak = run;
      } else {
        if (d <= today) currentStreak = 0;
        run = 0;
      }
    }

    // workout streak
    let workoutRun = 0;
    for (let d = today; d >= 1; d--) {
      if (data.cells[`workout:${d}`] === 1) workoutRun++;
      else break;
    }

    const completionPct = Math.round((doneAll / total) * 100);
    const todayPct = Math.round((todayDone / DEFAULT_HABITS.length) * 100);

    // best & worst habit
    const sorted = Object.entries(perHabit).sort((a, b) => b[1] - a[1]);
    const best = DEFAULT_HABITS.find((h) => h.id === sorted[0]?.[0]);
    const worst = DEFAULT_HABITS.find((h) => h.id === sorted[sorted.length - 1]?.[0]);

    // best day
    let bestDay = 1;
    for (let d = 1; d <= info.daysInMonth; d++) if (perDay[d] > perDay[bestDay]) bestDay = d;

    // XP: 10 per done habit
    const xp = doneAll * 10;
    const level = Math.floor(xp / 500) + 1;
    const levelProgress = ((xp % 500) / 500) * 100;

    return {
      completionPct,
      todayPct,
      aiHours,
      codingHours,
      currentStreak,
      bestStreak,
      workoutRun,
      best,
      worst,
      bestDay,
      xp,
      level,
      levelProgress,
      perDay,
      productivityScore: Math.min(100, Math.round((completionPct + (currentStreak / 14) * 100) / 2)),
    };
  }, [data, info.daysInMonth, today]);

  const cards = [
    { icon: Target, label: "Month Completion", value: `${stats.completionPct}%`, accent: "text-violet-300" },
    { icon: TrendingUp, label: "Today", value: `${stats.todayPct}%`, accent: "text-cyan-300" },
    { icon: Brain, label: "AI Learning", value: `${stats.aiHours}h`, accent: "text-fuchsia-300" },
    { icon: Code, label: "Coding", value: `${stats.codingHours}h`, accent: "text-emerald-300" },
    { icon: Dumbbell, label: "Workout Streak", value: `${stats.workoutRun}d`, accent: "text-amber-300" },
    { icon: Flame, label: "Current Streak", value: `${stats.currentStreak}d`, accent: "text-orange-300" },
    { icon: Trophy, label: "Best Streak", value: `${stats.bestStreak}d`, accent: "text-yellow-300" },
    { icon: Sparkles, label: "Productivity", value: `${stats.productivityScore}`, accent: "text-pink-300" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="glass group relative overflow-hidden rounded-xl p-3"
          >
            <div className="flex items-center justify-between">
              <c.icon className={cn("h-4 w-4", c.accent)} />
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{c.label}</span>
            </div>
            <div className="mt-2 font-display text-2xl font-bold">{c.value}</div>
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Level / XP */}
        <div className="glass rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Level</p>
              <p className="font-display text-3xl font-bold neon-text">LVL {stats.level}</p>
            </div>
            <Sparkles className="h-6 w-6 text-fuchsia-300" />
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.levelProgress}%` }}
              transition={{ duration: 0.8 }}
              className="h-full bg-gradient-to-r from-fuchsia-400 to-cyan-400"
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{stats.xp} XP earned this month</p>
        </div>

        {/* Heatmap mini */}
        <div className="glass rounded-xl p-4 lg:col-span-2">
          <p className="mb-3 text-[11px] uppercase tracking-wider text-muted-foreground">Monthly Consistency</p>
          <div className="flex flex-wrap gap-1">
            {info.days.map((d) => {
              const v = stats.perDay[d.day] ?? 0;
              const ratio = v / DEFAULT_HABITS.length;
              const bg =
                ratio === 0
                  ? "bg-secondary"
                  : ratio < 0.34
                    ? "bg-fuchsia-500/30"
                    : ratio < 0.67
                      ? "bg-fuchsia-500/60"
                      : "bg-fuchsia-400";
              return (
                <div
                  key={d.day}
                  className={cn("h-6 w-6 rounded-md grid place-items-center text-[10px] font-mono", bg, d.isToday && "ring-1 ring-primary")}
                  title={`Day ${d.day}: ${v}/${DEFAULT_HABITS.length}`}
                >
                  {d.day}
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
            <span>Best day: <b className="text-foreground">Day {stats.bestDay}</b></span>
            <span>Strongest: <b className="text-emerald-300">{stats.best?.label ?? "—"}</b></span>
            <span>Weakest: <b className="text-rose-300">{stats.worst?.label ?? "—"}</b></span>
          </div>
        </div>
      </div>
    </div>
  );
}
