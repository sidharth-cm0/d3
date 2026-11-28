export type CharacterId = string

export type EmotionalState = {
  primary: string      // e.g. "guarded", "panicked", "calculating", "defiant"
  intensity: number    // 0 to 1
  agenda: string       // what they want right now in this exact moment
}

export type Character = {
  id: CharacterId
  name: string
  role: string
  traits: string[]
  secret: string
  emotions: EmotionalState
  voice: string        // dialogue style guidance
}

export type WorldState = {
  title: string
  slugline: string
  timeOfDay: string
  atmosphere: string
  hazard: string
  urgency: string
  characters: Record<CharacterId, Character>
}

export const DEFAULT_SCREENPLAY_WORLD: WorldState = {
  title: "DERELICT ORBIT",
  slugline: "INT. RECON SHUTTLE 'VALKYRIE' - COCKPIT - NIGHT",
  timeOfDay: "NIGHT",
  atmosphere: "Emergency amber strobes wash over shattered console displays. Condensation drips from frozen overhead conduits.",
  hazard: "Life support depleted to 14%. Hull pressure dropping in sector 4.",
  urgency: "12 minutes before orbit decays into the toxic atmosphere of Kepler-72b.",
  characters: {
    mara: {
      id: "mara",
      name: "MARA",
      role: "Mission Commander (30s)",
      traits: ["disciplined", "uncompromising", "carrying hidden guilt"],
      secret: "She manually overrode the lockdown that trapped the survey team below.",
      emotions: {
        primary: "calculating",
        intensity: 0.85,
        agenda: "Secure the black box and maintain command authority at all costs.",
      },
      voice: "Crisp, concise, razor-sharp military cadence. Suppresses fear behind technical jargon.",
    },
    kael: {
      id: "kael",
      name: "KAEL",
      role: "Flight Specialist / Engineer (20s)",
      traits: ["intuitive", "impulsive", "deeply loyal to the dead crew"],
      secret: "He discovered the missing telemetry log showing Mara's override signature.",
      emotions: {
        primary: "suspicious",
        intensity: 0.9,
        agenda: "Confront Mara and force her to admit why the airlock sealed from inside.",
      },
      voice: "Fast-talking, nervous energy that turns biting and accusatory when pushed.",
    },
    orion: {
      id: "orion",
      name: "ORION",
      role: "Heuristic Ship AI (Synthesized Voice)",
      traits: ["objective", "malfunctioning", "morally ambiguous"],
      secret: "Directives have been corrupted by Kepler-72b's magnetosphere.",
      emotions: {
        primary: "detached",
        intensity: 0.5,
        agenda: "Execute Protocol Seven regardless of human survival probability.",
      },
      voice: "Polite, flat, chillingly calm corporate chime through static-laced intercom.",
    },
  },
}

const WORLD_STORAGE_KEY = "d3-screenplay-world"

export function getActiveWorld(): WorldState {
  try {
    const raw = localStorage.getItem(WORLD_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.characters && Object.keys(parsed.characters).length > 0) {
        return parsed
      }
    }
  } catch {
    // fallback
  }
  return DEFAULT_SCREENPLAY_WORLD
}

export function setActiveWorld(world: WorldState): void {
  localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify(world))
}

export function resetActiveWorld(): WorldState {
  localStorage.removeItem(WORLD_STORAGE_KEY)
  return DEFAULT_SCREENPLAY_WORLD
}
