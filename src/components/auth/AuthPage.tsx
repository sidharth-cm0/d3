import React, { useState } from "react"
import { listUsers, loginByUsername, loginUser, type User } from "../../d3/auth.ts"

export type AuthPageProps = {
  onLogin: (user: User) => void
  onBackToLanding?: () => void
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin, onBackToLanding }) => {
  const [username, setUsername] = useState("")
  const users = listUsers()

  const handleQuickLogin = (userId: string) => {
    const user = loginUser(userId)
    onLogin(user)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = username.trim()
    if (!trimmed) return
    const user = loginByUsername(trimmed)
    setUsername("")
    onLogin(user)
  }

  return (
    <div id="cx-auth-page" className="cx-auth-page">
      <div className="cx-auth-box">
        <div className="cx-auth-brand">
          <div className="cx-brand-logo-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <line x1="10" y1="9" x2="8" y2="9"></line>
            </svg>
          </div>
          <h1 className="cx-auth-title">D3 Story Lab</h1>
          <p className="cx-auth-subtitle">Autonomous Screenplay Steering Studio</p>
        </div>

        <div className="cx-auth-section">
          <div className="cx-section-label">Select Screenwriter Account:</div>
          <div className="cx-quick-users">
            {users.map((u) => (
              <button
                key={u.id}
                type="button"
                className="cx-quick-user-btn"
                onClick={() => handleQuickLogin(u.id)}
              >
                <span className="cx-avatar" style={{ backgroundColor: u.avatarColor }}>
                  {u.displayName.slice(0, 1).toUpperCase()}
                </span>
                <div className="cx-quick-user-meta">
                  <span className="cx-quick-title">{u.displayName}</span>
                  <span className="cx-quick-sub">
                    @{u.username} &bull; {u.role}
                  </span>
                </div>
                <span className="cx-quick-arrow">&rarr;</span>
              </button>
            ))}
          </div>
        </div>

        <div className="cx-auth-divider">
          <span>OR SIGN IN WITH USERNAME</span>
        </div>

        <form onSubmit={handleSubmit} className="cx-auth-form" autoComplete="off">
          <input
            type="text"
            className="cx-form-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username (e.g. lead_writer, director)..."
            required
          />
          <button type="submit" className="cx-btn cx-btn-primary" style={{ width: "100%" }}>
            Sign In
          </button>
        </form>

        {onBackToLanding && (
          <div style={{ marginTop: "16px", textAlign: "center" }}>
            <button
              type="button"
              className="cx-btn cx-btn-secondary"
              style={{
                fontSize: "11px",
                fontFamily: "var(--cx-mono)",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                borderColor: "transparent",
                color: "var(--cx-text-secondary)",
                background: "transparent",
              }}
              onClick={onBackToLanding}
            >
              ← Back to Landing Page
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

