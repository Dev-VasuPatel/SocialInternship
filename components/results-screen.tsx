"use client"

import { Star, Trophy, Target, Clock, RotateCcw, Map } from "lucide-react"
import { cn } from "@/lib/utils"
import { levels } from "./level-data"

export type LevelResult = {
  stars: number
  accuracy: number // 0-100
  latencyMs: number
  misses: number
}

export function ResultsScreen({
  results,
  onReplay,
  onBackToMap,
}: {
  results: Record<number, LevelResult>
  onReplay: () => void
  onBackToMap: () => void
}) {
  const completed = Object.values(results)
  const totalStars = completed.reduce((sum, r) => sum + r.stars, 0)
  const maxStars = levels.length * 3
  const avgAccuracy = completed.length
    ? Math.round(completed.reduce((s, r) => s + r.accuracy, 0) / completed.length)
    : 0
  const avgLatency = completed.length
    ? Math.round(completed.reduce((s, r) => s + r.latencyMs, 0) / completed.length)
    : 0

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 pb-40 pt-6">
      {/* Celebration header */}
      <div className="flex flex-col items-center rounded-3xl bg-card px-6 py-8 text-center shadow-sm">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-sunny text-sunny-foreground shadow-md motion-safe:animate-[float_3s_ease-in-out_infinite]">
          <Trophy className="h-10 w-10" />
        </div>
        <h1 className="mt-4 text-balance text-4xl font-extrabold text-foreground">શાબાશ!</h1>
        <p className="mt-1 text-lg font-semibold text-muted-foreground">
          તેં બધી સફર પૂરી કરી!
        </p>

        {/* Big star tally */}
        <div className="mt-5 flex items-center gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Star
              key={i}
              className={cn(
                "h-9 w-9",
                i < Math.round(totalStars / levels.length)
                  ? "fill-sunny text-sunny"
                  : "fill-muted text-muted",
              )}
            />
          ))}
        </div>
        <p className="mt-3 text-xl font-bold text-foreground">
          {totalStars} / {maxStars} તારા
        </p>
      </div>

      {/* Summary stats */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        <StatCard
          icon={<Target className="h-5 w-5" />}
          value={`${avgAccuracy}%`}
          label="ચોકસાઈ"
          tone="grass"
        />
        <StatCard
          icon={<Clock className="h-5 w-5" />}
          value={`${(avgLatency / 1000).toFixed(1)}s`}
          label="ઝડપ"
          tone="sky"
        />
        <StatCard
          icon={<Star className="h-5 w-5" />}
          value={`${completed.length}`}
          label="લેવલ"
          tone="coral"
        />
      </div>

      {/* Per-level breakdown */}
      <div className="mt-6 rounded-3xl bg-card p-4 shadow-sm">
        <h2 className="px-2 pb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          લેવલ રિપોર્ટ
        </h2>
        <ul className="flex flex-col gap-2">
          {levels.map((level) => {
            const r = results[level.id]
            return (
              <li
                key={level.id}
                className="flex items-center gap-3 rounded-2xl bg-background px-3 py-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-grass text-base font-extrabold text-grass-foreground">
                  {level.id}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-foreground">{level.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{level.subtitle}</p>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-4 w-4",
                        r && i < r.stars ? "fill-sunny text-sunny" : "fill-muted text-muted",
                      )}
                    />
                  ))}
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-3">
        <button
          type="button"
          onClick={onReplay}
          className="flex items-center justify-center gap-2 rounded-full bg-grass px-8 py-4 text-lg font-bold text-grass-foreground shadow-md transition-transform active:scale-95"
        >
          <RotateCcw className="h-5 w-5" />
          ફરી રમો
        </button>
        <button
          type="button"
          onClick={onBackToMap}
          className="flex items-center justify-center gap-2 rounded-full bg-card px-8 py-4 text-lg font-bold text-foreground shadow-sm transition-transform active:scale-95"
        >
          <Map className="h-5 w-5" />
          નકશા પર જાઓ
        </button>
      </div>
    </div>
  )
}

const toneClasses: Record<string, string> = {
  grass: "bg-grass text-grass-foreground",
  sky: "bg-sky text-sky-foreground",
  coral: "bg-coral text-coral-foreground",
}

function StatCard({
  icon,
  value,
  label,
  tone,
}: {
  icon: React.ReactNode
  value: string
  label: string
  tone: string
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-card px-2 py-4 text-center shadow-sm">
      <span
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full",
          toneClasses[tone],
        )}
      >
        {icon}
      </span>
      <span className="text-xl font-extrabold text-foreground">{value}</span>
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
    </div>
  )
}
