import React, { useState, useRef, useCallback } from "react"
import { RotateCcw, Compass, Activity, Sliders, Eye, Sparkles } from "lucide-react"
import { soundManager } from "../audio"
import { directorStore, type CharacterId } from "../directorStore"

// Sample dynamic screenplay scenarios keyed to steering vectors
interface ScreenplayPassage {
  slugline: string
  actionIntro: string
  dialogueCharacter: string
  parenthetical: string
  dialogueText: string
  actionOutro: string
  tokensPerSec: number
  tensionScore: number
}

const PASSAGES: Record<string, ScreenplayPassage> = {
  "dialogue-low": {
    slugline: "INT. SURVEILLANCE VAULT - NIGHT",
    actionIntro:
      "A single overhead halogen hums against damp concrete. KANE (40s) sets his mug down, his reflection caught in the dark glass of the terminal. Across the steel desk, SOLOMON remains motionless.",
    dialogueCharacter: "SOLOMON",
    parenthetical: "(barely audible, measured)",
    dialogueText:
      "The perimeter did not fail on its own, Kane. Someone removed the dampening coils from inside. Someone who held the cipher key before midnight.",
    actionOutro:
      "Kane does not blink. Between them, the amber telemetry cursor pulses at thirty hertz.",
    tokensPerSec: 36,
    tensionScore: 38,
  },
  "dialogue-high": {
    slugline: "INT. SURVEILLANCE VAULT - NIGHT",
    actionIntro:
      "The air grows thin. Solomon leans across the divide, shadows cutting across the contours of his face like scar tissue. Kane's fingers hover an inch above the sidearm latch.",
    dialogueCharacter: "KANE",
    parenthetical: "(voice razor sharp)",
    dialogueText:
      "Say it again and you won't leave this chamber. I burned those clearance codes in Berlin. If they're alive, you resurrected them.",
    actionOutro:
      "Solomon smiles—a fracture without warmth. Outside, the sirens shriek once, then drown in static.",
    tokensPerSec: 58,
    tensionScore: 92,
  },
  "action-low": {
    slugline: "INT. SURVEILLANCE VAULT - NIGHT",
    actionIntro:
      "Kane slides the heavy vault bolt into the sleeve. The pneumatic seal sighs shut, isolating the terminal room from the outer corridor.",
    dialogueCharacter: "ELENA",
    parenthetical: "(via encrypted earpiece)",
    dialogueText:
      "You have six minutes before the sub-level floodgate cycles. Extract the memory core and sever the feed.",
    actionOutro:
      "Kane unspools the fiber interface. His breathing matches the rhythmic click of the primary relay.",
    tokensPerSec: 42,
    tensionScore: 45,
  },
  "action-high": {
    slugline: "INT. SURVEILLANCE VAULT - NIGHT",
    actionIntro:
      "A CONCUSSIVE IMPACT fractures the re-enforced blast glass. High-frequency alarm strobes ignite the room in violent crimson sweeps. Sparks erupt from the terminal chassis.",
    dialogueCharacter: "SOLOMON",
    parenthetical: "(screaming through deafening resonance)",
    dialogueText:
      "THEY BREACHED THE LOWER SEALS! KANE, CUT THE POWER GRID NOW OR WE BOTH CEASE TO EXIST!",
    actionOutro:
      "Kane slams his shoulder into the secondary failsafe lever. The hydraulic cables shear with a deafening screech.",
    tokensPerSec: 64,
    tensionScore: 98,
  },
  "subtext-low": {
    slugline: "INT. SURVEILLANCE VAULT - NIGHT",
    actionIntro:
      "Silence settles between them like radioactive dust. Neither man looks at the surveillance feed flickering on the cathode monitor.",
    dialogueCharacter: "KANE",
    parenthetical: "(quiet, distant)",
    dialogueText:
      "My father had a watch just like that. Stopped at four in the morning. He always claimed time was an agreement nobody actually signed.",
    actionOutro:
      "Solomon slowly covers the silver timepiece with his palm. The confession is unspoken, but irrevocable.",
    tokensPerSec: 32,
    tensionScore: 50,
  },
  "subtext-high": {
    slugline: "INT. SURVEILLANCE VAULT - NIGHT",
    actionIntro:
      "Kane stares at the empty chair beside the vault door. A faint smell of ozone and burning phosphorus lingers.",
    dialogueCharacter: "ELENA",
    parenthetical: "(whispering, terrified)",
    dialogueText:
      "He knew your real name before he walked into this building. Look beneath the keyboard tray, Kane.",
    actionOutro:
      "Kane reaches under the cold steel. His fingertips brush against a taped cassette—marked with his childhood address.",
    tokensPerSec: 48,
    tensionScore: 89,
  },
}

