"use client"

import { Lock, Star, Play, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { levels, nodePalette } from "./level-data"

const colorClasses: Record<
  string,
  { bg: string; ring: string; text: string }
> = {
  grass: { bg: "bg-grass", ring: "ring-grass/40", text: "text-grass-foreground" },
  sky: { bg: "bg-sky", ring: "ring-sky/40", text: "text-sky-foreground" },
  sunny: { bg: "bg-sunny", ring: "ring-sunny/50", text: "text-sunny-foreground" },
  coral: { bg: "bg-coral", ring: "ring-coral/40", text: "text-coral-foreground" },
}

// Horizontal offsets to create a gentle winding path
const offsets = [
  "self-center",
  "self-start ml-[8%]",
  "self-end mr-[8%]",
  "self-center",
  "self-start ml-[10%]",
  "self-end mr-[6%]",
  "self-center",
  "self-center",
]

export function AdventureMap({ onPlay }: { onPlay: (id: number) => void }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-40 pt-6">
      <header className="mb-8 text-center">
        <p className="mb-1 inline-flex items-center gap-2 rounded-full bg-sunny/60 px-4 py-1.5 text-sm font-semibold text-sunny-foreground">
          <Sparkles className="h-4 w-4" />
          વિદ્યા સફર
        </p>
        <h1 className="text-balance text-4xl font-extrabold text-foreground sm:text-5xl">
          તારી સફર પસંદ કર!
        </h1>
        <p className="mt-2 text-pretty text-base font-medium text-muted-foreground">
          Pick an island to start your adventure
        </p>
      </header>

      <div className="relative flex flex-col gap-6">
        {levels.map((level, i) => {
          const palette = colorClasses[nodePalette[i % nodePalette.length]]
          const locked = !level.unlocked
          return (
            <div key={level.id} className={cn("flex w-[55%] flex-col items-center", offsets[i])}>
              <button
                type="button"
                disabled={locked}
                onClick={() => onPlay(level.id)}
                aria-label={`${level.subtitle} — ${locked ? "locked" : "unlocked"}`}
                className={cn(
                  "group relative flex h-24 w-24 items-center justify-center rounded-full text-3xl font-extrabold shadow-lg transition-all duration-200 sm:h-28 sm:w-28",
                  locked
                    ? "cursor-not-allowed bg-muted text-muted-foreground"
                    : cn(
                        palette.bg,
                        palette.text,
                        "ring-4 ring-offset-4 ring-offset-background",
                        palette.ring,
                        "animate-pulse hover:scale-105 hover:animate-none active:scale-95",
                      ),
                )}
              >
                {locked ? (
                  <Lock className="h-9 w-9" />
                ) : (
                  <>
                    <span>{level.id}</span>
                    <span className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-card text-grass shadow-md transition-transform group-hover:scale-110">
                      <Play className="h-4 w-4 fill-current" />
                    </span>
                  </>
                )}
              </button>

              <div className="mt-3 w-44 rounded-2xl bg-card px-3 py-2 text-center shadow-sm">
                <p
                  className={cn(
                    "text-lg font-bold leading-tight",
                    locked ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  લેવલ {toGu(level.id)}
                </p>
                <p
                  className={cn(
                    "text-base font-semibold leading-tight",
                    locked ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  {level.title}
                </p>
                <div className="mt-1 flex items-center justify-center gap-1">
                  {[0, 1, 2].map((s) => (
                    <Star
                      key={s}
                      className={cn(
                        "h-4 w-4",
                        s < level.stars
                          ? "fill-sunny text-sunny"
                          : "fill-muted text-muted-foreground/40",
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Convert digits 1-8 to Gujarati numerals
function toGu(n: number) {
  const gu = ["૦", "૧", "૨", "૩", "૪", "૫", "૬", "૭", "૮", "૯"]
  return String(n)
    .split("")
    .map((d) => gu[Number(d)])
    .join("")
}
