import React, { useEffect, useState } from "react"
import {
  DEFAULT_SCREENPLAY_WORLD,
  type Character,
  type WorldState,
} from "../../d3/world.ts"

export type CastWorldModalProps = {
  isOpen: boolean
  onClose: () => void
  mode: "edit" | "new_project"
  autoAddChar?: boolean
  initialWorld: WorldState
  onApply: (world: WorldState, mode: "edit" | "new_project") => void
}

export const CastWorldModal: React.FC<CastWorldModalProps> = ({
  isOpen,
  onClose,
  mode,
  autoAddChar,
  initialWorld,
  onApply,
}) => {
  const [world, setWorld] = useState<WorldState>(() => ({ ...initialWorld }))

  useEffect(() => {
    if (isOpen) {
      const base: WorldState =
        mode === "new_project"
          ? {
              ...DEFAULT_SCREENPLAY_WORLD,
              title: "UNTITLED SCREENPLAY",
              slugline: "INT. LOCATION - NIGHT",
              atmosphere: "Tense, atmospheric narrative setting.",
              hazard: "Imminent crisis / environmental hazard",
              urgency: "Ticking clock",
              characters: {
                char_protagonist: {
                  id: "char_protagonist",
                  name: "PROTAGONIST",
                  role: "Lead Character",
                  traits: ["determined", "conflicted"],
                  secret: "Carries a critical hidden motive.",
                  emotions: {
                    primary: "resolute",
                    intensity: 0.8,
                    agenda: "Accomplish the primary objective at all costs.",
                  },
                  voice: "Direct, sharp, guarded.",
                },
                char_antagonist: {
                  id: "char_antagonist",
                  name: "RIVAL",
                  role: "Challenger / Antagonist",
                  traits: ["calculating", "unyielding"],
                  secret: "Knows more than they are letting on.",
                  emotions: {
                    primary: "distrustful",
                    intensity: 0.85,
                    agenda: "Prevent the protagonist from succeeding.",
                  },
                  voice: "Measured, cynical, cutting.",
                },
              },
            }
          : { ...initialWorld }

      if (autoAddChar) {
        const newId = `char_${Date.now()}`
        base.characters = {
          ...base.characters,
          [newId]: {
            id: newId,
            name: "NEW CHARACTER",
            role: "Supporting Cast / Antagonist",
            traits: ["observant", "unpredictable"],
            secret: "Has a hidden stake in this scene.",
            emotions: {
              primary: "watchful",
              intensity: 0.75,
              agenda: "Pursue immediate objective.",
            },
            voice: "Distinctive, sharp.",
          },
        }
      }

      setWorld(base)
    }
  }, [isOpen, mode, autoAddChar, initialWorld])

  if (!isOpen) return null

  const handleAddCharacter = () => {
    const newId = `char_${Date.now()}`
    setWorld((prev) => ({
      ...prev,
      characters: {
        ...prev.characters,
        [newId]: {
          id: newId,
          name: "NEW CHARACTER",
          role: "Observer / Ally",
          traits: ["observant", "cautious"],
          secret: "Has an unspoken reason for being in this scene.",
          emotions: {
            primary: "watchful",
            intensity: 0.7,
            agenda: "Assess the situation before committing.",
          },
          voice: "Measured, deliberate, observant.",
        },
      },
    }))
  }

  const handleRemoveCharacter = (id: string) => {
    if (Object.keys(world.characters).length <= 1) {
      alert("Must keep at least 1 character in the scene.")
      return
    }
    setWorld((prev) => {
      const nextChars = { ...prev.characters }
      delete nextChars[id]
      return { ...prev, characters: nextChars }
    })
  }

  const handleUpdateCharacter = (id: string, updates: Partial<Character>) => {
    setWorld((prev) => ({
      ...prev,
      characters: {
        ...prev.characters,
        [id]: {
          ...prev.characters[id],
          ...updates,
          emotions: {
            ...prev.characters[id].emotions,
            ...(updates.emotions ?? {}),
          },
        },
      },
    }))
  }

  const handleReset = () => {
    if (confirm("Reset scene to default setting and crew?")) {
      setWorld({ ...DEFAULT_SCREENPLAY_WORLD })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onApply(world, mode)
    onClose()
  }

  return (
    <div className="cx-modal-overlay" onClick={onClose}>
      <div
        id="d3-dialog"
        className="d3-dialog-wrapper"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="d3-form-container" autoComplete="off">
          <header className="d3-modal-header">
            <h2 id="d3-dialog-title">
              <b>D3</b> Cast &amp; World Lab
            </h2>
            <button type="button" className="d3-close-btn" onClick={onClose}>
              ✕
            </button>
          </header>

          <section className="d3-section">
            <h3 className="d3-section-title">Scene &amp; World State</h3>
            <div className="d3-grid-world">
              <label>
                Title
                <input
                  type="text"
                  value={world.title}
                  onChange={(e) => setWorld({ ...world, title: e.target.value })}
                  required
                />
              </label>
              <label>
                Slugline
                <input
                  type="text"
                  value={world.slugline}
                  onChange={(e) => setWorld({ ...world, slugline: e.target.value })}
                  placeholder="INT. LOCATION - TIME"
                  required
                />
              </label>
              <label>
                Hazard
                <input
                  type="text"
                  value={world.hazard}
                  onChange={(e) => setWorld({ ...world, hazard: e.target.value })}
                  placeholder="Environmental hazard"
                />
              </label>
              <label>
                Urgency
                <input
                  type="text"
                  value={world.urgency}
                  onChange={(e) => setWorld({ ...world, urgency: e.target.value })}
                  placeholder="Timer / Stakes"
                />
              </label>
              <label className="d3-col-span-2">
                Atmosphere
                <textarea
                  rows={2}
                  value={world.atmosphere}
                  onChange={(e) => setWorld({ ...world, atmosphere: e.target.value })}
                />
              </label>
            </div>
          </section>

          <section className="d3-section">
            <div className="d3-section-header">
              <h3 className="d3-section-title">Character Builder (Agents)</h3>
              <button
                type="button"
                className="d3-btn-subtle"
                onClick={handleAddCharacter}
              >
                + Add Character
              </button>
            </div>
            <div id="d3-characters-list">
              {Object.entries(world.characters).map(([id, char]) => (
                <div key={id} className="d3-char-card">
                  <div className="d3-char-header">
                    <input
                      type="text"
                      className="d3-input-char-name"
                      value={char.name}
                      onChange={(e) =>
                        handleUpdateCharacter(id, { name: e.target.value.toUpperCase() })
                      }
                      placeholder="CHARACTER NAME"
                    />
                    <button
                      type="button"
                      className="d3-btn-delete"
                      title="Remove character"
                      onClick={() => handleRemoveCharacter(id)}
                    >
                      ✕
                    </button>
                  </div>
                  <div className="d3-row">
                    <label>
                      Role
                      <input
                        type="text"
                        className="d3-input-role"
                        value={char.role}
                        onChange={(e) => handleUpdateCharacter(id, { role: e.target.value })}
                      />
                    </label>
                    <label>
                      Voice / Tone
                      <input
                        type="text"
                        className="d3-input-voice"
                        value={char.voice}
                        onChange={(e) => handleUpdateCharacter(id, { voice: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="d3-row">
                    <label>
                      Agenda
                      <input
                        type="text"
                        className="d3-input-agenda"
                        value={char.emotions.agenda}
                        onChange={(e) =>
                          handleUpdateCharacter(id, {
                            emotions: { ...char.emotions, agenda: e.target.value },
                          })
                        }
                      />
                    </label>
                    <label>
                      Secret
                      <input
                        type="text"
                        className="d3-input-secret"
                        value={char.secret}
                        onChange={(e) => handleUpdateCharacter(id, { secret: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="d3-row d3-row-emotions">
                    <label>
                      Emotion
                      <input
                        type="text"
                        className="d3-input-emotion"
                        value={char.emotions.primary}
                        onChange={(e) =>
                          handleUpdateCharacter(id, {
                            emotions: { ...char.emotions, primary: e.target.value },
                          })
                        }
                      />
                    </label>
                    <label>
                      Intensity
                      <div className="d3-slider-row">
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          className="d3-input-intensity"
                          value={char.emotions.intensity}
                          onChange={(e) =>
                            handleUpdateCharacter(id, {
                              emotions: {
                                ...char.emotions,
                                intensity: parseFloat(e.target.value) || 0.7,
                              },
                            })
                          }
                        />
                        <span className="d3-intensity-val">
                          {Math.round(char.emotions.intensity * 100)}%
                        </span>
                      </div>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <footer className="d3-modal-footer">
            <button type="button" className="d3-btn-subtle" onClick={handleReset}>
              Reset Defaults
            </button>
            <div className="d3-footer-actions">
              <button type="button" className="d3-btn-subtle" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="d3-btn-primary">
                {mode === "new_project"
                  ? "Create & Launch Screenplay"
                  : "Apply & Steer"}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  )
}

