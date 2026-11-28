import React, { useState, useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Compass, Activity, Users, Target, ArrowRight } from "lucide-react"
import { soundManager } from "../audio"

gsap.registerPlugin(ScrollTrigger)

const MANIFESTO_PILLARS = [
  {
    id: "direction",
    title: "DIRECTION.",
    subtitle: "VECTORIAL CONTROL OVER RANDOMNESS",
    icon: Compass,
    description:
      "A prompt creates a static hallucination. Directorial steering provides continuous kinetic propulsion, ensuring scenes accelerate, pivot, or decelerate precisely as intended.",
    metric: "STEERING ACCURACY: 99.4%",
  },
  {
    id: "tension",
    title: "TENSION.",
    subtitle: "MATHEMATICAL DRAMATIC PRESSURE",
    icon: Activity,
    description:
      "Tension is not random adjectives. It is an internal vector calibrating conflict latency, pacing dissonance, and narrative stakes at every word offset.",
    metric: "PRESSURE DELTA: DYNAMIC",
  },
  {
    id: "character",
    title: "CHARACTER.",
    subtitle: "AUTONOMOUS PSYCHOLOGICAL WILL",
    icon: Users,
    description:
      "Characters are not obedient chatbots. They operate with persistent secrets, concealed wounds, defensive postures, and conflicting subtext.",
    metric: "AGENT AGENDAS: ACTIVE",
  },
  {
    id: "intention",
    title: "INTENTION.",
    subtitle: "THE SOVEREIGNTY OF THE AUTHOR",
    icon: Target,
    description:
      "The machine never replaces the artist's eye. D3 provides the physical instrumentation to command the synthetic stream like an orchestra conductor.",
    metric: "AUTHOR AGENCY: ABSOLUTE",
  },
]

