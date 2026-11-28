import React from "react"
import { formatProjectDate, type ScriptProject } from "../../d3/projects.ts"

export type ProjectCardProps = {
  project: ScriptProject
  canDelete: boolean
  onOpen: (project: ScriptProject) => void
  onDelete: (projectId: string) => void
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  canDelete,
  onOpen,
  onDelete,
}) => {
  const castCount = Object.keys(project.world?.characters ?? {}).length
  const desc = project.description?.trim() || "No logline provided"
  const slug = project.slugline || "INT. SCENE - NIGHT"

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm(`Delete screenplay "${project.title}"?`)) {
      onDelete(project.id)
    }
  }

  return (
    <div className="cx-project-card" onClick={() => onOpen(project)}>
      <div className="cx-card-top">
        <svg
          className="cx-card-script-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <line x1="10" y1="9" x2="8" y2="9"></line>
        </svg>
        {canDelete && (
          <button
            type="button"
            className="cx-card-del-btn"
            title="Delete Screenplay"
            onClick={handleDelete}
          >
            ✕
          </button>
        )}
      </div>

      <div className="cx-card-title">{project.title}</div>
      <div className="cx-card-desc">{desc}</div>
      <div className="cx-card-slugline">{slug}</div>

      <div className="cx-card-footer">
        <div className="cx-card-stats">
          <span>{project.wordCount} words</span>
          <span>&bull;</span>
          <span>{castCount} cast</span>
        </div>
        <div className="cx-card-date">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>{formatProjectDate(project.createdAt)}</span>
        </div>
      </div>
    </div>
  )
}

