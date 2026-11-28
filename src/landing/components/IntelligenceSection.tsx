import React, { useState, useEffect } from "react"
import { Layers } from "lucide-react"
import { directorStore } from "../directorStore"

const PIPELINE_STEPS = [
  { id: "intent", label: "AUTHOR INTENT", desc: "Kinetic vector knobs & beat injections" },
  { id: "world", label: "CAST & WORLD STATE", desc: "Character secrets & tension matrices" },
  { id: "synthesis", label: "PROMPT SYNTHESIS", desc: "Real-time context window compression" },
  { id: "primary", label: "PRIMARY: GEMINI API", desc: "1M+ token narrative reasoning" },
  { id: "fallback", label: "FALLBACK: GROQ LPU", desc: "Instant failover (<120ms latency)" },
  { id: "output", label: "NARRATIVE OUTPUT", desc: "Streaming screenplay dialogue & action" },
]

export const IntelligenceSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0)

  // Continuously cycle packet across pipeline
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => {
        const next = (prev + 1) % PIPELINE_STEPS.length
        directorStore.setActiveTier(next >= 4 ? "groq" : "gemini")
        return next
      })
    }, 1800)
    return () => clearInterval(timer)
  }, [])

  return (
    <section
      id="intelligence"
      className="relative min-h-screen w-full bg-transparent py-32 px-6 sm:px-12 flex flex-col justify-center border-t border-[#242424]/60 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto w-full relative z-10">
        {/* Section Technical Header */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-1.5 h-1.5 bg-[#ff5a1f]" />
          <span className="tech-label-accent">THE INTELLIGENCE LAYER // 006</span>
        </div>

        {/* Section Headline */}
        <div className="mb-14">
          <h2 className="font-headline font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter leading-[0.95] text-[#f5f5f5] max-w-5xl uppercase mb-6">
            CONTINUOUS GENERATION. <br />
            <span className="text-[#ff5a1f] underline decoration-[#ff5a1f]/30 underline-offset-8">UNINTERRUPTED CREATIVE CONTROL.</span>
          </h2>

          <p className="font-interface text-lg sm:text-2xl text-[#929292] font-light max-w-3xl leading-relaxed">
            D3 Story Lab operates on a dual-tiered resilient inference topology. If primary reasoning encounters network turbulence or quota thresholds, low-latency fallback models take the wheel instantaneously.
          </p>
        </div>

        {/* Dual Tier Engine Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Primary: Gemini API */}
          <div className="border border-[#ff5a1f] bg-[#0c0c0e] p-7 relative shadow-[0_0_30px_rgba(255,90,31,0.15)]">
            <div className="flex items-center justify-between pb-4 border-b border-[#242424] mb-5">
              <div className="flex items-center space-x-2.5">
                <div className="w-2 h-2 rounded-full bg-[#ff5a1f] animate-ping" />
                <span className="tech-label-accent">PRIMARY REASONING ENGINE</span>
              </div>
              <span className="px-2 py-0.5 border border-[#ff5a1f]/60 bg-[#ff5a1f]/10 text-[9px] font-mono-tech text-[#ff5a1f]">
                DEFAULT ACTIVE
              </span>
            </div>

            <h3 className="font-headline font-bold text-3xl text-[#f5f5f5] uppercase mb-2">
              GEMINI API
            </h3>
            <p className="font-interface text-xs sm:text-sm text-[#929292] leading-relaxed mb-6">
              Empowers contextual screenplay orchestration, multi-character subtext inference, long-range plot consistency, and deep narrative psychological dynamics.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#1e1e24] text-[10px] font-mono-tech">
              <div>
                <span className="text-[#565656] block">LATENCY PROFILE:</span>
                <span className="text-[#f5f5f5] font-semibold">180MS – 340MS</span>
              </div>
              <div>
                <span className="text-[#565656] block">CONTEXT HORIZON:</span>
                <span className="text-[#ff5a1f] font-semibold">1,000,000+ TOKENS</span>
              </div>
            </div>
          </div>

          {/* Fallback: Groq / GPT-OSS */}
          <div className="border border-[#242424] bg-[#0c0c0e] p-7 relative hover:border-[#383838] transition-colors">
            <div className="flex items-center justify-between pb-4 border-b border-[#242424] mb-5">
              <div className="flex items-center space-x-2.5">
                <div className="w-2 h-2 rounded-full bg-[#929292]" />
                <span className="font-mono-tech text-[10px] tracking-widest text-[#929292] uppercase">
                  SUB-SECOND RESILIENCE FALLBACK
                </span>
              </div>
              <span className="px-2 py-0.5 border border-[#242424] text-[9px] font-mono-tech text-[#565656]">
                AUTO FAILOVER
              </span>
            </div>

            <h3 className="font-headline font-bold text-3xl text-[#f5f5f5] uppercase mb-2">
              GROQ / GPT-OSS-20B
            </h3>
            <p className="font-interface text-xs sm:text-sm text-[#929292] leading-relaxed mb-6">
              Low-latency LPU hardware acceleration ensuring the writer never experiences writer's block or UI stutter during real-time steering runs.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#1e1e24] text-[10px] font-mono-tech">
              <div>
                <span className="text-[#565656] block">FAILOVER SWITCH:</span>
                <span className="text-[#f5f5f5] font-semibold">&lt; 40MS TRIGGER</span>
              </div>
              <div>
                <span className="text-[#565656] block">GENERATION SPEED:</span>
                <span className="text-[#ff5a1f] font-semibold">280+ TOKENS/SEC</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Animated Data-Flow Pipeline */}
        <div className="border border-[#242424] bg-[#080808] p-6 sm:p-8">
          <div className="flex items-center justify-between pb-6 border-b border-[#242424] mb-6">
            <div className="flex items-center space-x-2">
              <Layers size={14} className="text-[#ff5a1f]" />
              <span className="tech-label-accent">AUTONOMOUS STEERING PIPELINE TOPOLOGY</span>
            </div>
            <div className="text-[10px] font-mono-tech text-[#565656]">
              TOPOLOGICAL STATUS: DUAL-CHANNEL NOMINAL
            </div>
          </div>

          {/* Pipeline Nodes Flow */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {PIPELINE_STEPS.map((step, idx) => {
              const isActive = activeStep === idx
              return (
                <div
                  key={step.id}
                  className={`relative p-4 border transition-all duration-300 text-left ${
                    isActive
                      ? "border-[#ff5a1f] bg-[#141418] shadow-[0_0_15px_rgba(255,90,31,0.25)]"
                      : "border-[#242424] bg-[#0a0a0c]"
                  }`}
                >
                  {/* Vermilion Data Packet Pip */}
                  {isActive && (
                    <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#ff5a1f] shadow-[0_0_8px_#ff5a1f]" />
                  )}

                  <div className="font-mono-tech text-[9px] text-[#565656] mb-2 uppercase">
                    STEP 0{idx + 1}
                  </div>
                  <div
                    className={`font-mono-tech font-bold text-xs uppercase mb-1 ${
                      isActive ? "text-[#ff5a1f]" : "text-[#f5f5f5]"
                    }`}
                  >
                    {step.label}
                  </div>
                  <div className="text-[10px] text-[#929292] leading-tight">
                    {step.desc}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Technical Telemetry Badges */}
          <div className="mt-8 pt-6 border-t border-[#242424] grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-2 border border-[#1e1e24] bg-[#0a0a0c]">
              <div className="text-[9px] font-mono-tech text-[#565656] uppercase">TOKEN BUDGET</div>
              <div className="text-xs font-mono-tech text-[#ff5a1f] font-bold">&lt; 800 / CALL</div>
            </div>
            <div className="p-2 border border-[#1e1e24] bg-[#0a0a0c]">
              <div className="text-[9px] font-mono-tech text-[#565656] uppercase">AUTOMATIC FALLBACK</div>
              <div className="text-xs font-mono-tech text-[#f5f5f5] font-bold">ACTIVE // ZERO-LOSS</div>
            </div>
            <div className="p-2 border border-[#1e1e24] bg-[#0a0a0c]">
              <div className="text-[9px] font-mono-tech text-[#565656] uppercase">RATE LIMIT PROTECTION</div>
              <div className="text-xs font-mono-tech text-[#f5f5f5] font-bold">DYNAMIC ADAPTIVE</div>
            </div>
            <div className="p-2 border border-[#1e1e24] bg-[#0a0a0c]">
              <div className="text-[9px] font-mono-tech text-[#565656] uppercase">CONTEXT MANAGEMENT</div>
              <div className="text-xs font-mono-tech text-[#ff5a1f] font-bold">SLIDING RAG MEMORY</div>
            </div>
          </div>

          <div className="mt-4 text-center text-[9px] font-mono-tech text-[#565656] uppercase">
            // ARCHITECTURAL SCHEMATIC OF D3 STORY LAB PRODUCTION ENGINE
          </div>
        </div>
      </div>
    </section>
  )
}
