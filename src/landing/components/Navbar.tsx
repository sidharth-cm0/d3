import React, { useState, useEffect } from "react"
import { Volume2, VolumeX, Menu, X, ArrowUpRight } from "lucide-react"
import { soundManager } from "../audio"

interface NavbarProps {
  onEnterStudio: () => void
  onNavigateSection: (id: string) => void
}

export const Navbar: React.FC<NavbarProps> = ({ onEnterStudio, onNavigateSection }) => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const toggleSound = () => {
    const active = soundManager.toggleMute()
    setSoundEnabled(active)
  }

  const handleNavClick = (e: React.MouseEvent, targetId: string) => {
    e.preventDefault()
    soundManager.click(600)
    setMobileMenuOpen(false)
    onNavigateSection(targetId)
  }

  const handleStudioClick = () => {
    soundManager.generativePulse()
    onEnterStudio()
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-[#000000]/85 backdrop-blur-md border-b border-[#242424]/80 py-3.5"
            : "bg-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
          {/* Left: Brand Identity */}
          <div className="flex items-center space-x-3">
            <button
              onClick={(e) => handleNavClick(e, "hero")}
              className="group flex items-center space-x-2.5 text-left focus:outline-none"
              data-interactive="true"
            >
              <div className="w-2.5 h-2.5 bg-[#ff5a1f] group-hover:scale-125 transition-transform duration-200 shadow-[0_0_8px_#ff5a1f]" />
              <div className="flex items-baseline space-x-1.5">
                <span className="font-headline font-bold text-base tracking-tighter text-[#f5f5f5]">
                  D3
                </span>
                <span className="text-[#565656] text-xs">/</span>
                <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-[#929292] group-hover:text-[#f5f5f5] transition-colors">
                  STORY LAB
                </span>
              </div>
            </button>
            <span className="hidden lg:inline-block px-1.5 py-0.5 border border-[#242424] text-[9px] font-mono-tech tracking-widest text-[#565656] uppercase">
              EXP.01
            </span>
          </div>

          {/* Center: Editorial Section Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <button
              onClick={(e) => handleNavClick(e, "philosophy")}
              className="text-[11px] font-mono-tech tracking-[0.16em] uppercase text-[#929292] hover:text-[#f5f5f5] transition-colors focus:outline-none relative py-1 group"
              data-interactive="true"
            >
              PRODUCT
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#ff5a1f] group-hover:w-full transition-all duration-200" />
            </button>

            <button
              onClick={(e) => handleNavClick(e, "cockpit")}
              className="text-[11px] font-mono-tech tracking-[0.16em] uppercase text-[#929292] hover:text-[#f5f5f5] transition-colors focus:outline-none relative py-1 group"
              data-interactive="true"
            >
              STORY ENGINE
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#ff5a1f] group-hover:w-full transition-all duration-200" />
            </button>

            <button
              onClick={(e) => handleNavClick(e, "studio")}
              className="text-[11px] font-mono-tech tracking-[0.16em] uppercase text-[#929292] hover:text-[#f5f5f5] transition-colors focus:outline-none relative py-1 group"
              data-interactive="true"
            >
              THE STUDIO
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#ff5a1f] group-hover:w-full transition-all duration-200" />
            </button>
          </nav>

          {/* Right: Sound Pill & [ENTER STUDIO] CTA */}
          <div className="flex items-center space-x-4">
            {/* Audio Toggle (A24 / high-end reference) */}
            <button
              onClick={toggleSound}
              className={`hidden sm:flex items-center space-x-1.5 px-2.5 py-1 text-[10px] font-mono-tech tracking-wider border rounded-none transition-all ${
                soundEnabled
                  ? "border-[#ff5a1f] text-[#ff5a1f] bg-[rgba(255,90,31,0.08)] shadow-[0_0_10px_rgba(255,90,31,0.2)]"
                  : "border-[#242424] text-[#565656] hover:text-[#929292] hover:border-[#383838]"
              }`}
              title={soundEnabled ? "Mute interactive audio" : "Enable tactile audio"}
              data-interactive="true"
            >
              {soundEnabled ? <Volume2 size={11} /> : <VolumeX size={11} />}
              <span>{soundEnabled ? "SOUND ON" : "SOUND OFF"}</span>
            </button>

            {/* Primary Action Button */}
            <button
              onClick={handleStudioClick}
              className="relative group overflow-hidden border border-[#ff5a1f] bg-[#000000] px-4 py-1.5 text-[11px] font-mono-tech tracking-[0.16em] text-[#f5f5f5] uppercase transition-all duration-300 hover:bg-[#ff5a1f] hover:text-[#000000] shadow-[0_0_15px_rgba(255,90,31,0.2)]"
              data-interactive="true"
            >
              <div className="flex items-center space-x-1.5">
                <span>[ENTER STUDIO]</span>
                <ArrowUpRight size={12} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-[#929292] hover:text-[#f5f5f5] p-1.5 focus:outline-none"
              aria-label="Toggle menu"
              data-interactive="true"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#000000] flex flex-col justify-center px-8 md:hidden">
          <div className="text-left space-y-6">
            <div className="text-[10px] font-mono-tech tracking-[0.25em] text-[#565656] uppercase mb-4">
              // DIRECTORY NAVIGATION
            </div>
            <div>
              <button
                onClick={(e) => handleNavClick(e, "hero")}
                className="block text-2xl font-headline font-bold text-[#f5f5f5] hover:text-[#ff5a1f] py-2"
              >
                01. OVERVIEW
              </button>
            </div>
            <div>
              <button
                onClick={(e) => handleNavClick(e, "philosophy")}
                className="block text-2xl font-headline font-bold text-[#f5f5f5] hover:text-[#ff5a1f] py-2"
              >
                02. THE PHILOSOPHY
              </button>
            </div>
            <div>
              <button
                onClick={(e) => handleNavClick(e, "cockpit")}
                className="block text-2xl font-headline font-bold text-[#f5f5f5] hover:text-[#ff5a1f] py-2"
              >
                03. NARRATIVE ENGINE
              </button>
            </div>
            <div>
              <button
                onClick={(e) => handleNavClick(e, "cast")}
                className="block text-2xl font-headline font-bold text-[#f5f5f5] hover:text-[#ff5a1f] py-2"
              >
                04. CAST & WORLD LAB
              </button>
            </div>
            <div>
              <button
                onClick={(e) => handleNavClick(e, "agency")}
                className="block text-2xl font-headline font-bold text-[#f5f5f5] hover:text-[#ff5a1f] py-2"
              >
                05. AUTHOR AGENCY
              </button>
            </div>
            <div>
              <button
                onClick={(e) => handleNavClick(e, "intelligence")}
                className="block text-2xl font-headline font-bold text-[#f5f5f5] hover:text-[#ff5a1f] py-2"
              >
                06. THE INTELLIGENCE LAYER
              </button>
            </div>
            <div>
              <button
                onClick={(e) => handleNavClick(e, "studio")}
                className="block text-2xl font-headline font-bold text-[#f5f5f5] hover:text-[#ff5a1f] py-2"
              >
                07. THE STUDIO HUB
              </button>
            </div>

            <div className="pt-6 border-t border-[#242424] flex items-center justify-between">
              <button
                onClick={toggleSound}
                className="flex items-center space-x-2 text-xs font-mono-tech text-[#929292]"
              >
                {soundEnabled ? <Volume2 size={14} className="text-[#ff5a1f]" /> : <VolumeX size={14} />}
                <span>{soundEnabled ? "SOUND ON" : "SOUND OFF"}</span>
              </button>

              <button
                onClick={handleStudioClick}
                className="px-4 py-2 border border-[#ff5a1f] bg-[#ff5a1f] text-black font-mono-tech text-xs tracking-wider uppercase font-semibold"
              >
                LAUNCH STUDIO →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

