import { getCurrentUser } from "./auth.ts"
import { SCREENPLAY_OPENINGS } from "./openings.ts"
import { DEFAULT_SCREENPLAY_WORLD, setActiveWorld, type WorldState } from "./world.ts"

export type ScriptProject = {
  id: string
  userId: string
  title: string
  description?: string
  slugline: string
  scriptText: string
  world: WorldState
  wordCount: number
  createdAt: number
  updatedAt: number
}

const PROJECTS_STORAGE_KEY = "d3-script-projects"
const ACTIVE_PROJECT_STORAGE_KEY = "d3-active-project-id"

export function formatProjectDate(timestamp: number): string {
  const d = new Date(timestamp)
  const day = String(d.getDate()).padStart(2, "0")
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const year = d.getFullYear()
  return `${day}/${month}/${year}`
}

export function listProjects(userId?: string): ScriptProject[] {
  let all: ScriptProject[] = []
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as ScriptProject[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        all = parsed.map((p) => ({
          ...p,
          description: p.description || "No description",
        }))
      }
    }
  } catch {}

  const user = getCurrentUser()
  const targetUserId = userId || user?.id || "user_default"

  // If no projects exist for target user, create default starter projects matching the workspace
  const userProjects = all.filter((p) => p.userId === targetUserId)
  if (userProjects.length === 0) {
    const starters = createDefaultStarterProjects(targetUserId)
    all = [...starters, ...all]
    saveProjects(all)
    return starters
  }

  if (userId) return userProjects
  return all
}

function saveProjects(projects: ScriptProject[]) {
  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects))
}

function createDefaultStarterProjects(userId: string): ScriptProject[] {
  // October 13, 2026 (matching the user's dashboard screenshot: 13/10/2026)
  const screenshotDate = new Date(2026, 9, 13, 14, 30, 0).getTime()

  const world1 = { ...DEFAULT_SCREENPLAY_WORLD, title: "TEST CHRONICLES", slugline: "INT. COMMAND DECK - NIGHT" }
  const script1 = SCREENPLAY_OPENINGS[0]

  const world2 = { ...DEFAULT_SCREENPLAY_WORLD, title: "METRO TRANSIT 04", slugline: "EXT. CITY TRANSIT - DAWN" }
  const script2 = SCREENPLAY_OPENINGS[1] || SCREENPLAY_OPENINGS[0]

  return [
    {
      id: `proj_test_${userId}`,
      userId,
      title: "test",
      description: "No description",
      slugline: world1.slugline,
      scriptText: script1,
      world: world1,
      wordCount: countWords(script1),
      createdAt: screenshotDate,
      updatedAt: screenshotDate,
    },
    {
      id: `proj_bus_${userId}`,
      userId,
      title: "bus",
      description: "No description",
      slugline: world2.slugline,
      scriptText: script2,
      world: world2,
      wordCount: countWords(script2),
      createdAt: screenshotDate,
      updatedAt: screenshotDate,
    },
  ]
}

export function getActiveProjectId(): string {
  const projects = listProjects()
  const activeId = localStorage.getItem(ACTIVE_PROJECT_STORAGE_KEY)
  const exists = projects.find((p) => p.id === activeId)
  if (exists) return exists.id

  const first = projects[0]
  localStorage.setItem(ACTIVE_PROJECT_STORAGE_KEY, first.id)
  return first.id
}

export function getActiveProject(): ScriptProject {
  const id = getActiveProjectId()
  const projects = listProjects()
  return projects.find((p) => p.id === id) ?? projects[0]
}

export function setActiveProject(projectId: string): ScriptProject {
  const projects = listProjects()
  const project = projects.find((p) => p.id === projectId)
  if (!project) throw new Error("Project not found")

  localStorage.setItem(ACTIVE_PROJECT_STORAGE_KEY, project.id)
  setActiveWorld(project.world)
  return project
}

export function createProject(
  title: string,
  description = "No description",
  slugline = "INT. LOCATION - NIGHT",
  initialScript = "",
  world?: WorldState,
): ScriptProject {
  const user = getCurrentUser()
  const userId = user?.id || "user_default"
  const projects = listProjects()

  const projectWorld: WorldState = world ?? {
    ...DEFAULT_SCREENPLAY_WORLD,
    title: title.toUpperCase(),
    slugline: slugline.toUpperCase(),
  }

  const script = initialScript || `${projectWorld.slugline}\n\nAction begins here.\n\n`

  const newProject: ScriptProject = {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    title: title.trim() || "Untitled Project",
    description: description.trim() || "No description",
    slugline: projectWorld.slugline,
    scriptText: script,
    world: projectWorld,
    wordCount: countWords(script),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }

  projects.unshift(newProject)
  saveProjects(projects)
  localStorage.setItem(ACTIVE_PROJECT_STORAGE_KEY, newProject.id)
  setActiveWorld(newProject.world)
  return newProject
}

export function searchProjects(query: string, userId?: string): ScriptProject[] {
  const all = listProjects(userId)
  const q = query.trim().toLowerCase()
  if (!q) return all
  return all.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      p.slugline.toLowerCase().includes(q) ||
      p.scriptText.toLowerCase().includes(q),
  )
}

export function saveProject(updated: ScriptProject): void {
  const projects = listProjects()
  const idx = projects.findIndex((p) => p.id === updated.id)
  if (idx !== -1) {
    projects[idx] = {
      ...updated,
      wordCount: countWords(updated.scriptText),
      updatedAt: Date.now(),
    }
    saveProjects(projects)
  }
}

export function saveCurrentProjectContent(scriptText: string, world?: WorldState): void {
  const active = getActiveProject()
  active.scriptText = scriptText
  active.wordCount = countWords(scriptText)
  active.updatedAt = Date.now()
  if (world) {
    active.world = world
    active.slugline = world.slugline
  }
  saveProject(active)
}

export function duplicateProject(projectId: string): ScriptProject {
  const projects = listProjects()
  const original = projects.find((p) => p.id === projectId)
  if (!original) throw new Error("Project not found")

  const copy: ScriptProject = {
    ...original,
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: `${original.title} (Copy)`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }

  projects.unshift(copy)
  saveProjects(projects)
  return copy
}

export function deleteProject(projectId: string): boolean {
  const projects = listProjects()
  if (projects.length <= 1) return false // Keep at least one project

  const filtered = projects.filter((p) => p.id !== projectId)
  saveProjects(filtered)

  if (localStorage.getItem(ACTIVE_PROJECT_STORAGE_KEY) === projectId) {
    localStorage.setItem(ACTIVE_PROJECT_STORAGE_KEY, filtered[0].id)
    setActiveWorld(filtered[0].world)
  }
  return true
}

export function exportProjectAsFile(project: ScriptProject, format: "fountain" | "txt" | "json" = "txt") {
  let content = ""
  let mimeType = "text/plain"
  let ext = "txt"

  if (format === "json") {
    content = JSON.stringify(project, null, 2)
    mimeType = "application/json"
    ext = "json"
  } else if (format === "fountain") {
    content = `Title: ${project.title}\nCredit: Written with D3 Story Lab\nAuthor: Screenplay Engine\n\n${project.scriptText}`
    ext = "fountain"
  } else {
    content = `${project.title.toUpperCase()}\n${"=".repeat(project.title.length)}\n\n${project.scriptText}`
  }

  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]/g, "_")}.${ext}`
  a.click()
  URL.revokeObjectURL(url)
}

function countWords(str: string): number {
  return (str.match(/\S+/g) ?? []).length
}
