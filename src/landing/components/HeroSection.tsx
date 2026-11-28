import React from "react"
import { ArrowDown, ChevronRight, Play } from "lucide-react"
import { soundManager } from "../audio"

interface HeroSectionProps {
  onExploreEngine: () => void
  onDiscoverStudio: () => void
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreEngine,
  onDiscoverStudio,
}) => {
  const handlePrimaryClick = () => {
    soundManager.click(750)
    onExploreEngine()
  }

  const handleSecondaryClick = () => {
    soundManager.click(620)
    onDiscoverStudio()
  }

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full flex flex-col justify-between pt-24 pb-10 px-6 sm:px-12 bg-transparent overflow-hidden select-none"
    >
      {/* Mecha Tactical HUD Reticle Frame (Studio Macaco Inspired) */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-1 opacity-70">
        <div className="relative w-[340px] sm:w-[500px] h-[520px] sm:h-[660px] border border-[#ff5a1f]/15 flex flex-col justify-between p-4 sm:p-6">
          <div className="flex justify-between text-[9px] font-mono-tech text-[#ff5a1f]/70">
            <span>[UNIT // MECHA-DIRECTOR-01]</span>
            <span className="text-[#929292]">PBR // MESHOPT_SYNC</span>
          </div>
          <div className="flex justify-between items-end text-[8px] font-mono-tech text-[#565656]">
            <span>HYDRAULICS // NOMINAL</span>
            <span className="text-[#ff5a1f]">VECTOR STEERING // ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Subtle Technical Grid */}
      <div className="absolute inset-0 tech-grid-bg opacity-20 pointer-events-none z-1" />

      {/* Top Section Metadata */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex items-center justify-between border-b border-[#242424]/60 pb-4">
        <div className="flex items-center space-x-3">
          <span className="w-1.5 h-1.5 bg-[#ff5a1f] animate-ping" />
          <span className="tech-label-accent">NARRATIVE INTELLIGENCE SYSTEM / 001</span>
        </div>
        <div className="hidden sm:flex items-center space-x-6 text-[10px] font-mono-tech tracking-widest text-[#565656]">
          <span>CORE LATENCY: &lt;140MS</span>
          <span>//</span>
          <span>DYNAMIC VECTOR DYNAMICS</span>
          <span>//</span>
          <span>STATUS: ARMED</span>
        </div>
      </div>

      {/* Center Hero Content & Editorial Typography */}
      <div className="relative z-10 w-full max-w-7xl mx-auto my-auto py-12 flex flex-col items-start justify-center">
        {/* Main Headline — Word-by-Word Kinetic Reveal */}
        <h1 className="font-headline font-bold text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tighter leading-[0.92] text-[#f5f5f5] max-w-5xl uppercase mb-8">
          <span className="inline-block transition-all duration-700">EVERY</span>{" "}
          <span className="inline-block transition-all duration-700 delay-150">STORY</span> <br />
          <span className="inline-block transition-all duration-700 delay-300">HAS</span>{" "}
          <span className="inline-block transition-all duration-700 delay-450">A</span>{" "}
          <span className="inline-block text-[#ff5a1f] glow-accent-text underline decoration-[#ff5a1f]/40 decoration-wavy underline-offset-8 transition-all duration-700 delay-600">
            DIRECTION.
          </span>
        </h1>

        {/* Supporting Copy */}
        <p className="font-interface font-light text-base sm:text-lg md:text-xl text-[#929292] max-w-2xl leading-relaxed mb-10">
          An autonomous screenplay development environment. Shape characters, control dramatic tension, and steer your story as it unfolds in real time.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <button
            onClick={handlePrimaryClick}
            className="group relative inline-flex items-center space-x-3 bg-[#ff5a1f] hover:bg-[#d93b13] text-[#000000] font-mono-tech text-xs sm:text-sm tracking-[0.16em] uppercase font-bold px-7 py-3.5 transition-all duration-300 shadow-[0_0_30px_rgba(255,90,31,0.4)]"
            data-interactive="true"
          >
            <span>[EXPLORE THE ENGINE]</span>
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={handleSecondaryClick}
            className="group relative inline-flex items-center space-x-3 border border-[#383838] hover:border-[#ff5a1f] bg-[#000000]/60 backdrop-blur-sm text-[#f5f5f5] font-mono-tech text-xs sm:text-sm tracking-[0.16em] uppercase px-6 py-3.5 transition-all duration-300"
            data-interactive="true"
          >
            <Play size={12} className="text-[#ff5a1f] fill-[#ff5a1f]" />
            <span>DISCOVER THE STUDIO</span>
          </button>
        </div>
      </div>

      {/* Bottom Technical Metadata & Scroll Cue */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between border-t border-[#242424]/60 pt-5 gap-4">
        {/* Three Pillars */}
        <div className="flex flex-wrap items-center gap-6 text-[10px] sm:text-[11px] font-mono-tech tracking-[0.14em] text-[#929292]">
          <div className="flex items-center space-x-2">
            <span className="w-1 h-1 bg-[#ff5a1f]" />
            <span className="text-[#f5f5f5]">REAL-TIME NARRATIVE STEERING</span>
          </div>
          <span className="hidden sm:inline text-[#383838]">•</span>
          <div className="flex items-center space-x-2">
            <span className="w-1 h-1 bg-[#ff5a1f]" />
            <span>MULTI-AGENT CHARACTER DYNAMICS</span>
          </div>
          <span className="hidden sm:inline text-[#383838]">•</span>
          <div className="flex items-center space-x-2">
            <span className="w-1 h-1 bg-[#ff5a1f]" />
            <span>CONTINUOUS AI GENERATION</span>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="flex items-center space-x-3 text-[11px] font-mono-tech tracking-[0.2em] text-[#565656]">
          <span>SCROLL TO EXPLORE</span>
          <span className="text-[#ff5a1f]">/ 01—06</span>
          <ArrowDown size={14} className="text-[#ff5a1f] animate-bounce" />
        </div>
      </div>
    </section>
  )
}

