export type UserProfile = {
  id: string
  username: string
  displayName: string
  role: string
  avatarColor: string
  createdAt: number
}

export type User = UserProfile

const USERS_STORAGE_KEY = "d3-auth-users"
const ACTIVE_USER_STORAGE_KEY = "d3-auth-active-user-id"

export function stripEmojis(str: string): string {
  if (!str) return ""
  return str
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\u2728\u2700-\u27BF\u2600-\u26FF\u{1F300}-\u{1FAFF}]/gu, "")
    .trim()
}

function sanitizeUser(u: UserProfile): UserProfile {
  return {
    ...u,
    username: stripEmojis(u.username),
    displayName: stripEmojis(u.displayName) || u.username,
    role: stripEmojis(u.role) || "Lead Screenwriter",
  }
}

const AVATAR_COLORS = [
  "#ff5a1f", // vermilion
  "#3b82f6", // blue
  "#10b981", // emerald
  "#8b5cf6", // purple
  "#f59e0b", // amber
  "#ec4899", // pink
  "#ea580c", // orange
  "#4b5563", // charcoal
]

const INITIAL_USERS: UserProfile[] = [
  {
    id: "user_lead_writer",
    username: "lead_writer",
    displayName: "Lead Screenwriter",
    role: "Lead Screenwriter",
    avatarColor: "#ff5a1f",
    createdAt: 1731800000000,
  },
  {
    id: "user_doffy074",
    username: "doffy074",
    displayName: "doffy074",
    role: "Screenplay Director",
    avatarColor: "#3b82f6",
    createdAt: 1731800000000,
  },
]

export function listUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        const sanitized = parsed.map(sanitizeUser)
        // Re-persist sanitized users to permanently cleanse localStorage
        saveUsers(sanitized)
        return sanitized
      }
    }
  } catch {}
  const initial = INITIAL_USERS.map(sanitizeUser)
  saveUsers(initial)
  return initial
}

function saveUsers(users: UserProfile[]) {
  const sanitized = users.map(sanitizeUser)
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(sanitized))
}

export function getActiveUserId(): string | null {
  const id = localStorage.getItem(ACTIVE_USER_STORAGE_KEY)
  if (id === "logged_out") return null
  return id
}

export function getCurrentUser(): UserProfile | null {
  const activeId = localStorage.getItem(ACTIVE_USER_STORAGE_KEY)
  if (activeId === "logged_out") {
    return null
  }

  const users = listUsers()
  if (!activeId) {
    // First run: default to first user (lead_writer)
    const first = users[0] || INITIAL_USERS[0]
    localStorage.setItem(ACTIVE_USER_STORAGE_KEY, first.id)
    return first
  }
  const found = users.find((u) => u.id === activeId)
  return found ? sanitizeUser(found) : null
}

export function loginUser(userId: string): UserProfile {
  const users = listUsers()
  const user = users.find((u) => u.id === userId)
  if (!user) throw new Error("User not found")
  localStorage.setItem(ACTIVE_USER_STORAGE_KEY, user.id)
  return user
}

export function loginByUsername(username: string): UserProfile {
  const users = listUsers()
  const clean = username.trim().toLowerCase()
  let user = users.find((u) => u.username.toLowerCase() === clean)
  if (!user) {
    // Auto-create user if doesn't exist yet
    user = createUser(clean, username.trim())
  } else {
    localStorage.setItem(ACTIVE_USER_STORAGE_KEY, user.id)
  }
  return user
}

export function logoutUser(): void {
  localStorage.setItem(ACTIVE_USER_STORAGE_KEY, "logged_out")
}

export function createUser(username: string, displayName = username, role = "Screenwriter"): UserProfile {
  const users = listUsers()
  const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "")
  if (!cleanUsername) throw new Error("Username must contain letters or numbers")

  if (users.some((u) => u.username === cleanUsername)) {
    throw new Error(`Username @${cleanUsername} is already taken`)
  }

  const newUser: UserProfile = {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    username: cleanUsername,
    displayName: displayName.trim() || cleanUsername,
    role: role.trim() || "Screenwriter",
    avatarColor: AVATAR_COLORS[users.length % AVATAR_COLORS.length],
    createdAt: Date.now(),
  }

  users.push(newUser)
  saveUsers(users)
  localStorage.setItem(ACTIVE_USER_STORAGE_KEY, newUser.id)
  return newUser
}

export function updateUserProfile(id: string, updates: { displayName?: string; role?: string; avatarColor?: string }): UserProfile {
  const users = listUsers()
  const user = users.find((u) => u.id === id)
  if (!user) throw new Error("User not found")
  if (updates.displayName) user.displayName = updates.displayName.trim()
  if (updates.role) user.role = updates.role.trim()
  if (updates.avatarColor) user.avatarColor = updates.avatarColor
  saveUsers(users)
  return user
}

export function deleteUser(userId: string): boolean {
  const users = listUsers()
  if (users.length <= 1) return false

  const filtered = users.filter((u) => u.id !== userId)
  saveUsers(filtered)

  if (localStorage.getItem(ACTIVE_USER_STORAGE_KEY) === userId) {
    localStorage.removeItem(ACTIVE_USER_STORAGE_KEY)
  }
  return true
}
