import React from "react"
import { ArrowUp } from "lucide-react"
import { soundManager } from "../audio"

interface FooterProps {
  onNavigateSection: (id: string) => void
  onEnterStudio: () => void
}

export const Footer: React.FC<FooterProps> = ({ onNavigateSection, onEnterStudio }) => {
  const scrollToTop = () => {
    soundManager.click(600)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer className="w-full bg-transparent border-t border-[#242424] py-16 px-6 sm:px-12 text-[#929292] select-none">
      <div className="max-w-7xl mx-auto w-full">
        {/* Main Footer Split */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#242424]/60">
          {/* Left: Brand & Tagline */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center space-x-2.5">
              <div className="w-2.5 h-2.5 bg-[#ff5a1f] shadow-[0_0_8px_#ff5a1f]" />
              <span className="font-headline font-bold text-lg text-[#f5f5f5] tracking-tight uppercase">
                D3 STORY LAB
              </span>
            </div>

            <div className="font-mono-tech text-xs tracking-widest text-[#929292] uppercase">
              A NARRATIVE DEVELOPMENT ENVIRONMENT.
            </div>

            <p className="font-interface text-xs text-[#565656] max-w-sm leading-relaxed pt-2">
              Autonomous AI screenplay development and real-time narrative steering. Where writers direct story evolution through tension, character agendas, and dramatic velocity.
            </p>
          </div>

          {/* Center: Navigation Links */}
          <div className="md:col-span-4 space-y-3 font-mono-tech text-xs">
            <div className="text-[10px] tracking-widest text-[#565656] uppercase mb-3">
              // DIRECTORY
            </div>
            <div className="space-y-2">
              <div>
                <button
                  onClick={() => onNavigateSection("philosophy")}
                  className="hover:text-[#ff5a1f] transition-colors uppercase tracking-wider"
                  data-interactive="true"
                >
                  PRODUCT
                </button>
              </div>
              <div>
                <button
                  onClick={() => onNavigateSection("cockpit")}
                  className="hover:text-[#ff5a1f] transition-colors uppercase tracking-wider"
                  data-interactive="true"
                >
                  THE ENGINE
                </button>
              </div>
              <div>
                <button
                  onClick={() => onNavigateSection("cast")}
                  className="hover:text-[#ff5a1f] transition-colors uppercase tracking-wider"
                  data-interactive="true"
                >
                  CAST & WORLD LAB
                </button>
              </div>
              <div>
                <button
                  onClick={onEnterStudio}
                  className="hover:text-[#ff5a1f] transition-colors uppercase tracking-wider text-[#f5f5f5]"
                  data-interactive="true"
                >
                  THE STUDIO [LAUNCH]
                </button>
              </div>
            </div>
          </div>

          {/* Right: Technical Specifications & Back to Top */}
          <div className="md:col-span-3 flex flex-col justify-between font-mono-tech text-xs text-left md:text-right">
            <div>
              <div className="text-[10px] tracking-widest text-[#565656] uppercase mb-1">
                BUILD SPECIFICATION
              </div>
              <div className="text-[#f5f5f5] font-semibold">VERSION 01 // PRODUCTION</div>
              <div className="text-[#ff5a1f] text-[10px] tracking-wider mt-1">
                CREATIVE TECHNOLOGY
              </div>
            </div>

            <div className="pt-6 md:pt-0">
              <button
                onClick={scrollToTop}
                className="inline-flex items-center space-x-2 text-[10px] tracking-widest text-[#565656] hover:text-[#f5f5f5] uppercase transition-colors"
                data-interactive="true"
              >
                <span>BACK TO SUMMIT</span>
                <ArrowUp size={12} className="text-[#ff5a1f]" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Telemetry Ticker */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono-tech text-[#565656] gap-4">
          <div>
            © 2026 D3 STORY LAB. ALL RIGHTS RESERVED.
          </div>

          <div className="flex items-center space-x-6 text-[9px] tracking-widest uppercase">
            <span>SYS_ONLINE: 99.98%</span>
            <span>//</span>
            <span>LOCAL MEMORY SECURED</span>
            <span>//</span>
            <span>NO SURVEILLANCE TELEMETRY</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
