"use client"

import { Activity, ChevronUp, Lock } from "lucide-react"
import { cn } from "@/lib/utils"

export type Telemetry = {
  audioEndMs: number
  tapLatencyMs: number
  missedClicks: number
  accuracy: string
  lastEvent: string
}

type Row = { label: string; value: string; alert?: boolean }

export function StealthTracker({
  open,
  onToggle,
  telemetry,
}: {
  open: boolean
  onToggle: () => void
  telemetry: Telemetry
}) {
  const rows: Row[] = [
    { label: "Audio Instruction End Time", value: `${telemetry.audioEndMs.toFixed(2)}ms` },
    {
      label: "User Tap Latency",
      value: `${telemetry.tapLatencyMs.toFixed(0)}ms`,
      alert: telemetry.tapLatencyMs > 2000,
    },
    {
      label: "Missed Clicks",
      value: `${telemetry.missedClicks}`,
      alert: telemetry.missedClicks > 0,
    },
    { label: "Target Accuracy", value: telemetry.accuracy },
  ]

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-3">
      <div
        className={cn(
          "w-full max-w-2xl overflow-hidden rounded-t-2xl border border-b-0 border-slate-700 bg-slate-900 font-mono text-slate-200 shadow-2xl transition-all duration-300",
          open ? "max-h-[60vh]" : "max-h-12",
        )}
      >
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label="Toggle stealth telemetry panel"
          className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs tracking-wide text-slate-300 hover:bg-slate-800"
        >
          <span className="flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-semibold uppercase">Stealth Tracker</span>
            <span className="hidden text-slate-500 sm:inline">· proctor only</span>
          </span>
          <span className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
            <ChevronUp className={cn("h-4 w-4 transition-transform", open ? "" : "rotate-180")} />
          </span>
        </button>

        <div className="space-y-1 border-t border-slate-800 px-4 py-3 text-xs">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 rounded-md px-2 py-2 odd:bg-slate-800/40"
            >
              <span className="text-slate-400">{row.label}</span>
              <span
                className={cn(
                  "tabular-nums font-semibold",
                  row.alert ? "text-amber-400" : "text-emerald-300",
                )}
              >
                {row.value}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 px-2 pt-2 text-[11px] text-slate-500">
            <span>event_log</span>
            <span className="truncate text-slate-400">{telemetry.lastEvent}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
