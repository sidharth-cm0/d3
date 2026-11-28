import React, { useState } from "react"
import { AdoptScriptDemo } from "./AdoptScriptDemo"
import { PenTool, GitBranch, CornerDownLeft, Sparkles } from "lucide-react"
import { soundManager } from "../audio"
import { directorStore } from "../directorStore"

const BEAT_OPTIONS = [
  {
    label: "INJECT CONFRONTATION",
    beatText: "Kane abruptly kicks the chair away. He slaps the classified dossiers flat against the glass.",
    consequence: "Solomon recoils, eyes narrowing as security sirens trigger on the outer perimeter.",
  },
  {
    label: "REVEAL SECRET CIPHER",
    beatText: "Kane takes off his signet ring, twists the bezel, and extracts a micro-emitter.",
    consequence: "Solomon freezes, recognizing the frequency seal of his own deceased brother.",
  },
  {
    label: "SUDDEN BLACKOUT",
    beatText: "A high-frequency surge blows the circuit breakers. Total darkness envelopes the vault.",
    consequence: "Two muffled gunshots echo through the reinforced ventilation shafts.",
  },
]

export const AuthorAgencySection: React.FC = () => {
  const [selectedBeatIdx, setSelectedBeatIdx] = useState(0)
  const [customBeat, setCustomBeat] = useState("")
  const [isInjecting, setIsInjecting] = useState(false)
  const [appliedBeats, setAppliedBeats] = useState<string[]>([])

  const currentOption = BEAT_OPTIONS[selectedBeatIdx]

  const handleApplyBeat = (textToApply: string) => {
    setIsInjecting(true)
    directorStore.triggerTypingBeat()
    soundManager.generativePulse()
    setTimeout(() => {
      setAppliedBeats((prev) => [...prev, textToApply])
      setIsInjecting(false)
      setCustomBeat("")
      soundManager.click(750)
    }, 400)
  }

  return (
    <section
      id="agency"
      className="relative min-h-screen w-full bg-transparent py-32 px-6 sm:px-12 flex flex-col justify-center border-t border-[#242424]/60 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto w-full relative z-10">
        {/* Section Technical Label */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-1.5 h-1.5 bg-[#ff5a1f]" />
          <span className="tech-label-accent">AUTHOR AGENCY // 005</span>
        </div>

        {/* Section Headline */}
        <div className="mb-14">
          <h2 className="font-headline font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter leading-[0.95] text-[#f5f5f5] max-w-5xl uppercase mb-6">
            THE AI SUGGESTS. <br />
            <span className="text-[#ff5a1f] underline decoration-[#ff5a1f]/30 underline-offset-8">THE AUTHOR DECIDES.</span>
          </h2>

          <p className="font-interface text-lg sm:text-2xl text-[#929292] font-light max-w-3xl leading-relaxed">
            Directorial steering is bidirectional. Never surrender creative ownership: inject sudden dramatic beats directly into the timeline, or import existing screenplays with automated structural adoption.
          </p>
        </div>

        {/* FEATURE A: WRITE BEAT INTERACTIVE DEMO */}
        <div className="mb-16 border border-[#242424] bg-[#0c0c0e] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#242424]">
            <div className="flex items-center space-x-3">
              <div className="w-7 h-7 bg-[#ff5a1f]/10 border border-[#ff5a1f] flex items-center justify-center text-[#ff5a1f]">
                <PenTool size={14} />
              </div>
              <div>
                <span className="tech-label-accent">FEATURE 01</span>
                <h3 className="font-headline font-bold text-xl text-[#f5f5f5] uppercase">
                  WRITE BEAT // REAL-TIME INJECTION
                </h3>
              </div>
            </div>

            <div className="text-[10px] font-mono-tech text-[#565656]">
              STATUS: TIMELINE BIFURCATION READY
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
            {/* Screenplay Canvas with live blinking caret & injection */}
            <div className="lg:col-span-7 bg-[#000000] border border-[#242424] p-6 font-mono-tech text-xs leading-relaxed text-[#929292] flex flex-col justify-between min-h-[300px]">
              <div>
                <div className="text-[#ff5a1f] font-bold mb-4 tracking-wider">
                  EXT. ROOFTOP COMMUNICATIONS ARRAY - NIGHT
                </div>

                <p className="mb-4">
                  Rain whips across the steel scaffolding. Rain droplets glint in the beam of a circling police helicopter. Kane clutches the wet handrail, his breath visible in the freezing downdraft.
                </p>

                {/* Injected author beats */}
                {appliedBeats.map((b, i) => (
                  <div
                    key={i}
                    className="my-3 p-3 border-l-2 border-[#ff5a1f] bg-[rgba(255,90,31,0.06)] text-[#f5f5f5]"
                  >
                    <div className="text-[9px] text-[#ff5a1f] uppercase tracking-wider mb-1 flex items-center space-x-1">
                      <GitBranch size={10} />
                      <span>AUTHOR INJECTED BEAT // TIME: 00:21:40</span>
                    </div>
                    <p className="font-semibold">{b}</p>
                  </div>
                ))}

                <p className="mt-4 text-[#c0c0c0]">
                  Solomon watches him from the shelter of the fire door, his trench coat soaked through.
                  <span className="inline-block w-2 h-3.5 ml-1 bg-[#ff5a1f] animate-pulse align-middle" />
                </p>
              </div>

              <div className="pt-4 border-t border-[#1e1e24] flex items-center justify-between text-[9px] text-[#565656]">
                <span>STREAM CONTINUITY: 100%</span>
                <span>TIMELINE BRANCHES: {appliedBeats.length + 1}</span>
              </div>
            </div>

            {/* Author Injection Controls */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <div className="tech-label text-[10px] text-[#565656] mb-3">
                  SELECT DRAMATIC BEAT TO INJECT
                </div>

                <div className="space-y-2 mb-6">
                  {BEAT_OPTIONS.map((opt, idx) => (
                    <button
                      key={opt.label}
                      onClick={() => {
                        soundManager.click(620)
                        setSelectedBeatIdx(idx)
                      }}
                      className={`w-full text-left p-3 border text-xs font-mono-tech transition-all ${
                        selectedBeatIdx === idx
                          ? "border-[#ff5a1f] bg-[#121216] text-[#f5f5f5]"
                          : "border-[#242424] text-[#929292] hover:border-[#383838]"
                      }`}
                      data-interactive="true"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[#ff5a1f] font-bold uppercase">{opt.label}</span>
                        <GitBranch size={12} className={selectedBeatIdx === idx ? "text-[#ff5a1f]" : "text-[#565656]"} />
                      </div>
                      <p className="text-[11px] text-[#929292] line-clamp-2">{opt.beatText}</p>
                    </button>
                  ))}
                </div>

                {/* Custom Beat Input Field */}
                <div className="mb-4">
                  <div className="text-[10px] font-mono-tech text-[#565656] mb-1.5 uppercase">
                    OR WRITE CUSTOM AUTHOR BEAT:
                  </div>
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="e.g. Kane reveals the secret cyanide capsule..."
                      value={customBeat}
                      onChange={(e) => setCustomBeat(e.target.value)}
                      className="w-full bg-[#000000] border border-[#242424] px-3 py-2 text-xs font-mono-tech text-[#f5f5f5] focus:border-[#ff5a1f] focus:outline-none"
                      data-interactive="true"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleApplyBeat(customBeat.trim() || currentOption.beatText)}
                disabled={isInjecting}
                className="w-full py-3 bg-[#ff5a1f] hover:bg-[#d93b13] text-black font-mono-tech text-xs uppercase tracking-widest font-bold flex items-center justify-center space-x-2 transition-all shadow-[0_0_20px_rgba(255,90,31,0.25)]"
                data-interactive="true"
              >
                <CornerDownLeft size={14} />
                <span>{isInjecting ? "BIFURCATING NARRATIVE..." : "INJECT INTO SCENE"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* FEATURE B: ADOPT SCRIPT INTERACTIVE DEMO */}
        <div className="border border-[#242424] bg-[#0c0c0e] p-6 sm:p-8">
          <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-[#242424]">
            <div className="w-7 h-7 bg-[#ff5a1f]/10 border border-[#ff5a1f] flex items-center justify-center text-[#ff5a1f]">
              <Sparkles size={14} />
            </div>
            <div>
              <span className="tech-label-accent">FEATURE 02</span>
              <h3 className="font-headline font-bold text-xl text-[#f5f5f5] uppercase">
                ADOPT SCRIPT // MULTI-FORMAT FOUNTAIN INGESTION
              </h3>
            </div>
          </div>

          <AdoptScriptDemo />
        </div>
      </div>
    </section>
  )
}
