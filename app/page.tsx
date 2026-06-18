"use client"

import { useState } from "react"
import { Map, Gamepad2, Trophy } from "lucide-react"
import { cn } from "@/lib/utils"
import { AdventureMap } from "@/components/adventure-map"
import { GameplayScreen } from "@/components/gameplay-screen"
import { ResultsScreen, type LevelResult } from "@/components/results-screen"
import { StealthTracker, type Telemetry } from "@/components/stealth-tracker"
import { levels } from "@/components/level-data"

type View = "map" | "game" | "result"

const initialTelemetry: Telemetry = {
  audioEndMs: 0,
  tapLatencyMs: 0,
  missedClicks: 0,
  accuracy: "Pending",
  lastEvent: "idle",
}

export default function Page() {
  const [view, setView] = useState<View>("map")
  const [activeLevel, setActiveLevel] = useState(1)
  const [trackerOpen, setTrackerOpen] = useState(false)
  const [telemetry, setTelemetry] = useState<Telemetry>(initialTelemetry)
  const [results, setResults] = useState<Record<number, LevelResult>>({})

  const lastLevelId = levels[levels.length - 1].id

  const openLevel = (id: number) => {
    setActiveLevel(id)
    setView("game")
  }

  const handleComplete = (result: LevelResult) => {
    setResults((prev) => ({ ...prev, [activeLevel]: result }))
    const nextIndex = levels.findIndex((l) => l.id === activeLevel) + 1
    if (nextIndex < levels.length) {
      setActiveLevel(levels[nextIndex].id)
      setView("game")
    } else {
      setView("result")
    }
  }

  const replayAll = () => {
    setResults({})
    setActiveLevel(levels[0].id)
    setView("game")
  }

  const updateTelemetry = (update: Partial<Telemetry>) =>
    setTelemetry((prev) => ({ ...prev, ...update }))

  return (
    <main className="relative min-h-screen bg-background">
      {/* Prototype view switcher */}
      <div className="sticky top-0 z-40 flex items-center justify-center gap-2 bg-background/80 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-1 rounded-full bg-card p-1 shadow-sm">
          <SwitchButton
            active={view === "map"}
            onClick={() => setView("map")}
            icon={<Map className="h-4 w-4" />}
            label="Adventure Map"
          />
          <SwitchButton
            active={view === "game"}
            onClick={() => setView("game")}
            icon={<Gamepad2 className="h-4 w-4" />}
            label={`Level ${activeLevel}`}
          />
          <SwitchButton
            active={view === "result"}
            onClick={() => setView("result")}
            icon={<Trophy className="h-4 w-4" />}
            label="Results"
          />
        </div>
      </div>

      {view === "map" && <AdventureMap onPlay={openLevel} />}

      {view === "game" && (
        <GameplayScreen
          key={activeLevel}
          levelId={activeLevel}
          isLastLevel={activeLevel === lastLevelId}
          onBack={() => setView("map")}
          onTelemetry={updateTelemetry}
          onComplete={handleComplete}
        />
      )}

      {view === "result" && (
        <ResultsScreen
          results={results}
          onReplay={replayAll}
          onBackToMap={() => setView("map")}
        />
      )}

      <StealthTracker
        open={trackerOpen}
        onToggle={() => setTrackerOpen((o) => !o)}
        telemetry={telemetry}
      />
    </main>
  )
}

function SwitchButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors",
        active ? "bg-grass text-grass-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}
      {label}
    </button>
  )
}
