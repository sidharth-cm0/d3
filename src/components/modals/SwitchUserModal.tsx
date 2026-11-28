import React, { useState } from "react"
import { createUser, listUsers, loginUser, type User } from "../../d3/auth.ts"

export type SwitchUserModalProps = {
  isOpen: boolean
  onClose: () => void
  currentUser: User
  onSwitchUser: (user: User) => void
}

export const SwitchUserModal: React.FC<SwitchUserModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSwitchUser,
}) => {
  const [newUsername, setNewUsername] = useState("")
  const users = listUsers()

  if (!isOpen) return null

  const handleSelect = (id: string) => {
    const user = loginUser(id)
    onSwitchUser(user)
    onClose()
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newUsername.trim()
    if (!trimmed) return
    const created = createUser(trimmed)
    loginUser(created.id)
    onSwitchUser(created)
    setNewUsername("")
    onClose()
  }

  return (
    <div className="cx-modal-overlay">
      <div className="cx-modal" role="dialog" aria-labelledby="switch-user-title">
        <div className="cx-modal-header">
          <h3 id="switch-user-title" className="cx-modal-title">
            Switch Screenwriter
          </h3>
          <button type="button" className="cx-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="cx-modal-body" style={{ padding: "16px 20px" }}>
          <div className="cx-users-list" style={{ maxHeight: 220, overflowY: "auto" }}>
            {users.map((u) => {
              const isCurrent = u.id === currentUser.id
              return (
                <div
                  key={u.id}
                  className="cx-quick-user-btn"
                  style={{ marginBottom: 8, cursor: "pointer" }}
                  onClick={() => handleSelect(u.id)}
                >
                  <span className="cx-avatar" style={{ backgroundColor: u.avatarColor }}>
                    {u.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="cx-quick-user-meta">
                    <span className="cx-quick-title">
                      {u.displayName} (@{u.username})
                    </span>
                    <span className="cx-quick-sub">{u.role}</span>
                  </div>
                  <span
                    style={{
                      color: isCurrent ? "var(--cx-accent)" : "inherit",
                      fontSize: 12,
                    }}
                  >
                    {isCurrent ? "Active" : "Switch"}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="cx-auth-divider" style={{ margin: "16px 0 12px" }}>
            <span>OR CREATE NEW WRITER ACCOUNT</span>
          </div>

          <form onSubmit={handleCreate} style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              className="cx-form-input"
              style={{ flex: 1 }}
              placeholder="New username..."
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              required
            />
            <button type="submit" className="cx-btn cx-btn-primary">
              Create
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

