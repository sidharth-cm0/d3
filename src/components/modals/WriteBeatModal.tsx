import React, { useState } from "react"
import { type WorldState } from "../../d3/world.ts"

export type WriteBeatModalProps = {
  isOpen: boolean
  onClose: () => void
  world: WorldState
  onInsertBeat: (beatText: string, placement: "cursor" | "end") => void
}

export const WriteBeatModal: React.FC<WriteBeatModalProps> = ({
  isOpen,
  onClose,
  world,
  onInsertBeat,
}) => {
  const [beatText, setBeatText] = useState("")
  const [placement, setPlacement] = useState<"cursor" | "end">("cursor")

  if (!isOpen) return null

  const characters = Object.values(world.characters ?? {})

  const handleInsertCharCue = (name: string) => {
    setBeatText((prev) => `${prev.trimEnd()}\n\n${name.toUpperCase()}\n`)
  }

  const handleInsertFormat = (type: string) => {
    let snippet = ""
    if (type === "[ACTION]") snippet = "\n\nAction description goes here.\n\n"
    else if (type === "[PAREN]") snippet = "\n(parenthetical note)\n"
    else if (type === "[SLUG]") snippet = "\n\nINT. LOCATION - NIGHT\n\n"
    else if (type === "[TRANS]") snippet = "\n\nCUT TO:\n\n"
    setBeatText((prev) => `${prev}${snippet}`)
  }

  const handleApply = () => {
    const trimmed = beatText.trim()
    if (!trimmed) {
      onClose()
      return
    }
    onInsertBeat(trimmed, placement)
    setBeatText("")
    onClose()
  }

  return (
    <div className="cx-modal-overlay">
      <div className="cx-modal cx-write-modal" role="dialog" aria-labelledby="write-beat-title">
        <div className="cx-modal-header">
          <div className="cx-modal-title-wrap">
            <h3 id="write-beat-title" className="cx-modal-title">
              Write Screenplay Beat
            </h3>
            <span className="cx-modal-subtitle">
              Insert dialogue, action, or character cues in your own words
            </span>
          </div>
          <button type="button" className="cx-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="cx-write-body">
          {/* Quick Character Cue Toolbar */}
          <div className="cx-write-cast-bar">
            <span className="cx-cast-bar-label">Character Cues:</span>
            <div className="cx-write-cast-chips">
              {characters.length === 0 ? (
                <span style={{ fontSize: 11, color: "#6b7280" }}>
                  No characters defined in this scene.
                </span>
              ) : (
                characters.map((char) => (
                  <button
                    key={char.id}
                    type="button"
                    className="cx-cast-chip"
                    onClick={() => handleInsertCharCue(char.name)}
                  >
                    {char.name.toUpperCase()}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Formatting Helper Pills */}
          <div className="cx-write-format-bar">
            <button
              type="button"
              className="cx-format-pill"
              onClick={() => handleInsertFormat("[ACTION]")}
            >
              Action Block
            </button>
            <button
              type="button"
              className="cx-format-pill"
              onClick={() => handleInsertFormat("[PAREN]")}
            >
              (parenthetical)
            </button>
            <button
              type="button"
              className="cx-format-pill"
              onClick={() => handleInsertFormat("[SLUG]")}
            >
              INT./EXT. SLUGLINE
            </button>
            <button
              type="button"
              className="cx-format-pill"
              onClick={() => handleInsertFormat("[TRANS]")}
            >
              CUT TO:
            </button>
          </div>

          <textarea
            className="cx-write-textarea"
            rows={8}
            value={beatText}
            onChange={(e) => setBeatText(e.target.value)}
            placeholder="Write in your own words...
e.g.
KANE
(checking the pressure gauge)
The seal's cracking. We've got two minutes before decompression."
            autoFocus
          />

          <div className="cx-write-footer">
            <div className="cx-write-placement">
              <label className="cx-radio-label">
                <input
                  type="radio"
                  name="placement"
                  value="cursor"
                  checked={placement === "cursor"}
                  onChange={() => setPlacement("cursor")}
                />
                <span>Insert at current scrubber position</span>
              </label>
              <label className="cx-radio-label">
                <input
                  type="radio"
                  name="placement"
                  value="end"
                  checked={placement === "end"}
                  onChange={() => setPlacement("end")}
                />
                <span>Append to end of screenplay</span>
              </label>
            </div>
            <div className="cx-modal-actions">
              <button type="button" className="cx-btn cx-btn-subtle" onClick={onClose}>
                Cancel
              </button>
              <button type="button" className="cx-btn cx-btn-primary" onClick={handleApply}>
                Insert &amp; Steer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

