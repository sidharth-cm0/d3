import { $ } from "../dom.ts"
import { createProject, getActiveProject, saveCurrentProjectContent, type ScriptProject } from "./projects.ts"
import { adoptScriptWithAI, parseScriptHeuristically } from "./script-adopter.ts"
import {
  DEFAULT_SCREENPLAY_WORLD,
  getActiveWorld,
  resetActiveWorld,
  setActiveWorld,
  type Character,
  type WorldState,
} from "./world.ts"

let studioOpenWorldLab: ((mode?: "edit" | "new_project", autoAddChar?: boolean) => void) | undefined
let studioOpenAdopt: ((mode?: "adopt" | "new_project") => void) | undefined

export function openCastWorldLab(mode: "edit" | "new_project" = "edit", autoAddChar = false) {
  studioOpenWorldLab?.(mode, autoAddChar)
}

export function openScriptAdopter(mode: "adopt" | "new_project" = "adopt") {
  studioOpenAdopt?.(mode)
}

export function setupD3Studio(
  onWorldChanged: () => void,
  onAdoptScript?: (scriptText: string) => void,
  onProjectCreated?: (project: ScriptProject) => void,
) {
  // Cast & World Lab
  const d3Dialog = $<HTMLDialogElement>("#d3-dialog")
  const d3Toggle = document.getElementById("d3-toggle")
  const d3Form = d3Dialog.querySelector<HTMLFormElement>("#d3-form")!
  const charactersContainer = d3Dialog.querySelector<HTMLDivElement>("#d3-characters-list")!
  const addCharButton = d3Dialog.querySelector<HTMLButtonElement>("#d3-add-character")!
  const resetBtn = d3Dialog.querySelector<HTMLButtonElement>("#d3-reset-btn")!
  const submitBtn = d3Dialog.querySelector<HTMLButtonElement>("button[type='submit']")!

  // Script Adopter
  const adoptDialog = $<HTMLDialogElement>("#adopt-dialog")
  const adoptToggle = document.getElementById("adopt-toggle")
  const adoptInput = adoptDialog.querySelector<HTMLTextAreaElement>("#adopt-script-input")!
  const adoptFileInput = adoptDialog.querySelector<HTMLInputElement>("#adopt-file-input")!
  const adoptStatus = adoptDialog.querySelector<HTMLDivElement>("#adopt-status-msg")!
  const adoptQuickBtn = adoptDialog.querySelector<HTMLButtonElement>("#adopt-quick-btn")!
  const adoptAiBtn = adoptDialog.querySelector<HTMLButtonElement>("#adopt-ai-btn")!

  let currentWorld = getActiveWorld()
  let currentWorldMode: "edit" | "new_project" = "edit"
  let currentAdoptMode: "adopt" | "new_project" = "adopt"

  // 1. D3 Cast & World Lab Dialog Controller
  function openWorldLab(mode: "edit" | "new_project" = "edit", autoAddChar = false) {
    currentWorldMode = mode
    if (mode === "new_project") {
      submitBtn.textContent = "Create & Launch Screenplay"
      currentWorld = {
        ...DEFAULT_SCREENPLAY_WORLD,
        title: "UNTITLED SCREENPLAY",
        slugline: "INT. LOCATION - NIGHT",
        atmosphere: "Tense, atmospheric narrative setting.",
        hazard: "Imminent crisis / environmental hazard",
        urgency: "Ticking clock",
        characters: {
          char_protagonist: {
            id: "char_protagonist",
            name: "PROTAGONIST",
            role: "Lead Character",
            traits: ["determined", "conflicted"],
            secret: "Carries a critical hidden motive.",
            emotions: {
              primary: "resolute",
              intensity: 0.8,
              agenda: "Accomplish the primary objective at all costs.",
            },
            voice: "Direct, sharp, guarded.",
          },
          char_antagonist: {
            id: "char_antagonist",
            name: "RIVAL",
            role: "Challenger / Antagonist",
            traits: ["calculating", "unyielding"],
            secret: "Knows more than they are letting on.",
            emotions: {
              primary: "distrustful",
              intensity: 0.85,
              agenda: "Prevent the protagonist from succeeding.",
            },
            voice: "Measured, cynical, cutting.",
          },
        },
      }
    } else {
      submitBtn.textContent = "Apply & Steer"
      currentWorld = getActiveWorld()
    }

    if (autoAddChar) {
      const newId = `char_${Date.now()}`
      currentWorld.characters[newId] = {
        id: newId,
        name: "NEW CHARACTER",
        role: "Supporting Cast / Antagonist",
        traits: ["observant", "unpredictable"],
        secret: "Has a hidden stake in this scene.",
        emotions: {
          primary: "watchful",
          intensity: 0.75,
          agenda: "Pursue immediate objective.",
        },
        voice: "Distinctive, sharp.",
      }
    }

    renderWorldForm(currentWorld)
    d3Dialog.showModal()

    if (autoAddChar) {
      requestAnimationFrame(() => {
        const lastCard = charactersContainer.querySelector<HTMLDivElement>(".d3-char-card:last-child")
        if (lastCard) {
          lastCard.scrollIntoView({ behavior: "smooth", block: "center" })
          const nameInput = lastCard.querySelector<HTMLInputElement>(".d3-input-char-name")
          nameInput?.focus()
          nameInput?.select()
        }
      })
    }
  }

  studioOpenWorldLab = openWorldLab

  // 2. Script Adopter Dialog Controller
  function openAdopt(mode: "adopt" | "new_project" = "adopt") {
    currentAdoptMode = mode
    adoptStatus.textContent = ""
    adoptDialog.showModal()
  }

  studioOpenAdopt = openAdopt

  // Optional toggle listeners
  d3Toggle?.addEventListener("click", () => {
    openWorldLab("edit")
  })

  adoptToggle?.addEventListener("click", () => {
    openAdopt("adopt")
  })

  addCharButton.addEventListener("click", () => {
    const newId = `char_${Date.now()}`
    currentWorld.characters[newId] = {
      id: newId,
      name: "NEW CHARACTER",
      role: "Observer / Ally",
      traits: ["observant", "cautious"],
      secret: "Has an unspoken reason for being in this scene.",
      emotions: {
        primary: "watchful",
        intensity: 0.7,
        agenda: "Assess the situation before committing.",
      },
      voice: "Measured, deliberate, observant.",
    }
    renderWorldForm(currentWorld)
    requestAnimationFrame(() => {
      const lastCard = charactersContainer.querySelector<HTMLDivElement>(".d3-char-card:last-child")
      lastCard?.scrollIntoView({ behavior: "smooth", block: "center" })
      const nameInput = lastCard?.querySelector<HTMLInputElement>(".d3-input-char-name")
      nameInput?.focus()
      nameInput?.select()
    })
  })

  resetBtn.addEventListener("click", () => {
    if (confirm("Reset scene to default setting and crew?")) {
      currentWorld = resetActiveWorld()
      renderWorldForm(currentWorld)
      onWorldChanged()
    }
  })

  d3Form.addEventListener("submit", (e) => {
    e.preventDefault()
    readFormIntoWorld(currentWorld)
    setActiveWorld(currentWorld)
    d3Dialog.close()

    if (currentWorldMode === "new_project") {
      const initialScript = `${currentWorld.slugline}\n\nAction begins here.\n\n`
      const newProj = createProject(
        currentWorld.title || "Untitled Screenplay",
        "Original screenplay created in D3 Cast & World Lab",
        currentWorld.slugline,
        initialScript,
        currentWorld,
      )
      onProjectCreated?.(newProj)
    } else {
      const activeProj = getActiveProject()
      if (activeProj) {
        saveCurrentProjectContent(activeProj.scriptText, currentWorld)
      }
      onWorldChanged()
    }
  })

  adoptFileInput.addEventListener("change", async () => {
    const file = adoptFileInput.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      adoptInput.value = text
      adoptStatus.textContent = `Loaded file: ${file.name} (${text.split(/\s+/).length} words)`
    } catch (err) {
      adoptStatus.textContent = `Failed to read file: ${err}`
    }
  })

  function handleScriptAdopted(text: string, world: WorldState, defaultTitle?: string) {
    adoptDialog.close()
    if (currentAdoptMode === "new_project") {
      const newProj = createProject(
        world.title || defaultTitle || "Adopted Screenplay",
        "Adopted screenplay draft",
        world.slugline || defaultTitle || "INT. SCENE - NIGHT",
        text,
        world,
      )
      onProjectCreated?.(newProj)
    } else {
      onWorldChanged()
      onAdoptScript?.(text)
    }
  }

  adoptQuickBtn.addEventListener("click", () => {
    const text = adoptInput.value.trim()
    if (!text) {
      adoptStatus.textContent = "Please paste or load a script first."
      return
    }

    const { world, slugline } = parseScriptHeuristically(text)
    handleScriptAdopted(text, world, slugline)
  })

  adoptAiBtn.addEventListener("click", async () => {
    const text = adoptInput.value.trim()
    if (!text) {
      adoptStatus.textContent = "Please paste or load a script first."
      return
    }

    adoptStatus.textContent = "Analyzing characters, secrets, and world state with AI..."
    adoptAiBtn.disabled = true
    try {
      const { world, slugline } = await adoptScriptWithAI(text)
      handleScriptAdopted(text, world, slugline)
    } catch (err: any) {
      adoptStatus.textContent = `AI analysis note: ${err?.message || err}. Falling back to heuristic adoption...`
      const { world, slugline } = parseScriptHeuristically(text)
      handleScriptAdopted(text, world, slugline)
    } finally {
      adoptAiBtn.disabled = false
    }
  })

  function renderWorldForm(world: WorldState) {
    ;(d3Form.elements.namedItem("title") as HTMLInputElement).value = world.title
    ;(d3Form.elements.namedItem("slugline") as HTMLInputElement).value = world.slugline
    ;(d3Form.elements.namedItem("atmosphere") as HTMLTextAreaElement).value = world.atmosphere
    ;(d3Form.elements.namedItem("hazard") as HTMLInputElement).value = world.hazard
    ;(d3Form.elements.namedItem("urgency") as HTMLInputElement).value = world.urgency

    charactersContainer.innerHTML = ""
    for (const [id, char] of Object.entries(world.characters)) {
      const card = document.createElement("div")
      card.className = "d3-char-card"
      card.dataset.id = id
      card.innerHTML = `
        <div class="d3-char-header">
          <input type="text" class="d3-input-char-name" value="${escapeHtml(char.name)}" placeholder="CHARACTER NAME" />
          <button type="button" class="d3-btn-delete" title="Remove character">✕</button>
        </div>
        <div class="d3-row">
          <label>Role <input type="text" class="d3-input-role" value="${escapeHtml(char.role)}" /></label>
          <label>Voice / Tone <input type="text" class="d3-input-voice" value="${escapeHtml(char.voice)}" /></label>
        </div>
        <div class="d3-row">
          <label>Agenda <input type="text" class="d3-input-agenda" value="${escapeHtml(char.emotions.agenda)}" /></label>
          <label>Secret <input type="text" class="d3-input-secret" value="${escapeHtml(char.secret)}" /></label>
        </div>
        <div class="d3-row d3-row-emotions">
          <label>Emotion <input type="text" class="d3-input-emotion" value="${escapeHtml(char.emotions.primary)}" /></label>
          <label>Intensity 
            <input type="range" min="0" max="1" step="0.05" class="d3-input-intensity" value="${char.emotions.intensity}" />
            <span class="d3-intensity-val">${Math.round(char.emotions.intensity * 100)}%</span>
          </label>
        </div>
      `

      const slider = card.querySelector<HTMLInputElement>(".d3-input-intensity")!
      const valSpan = card.querySelector<HTMLSpanElement>(".d3-intensity-val")!
      slider.addEventListener("input", () => {
        valSpan.textContent = `${Math.round(parseFloat(slider.value) * 100)}%`
      })

      card.querySelector(".d3-btn-delete")!.addEventListener("click", () => {
        if (Object.keys(world.characters).length <= 1) {
          alert("Must keep at least 1 character in the scene.")
          return
        }
        delete world.characters[id]
        card.remove()
      })

      charactersContainer.appendChild(card)
    }
  }

  function readFormIntoWorld(world: WorldState) {
    world.title = (d3Form.elements.namedItem("title") as HTMLInputElement).value.trim()
    world.slugline = (d3Form.elements.namedItem("slugline") as HTMLInputElement).value.trim()
    world.atmosphere = (d3Form.elements.namedItem("atmosphere") as HTMLTextAreaElement).value.trim()
    world.hazard = (d3Form.elements.namedItem("hazard") as HTMLInputElement).value.trim()
    world.urgency = (d3Form.elements.namedItem("urgency") as HTMLInputElement).value.trim()

    const cards = charactersContainer.querySelectorAll<HTMLDivElement>(".d3-char-card")
    const newChars: Record<string, Character> = {}

    cards.forEach((card) => {
      const id = card.dataset.id!
      const name = (card.querySelector(".d3-input-char-name") as HTMLInputElement).value.trim().toUpperCase() || "UNNAMED"
      const role = (card.querySelector(".d3-input-role") as HTMLInputElement).value.trim()
      const voice = (card.querySelector(".d3-input-voice") as HTMLInputElement).value.trim()
      const agenda = (card.querySelector(".d3-input-agenda") as HTMLInputElement).value.trim()
      const secret = (card.querySelector(".d3-input-secret") as HTMLInputElement).value.trim()
      const primary = (card.querySelector(".d3-input-emotion") as HTMLInputElement).value.trim()
      const intensity = parseFloat((card.querySelector(".d3-input-intensity") as HTMLInputElement).value) || 0.7

      newChars[id] = {
        id,
        name,
        role,
        voice,
        secret,
        traits: ["complex"],
        emotions: {
          primary,
          intensity,
          agenda,
        },
      }
    })

    world.characters = newChars
  }
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}
