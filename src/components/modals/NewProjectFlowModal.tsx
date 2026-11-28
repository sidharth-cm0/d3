import React from "react"

export type NewProjectFlowModalProps = {
  isOpen: boolean
  onClose: () => void
  onSelectCastWorld: () => void
  onSelectAdopt: () => void
}

export const NewProjectFlowModal: React.FC<NewProjectFlowModalProps> = ({
  isOpen,
  onClose,
  onSelectCastWorld,
  onSelectAdopt,
}) => {
  if (!isOpen) return null

  return (
    <div className="cx-modal-overlay" onClick={onClose}>
      <div
        className="cx-modal cx-modal-flow"
        role="dialog"
        aria-labelledby="flow-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cx-modal-header">
          <div className="cx-flow-header-text">
            <h3 id="flow-dialog-title" className="cx-modal-title">
              Start New Screenplay
            </h3>
            <span className="cx-modal-subtitle">
              Choose how you want to build or ingest your scene
            </span>
          </div>
          <button type="button" className="cx-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="cx-flow-cards">
          {/* Option 1: D3 Cast & World Lab */}
          <button
            type="button"
            className="cx-flow-card"
            onClick={() => {
              onClose()
              onSelectCastWorld()
            }}
          >
            <div className="cx-flow-card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div className="cx-flow-card-body">
              <div className="cx-flow-card-title">
                <span>D3 Cast &amp; World Lab</span>
                <span className="cx-flow-badge">Recommended</span>
              </div>
              <p className="cx-flow-card-desc">
                Build characters, tension meters, urgency timers, environmental hazard, and scene
                constraints from scratch.
              </p>
            </div>
            <span className="cx-flow-arrow">&rarr;</span>
          </button>

          {/* Option 2: Adopt / Continue Existing Script */}
          <button
            type="button"
            className="cx-flow-card"
            onClick={() => {
              onClose()
              onSelectAdopt()
            }}
          >
            <div className="cx-flow-card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <line x1="10" y1="9" x2="8" y2="9"></line>
              </svg>
            </div>
            <div className="cx-flow-card-body">
              <div className="cx-flow-card-title">
                <span>Continue Existing Script</span>
                <span className="cx-flow-badge cx-flow-badge-subtle">Import</span>
              </div>
              <p className="cx-flow-card-desc">
                Paste an existing screenplay scene or fragment. Automatically detects characters,
                scene state, and lore.
              </p>
            </div>
            <span className="cx-flow-arrow">&rarr;</span>
          </button>
        </div>
      </div>
    </div>
  )
}

