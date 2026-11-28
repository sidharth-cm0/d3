import React, { useEffect } from "react"
import { exportProjectAsFile, type ScriptProject } from "../../d3/projects.ts"
import { CockpitEngine } from "./CockpitEngine.tsx"
import { type CockpitController } from "../../cockpit/engine.ts"

export type CockpitViewProps = {
  project: ScriptProject
  saveIndicatorText: string
  onSaveIndicator: (msg: string) => void
  onProjectUpdated: (scriptText: string) => void
  onBackToDashboard: () => void
  onOpenCastWorld: () => void
  onAddCharacter: () => void
  onOpenWriteBeat: () => void
  onEngineReady: (controller: CockpitController) => void
}

export const CockpitView: React.FC<CockpitViewProps> = ({
  project,
  saveIndicatorText,
  onSaveIndicator,
  onProjectUpdated,
  onBackToDashboard,
  onOpenCastWorld,
  onAddCharacter,
  onOpenWriteBeat,
  onEngineReady,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable ||
        document.querySelector(".cx-modal-overlay")
      ) {
        return
      }

      if ((e.key === "w" || e.key === "W") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        onOpenWriteBeat()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onOpenWriteBeat])

  return (
    <div id="cx-cockpit-view" className="cx-cockpit-page">
      {/* Cockpit Navigation Topbar */}
      <header className="cx-cockpit-header">
        <div className="cx-cockpit-left">
          <button
            type="button"
            id="cockpit-back-btn"
            className="cx-btn cx-btn-back"
            onClick={onBackToDashboard}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>Screenplays</span>
          </button>
          <span className="cx-cockpit-divider">/</span>
          <span id="cockpit-title-label" className="cx-cockpit-title">
            {project.title}
          </span>
          <span id="cockpit-slugline-label" className="cx-cockpit-slugline">
            {project.slugline}
          </span>
        </div>

        <div className="cx-cockpit-right">
          <span id="cockpit-save-indicator" className="cx-save-indicator">
            {saveIndicatorText}
          </span>
          <button
            type="button"
            id="cockpit-write-btn"
            className="cx-btn cx-btn-accent"
            title="Write dialogue or action in your own words"
            onClick={onOpenWriteBeat}
          >
            Write Beat
          </button>
          <button
            type="button"
            id="cockpit-add-char-btn"
            className="cx-btn cx-btn-subtle"
            title="Add character to active scene"
            onClick={onAddCharacter}
          >
            + Character
          </button>
          <button
            type="button"
            id="cockpit-d3-btn"
            className="cx-btn cx-btn-subtle"
            onClick={onOpenCastWorld}
          >
            Cast &amp; World
          </button>
          <button
            type="button"
            id="cockpit-export-btn"
            className="cx-btn cx-btn-subtle"
            onClick={() => exportProjectAsFile(project, "fountain")}
          >
            Export .fountain
          </button>
        </div>
      </header>

      {/* Screenplay Vector Canvas Engine */}
      <CockpitEngine
        project={project}
        onSaveIndicator={onSaveIndicator}
        onProjectUpdated={onProjectUpdated}
        onReady={onEngineReady}
      />
    </div>
  )
}

