import {
  DEFAULT_GEMINI_KEY,
  DEFAULT_GROQ_KEY,
  GEMINI_KEY_STORAGE,
  GROQ_KEY_STORAGE,
} from "../llm/cerebras.ts"

/** Gemini key powers default generation and decisions; Groq key is the automatic fallback. */
const KEY_FIELDS = {
  gemini: { key: GEMINI_KEY_STORAGE, default: DEFAULT_GEMINI_KEY },
  groq: { key: GROQ_KEY_STORAGE, default: DEFAULT_GROQ_KEY },
}

/**
 * Sim plays simulated sources; flight calls the models. The sources are chosen when the page loads, so switching reloads it in the other mode.
 * Launching asks for API keys, prefilled with the stored keys or defaults.
 */
export function bindModeToggle(toggle: HTMLButtonElement, dialog: HTMLDialogElement, isLive: boolean) {
  const form = dialog.querySelector("form")!
  const inputOf = (name: string) => form.elements.namedItem(name) as HTMLInputElement | null
  toggle.setAttribute("aria-pressed", `${isLive}`)
  toggle.querySelector("b")!.textContent = isLive ? "flight" : "sim"

  toggle.addEventListener("click", () => {
    if (isLive) return reloadAs(false)
    for (const [name, config] of Object.entries(KEY_FIELDS)) {
      const input = inputOf(name)
      if (input) input.value = localStorage.getItem(config.key) ?? config.default
    }
    dialog.showModal()
  })
  dialog.addEventListener("close", () => {
    const choice = dialog.returnValue
    dialog.returnValue = ""
    if (choice !== "live") return
    for (const [name, config] of Object.entries(KEY_FIELDS)) {
      const input = inputOf(name)
      if (input && input.value.trim()) {
        localStorage.setItem(config.key, input.value.trim())
      }
    }
    reloadAs(true)
  })
}

function reloadAs(isLive: boolean) {
  const url = new URL(location.href)
  if (isLive) {
    url.searchParams.delete("sim")
    url.searchParams.set("live", "true")
  } else {
    url.searchParams.set("live", "false")
  }
  location.assign(url)
}
