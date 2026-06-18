"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Pause, Volume2, ArrowLeft, ArrowRight, Check, X, Rabbit, Star } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Telemetry } from "./stealth-tracker"
import { quizzes, quizMeta, type QuizOption } from "./level-data"

type Option = QuizOption

const colorBg: Record<string, string> = {
  grass: "bg-grass text-grass-foreground",
  sky: "bg-sky text-sky-foreground",
  coral: "bg-coral text-coral-foreground",
}

const AUDIO_DURATION = 2600 // ms of simulated oral instruction

export function GameplayScreen({
  levelId,
  isLastLevel,
  onBack,
  onTelemetry,
  onComplete,
}: {
  levelId: number
  isLastLevel: boolean
  onBack: () => void
  onTelemetry: (update: Partial<Telemetry>) => void
  onComplete: (result: { stars: number; accuracy: number; latencyMs: number; misses: number }) => void
}) {
  const quiz = quizzes[levelId] ?? quizzes[1]
  const meta = quizMeta[levelId] ?? quizMeta[1]
  const options = quiz.options
  const [speaking, setSpeaking] = useState(true)
  const [selected, setSelected] = useState<string | null>(null)
  const [progress, setProgress] = useState(8)
  const [taps, setTaps] = useState(0)
  const [misses, setMisses] = useState(0)
  const resultRef = useRef<{ stars: number; accuracy: number; latencyMs: number; misses: number } | null>(null)

  const audioEndRef = useRef<number | null>(null)
  const speakTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const startRef = useRef<number>(0)

  const finishAudio = useCallback(() => {
    setSpeaking(false)
    audioEndRef.current = performance.now()
    const elapsed = Math.round(performance.now() - startRef.current)
    onTelemetry({
      audioEndMs: elapsed,
      lastEvent: "audio_instruction_ended",
    })
  }, [onTelemetry])

  const pickVoice = (synth: SpeechSynthesis) => {
    const voices = synth.getVoices()
    return (
      voices.find((v) => v.lang === "gu-IN") ??
      voices.find((v) => v.lang?.startsWith("gu")) ??
      voices.find((v) => v.lang?.startsWith("hi")) ??
      null
    )
  }

  const speakText = (synth: SpeechSynthesis, text: string, onDone?: () => void) => {
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = "gu-IN"
    utter.rate = 0.85
    utter.pitch = 1.1
    const match = pickVoice(synth)
    if (match) utter.voice = match
    if (onDone) {
      utter.onend = onDone
      utter.onerror = onDone
    }
    synth.speak(utter)
  }

  const playAudio = useCallback(() => {
    setSpeaking(true)
    startRef.current = performance.now()
    if (speakTimer.current) clearTimeout(speakTimer.current)

    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined

    if (!synth) {
      // No speech support: keep the simulated timing
      speakTimer.current = setTimeout(finishAudio, AUDIO_DURATION)
      return
    }

    const start = () => {
      synth.cancel()
      // Speak the question, then read each answer option aloud
      speakText(synth, quiz.prompt)
      options.forEach((opt, i) => {
        const isLast = i === options.length - 1
        speakText(synth, opt.label, isLast ? finishAudio : undefined)
      })
      // Safety fallback in case onend never fires (some browsers)
      speakTimer.current = setTimeout(finishAudio, AUDIO_DURATION * 4)
    }

    // Voices can load asynchronously; wait for them so the right voice is used
    if (synth.getVoices().length > 0) {
      start()
    } else {
      const onVoices = () => {
        synth.removeEventListener("voiceschanged", onVoices)
        start()
      }
      synth.addEventListener("voiceschanged", onVoices)
      // Fallback if the event never fires
      speakTimer.current = setTimeout(() => {
        synth.removeEventListener("voiceschanged", onVoices)
        start()
      }, 400)
    }
  }, [quiz.prompt, options, finishAudio])

  useEffect(() => {
    playAudio()
    onTelemetry({
      audioEndMs: 0,
      tapLatencyMs: 0,
      missedClicks: 0,
      accuracy: "Pending",
      lastEvent: "level_loaded",
    })
    return () => {
      if (speakTimer.current) clearTimeout(speakTimer.current)
      if (typeof window !== "undefined") window.speechSynthesis?.cancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSelect = (opt: Option) => {
    if (selected) return
    setSelected(opt.id)

    const now = performance.now()
    const latency = audioEndRef.current ? Math.max(0, now - audioEndRef.current) : 0
    const newTaps = taps + 1
    const newMisses = opt.correct ? misses : misses + 1
    setTaps(newTaps)
    setMisses(newMisses)

    const accuracyPct = Math.round(((newTaps - newMisses) / newTaps) * 100)

    if (opt.correct) {
      setProgress(100)
      // 3 stars: no misses; 2 stars: 1 miss; 1 star otherwise
      const stars = newMisses === 0 ? 3 : newMisses === 1 ? 2 : 1
      resultRef.current = { stars, accuracy: accuracyPct, latencyMs: latency, misses: newMisses }
    }

    onTelemetry({
      tapLatencyMs: latency,
      missedClicks: newMisses,
      accuracy: `${accuracyPct}%`,
      lastEvent: opt.correct ? `correct_tap_${opt.id}` : `wrong_tap_${opt.id}`,
    })
  }

  const reset = () => {
    setSelected(null)
    setProgress(8)
    playAudio()
    audioEndRef.current = null
    onTelemetry({ lastEvent: "retry", accuracy: "Pending", tapLatencyMs: 0, audioEndMs: 0 })
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 pb-40 pt-5">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to map"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-card text-foreground shadow-sm transition-transform active:scale-90"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>

        {/* Progress track with avatar */}
        <div className="relative h-12 flex-1 rounded-full bg-card px-2 shadow-inner">
          <div className="absolute inset-y-0 left-0 flex items-center pl-2">
            <div
              className="h-3 rounded-full bg-grass transition-all duration-700 ease-out"
              style={{ width: `calc(${progress}% - 1rem)` }}
            />
          </div>
          <div
            className="absolute top-1/2 z-10 -translate-y-1/2 transition-all duration-700 ease-out"
            style={{ left: `calc(${progress}% - 1.4rem)` }}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sunny text-sunny-foreground shadow-md ring-2 ring-card">
              <Rabbit className="h-6 w-6" />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          aria-label="Pause"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-card text-foreground shadow-sm transition-transform active:scale-90"
        >
          <Pause className="h-6 w-6 fill-current" />
        </button>

        <button
          type="button"
          onClick={playAudio}
          aria-label="Play instructions again"
          className={cn(
            "relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-grass-foreground shadow-sm transition-transform active:scale-90",
            speaking ? "bg-grass" : "bg-grass/80",
          )}
        >
          {speaking && (
            <span className="absolute inset-0 animate-ping rounded-2xl bg-grass/60" />
          )}
          <Volume2 className="relative h-6 w-6" />
        </button>
      </div>

      {/* Central workspace */}
      <div className="mt-8 flex flex-1 flex-col">
        <div className="rounded-3xl bg-card px-6 py-8 text-center shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {meta.label}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-extrabold leading-snug text-foreground sm:text-4xl">
            {quiz.prompt}
          </h2>
        </div>

        {/* Floating option cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {options.map((opt) => {
            const isSelected = selected === opt.id
            const showCorrect = selected && opt.correct
            const showWrong = isSelected && !opt.correct
            return (
              <button
                key={opt.id}
                type="button"
                disabled={!!selected}
                onClick={() => handleSelect(opt)}
                aria-label={`Option ${opt.id}: ${opt.label}`}
                className={cn(
                  "relative flex aspect-square items-center justify-center rounded-3xl text-5xl font-extrabold shadow-lg transition-all duration-200 sm:text-6xl",
                  colorBg[opt.color],
                  !selected && "hover:-translate-y-2 hover:shadow-xl active:scale-95 active:translate-y-0",
                  selected && !showCorrect && !showWrong && "opacity-50",
                  showWrong && "animate-pulse",
                  "motion-safe:animate-[float_3s_ease-in-out_infinite]",
                )}
                style={{ animationDelay: `${opt.id.charCodeAt(0) * 0.12}s` }}
              >
                {opt.label}
                {showCorrect && (
                  <span className="absolute -right-2 -top-2 flex h-11 w-11 items-center justify-center rounded-full bg-card text-grass shadow-md">
                    <Check className="h-7 w-7" />
                  </span>
                )}
                {showWrong && (
                  <span className="absolute -right-2 -top-2 flex h-11 w-11 items-center justify-center rounded-full bg-card text-destructive shadow-md">
                    <X className="h-7 w-7" />
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {selected &&
          (options.find((o) => o.id === selected)?.correct ? (
            <div className="mt-8 flex flex-col items-center gap-3">
              <p className="flex items-center gap-2 text-2xl font-bold text-foreground">
                <Star className="h-6 w-6 fill-sunny text-sunny" />
                સરસ!
              </p>
              <button
                type="button"
                onClick={() =>
                  onComplete(
                    resultRef.current ?? { stars: 1, accuracy: 100, latencyMs: 0, misses: 0 },
                  )
                }
                className="flex items-center gap-2 rounded-full bg-grass px-8 py-3 text-lg font-bold text-grass-foreground shadow-md transition-transform active:scale-95"
              >
                {isLastLevel ? "પરિણામ જુઓ" : "આગળ વધો"}
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center gap-3">
              <p className="text-2xl font-bold text-foreground">ફરી પ્રયત્ન કરો!</p>
              <button
                type="button"
                onClick={reset}
                className="rounded-full bg-grass px-8 py-3 text-lg font-bold text-grass-foreground shadow-md transition-transform active:scale-95"
              >
                ફરી રમો
              </button>
            </div>
          ))}
      </div>
    </div>
  )
}
