import React, { useState, useRef } from "react"
import { Search, Plus, FileCode, ArrowUpRight } from "lucide-react"
import { soundManager } from "../audio"

interface ProjectPreview {
  id: string
  title: string
  logline: string
  genre: string
  wordCount: number
  castCount: number
  sceneCount: number
  lastUpdated: string
  completion: number
}

const SAMPLE_PROJECTS: ProjectPreview[] = [
  {
    id: "proj-1",
    title: "THE PERIMETER PROTOCOL",
    logline: "An isolated deep-submergence crew discovers the sonar anomaly is learning their tactical codes.",
    genre: "SCI-FI THRILLER",
    wordCount: 18450,
    castCount: 5,
    sceneCount: 34,
    lastUpdated: "TODAY // 04:12 AM",
    completion: 68,
  },
  {
    id: "proj-2",
    title: "OBSIDIAN HORIZON",
    logline: "In post-treaty Geneva, a disgraced forensic diplomat investigates a murder committed without biometric trace.",
    genre: "NEO-NOIR ESPIONAGE",
    wordCount: 29120,
    castCount: 8,
    sceneCount: 52,
    lastUpdated: "YESTERDAY",
    completion: 84,
  },
  {
    id: "proj-3",
    title: "GHOST FREQUENCY",
    logline: "Two rival pirate radio broadcasters uncover a low-frequency broadcast triggering mass somnambulism.",
    genre: "PSYCHOLOGICAL HORROR",
    wordCount: 12400,
    castCount: 4,
    sceneCount: 22,
    lastUpdated: "3 DAYS AGO",
    completion: 42,
  },
  {
    id: "proj-4",
    title: "THE GLASS HARBOR",
    logline: "An aging lighthouse keeper on an automated coastal battery refuses orders to surrender to unmanned drones.",
    genre: "DRAMATIC SPECULATIVE",
    wordCount: 8750,
    castCount: 3,
    sceneCount: 16,
    lastUpdated: "5 DAYS AGO",
    completion: 95,
  },
]

interface StudioHubSectionProps {
  onEnterStudio: () => void
}

