import React, { useState } from "react"
import { stripEmojis, type User } from "../../d3/auth.ts"
import { type ScriptProject } from "../../d3/projects.ts"
import { ProjectCard } from "./ProjectCard.tsx"

export type DashboardProps = {
  user: User
  projects: ScriptProject[]
  onOpenProject: (project: ScriptProject) => void
  onDeleteProject: (projectId: string) => void
  onOpenNewProjectFlow: () => void
  onOpenCastWorld: () => void
  onOpenProfile: () => void
  onOpenSettings: () => void
  onOpenSwitchUser: () => void
  onLogout: () => void
  onBackToLanding?: () => void
}

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  projects,
  onOpenProject,
  onDeleteProject,
  onOpenNewProjectFlow,
  onOpenCastWorld,
  onOpenProfile,
  onOpenSettings,
  onOpenSwitchUser,
  onLogout,
  onBackToLanding,
}) => {
  const [searchQuery, setSearchQuery] = useState("")
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)

  const filteredProjects = projects.filter((p) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      p.title.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.slugline && p.slugline.toLowerCase().includes(q))
    )
  })

  return (
    <div id="cx-dashboard-view" className="cx-dashboard-page">
      {/* Top Navbar */}
      <header className="cx-navbar">
        <div className="cx-nav-left">
          <div className="cx-brand-logo-small">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <line x1="10" y1="9" x2="8" y2="9"></line>
            </svg>
          </div>
          <span className="cx-brand-name">D3 Story Lab</span>
          {onBackToLanding && (
            <button
              type="button"
              className="cx-btn cx-btn-secondary"
              style={{
                marginLeft: "12px",
                padding: "3px 8px",
                fontSize: "10px",
                fontFamily: "var(--cx-mono)",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                borderColor: "var(--cx-border)",
                color: "var(--cx-text-secondary)",
              }}
              onClick={onBackToLanding}
              title="Return to Landing Page"
            >
              ← LANDING
            </button>
          )}
        </div>

        <div className="cx-nav-center">
          <div className="cx-search-box">
            <svg
              className="cx-search-icon"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search screenplays..."
            />
          </div>
        </div>

        <div className="cx-nav-right">
          <button
            type="button"
            className="cx-icon-btn"
            title="Studio Settings"
            onClick={onOpenSettings}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>

          <div className="cx-user-menu-wrapper" style={{ position: "relative" }}>
            <button
              type="button"
              className="cx-profile-pill"
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            >
              <span className="cx-avatar" style={{ backgroundColor: user.avatarColor }}>
                {user.displayName.slice(0, 1).toUpperCase()}
              </span>
              <span className="cx-username">{user.username}</span>
            </button>

            {showProfileDropdown && (
              <div className="cx-dropdown-menu" style={{ display: "block" }}>
                <div className="cx-dropdown-header">
                  <div className="cx-avatar-lg" style={{ backgroundColor: user.avatarColor }}>
                    {user.displayName.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="cx-drop-meta">
                    <span className="cx-drop-display-name">{user.displayName}</span>
                    <span className="cx-drop-username">@{user.username}</span>
                    <span className="cx-drop-role-badge">{user.role}</span>
                  </div>
                </div>
                <div className="cx-dropdown-divider"></div>
                <button
                  type="button"
                  className="cx-dropdown-item"
                  onClick={() => {
                    setShowProfileDropdown(false)
                    onOpenProfile()
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <span>Profile Settings</span>
                </button>
                <button
                  type="button"
                  className="cx-dropdown-item"
                  onClick={() => {
                    setShowProfileDropdown(false)
                    onOpenSettings()
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  <span>Studio Settings</span>
                </button>
                <button
                  type="button"
                  className="cx-dropdown-item"
                  onClick={() => {
                    setShowProfileDropdown(false)
                    onOpenSwitchUser()
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                  </svg>
                  <span>Switch Account</span>
                </button>
                <div className="cx-dropdown-divider"></div>
                <button
                  type="button"
                  className="cx-dropdown-item cx-item-danger"
                  onClick={() => {
                    setShowProfileDropdown(false)
                    onLogout()
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                  </svg>
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="cx-main-body">
        {/* Welcome Hero Card */}
        <section className="cx-hero-card">
          <div className="cx-hero-info">
            <h1 className="cx-hero-title">Welcome back, {stripEmojis(user.displayName)}!</h1>
            <p className="cx-hero-subtitle">
              Autonomous screenplay development with real-time vector steering &amp; character agents.
            </p>
          </div>
          <div className="cx-hero-actions">
            <button
              type="button"
              className="cx-btn cx-btn-action"
              onClick={onOpenCastWorld}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
              <span>Cast &amp; World Lab</span>
            </button>
            <button
              type="button"
              id="cx-new-project-btn"
              className="cx-btn cx-btn-primary"
              onClick={onOpenNewProjectFlow}
            >
              + New Screenplay
            </button>
          </div>
        </section>

        {/* Screenplays Grid Section */}
        <section className="cx-projects-container">
          <div className="cx-projects-top-row">
            <div className="cx-projects-heading">
              <svg
                className="cx-folder-icon"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
              </svg>
              <span className="cx-heading-text">Your Screenplays</span>
            </div>
            <span className="cx-projects-count">
              {filteredProjects.length}{" "}
              {filteredProjects.length === 1 ? "screenplay" : "screenplays"}
            </span>
          </div>

          <div id="cx-projects-grid" className="cx-projects-grid">
            {filteredProjects.length === 0 ? (
              <div className="cx-empty-state">
                {searchQuery
                  ? `No screenplays found matching "${searchQuery}"`
                  : "No screenplays found. Click + New Screenplay to create your first script."}
              </div>
            ) : (
              filteredProjects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  canDelete={projects.length > 1}
                  onOpen={onOpenProject}
                  onDelete={onDeleteProject}
                />
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