export const InteractiveCockpit: React.FC = () => {
  // Steering parameters
  const [knobAngle, setKnobAngle] = useState(45) // 0 - 360
  const [tension, setTension] = useState(72) // 0 - 100
  const [pacing, setPacing] = useState(65) // 0 - 100
  const [mode, setMode] = useState<"dialogue" | "action" | "subtext">("dialogue")
  const [focusCharacter, setFocusCharacter] = useState<"KANE" | "SOLOMON" | "ELENA">("KANE")
  const [timelineSec, setTimelineSec] = useState(842) // in seconds (00:14:02)
  const [isGenerating, setIsGenerating] = useState(false)
  const [streamedWords, setStreamedWords] = useState<string[]>([])
  const [isDraggingKnob, setIsDraggingKnob] = useState(false)

  const knobRef = useRef<HTMLDivElement>(null)

  // Determine current active script key
  const tensionTier = tension > 60 ? "high" : "low"
  const currentPassageKey = `${mode}-${tensionTier}`
  const passage = PASSAGES[currentPassageKey] || PASSAGES["dialogue-high"]

  // Trigger simulated continuous token generation
  const handleTriggerGeneration = useCallback(() => {
    if (isGenerating) return
    setIsGenerating(true)
    setStreamedWords([])
    soundManager.generativePulse()

    const fullScriptSnippet = [
      `[STEERED BEAT — T:${tension}% P:${pacing}%]`,
      passage.actionIntro,
      `${passage.dialogueCharacter} ${passage.parenthetical}`,
      `"${passage.dialogueText}"`,
      passage.actionOutro,
    ].join(" ")

    const words = fullScriptSnippet.split(" ")
    let currentIdx = 0

    const interval = setInterval(() => {
      if (currentIdx < words.length) {
        setStreamedWords((prev) => [...prev, words[currentIdx]])
        if (currentIdx % 4 === 0) {
          soundManager.click(400 + Math.random() * 400)
        }
        currentIdx++
      } else {
        clearInterval(interval)
        setIsGenerating(false)
      }
    }, Math.max(30, 110 - pacing))
  }, [isGenerating, tension, pacing, passage])

  // Drag handler for the 360 physical pointer knob
  const handleKnobPointerDown = (e: React.PointerEvent) => {
    setIsDraggingKnob(true)
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const handleKnobPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingKnob || !knobRef.current) return
    const rect = knobRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const deltaX = e.clientX - centerX
    const deltaY = e.clientY - centerY

    let deg = Math.atan2(deltaY, deltaX) * (180 / Math.PI) + 90
    if (deg < 0) deg += 360

    setKnobAngle(Math.round(deg))
    // Map knob angle to tension dynamically
    const computedTension = Math.round((deg / 360) * 100)
    setTension(computedTension)
    directorStore.setTension(computedTension, Math.round(deg))

    if (Math.abs(computedTension - tension) > 3) {
      soundManager.knobTick(computedTension / 100)
    }
  }

  const handleKnobPointerUp = (e: React.PointerEvent) => {
    setIsDraggingKnob(false)
    try {
      ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
    } catch {
      // ignore
    }
  }

  // Format seconds into HH:MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `00:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }

  return (
    <div className="w-full border border-[#242424] bg-[#0c0c0e]/85 backdrop-blur-md shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden">
      {/* Cockpit Top Instrument Header */}
      <div className="flex flex-wrap items-center justify-between px-6 py-3 border-b border-[#242424] bg-[#080808] text-[10px] font-mono-tech tracking-widest text-[#565656]">
        <div className="flex items-center space-x-3">
          <span className="w-2 h-2 rounded-full bg-[#ff5a1f] shadow-[0_0_8px_#ff5a1f] animate-pulse" />
          <span className="text-[#f5f5f5] uppercase font-bold">REAL-TIME VECTOR COCKPIT // V3.2</span>
          <span className="text-[#383838]">|</span>
          <span className="text-[#929292]">FEED: SIMULATED D3 STREAM</span>
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-[#929292]">
            BUFFER: <span className="text-[#ff5a1f]">784 / 800 TOKENS</span>
          </span>
          <span className="text-[#383838]">|</span>
          <span className="text-[#929292]">
            LATENCY: <span className="text-[#f5f5f5]">118MS</span>
          </span>
          <span className="text-[#383838]">|</span>
          <span className="text-[#ff5a1f] font-semibold">
            {isGenerating ? "STREAMING TOKENS..." : "READY TO STEER"}
          </span>
        </div>
      </div>

      {/* Main Cockpit Split: Left Attention Rail + Central Screenplay Canvas + Right Steering Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        {/* 1. Left-Side Attention Rail (2 cols on lg) */}
        <div className="lg:col-span-2 border-b lg:border-b-0 lg:border-r border-[#242424] p-5 bg-[#080808]/70 flex flex-col justify-between">
          <div>
            <div className="tech-label-accent mb-4 flex items-center space-x-2">
              <Eye size={12} />
              <span>ATTENTION WEIGHTS</span>
            </div>

            <div className="space-y-3 mb-6">
              {[
                { name: "SUBTEXT VORTEX", val: Math.round(tension * 0.9) },
                { name: "CONFLICT ACCEL", val: Math.round(pacing * 0.85) },
                { name: "SILENCE DENSITY", val: 100 - tension },
                { name: "CHARACTER ANCHOR", val: 84 },
              ].map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono-tech text-[#929292]">
                    <span>{item.name}</span>
                    <span className="text-[#ff5a1f]">{item.val}%</span>
                  </div>
                  <div className="w-full h-1 bg-[#18181c] overflow-hidden">
                    <div
                      className="h-full bg-[#ff5a1f] transition-all duration-300"
                      style={{ width: `${item.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#242424] pt-4">
              <div className="tech-label text-[9px] text-[#565656] mb-2">CHARACTER FOCUS</div>
              <div className="grid grid-cols-1 gap-1.5">
                {(["KANE", "SOLOMON", "ELENA"] as const).map((char) => (
                  <button
                    key={char}
                    onClick={() => {
                      soundManager.click(700)
                      setFocusCharacter(char)
                      const charId: CharacterId = char === "ELENA" ? "aria" : (char.toLowerCase() as CharacterId)
                      directorStore.setCharacterFocus(charId)
                    }}
                    className={`px-2.5 py-1.5 text-left text-[10px] font-mono-tech tracking-wider border transition-all ${
                      focusCharacter === char
                        ? "border-[#ff5a1f] text-[#ff5a1f] bg-[rgba(255,90,31,0.08)] font-bold"
                        : "border-[#1e1e24] text-[#929292] hover:border-[#383838]"
                    }`}
                    data-interactive="true"
                  >
                    // {char}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#242424] text-[9px] font-mono-tech text-[#565656]">
            <div>NEURAL TRACE: LOCKED</div>
            <div>RAG MEMORY: 18 KB</div>
          </div>
        </div>

        {/* 2. Center: Screenplay Text Canvas (7 cols on lg) */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-[#040406]/75 backdrop-blur-sm relative">
          {/* Subtle live vector connection overlay */}
          <div className="absolute top-4 right-4 pointer-events-none text-[9px] font-mono-tech text-[#383838] uppercase">
            FPS: 60 // TENSION_WEIGHT: {(tension / 100).toFixed(2)}
          </div>

          <div>
            {/* Slugline */}
            <div className="font-mono-tech font-bold text-xs sm:text-sm text-[#ff5a1f] tracking-widest mb-6 border-b border-[#242424] pb-2 flex items-center justify-between">
              <span>{passage.slugline}</span>
              <span className="text-[10px] text-[#565656] font-normal">
                BEAT {mode.toUpperCase()} / T:{tension}
              </span>
            </div>

            {/* Screenplay Content Body */}
            <div className="font-mono-tech text-xs sm:text-[13px] leading-relaxed text-[#c0c0c0] space-y-5 max-w-xl">
              {/* Action Beat 1 */}
              <p className="text-[#929292] leading-6 transition-all duration-300">
                {passage.actionIntro}
              </p>

              {/* Dialogue Block */}
              <div className="pl-6 sm:pl-10 space-y-1 border-l-2 border-[#ff5a1f]/40 py-1 bg-[rgba(255,90,31,0.02)]">
                <div className="font-bold text-[#f5f5f5] tracking-widest text-[11px] uppercase">
                  {focusCharacter === "KANE" ? "KANE" : passage.dialogueCharacter}
                </div>
                <div className="text-[10px] text-[#565656] italic">
                  {passage.parenthetical}
                </div>
                <div className="text-[#f5f5f5] font-medium leading-5 transition-all duration-300">
                  "{passage.dialogueText}"
                </div>
              </div>

              {/* Action Beat 2 */}
              <p className="text-[#929292] leading-6 transition-all duration-300">
                {passage.actionOutro}
              </p>

              {/* Streamed generative tokens if active */}
              {isGenerating && (
                <div className="p-3 border border-[#ff5a1f]/50 bg-[#101010] text-[#f5f5f5] rounded-none">
                  <div className="text-[9px] font-mono-tech text-[#ff5a1f] mb-1">
                    // STREAMING DIRECTED TOKENS ({passage.tokensPerSec} TPS):
                  </div>
                  <p className="font-mono-tech text-xs text-[#ff5a1f]">
                    {streamedWords.join(" ")}
                    <span className="inline-block w-2 h-3 ml-1 bg-[#ff5a1f] animate-pulse" />
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Interactive Screenplay Timeline Scrubber */}
          <div className="mt-8 pt-4 border-t border-[#242424]">
            <div className="flex items-center justify-between text-[10px] font-mono-tech text-[#929292] mb-2">
              <span className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff5a1f]" />
                <span>NARRATIVE TIMELINE</span>
              </span>
              <span className="text-[#f5f5f5] font-semibold">{formatTime(timelineSec)}</span>
            </div>

            <div className="relative w-full h-6 flex items-center">
              <input
                type="range"
                min={0}
                max={1800}
                value={timelineSec}
                onChange={(e) => {
                  soundManager.click(500)
                  setTimelineSec(Number(e.target.value))
                }}
                className="w-full accent-[#ff5a1f] bg-[#1c1c22] h-1.5 cursor-pointer"
                data-interactive="true"
              />
            </div>

            <div className="flex justify-between text-[8px] font-mono-tech text-[#565656] mt-1">
              <span>00:00:00 (ACT I)</span>
              <span>00:15:00 (INCITING INCIDENT)</span>
              <span>00:30:00 (MIDPOINT LOCK)</span>
            </div>
          </div>
        </div>

        {/* 3. Right: Multi-Axis Physical Steering Instrumentation (3 cols on lg) */}
        <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-[#242424] p-5 sm:p-6 bg-[#0a0a0c] flex flex-col justify-between">
          <div>
            <div className="tech-label-accent mb-6 flex items-center space-x-2">
              <Sliders size={12} />
              <span>DIRECTORIAL STEERING</span>
            </div>

            {/* A. Physical Steering Knob (Pointer Knob) */}
            <div className="flex flex-col items-center justify-center my-4">
              <div className="text-[10px] font-mono-tech text-[#929292] mb-2 flex items-center space-x-1">
                <Compass size={11} className="text-[#ff5a1f]" />
                <span>VECTOR ANGLE: {knobAngle}°</span>
              </div>

              {/* Physical Knob Container */}
              <div
                ref={knobRef}
                onPointerDown={handleKnobPointerDown}
                onPointerMove={handleKnobPointerMove}
                onPointerUp={handleKnobPointerUp}
                className="relative w-28 h-28 rounded-full border-2 border-[#242424] hover:border-[#ff5a1f]/80 bg-[#121216] cursor-grab active:cursor-grabbing flex items-center justify-center shadow-[inset_0_0_15px_rgba(0,0,0,0.8)] transition-colors select-none"
                title="Hold & Drag to direct scene narrative tension"
                data-interactive="true"
              >
                {/* Degree Ticks */}
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <div
                    key={deg}
                    className="absolute w-1 h-2 bg-[#2a2a32] top-1"
                    style={{
                      transformOrigin: "bottom center",
                      transform: `rotate(${deg}deg) translateY(-46px)`,
                    }}
                  />
                ))}

                {/* Rotating Indicator */}
                <div
                  className="absolute inset-0 flex items-start justify-center pt-2 transition-transform duration-75"
                  style={{ transform: `rotate(${knobAngle}deg)` }}
                >
                  <div className="w-2.5 h-2.5 bg-[#ff5a1f] rounded-full shadow-[0_0_8px_#ff5a1f]" />
                </div>

                {/* Inner Bezel */}
                <div className="w-16 h-16 rounded-full border border-[#242424] bg-[#000000] flex flex-col items-center justify-center text-center">
                  <span className="text-[9px] font-mono-tech text-[#565656]">TENSION</span>
                  <span className="text-xs font-mono-tech text-[#ff5a1f] font-bold">
                    {tension}%
                  </span>
                </div>
              </div>

              <div className="text-[9px] font-mono-tech text-[#565656] mt-2">
                [DRAG CIRCULAR KNOB TO STEER]
              </div>
            </div>

            {/* B. Pacing Slider */}
            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-[10px] font-mono-tech">
                <span className="text-[#929292] flex items-center space-x-1">
                  <Activity size={10} className="text-[#ff5a1f]" />
                  <span>PACING CADENCE</span>
                </span>
                <span className="text-[#ff5a1f] font-semibold">{pacing}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={pacing}
                onChange={(e) => {
                  const val = Number(e.target.value)
                  soundManager.knobTick(val / 100)
                  setPacing(val)
                  directorStore.setPacing(val)
                }}
                className="w-full accent-[#ff5a1f] bg-[#1e1e24] h-1.5 cursor-pointer"
                data-interactive="true"
              />
              <div className="flex justify-between text-[8px] font-mono-tech text-[#565656]">
                <span>DELIBERATE</span>
                <span>ACCELERANDO</span>
              </div>
            </div>

            {/* C. Dramatic Mode Selector */}
            <div className="mt-6">
              <div className="text-[10px] font-mono-tech text-[#929292] mb-2 uppercase">
                SCENE TEXTURE MODE
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(["dialogue", "action", "subtext"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      soundManager.click(620)
                      setMode(m)
                    }}
                    className={`py-1.5 text-[9px] font-mono-tech uppercase tracking-wider border transition-all ${
                      mode === m
                        ? "border-[#ff5a1f] bg-[#ff5a1f] text-[#000000] font-bold"
                        : "border-[#242424] text-[#929292] hover:border-[#383838]"
                    }`}
                    data-interactive="true"
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* D. Generation Action Trigger */}
          <div className="mt-6 pt-4 border-t border-[#242424] space-y-2">
            <button
              onClick={handleTriggerGeneration}
              disabled={isGenerating}
              className={`w-full py-3 px-4 font-mono-tech text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${
                isGenerating
                  ? "bg-[#242424] text-[#565656] cursor-wait"
                  : "bg-[#ff5a1f] hover:bg-[#d93b13] text-[#000000] font-bold shadow-[0_0_20px_rgba(255,90,31,0.3)]"
              }`}
              data-interactive="true"
            >
              <Sparkles size={14} />
              <span>{isGenerating ? "DIRECTING STREAM..." : "GENERATE NEXT BEAT"}</span>
            </button>

            <button
              onClick={() => {
                soundManager.click(550)
                setTension(50)
                setPacing(50)
                setKnobAngle(180)
                setMode("dialogue")
              }}
              className="w-full py-1.5 text-[9px] font-mono-tech text-[#565656] hover:text-[#929292] flex items-center justify-center space-x-1 uppercase"
              data-interactive="true"
            >
              <RotateCcw size={10} />
              <span>RESET CALIBRATION</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
