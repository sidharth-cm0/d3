import React, { useEffect, useRef } from "react"
import { mountCockpitEngine, type CockpitController } from "../../cockpit/engine.ts"
import { type ScriptProject } from "../../d3/projects.ts"

export type CockpitEngineProps = {
  project: ScriptProject
  onSaveIndicator?: (msg: string) => void
  onProjectUpdated?: (scriptText: string) => void
  onReady?: (controller: CockpitController) => void
}

export const CockpitEngine: React.FC<CockpitEngineProps> = ({
  project,
  onSaveIndicator,
  onProjectUpdated,
  onReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<CockpitController | null>(null)
  const currentProjectIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const ctrl = mountCockpitEngine(containerRef.current, {
      onSaveIndicator,
      onProjectUpdated,
    })
    controllerRef.current = ctrl
    onReady?.(ctrl)

    ctrl.loadProject(project)
    currentProjectIdRef.current = project.id

    return () => {
      ctrl.destroy()
      controllerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (controllerRef.current && project.id !== currentProjectIdRef.current) {
      currentProjectIdRef.current = project.id
      controllerRef.current.loadProject(project)
    }
  }, [project.id])

  return (
    <div
      ref={containerRef}
      className="cx-cockpit-canvas-container"
      style={{
        position: "relative",
        minHeight: "100vh",
        paddingBottom: "calc(var(--tray-height, 18px) + 200px)",
        boxSizing: "border-box",
      }}
    >
      <div id="rail" aria-hidden="true"></div>
      <div id="text"></div>
      <svg id="links" aria-hidden="true">
        <path id="attention-links" />
        <path id="attention-active-link" />
        <g id="future-hud"></g>
        <path id="future-links" />
        <path id="future-tuned-link" />
      </svg>
      <button
        id="pointer"
        className="knob"
        type="button"
        aria-label="drag to scrub the text forward or back, double click to expand attention highlights or remove everything attached, double click and hold to open the fan menu"
      ></button>
      <template id="future-knob">
        <button className="knob future" type="button" aria-label="future knob, …, double click to delete">
          <span>…</span>
        </button>
      </template>
      <div id="cursor" aria-hidden="true"></div>
      <footer id="tray">
        <button id="mode-toggle" type="button" aria-pressed="false" aria-label="flight mode">
          mode<b>sim</b>
        </button>
        <output id="status" aria-live="off"></output>
        <button id="sound-toggle" type="button" aria-pressed="true" aria-label="sound">
          ♪<b>on</b>
        </button>
        <a id="extra-link" href="extra/style-1.html">
          extra
        </a>
      </footer>
    </div>
  )
}
