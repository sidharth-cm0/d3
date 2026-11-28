import React, { useState } from "react"
import { CharacterCard, type CharacterData } from "./CharacterCard"
import { GitFork } from "lucide-react"
import { directorStore, type CharacterId } from "../directorStore"

const CHARACTERS: CharacterData[] = [
  {
    id: "kane",
    roleTitle: "CHARACTER 01 — THE PROTAGONIST",
    name: "KANE VOSS",
    voice: "Controlled, introspective, clipped syllables.",
    secret: "Carries encrypted coordinates that would exonerate the opposition.",
    agenda: "Protect Elena Chen at any mortal cost, even if it burns the agency.",
    defaultIntensity: 78,
    archetype: "THE RELUCTANT OPERATOR",
    biometricCode: "KV-0914-ALPHA",
    connections: [
      { targetId: "solomon", relation: "UNRESOLVED HOSTAGE EXCHANGE", tensionLevel: "EXTREME" },
      { targetId: "aria", relation: "COLLATERAL OBLIGATION", tensionLevel: "CRITICAL" },
    ],
  },
  {
    id: "solomon",
    roleTitle: "CHARACTER 02 — THE ANTAGONIST",
    name: "DIRECTOR SOLOMON",
    voice: "Calm, calculating, unhurried cadence.",
    secret: "His vendetta is strictly familial; his daughter died in the initial breach.",
    agenda: "Force a catastrophic public confrontation to expose the syndicate.",
    defaultIntensity: 92,
    archetype: "THE ARCHITECT OF RECKONING",
    biometricCode: "DS-0021-OMEGA",
    connections: [
      { targetId: "kane", relation: "LETHAL IDEOLOGICAL RIVALRY", tensionLevel: "MAXIMUM" },
      { targetId: "aria", relation: "LEVERAGE & PSYCHOLOGICAL COERCION", tensionLevel: "HIGH" },
    ],
  },
  {
    id: "aria",
    roleTitle: "CHARACTER 03 — THE CONFIDANT",
    name: "DR. ARIA CHEN",
    voice: "Observant, hesitant, analytically hyper-vigilant.",
    secret: "Has already traded Kane's safehouse frequency to survive the night.",
    agenda: "Preserve her own extraction corridor before dawn.",
    defaultIntensity: 54,
    archetype: "THE COMPROMISED WITNESS",
    biometricCode: "AC-1108-SIGMA",
    connections: [
      { targetId: "kane", relation: "COVERT BETRAYAL / GUILT", tensionLevel: "SEVERE" },
      { targetId: "solomon", relation: "TERRIFIED COMPLIANCE", tensionLevel: "ACUTE" },
    ],
  },
]

export const CastWorldSection: React.FC = () => {
  const [selectedCharId, setSelectedCharId] = useState<string>("kane")
  const [intensities, setIntensities] = useState<Record<string, number>>({
    kane: 78,
    solomon: 92,
    aria: 54,
  })

  const selectedChar = CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0]

  return (
    <section
      id="cast"
      className="relative min-h-screen w-full bg-transparent py-32 px-6 sm:px-12 flex flex-col justify-center border-t border-[#242424]/60 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto w-full relative z-10">
        {/* Section Technical Header */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-1.5 h-1.5 bg-[#ff5a1f]" />
          <span className="tech-label-accent">THE CAST & WORLD LAB // 004</span>
        </div>

        {/* Section Headline */}
        <div className="mb-14">
          <h2 className="font-headline font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter leading-[0.95] text-[#f5f5f5] max-w-5xl uppercase mb-6">
            CHARACTERS ARE NOT VARIABLES. <br />
            <span className="text-[#ff5a1f] underline decoration-[#ff5a1f]/30 underline-offset-8">THEY HAVE AGENDAS.</span>
          </h2>

          <p className="font-interface text-lg sm:text-2xl text-[#929292] font-light max-w-3xl leading-relaxed">
            Every character carries an internal world: secrets, intentions, emotional pressure, and conflicting motivations. In D3 Story Lab, character psychology actively deflects and guides the narrative stream.
          </p>
        </div>

        {/* Three Horizontal Character Panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {CHARACTERS.map((char) => (
            <CharacterCard
              key={char.id}
              character={char}
              isSelected={selectedCharId === char.id}
              intensity={intensities[char.id] ?? char.defaultIntensity}
              onSelect={() => {
                setSelectedCharId(char.id)
                directorStore.setActiveCharacter(char.id as CharacterId)
              }}
              onIntensityChange={(val) =>
                setIntensities((prev) => ({ ...prev, [char.id]: val }))
              }
            />
          ))}
        </div>

        {/* Live Multi-Character Conflict & Tension Vector Matrix */}
        <div className="p-6 sm:p-8 border border-[#242424] bg-[#0c0c0e] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-10 h-10 border border-[#ff5a1f]/40 bg-[rgba(255,90,31,0.06)] flex items-center justify-center text-[#ff5a1f] shrink-0">
              <GitFork size={18} />
            </div>
            <div>
              <div className="tech-label-accent mb-1">DYNAMIC CHARACTER CONFLICT ARCS</div>
              <div className="font-headline font-bold text-lg sm:text-xl text-[#f5f5f5] uppercase mb-1">
                FOCUSED AGENT: {selectedChar.name}
              </div>
              <div className="flex flex-wrap gap-3 mt-2">
                {selectedChar.connections.map((conn, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center space-x-2 px-3 py-1.5 border border-[#242424] bg-[#121216] text-[10px] font-mono-tech"
                  >
                    <span className="text-[#929292] uppercase">{conn.relation}</span>
                    <span className="text-[#383838]">→</span>
                    <span className="text-[#ff5a1f] font-semibold">{conn.tensionLevel}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0 border-t md:border-t-0 md:border-l border-[#242424] pt-4 md:pt-0 md:pl-6">
            <div className="text-[10px] font-mono-tech text-[#565656] uppercase mb-1">
              WORLD PSYCHOLOGY
            </div>
            <div className="text-sm font-mono-tech text-[#ff5a1f] font-bold">
              3 AGENTS SYNCHRONIZED
            </div>
            <div className="text-[9px] font-mono-tech text-[#929292] mt-1">
              CROSS-TALK LEAKAGE: 0.04%
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
