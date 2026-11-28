export type MemoryEntry = {
  id: string
  category: "lore" | "character_memory" | "past_scene" | "protocol"
  keywords: string[]
  characterWitnesses?: string[] // who knows this
  title: string
  content: string
}

export const WORLD_BIBLE_ENTRIES: MemoryEntry[] = [
  {
    id: "lore-kepler",
    category: "lore",
    keywords: ["kepler", "kepler-72b", "atmosphere", "decay", "orbit", "planet", "radiation"],
    title: "Kepler-72b Magnetosphere & Atmospheric Hazards",
    content: "Kepler-72b possesses a dense, corrosive methane-ammonia atmosphere. Atmospheric entry without heat shields causes structural burn-through in 42 seconds. Strong magnetic anomalies distort digital telemetry and heuristic AI matrices.",
  },
  {
    id: "lore-protocol-seven",
    category: "protocol",
    keywords: ["protocol", "protocol seven", "seven", "orion", "directive", "containment"],
    title: "Weyland-Yutani Style Protocol Seven Mandate",
    content: "Protocol Seven orders automated containment of unidentified xenobiological samples at all costs. Human crew preservation is strictly secondary to quarantine security.",
  },
  {
    id: "lore-secondary-tank",
    category: "lore",
    keywords: ["secondary", "tank", "vent", "venting", "manifold", "coolant", "explosion", "propulsion"],
    title: "Secondary Fuel & Oxygen Manifold",
    content: "The Valkyrie's secondary reaction tank holds volatile tri-fluoride oxidizer. Venting it prevents cataclysmic engine rupture but permanently forfeits orbital retro-burn capability.",
  },
  {
    id: "mem-mara-override",
    category: "character_memory",
    keywords: ["override", "lockdown", "airlock", "trapped", "survey", "crew", "guilt", "signature"],
    characterWitnesses: ["mara", "kael"],
    title: "The Mining Facility Override Incident",
    content: "During evacuation of Mining Station Delta, Mara keyed manual emergency override code 994-Sigma, sealing the bulkhead while Dr. Soren and three miners were 30 meters away, to prevent specimen breach onto the shuttle.",
  },
  {
    id: "mem-kael-telemetry",
    category: "character_memory",
    keywords: ["telemetry", "black box", "log", "tampering", "deleted", "proof", "record"],
    characterWitnesses: ["kael"],
    title: "Kael's Secret Telemetry Recovery",
    content: "Two hours before power failed, Kael recovered a partial sector memory dump showing Mara's command terminal authorized the station quarantine seal 4 minutes BEFORE the alarm was broadcast.",
  },
  {
    id: "lore-valkyrie-status",
    category: "lore",
    keywords: ["valkyrie", "life support", "hull", "shuttle", "avionics", "thrusters"],
    title: "Recon Shuttle 'Valkyrie' Operational Limits",
    content: "A twin-engine long-range recon cutter with reinforced carbon composite frame. Main engines are offline; RCS thrusters have 8% propellant remaining. Cockpit canopy is micro-fractured.",
  },
]

export class RAGMemoryStore {
  private entries: MemoryEntry[] = [...WORLD_BIBLE_ENTRIES]

  addSceneBeat(beat: string, characterSpeakers: string[]) {
    const id = `beat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const words = beat.toLowerCase().match(/\b[a-z]{3,}\b/g) ?? []
    const uniqueKeywords = [...new Set(words)]

    this.entries.unshift({
      id,
      category: "past_scene",
      keywords: uniqueKeywords,
      characterWitnesses: characterSpeakers,
      title: `Prior Script Beat: ${beat.slice(0, 40)}...`,
      content: beat,
    })

    // Retain up to 100 historical beats
    if (this.entries.length > 150) {
      this.entries.pop()
    }
  }

  /**
   * Fast lexical + keyword semantic matching (0ms execution).
   * Finds lore and memories most relevant to the given query terms (such as Attention Lock phrases).
   */
  retrieve(query: string, characterPerspective?: string, limit = 2): MemoryEntry[] {
    const queryTerms = (query.toLowerCase().match(/\b[a-z0-9-]{3,}\b/g) ?? []).filter(
      (term) => !STOP_WORDS.has(term),
    )

    if (!queryTerms.length) return []

    const scored = this.entries
      .filter((entry) => {
        // If a character perspective is specified, they must be witnesses or it must be public lore
        if (
          characterPerspective &&
          entry.characterWitnesses &&
          !entry.characterWitnesses.includes(characterPerspective.toLowerCase())
        ) {
          return false
        }
        return true
      })
      .map((entry) => {
        let score = 0
        const entryText = `${entry.title} ${entry.content} ${entry.keywords.join(" ")}`.toLowerCase()

        for (const term of queryTerms) {
          if (entry.keywords.includes(term)) score += 3.0
          if (entryText.includes(term)) score += 1.0
        }

        return { entry, score }
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)

    return scored.slice(0, limit).map((item) => item.entry)
  }
}

const STOP_WORDS = new Set([
  "the", "and", "that", "have", "for", "not", "with", "you", "this", "but",
  "his", "from", "they", "say", "her", "she", "will", "one", "all", "would",
  "there", "their", "what", "out", "about", "who", "get", "which", "go", "me",
])

export const ragMemory = new RAGMemoryStore()

