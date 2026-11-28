import React, { useState } from "react"

export type SettingsModalProps = {
  isOpen: boolean
  onClose: () => void
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [geminiKey, setGeminiKey] = useState(
    () => localStorage.getItem("GEMINI_API_KEY") || "",
  )
  const [groqKey, setGroqKey] = useState(
    () =>
      localStorage.getItem("GROQ_API_KEY") ||
      localStorage.getItem("CEREBRAS_API_KEY") ||
      "",
  )
  const [savedMsg, setSavedMsg] = useState("")

  if (!isOpen) return null

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (geminiKey.trim()) {
      localStorage.setItem("GEMINI_API_KEY", geminiKey.trim())
    }
    if (groqKey.trim()) {
      localStorage.setItem("GROQ_API_KEY", groqKey.trim())
      localStorage.setItem("CEREBRAS_API_KEY", groqKey.trim())
    }
    setSavedMsg("Settings saved successfully")
    setTimeout(() => {
      setSavedMsg("")
      onClose()
    }, 1000)
  }

  return (
    <div className="cx-modal-overlay">
      <div className="cx-modal" role="dialog" aria-labelledby="settings-dialog-title">
        <div className="cx-modal-header">
          <h3 id="settings-dialog-title" className="cx-modal-title">
            Studio &amp; Engine Settings
          </h3>
          <button type="button" className="cx-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSave} className="cx-form" autoComplete="off">
          <div className="cx-form-group">
            <label className="cx-form-label">
              Gemini API Key (Default Engine)
            </label>
            <input
              type="text"
              className="cx-form-input"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AQ.Ab8... or AIzaSy..."
            />
            <span style={{ fontSize: 10, color: "#6b7280", marginTop: 4 }}>
              Primary streaming engine (Gemini 3.5 Flash).
            </span>
          </div>

          <div className="cx-form-group">
            <label className="cx-form-label">
              Groq API Key (Automatic Fallback)
            </label>
            <input
              type="text"
              className="cx-form-input"
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              placeholder="gsk_..."
            />
            <span style={{ fontSize: 10, color: "#6b7280", marginTop: 4 }}>
              Failover engine on rate limits or errors.
            </span>
          </div>

          {savedMsg && (
            <div style={{ fontSize: 11, color: "#10b981", fontFamily: "var(--cx-mono)" }}>
              {savedMsg}
            </div>
          )}

          <div className="cx-modal-actions">
            <button type="button" className="cx-btn cx-btn-subtle" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="cx-btn cx-btn-primary">
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

