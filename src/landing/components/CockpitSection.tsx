import React from "react"
import { InteractiveCockpit } from "./InteractiveCockpit"
import { Compass, Terminal, ShieldAlert } from "lucide-react"

export const CockpitSection: React.FC = () => {
  return (
    <section
      id="cockpit"
      className="relative min-h-screen w-full bg-transparent py-32 px-6 sm:px-12 flex flex-col justify-center border-t border-[#242424]/60 overflow-hidden"
    >
      {/* Background Subtle Ambience */}
      <div className="absolute inset-0 tech-grid-bg opacity-20 pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full relative z-10">
        {/* Section Technical Label */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-1.5 h-1.5 bg-[#ff5a1f]" />
          <span className="tech-label-accent">THE NARRATIVE ENGINE // 003</span>
        </div>

        {/* Section Headline */}
        <div className="mb-14">
          <h2 className="font-headline font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter leading-[0.95] text-[#f5f5f5] max-w-5xl uppercase mb-6">
            NOT A PROMPT BOX. <br />
            <span className="text-[#ff5a1f] underline decoration-[#ff5a1f]/30 underline-offset-8">A NARRATIVE COCKPIT.</span>
          </h2>

          <p className="font-interface text-lg sm:text-2xl text-[#929292] font-light max-w-3xl leading-relaxed">
            Every movement has meaning. Every adjustment changes the direction of the scene in real time. Experience tactile, multi-axis directorial control over artificial intelligence.
          </p>
        </div>

        {/* The Realistic Interactive Cockpit Instrument */}
        <div className="mb-12">
          <InteractiveCockpit />
        </div>

        {/* Technical Callout Annotations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[#242424]">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-none border border-[#242424] bg-[#0c0c0e] flex items-center justify-center text-[#ff5a1f] shrink-0">
              <Compass size={16} />
            </div>
            <div>
              <div className="font-mono-tech text-xs text-[#f5f5f5] uppercase font-semibold mb-1">
                KINETIC VECTOR STEERING
              </div>
              <p className="font-interface text-xs text-[#929292] leading-relaxed">
                Direct narrative tension and dramatic velocity without rewriting prompts. The AI reads vector angles as psychological inflection markers.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-none border border-[#242424] bg-[#0c0c0e] flex items-center justify-center text-[#ff5a1f] shrink-0">
              <Terminal size={16} />
            </div>
            <div>
              <div className="font-mono-tech text-xs text-[#f5f5f5] uppercase font-semibold mb-1">
                SUB-WORD ATTENTION MAPPING
              </div>
              <p className="font-interface text-xs text-[#929292] leading-relaxed">
                Observe live token attention as characters speak. Every line carries mathematical subtext weight, tracking secrets and hidden allegiances.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-none border border-[#242424] bg-[#0c0c0e] flex items-center justify-center text-[#ff5a1f] shrink-0">
              <ShieldAlert size={16} />
            </div>
            <div>
              <div className="font-mono-tech text-xs text-[#f5f5f5] uppercase font-semibold mb-1">
                ZERO-LATENCY FALLBACK
              </div>
              <p className="font-interface text-xs text-[#929292] leading-relaxed">
                Dual-tier inference with instant failover to ultra-fast Groq LPU acceleration ensures uninterrupted cinematic flow during live directing sessions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