export const StudioHubSection: React.FC<StudioHubSectionProps> = ({ onEnterStudio }) => {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTag, setSelectedTag] = useState<string>("ALL")
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 })

  const cardRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    // Subtle 3D perspective tilt
    setTilt({
      rotateX: -(y / rect.height) * 8,
      rotateY: (x / rect.width) * 8,
    })
  }

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 })
  }

  const filteredProjects = SAMPLE_PROJECTS.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.genre.toLowerCase().includes(searchQuery.toLowerCase())
    if (selectedTag === "ALL") return matchesSearch
    return matchesSearch && p.genre.includes(selectedTag)
  })

  return (
    <section
      id="studio"
      className="relative min-h-screen w-full bg-transparent py-32 px-6 sm:px-12 flex flex-col justify-center border-t border-[#242424]/60 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto w-full relative z-10">
        {/* Section Technical Label */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-1.5 h-1.5 bg-[#ff5a1f]" />
          <span className="tech-label-accent">THE STUDIO HUB // 007</span>
        </div>

        {/* Section Headline */}
        <div className="mb-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="font-headline font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter leading-[0.95] text-[#f5f5f5] max-w-4xl uppercase mb-6">
              EVERY STORY. <br />
              <span className="text-[#ff5a1f] underline decoration-[#ff5a1f]/30 underline-offset-8">ONE CREATIVE ENVIRONMENT.</span>
            </h2>

            <p className="font-interface text-lg sm:text-2xl text-[#929292] font-light max-w-2xl leading-relaxed">
              Organize multiple screenplays, orchestrate multi-character dossiers, export to industry-standard Fountain files, and collaborate across sessions with multi-user authentication.
            </p>
          </div>

          <button
            onClick={() => {
              soundManager.generativePulse()
              onEnterStudio()
            }}
            className="group px-6 py-3.5 bg-[#ff5a1f] hover:bg-[#d93b13] text-black font-mono-tech text-xs tracking-[0.16em] uppercase font-bold flex items-center space-x-2 shrink-0 transition-all shadow-[0_0_25px_rgba(255,90,31,0.3)]"
            data-interactive="true"
          >
            <span>[LAUNCH STUDIO ENVIRONMENT]</span>
            <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        {/* 3D Perspective Tilt Dashboard Preview */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            transition: "transform 0.15s ease-out",
          }}
          className="border border-[#242424] bg-[#0c0c0e] shadow-[0_20px_80px_rgba(0,0,0,0.9)] overflow-hidden"
        >
          {/* Dashboard Header Bar */}
          <div className="flex flex-wrap items-center justify-between p-5 border-b border-[#242424] bg-[#080808]">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 bg-[#ff5a1f]" />
                <span className="font-headline font-bold text-sm tracking-tight text-[#f5f5f5] uppercase">
                  D3 STUDIO WORKSPACE
                </span>
              </div>
              <span className="text-[10px] font-mono-tech text-[#565656]">
                USER: DIRECTORIAL_SUITE_01
              </span>
            </div>

            {/* Filter Tabs & Search */}
            <div className="flex flex-wrap items-center space-x-2 sm:space-x-3 mt-3 sm:mt-0">
              <div className="hidden md:flex items-center space-x-1">
                {(["ALL", "THRILLER", "ESPIONAGE", "HORROR"] as const).map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      soundManager.click(650)
                      setSelectedTag(tag)
                    }}
                    className={`px-2 py-0.5 text-[9px] font-mono-tech uppercase border transition-all ${
                      selectedTag === tag
                        ? "border-[#ff5a1f] bg-[#ff5a1f] text-black font-bold"
                        : "border-[#242424] text-[#929292] hover:border-[#383838]"
                    }`}
                    data-interactive="true"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#565656]" />
                <input
                  type="text"
                  placeholder="FILTER SCRIPTS..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#000000] border border-[#242424] pl-7 pr-3 py-1 text-[10px] font-mono-tech text-[#f5f5f5] focus:border-[#ff5a1f] focus:outline-none w-36 sm:w-48"
                  data-interactive="true"
                />
              </div>

              <button
                onClick={() => {
                  soundManager.click(800)
                  onEnterStudio()
                }}
                className="px-3 py-1 bg-[#16161a] border border-[#ff5a1f]/60 hover:bg-[#ff5a1f] hover:text-black text-[#ff5a1f] font-mono-tech text-[10px] uppercase font-bold flex items-center space-x-1.5 transition-all"
                data-interactive="true"
              >
                <Plus size={11} />
                <span>NEW SCRIPT</span>
              </button>
            </div>
          </div>

          {/* Project Cards Grid */}
          <div className="p-6 sm:p-8 bg-[#000000]/60">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredProjects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    soundManager.click(720)
                    onEnterStudio()
                  }}
                  className="border border-[#242424] bg-[#0d0d10] hover:border-[#ff5a1f] p-6 transition-all duration-300 group cursor-pointer relative"
                  data-interactive="true"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-[#1e1e24] mb-4">
                    <span className="text-[9px] font-mono-tech text-[#ff5a1f] tracking-widest font-bold">
                      {p.genre}
                    </span>
                    <span className="text-[9px] font-mono-tech text-[#565656]">
                      {p.lastUpdated}
                    </span>
                  </div>

                  <h4 className="font-headline font-bold text-xl sm:text-2xl text-[#f5f5f5] group-hover:text-[#ff5a1f] transition-colors uppercase mb-2">
                    {p.title}
                  </h4>

                  <p className="font-interface text-xs text-[#929292] leading-relaxed line-clamp-2 mb-6">
                    {p.logline}
                  </p>

                  {/* Telemetry Metrics */}
                  <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#1e1e24] text-[10px] font-mono-tech text-[#565656]">
                    <div>
                      <span>WORDS</span>
                      <div className="text-[#f5f5f5] font-semibold">{p.wordCount.toLocaleString()}</div>
                    </div>
                    <div>
                      <span>CAST</span>
                      <div className="text-[#f5f5f5] font-semibold">{p.castCount} AGENTS</div>
                    </div>
                    <div>
                      <span>SCENES</span>
                      <div className="text-[#ff5a1f] font-semibold">{p.sceneCount} SCENES</div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[9px] font-mono-tech text-[#565656] pt-3 border-t border-[#1a1a20]">
                    <span className="flex items-center space-x-1">
                      <FileCode size={11} className="text-[#ff5a1f]" />
                      <span>FOUNTAIN EXPORT READY</span>
                    </span>
                    <span className="text-[#ff5a1f] group-hover:translate-x-1 transition-transform inline-flex items-center space-x-1">
                      <span>OPEN COCKPIT</span>
                      <ArrowUpRight size={10} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dashboard Footer Bar */}
          <div className="flex flex-wrap items-center justify-between px-6 py-3 border-t border-[#242424] bg-[#080808] text-[9px] font-mono-tech text-[#565656]">
            <div>STORAGE: 42.8 MB / UNLIMITED LOCAL CACHE</div>
            <div className="flex items-center space-x-4">
              <span>CLOUD SYNC: ACTIVE</span>
              <span>//</span>
              <span>RAG INDEX: SYNCHRONIZED</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
