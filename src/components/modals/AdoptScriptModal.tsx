import React, { useState } from "react"
import { adoptScriptWithAI, parseScriptHeuristically } from "../../d3/script-adopter.ts"
import { type WorldState } from "../../d3/world.ts"

export type AdoptScriptModalProps = {
  isOpen: boolean
  onClose: () => void
  mode: "adopt" | "new_project"
  onAdopted: (scriptText: string, world: WorldState, defaultTitle?: string) => void
}

export const AdoptScriptModal: React.FC<AdoptScriptModalProps> = ({
  isOpen,
  onClose,
  mode: _mode,
  onAdopted,
}) => {
  const [scriptInput, setScriptInput] = useState("")
  const [statusMsg, setStatusMsg] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  if (!isOpen) return null

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      setScriptInput(text)
      setStatusMsg(`Loaded file: ${file.name} (${text.split(/\s+/).length} words)`)
    } catch (err: any) {
      setStatusMsg(`Failed to read file: ${err?.message || err}`)
    }
  }

  const handleQuickAdopt = () => {
    const text = scriptInput.trim()
    if (!text) {
      setStatusMsg("Please paste or load a script first.")
      return
    }
    const { world, slugline } = parseScriptHeuristically(text)
    onAdopted(text, world, slugline)
    onClose()
  }

  const handleAiAdopt = async () => {
    const text = scriptInput.trim()
    if (!text) {
      setStatusMsg("Please paste or load a script first.")
      return
    }

    setStatusMsg("Analyzing characters, secrets, and world state with AI...")
    setIsAnalyzing(true)
    try {
      const { world, slugline } = await adoptScriptWithAI(text)
      onAdopted(text, world, slugline)
      onClose()
    } catch (err: any) {
      setStatusMsg(
        `AI note: ${err?.message || err}. Falling back to heuristic adoption...`,
      )
      const { world, slugline } = parseScriptHeuristically(text)
      onAdopted(text, world, slugline)
      onClose()
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="cx-modal-overlay" onClick={onClose}>
      <div
        id="adopt-dialog"
        className="d3-dialog-wrapper"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d3-form-container">
          <header className="d3-modal-header">
            <h2 id="adopt-dialog-title">
              <b>Adopt</b> Existing or Dangling Script
            </h2>
            <button type="button" className="d3-close-btn" onClick={onClose}>
              ✕
            </button>
          </header>

          <p className="d3-help-text">
            Paste any existing screenplay scene, unfinished draft, or dangling script fragment.
            D3 will load it into the workspace, index its backstory into RAG memory, and auto-detect
            characters and world state.
          </p>

          <textarea
            id="adopt-script-input"
            rows={12}
            value={scriptInput}
            onChange={(e) => setScriptInput(e.target.value)}
            placeholder="Paste screenplay text here (e.g. INT. WAREHOUSE - NIGHT ...)"
          />

          <div className="d3-file-row">
            <label className="d3-file-label">
              <span>Or load from file:</span>
              <input
                type="file"
                id="adopt-file-input"
                accept=".txt,.fountain,.md,.text"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {statusMsg && <div className="d3-status-msg">{statusMsg}</div>}

          <footer className="d3-modal-footer">
            <button type="button" className="d3-btn-subtle" onClick={onClose}>
              Cancel
            </button>
            <div className="d3-footer-actions">
              <button
                type="button"
                className="d3-btn-subtle"
                onClick={handleQuickAdopt}
                disabled={isAnalyzing}
              >
                Quick Adopt (0ms)
              </button>
              <button
                type="button"
                className="d3-btn-primary"
                onClick={handleAiAdopt}
                disabled={isAnalyzing}
              >
                {isAnalyzing ? "Analyzing..." : "AI Deep Adopt & Steer"}
              </button>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}

