import React, { useEffect } from "react"
import { useLenis } from "../hooks/useLenis"
import { CustomCursor } from "./components/CustomCursor"
import { ScrollProgress } from "./components/ScrollProgress"
import { Navbar } from "./components/Navbar"
import { MechaCanvas } from "./components/MechaCanvas"
import { HeroSection } from "./components/HeroSection"
import { PhilosophySection } from "./components/PhilosophySection"
import { CockpitSection } from "./components/CockpitSection"
import { CastWorldSection } from "./components/CastWorldSection"
import { AuthorAgencySection } from "./components/AuthorAgencySection"
import { IntelligenceSection } from "./components/IntelligenceSection"
import { StudioHubSection } from "./components/StudioHubSection"
import { FinalCTA } from "./components/FinalCTA"
import { Footer } from "./components/Footer"

interface LandingPageProps {
  onEnterStudio: () => void
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterStudio }) => {
  const { scrollTo } = useLenis()

  const handleNavigateSection = (sectionId: string) => {
    scrollTo(`#${sectionId}`)
  }

  // Handle URL hash navigation on mount
  useEffect(() => {
    const hash = window.location.hash
    if (hash && hash !== "#" && hash !== "#studio") {
      setTimeout(() => {
        scrollTo(hash)
      }, 300)
    }
  }, [scrollTo])

  return (
    <div className="landing-root min-h-screen bg-[#000000] text-[#f5f5f5] selection:bg-[#ff5a1f] selection:text-black relative">
      {/* Subtle organic film grain texture overlay */}
      <div className="film-grain" aria-hidden="true" />

      {/* Global Interactive Elements */}
      <CustomCursor />
      <ScrollProgress />
      <Navbar
        onEnterStudio={onEnterStudio}
        onNavigateSection={handleNavigateSection}
      />

      {/* Persistent 3D Mecha Scene (Studio Macaco Style — Keeps Moving Around on Scroll) */}
      <MechaCanvas />

      {/* Nine Sequential Cinematic Sections */}
      <main>
        {/* Section 01: Hero */}
        <HeroSection
          onExploreEngine={() => handleNavigateSection("cockpit")}
          onDiscoverStudio={() => handleNavigateSection("studio")}
        />

        {/* Section 02: The Philosophy */}
        <PhilosophySection />

        {/* Section 03: The Narrative Engine */}
        <CockpitSection />

        {/* Section 04: The Cast & World Lab */}
        <CastWorldSection />

        {/* Section 05: Author Agency */}
        <AuthorAgencySection />

        {/* Section 06: The Intelligence Layer */}
        <IntelligenceSection />

        {/* Section 07: The Studio Hub */}
        <StudioHubSection onEnterStudio={onEnterStudio} />

        {/* Section 08: Final Cinematic CTA */}
        <FinalCTA
          onEnterStudio={onEnterStudio}
          onExploreEngine={() => handleNavigateSection("cockpit")}
        />
      </main>

      {/* Section 09: Footer */}
      <Footer
        onNavigateSection={handleNavigateSection}
        onEnterStudio={onEnterStudio}
      />
    </div>
  )
}

