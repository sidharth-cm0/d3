import React from "react"
import { ArrowUpRight, Compass } from "lucide-react"
import { soundManager } from "../audio"

interface FinalCTAProps {
  onEnterStudio: () => void
  onExploreEngine: () => void
}

export const FinalCTA: React.FC<FinalCTAProps> = ({
  onEnterStudio,
  onExploreEngine,
}) => {
  const handlePrimaryClick = () => {
    soundManager.generativePulse()
    onEnterStudio()
  }

  const handleSecondaryClick = () => {
    soundManager.click(650)
    onExploreEngine()
  }

  return (
    <section
      id="final-cta"
      className="relative min-h-screen w-full bg-transparent py-32 px-6 sm:px-12 flex flex-col justify-center items-center text-center border-t border-[#242424]/60 overflow-hidden select-none"
    >
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
        {/* Technical Section Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 border border-[#ff5a1f]/40 bg-[rgba(255,90,31,0.06)] mb-8">
          <span className="w-1.5 h-1.5 bg-[#ff5a1f] animate-ping" />
          <span className="tech-label-accent">TERMINAL COCKPIT ACCESS // 008</span>
        </div>

        {/* Cinematic Headline */}
        <h2 className="font-headline font-bold text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tighter leading-[0.9] text-[#f5f5f5] uppercase mb-8">
          STOP GENERATING. <br />
          <span className="text-[#ff5a1f] glow-accent-text underline decoration-[#ff5a1f]/40 decoration-wavy underline-offset-8">START DIRECTING.</span>
        </h2>

        {/* Supporting Copy */}
        <p className="font-interface text-lg sm:text-2xl text-[#929292] font-light max-w-2xl leading-relaxed mb-12">
          Your story deserves more than another prompt. Give it direction, calibrate its psychological tension, and direct its evolution in real time.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
          <button
            onClick={handlePrimaryClick}
            className="group relative inline-flex items-center space-x-3 bg-[#ff5a1f] hover:bg-[#d93b13] text-[#000000] font-mono-tech text-xs sm:text-sm tracking-[0.2em] uppercase font-bold px-9 py-4 transition-all duration-300 shadow-[0_0_40px_rgba(255,90,31,0.5)]"
            data-interactive="true"
          >
            <span>[ENTER D3 STORY LAB]</span>
            <ArrowUpRight size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>

          <button
            onClick={handleSecondaryClick}
            className="group relative inline-flex items-center space-x-2 border border-[#383838] hover:border-[#ff5a1f] bg-[#000000]/80 backdrop-blur-sm text-[#f5f5f5] font-mono-tech text-xs sm:text-sm tracking-[0.16em] uppercase px-7 py-4 transition-all duration-300"
            data-interactive="true"
          >
            <Compass size={14} className="text-[#ff5a1f]" />
            <span>EXPLORE THE ENGINE</span>
          </button>
        </div>

        {/* Status Annotation */}
        <div className="mt-14 font-mono-tech text-[10px] tracking-widest text-[#565656] uppercase">
          AVAILABLE ON DESKTOP & MOBILE // LOCAL VECTOR ENGINE // ZERO TELEMETRY TRACKING
        </div>
      </div>
    </section>
  )
}
