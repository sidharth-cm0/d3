import React from "react"
import { Flame, Lock } from "lucide-react"
import { soundManager } from "../audio"

export interface CharacterData {
  id: string
  roleTitle: string
  name: string
  voice: string
  secret: string
  agenda: string
  defaultIntensity: number
  archetype: string
  biometricCode: string
  connections: { targetId: string; relation: string; tensionLevel: string }[]
}

interface CharacterCardProps {
  character: CharacterData
  isSelected: boolean
  intensity: number
  onSelect: () => void
  onIntensityChange: (val: number) => void
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  isSelected,
  intensity,
  onSelect,
  onIntensityChange,
}) => {
  return (
    <div
      onClick={() => {
        soundManager.click(680)
        onSelect()
      }}
      className={`relative border transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between cursor-pointer select-none ${
        isSelected
          ? "border-[#ff5a1f] bg-[#121216] shadow-[0_0_30px_rgba(255,90,31,0.2)]"
          : "border-[#242424] bg-[#080808]/70 hover:border-[#383838] hover:bg-[#0c0c0e]"
      }`}
      data-interactive="true"
    >
      {/* Active Vermilion Status Corner */}
      {isSelected && (
        <div className="absolute top-0 right-0 w-0 h-0 border-t-[28px] border-r-[28px] border-t-transparent border-r-[#ff5a1f]" />
      )}

      <div>
        {/* Top Character Meta Header */}
        <div className="flex items-center justify-between border-b border-[#242424] pb-3 mb-5">
          <div className="flex items-center space-x-2">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isSelected ? "bg-[#ff5a1f] animate-ping" : "bg-[#565656]"
              }`}
            />
            <span className="font-mono-tech text-[10px] tracking-widest text-[#565656] uppercase">
              {character.roleTitle}
            </span>
          </div>
          <span className="font-mono-tech text-[9px] text-[#929292] tracking-wider">
            {character.biometricCode}
          </span>
        </div>

        {/* Abstract Geometric Character Silhouette / Biometric Signature */}
        <div className="relative w-full h-32 mb-6 border border-[#1e1e24] bg-[#000000] flex items-center justify-center overflow-hidden">
          {/* Procedural abstract geometry */}
          <div
            className={`w-20 h-20 border transition-all duration-700 flex items-center justify-center ${
              isSelected
                ? "border-[#ff5a1f] rotate-45 scale-110 shadow-[0_0_20px_rgba(255,90,31,0.3)]"
                : "border-[#383838] rotate-0 scale-90"
            }`}
          >
            <div
              className={`w-12 h-12 border-dashed border transition-transform duration-1000 ${
                isSelected
                  ? "border-[#ff5a1f]/70 -rotate-90 scale-95"
                  : "border-[#242424] rotate-45"
              }`}
            />
            <div
              className={`absolute w-3 h-3 rounded-full transition-colors ${
                isSelected ? "bg-[#ff5a1f] shadow-[0_0_10px_#ff5a1f]" : "bg-[#383838]"
              }`}
            />
          </div>

          {/* Soundwave/biometric scanlines */}
          <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between h-4 pointer-events-none opacity-40">
            {Array.from({ length: 24 }).map((_, i) => {
              const h = Math.abs(Math.sin(i * 0.7 + intensity * 0.05)) * 100
              return (
                <div
                  key={i}
                  className="w-[1.5px] bg-[#ff5a1f] transition-all duration-150"
                  style={{ height: `${Math.max(15, h)}%` }}
                />
              )
            })}
          </div>

          <div className="absolute top-2 left-2 text-[8px] font-mono-tech text-[#565656]">
            NEURAL SCAN // {character.archetype}
          </div>
        </div>

        {/* Character Name & Dossier */}
        <div className="mb-6">
          <h3 className="font-headline font-bold text-2xl sm:text-3xl tracking-tight text-[#f5f5f5] mb-2 uppercase">
            {character.name}
          </h3>

          <div className="space-y-3 font-mono-tech text-xs mt-4">
            <div className="flex items-start space-x-2">
              <span className="text-[#565656] text-[10px] w-14 shrink-0 uppercase">VOICE:</span>
              <span className="text-[#c0c0c0] font-normal leading-tight">{character.voice}</span>
            </div>

            <div className="flex items-start space-x-2 bg-[#101014] p-2 border-l border-[#ff5a1f]/50">
              <Lock size={12} className="text-[#ff5a1f] shrink-0 mt-0.5" />
              <div>
                <span className="text-[#ff5a1f] text-[9px] uppercase tracking-wider block font-bold">
                  CONCEALED SECRET:
                </span>
                <span className="text-[#f5f5f5] text-[11px] leading-tight">
                  {character.secret}
                </span>
              </div>
            </div>

            <div className="flex items-start space-x-2">
              <span className="text-[#565656] text-[10px] w-14 shrink-0 uppercase">AGENDA:</span>
              <span className="text-[#c0c0c0] font-normal leading-tight">{character.agenda}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Emotional Intensity Slider */}
      <div
        className="pt-4 border-t border-[#242424]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center text-[10px] font-mono-tech mb-2">
          <span className="text-[#929292] flex items-center space-x-1.5">
            <Flame size={12} className="text-[#ff5a1f]" />
            <span>EMOTIONAL PRESSURE</span>
          </span>
          <span className="text-[#ff5a1f] font-bold">{intensity}%</span>
        </div>

        <input
          type="range"
          min={10}
          max={100}
          value={intensity}
          onChange={(e) => {
            const val = Number(e.target.value)
            soundManager.knobTick(val / 100)
            onIntensityChange(val)
          }}
          className="w-full accent-[#ff5a1f] bg-[#1e1e24] h-1.5 cursor-pointer"
          data-interactive="true"
        />

        <div className="flex justify-between text-[8px] font-mono-tech text-[#565656] mt-1">
          <span>LATENT</span>
          <span>CRITICAL MASS</span>
        </div>
      </div>
    </div>
  )
}
