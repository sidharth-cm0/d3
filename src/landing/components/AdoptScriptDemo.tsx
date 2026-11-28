import React, { useState } from "react"
import { Upload, FileText, CheckCircle2 } from "lucide-react"
import { soundManager } from "../audio"

const SAMPLE_SCRIPTS = [
  {
    title: "CHINATOWN (TOWNE)",
    format: ".fountain",
    rawContent: `INT. J.J. GITTES' OFFICE - DAY

J.J. GITTES sits behind his desk. He wears a tailored suit with a pocket square. Across from him sits CURLY, a burly fisherman in a cheap dark suit.

GITTES
(leaning forward)
Curly, you want my advice? Go home. Forget about it.

CURLY
I can't forget about it, Mr. Gittes. She's my wife.

GITTES
Then hire somebody else. I charge fifty dollars a day plus expenses, and frankly, you're not worth it.`,
    stats: { scenes: 14, characters: 6, dialogueBlocks: 38 },
  },
  {
    title: "BLADE RUNNER 2049",
    format: ".fountain",
    rawContent: `EXT. PROTEIN FARM - DAY

A vast expanse of gray mist and dead dirt. Enormous white solar domes loom like dead jellyfish.

K (30s) walks through the garlic crop toward a lone, corrugated farmhouse. A spinner sits parked in the yard.

INT. SAPPER'S HOUSE - CONTINUOUS

SAPPER MORTON (50s) stands at a massive iron kettle, boiling worms. He doesn't turn when the door opens.

SAPPER
You're not here to buy protein.

K
(unhurried)
Nice garlic. What's the yield?`,
    stats: { scenes: 22, characters: 8, dialogueBlocks: 45 },
  },
]

export const AdoptScriptDemo: React.FC = () => {
  const [selectedSample, setSelectedSample] = useState(0)
  const [isParsing, setIsParsing] = useState(false)
  const [customFileParsed, setCustomFileParsed] = useState<string | null>(null)

  const activeScript = SAMPLE_SCRIPTS[selectedSample]
  const displayedContent = customFileParsed || activeScript.rawContent

  // Handle local file selection
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsParsing(true)
    soundManager.generativePulse()

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      setTimeout(() => {
        setCustomFileParsed(text)
        setIsParsing(false)
        soundManager.click(800)
      }, 700)
    }
    reader.readAsText(file)
  }

  const handleSelectSample = (idx: number) => {
    soundManager.click(650)
    setCustomFileParsed(null)
    setSelectedSample(idx)
  }

  return (
    <div className="border border-[#242424] bg-[#0c0c0e] p-6 sm:p-8">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#242424]">
        <div className="flex items-center space-x-2">
          <FileText size={16} className="text-[#ff5a1f]" />
          <span className="tech-label-accent">SCRIPT ADOPTER SIMULATOR</span>
        </div>

        <div className="flex items-center space-x-2">
          {SAMPLE_SCRIPTS.map((s, idx) => (
            <button
              key={s.title}
              onClick={() => handleSelectSample(idx)}
              className={`px-3 py-1 text-[10px] font-mono-tech uppercase border transition-all ${
                selectedSample === idx && !customFileParsed
                  ? "border-[#ff5a1f] bg-[#ff5a1f] text-black font-bold"
                  : "border-[#242424] text-[#929292] hover:border-[#383838]"
              }`}
              data-interactive="true"
            >
              {s.title}
            </button>
          ))}

          {/* Upload Custom Script */}
          <label
            className="px-3 py-1 text-[10px] font-mono-tech uppercase border border-[#383838] hover:border-[#ff5a1f] text-[#f5f5f5] cursor-pointer flex items-center space-x-1.5 transition-all"
            data-interactive="true"
          >
            <Upload size={11} className="text-[#ff5a1f]" />
            <span>IMPORT .FOUNTAIN / .TXT</span>
            <input
              type="file"
              accept=".fountain,.txt,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Parsing Pipeline Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
        {/* Left: Raw Screenplay Input */}
        <div className="lg:col-span-7 bg-[#000000] border border-[#242424] p-5 font-mono-tech text-xs text-[#929292] h-72 overflow-y-auto leading-relaxed whitespace-pre-wrap">
          {isParsing ? (
            <div className="h-full flex flex-col items-center justify-center text-[#ff5a1f] space-y-3">
              <div className="w-6 h-6 border-2 border-[#ff5a1f] border-t-transparent rounded-full animate-spin" />
              <span className="text-[10px] tracking-widest uppercase">
                PARSING SLUGLINES & CHARACTER FREQUENCIES...
              </span>
            </div>
          ) : (
            displayedContent
          )}
        </div>

        {/* Right: Extracted Intelligence Preview */}
        <div className="lg:col-span-5 bg-[#080808] border border-[#242424] p-5 flex flex-col justify-between">
          <div>
            <div className="tech-label text-[10px] text-[#565656] mb-3">
              EXTRACTED TELEMETRY
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-[#101014] border border-[#242424]">
                <div className="flex justify-between text-[10px] font-mono-tech mb-1">
                  <span className="text-[#929292]">SLUGLINES IDENTIFIED</span>
                  <span className="text-[#ff5a1f] font-bold">
                    {customFileParsed ? "3 SCENES" : `${activeScript.stats.scenes} SCENES`}
                  </span>
                </div>
                <div className="text-[9px] font-mono-tech text-[#565656]">
                  PARSED: INT / EXT / CONTINUOUS PROTOCOLS
                </div>
              </div>

              <div className="p-3 bg-[#101014] border border-[#242424]">
                <div className="flex justify-between text-[10px] font-mono-tech mb-1">
                  <span className="text-[#929292]">CHARACTER ENTITIES</span>
                  <span className="text-[#ff5a1f] font-bold">
                    {customFileParsed ? "4 CHARACTERS" : `${activeScript.stats.characters} AGENTS`}
                  </span>
                </div>
                <div className="text-[9px] font-mono-tech text-[#565656]">
                  EXTRACTED SPEAKING ROLES & PARENTHETICALS
                </div>
              </div>

              <div className="p-3 bg-[#101014] border border-[#242424]">
                <div className="flex justify-between text-[10px] font-mono-tech mb-1">
                  <span className="text-[#929292]">DIALOGUE BLOCKS</span>
                  <span className="text-[#ff5a1f] font-bold">
                    {customFileParsed ? "18 BLOCKS" : `${activeScript.stats.dialogueBlocks} BLOCKS`}
                  </span>
                </div>
                <div className="text-[9px] font-mono-tech text-[#565656]">
                  INDEXED INTO D3 VECTOR STEERING GRAPH
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#242424] flex items-center justify-between text-[9px] font-mono-tech text-[#565656]">
            <span className="flex items-center space-x-1 text-[#ff5a1f]">
              <CheckCircle2 size={11} />
              <span>ZERO DATA TRANSMISSION TO REMOTE SERVERS</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
