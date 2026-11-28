import React, { useState } from "react"
import { updateUserProfile, type User } from "../../d3/auth.ts"

export type ProfileModalProps = {
  isOpen: boolean
  onClose: () => void
  user: User
  onProfileUpdated: (updatedUser: User) => void
}

const AVATAR_COLORS = [
  "#ff5a1f",
  "#3b82f6",
  "#10b981",
  "#8b5cf6",
  "#f59e0b",
  "#ec4899",
  "#ef4444",
  "#4b5563",
]

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onProfileUpdated,
}) => {
  const [displayName, setDisplayName] = useState(user.displayName)
  const [role, setRole] = useState(user.role)
  const [color, setColor] = useState(user.avatarColor)

  if (!isOpen) return null

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const updated = updateUserProfile(user.id, {
      displayName: displayName.trim() || user.username,
      role: role.trim() || "Lead Screenwriter",
      avatarColor: color,
    })
    onProfileUpdated(updated)
    onClose()
  }

  return (
    <div className="cx-modal-overlay">
      <div className="cx-modal" role="dialog" aria-labelledby="prof-dialog-title">
        <div className="cx-modal-header">
          <h3 id="prof-dialog-title" className="cx-modal-title">
            Profile Settings
          </h3>
          <button type="button" className="cx-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSave} className="cx-form" autoComplete="off">
          <div className="cx-form-group">
            <label className="cx-form-label">Display Name</label>
            <input
              type="text"
              className="cx-form-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
          </div>

          <div className="cx-form-group">
            <label className="cx-form-label">Role in Writers Room</label>
            <input
              type="text"
              className="cx-form-input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Lead Screenwriter, Director, Showrunner"
            />
          </div>

          <div className="cx-form-group">
            <label className="cx-form-label">Avatar Accent Color</label>
            <div className="cx-color-swatches">
              {AVATAR_COLORS.map((c) => (
                <div
                  key={c}
                  className={`cx-color-swatch ${c === color ? "active" : ""}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>

          <div className="cx-modal-actions">
            <button type="button" className="cx-btn cx-btn-subtle" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="cx-btn cx-btn-primary">
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