export const PhilosophySection: React.FC = () => {
  const [activePillar, setActivePillar] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const headlineRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      // Reveal headline on scroll
      gsap.fromTo(
        headlineRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        }
      )
    }, el)

    return () => ctx.revert()
  }, [])

  const handleSelectPillar = (idx: number) => {
    soundManager.click(650 + idx * 70)
    setActivePillar(idx)
  }

  const current = MANIFESTO_PILLARS[activePillar]
  const IconComponent = current.icon

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className="relative min-h-screen w-full bg-transparent py-32 px-6 sm:px-12 flex flex-col justify-center border-t border-[#242424]/60 overflow-hidden"
    >
      {/* Subtle Right-side Vertical Progress Indicator */}
      <div className="absolute right-6 sm:right-12 top-1/2 -translate-y-1/2 hidden lg:flex flex-col items-center space-y-4 z-20 pointer-events-none">
        <span className="font-mono-tech text-[9px] tracking-widest text-[#565656] rotate-90 mb-4 uppercase">
          MANIFESTO / 02
        </span>
        {MANIFESTO_PILLARS.map((_, i) => (
          <div
            key={i}
            className={`w-[2px] transition-all duration-300 ${
              activePillar === i ? "h-12 bg-[#ff5a1f]" : "h-4 bg-[#242424]"
            }`}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10">
        {/* Technical Section Label & System Initialization HUD Badges */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 pb-4 border-b border-[#242424]/60">
          <div className="flex items-center space-x-3">
            <div className="w-1.5 h-1.5 bg-[#ff5a1f] animate-ping" />
            <span className="tech-label-accent">SYSTEM INITIALIZATION // 002</span>
          </div>

          {/* Studio Macaco-style Technical Telemetry Markers around the Mecha */}
          <div className="flex flex-wrap items-center gap-4 text-[9px] font-mono-tech tracking-widest text-[#565656]">
            <span className="flex items-center space-x-1.5 px-2 py-0.5 border border-[#242424] bg-[#0c0c0e]">
              <span className="w-1 h-1 rounded-full bg-[#ff5a1f]" />
              <span className="text-[#929292]">NARRATIVE CORE: ONLINE</span>
            </span>
            <span className="flex items-center space-x-1.5 px-2 py-0.5 border border-[#242424] bg-[#0c0c0e]">
              <span className="w-1 h-1 rounded-full bg-[#ff5a1f]" />
              <span className="text-[#929292]">CHARACTER CONTEXT: SYNCED</span>
            </span>
            <span className="flex items-center space-x-1.5 px-2 py-0.5 border border-[#242424] bg-[#0c0c0e]">
              <span className="w-1 h-1 rounded-full bg-[#ff5a1f]" />
              <span className="text-[#929292]">VECTOR ENGINE: ARMED</span>
            </span>
            <span className="flex items-center space-x-1.5 px-2 py-0.5 border border-[#242424] bg-[#0c0c0e]">
              <span className="w-1 h-1 rounded-full bg-[#ff5a1f] animate-pulse" />
              <span className="text-[#ff5a1f]">GENERATION STATUS: ACTIVE</span>
            </span>
          </div>
        </div>

        {/* Oversized Editorial Manifesto Headline */}
        <div ref={headlineRef} className="mb-16">
          <h2 className="font-headline font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter leading-[0.95] text-[#f5f5f5] max-w-5xl uppercase mb-8">
            AI CAN GENERATE WORDS. <br />
            <span className="text-[#929292]">YOU SHOULD CONTROL </span>
            <span className="text-[#ff5a1f] underline decoration-[#ff5a1f]/30 underline-offset-8">THE STORY.</span>
          </h2>

          <p className="font-interface text-lg sm:text-2xl text-[#929292] font-light max-w-3xl leading-relaxed">
            Traditional AI writing tools generate content based on prompts. D3 Story Lab introduces a fundamentally different approach: <span className="text-[#f5f5f5] font-normal">continuous narrative generation guided by real-time directorial intent.</span>
          </p>
        </div>

        {/* Four Core Pillars: DIRECTION / TENSION / CHARACTER / INTENTION */}
        <div className="border-t border-b border-[#242424] py-8 my-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {MANIFESTO_PILLARS.map((p, idx) => {
              const isActive = activePillar === idx
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelectPillar(idx)}
                  className={`relative p-5 sm:p-6 text-left border transition-all duration-300 ${
                    isActive
                      ? "border-[#ff5a1f] bg-[#101010] shadow-[0_0_20px_rgba(255,90,31,0.15)]"
                      : "border-[#242424] bg-[#080808]/50 hover:border-[#383838] hover:bg-[#0c0c0e]"
                  }`}
                  data-interactive="true"
                >
                  {/* Active Indicator Pip */}
                  {isActive && (
                    <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-[#ff5a1f] rounded-full animate-ping" />
                  )}

                  <div className="font-mono-tech text-[10px] tracking-widest text-[#565656] mb-3 uppercase">
                    0{idx + 1} // VECTOR
                  </div>

                  <div
                    className={`font-headline font-bold text-xl sm:text-2xl tracking-tight mb-1 transition-colors ${
                      isActive ? "text-[#ff5a1f]" : "text-[#f5f5f5]"
                    }`}
                  >
                    {p.title}
                  </div>

                  <div className="font-mono-tech text-[9px] tracking-widest text-[#929292] uppercase line-clamp-1">
                    {p.subtitle}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Narrative Pointer & Dynamic Vector Explanation */}
        <div className="relative mt-10 p-8 sm:p-10 border border-[#242424] bg-[#0c0c0e]/80 backdrop-blur-sm">
          {/* Moving narrative pointer timeline track */}
          <div ref={trackRef} className="relative w-full h-[1px] bg-[#242424] mb-8">
            <div
              className="absolute top-0 h-[2px] bg-[#ff5a1f] transition-all duration-500 ease-out shadow-[0_0_8px_#ff5a1f]"
              style={{
                left: `${(activePillar / (MANIFESTO_PILLARS.length - 1)) * 100}%`,
                width: "24px",
                transform: "translateX(-50%) translateY(-50%)",
              }}
            />
            <div
              className="absolute top-0 w-3 h-3 bg-[#ff5a1f] rounded-full shadow-[0_0_12px_#ff5a1f] transition-all duration-500 ease-out"
              style={{
                left: `${(activePillar / (MANIFESTO_PILLARS.length - 1)) * 100}%`,
                transform: "translate(-50%, -50%)",
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-1 flex items-center justify-center">
              <div className="w-12 h-12 rounded-none border border-[#ff5a1f]/40 flex items-center justify-center bg-[rgba(255,90,31,0.06)] text-[#ff5a1f]">
                <IconComponent size={22} />
              </div>
            </div>

            <div className="md:col-span-8">
              <div className="tech-label-accent mb-2">VECTOR PERSPECTIVE</div>
              <h3 className="font-headline font-bold text-2xl sm:text-3xl text-[#f5f5f5] tracking-tight mb-3">
                {current.subtitle}
              </h3>
              <p className="font-interface text-sm sm:text-base text-[#929292] leading-relaxed max-w-3xl">
                {current.description}
              </p>
            </div>

            <div className="md:col-span-3 flex flex-col md:items-end justify-center border-t md:border-t-0 md:border-l border-[#242424] pt-4 md:pt-0 md:pl-6">
              <div className="tech-label text-[10px] text-[#565656] mb-1">TELEMETRY</div>
              <div className="font-mono-tech text-xs text-[#ff5a1f] tracking-wider mb-3">
                {current.metric}
              </div>
              <div className="inline-flex items-center space-x-2 text-[10px] font-mono-tech tracking-widest text-[#929292] uppercase">
                <span>INTERACTIVE VECTOR</span>
                <ArrowRight size={10} className="text-[#ff5a1f]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

