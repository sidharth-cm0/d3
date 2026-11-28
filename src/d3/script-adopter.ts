import { storedApiKey } from "../llm/cerebras.ts"
import { ragMemory } from "./rag-memory.ts"
import { getActiveWorld, setActiveWorld, type Character, type WorldState } from "./world.ts"

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
const MODEL = "openai/gpt-oss-120b"

const SCRIPT_TRANSITIONS = new Set([
  "FADE IN", "FADE OUT", "CUT TO", "DISSOLVE TO", "MATCH CUT",
  "SMASH CUT", "JUMP CUT", "FLASH CUT", "THE END", "CONTINUED",
  "BACK TO SCENE", "MONTAGE", "SERIES OF SHOTS", "INT", "EXT",
])

export type AdoptionResult = {
  world: WorldState
  detectedCharacters: string[]
  slugline?: string
  summary: string
}

/**
 * Fast zero-latency heuristic parser that extracts sluglines, characters,
 * and indexes beats into RAG memory.
 */
export function parseScriptHeuristically(scriptText: string): AdoptionResult {
  const lines = scriptText.split("\n")
  const world = getActiveWorld()
  const characterCounts = new Map<string, number>()
  let detectedSlugline: string | undefined

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim()
    if (!trimmed) continue

    // Detect slugline (INT. / EXT.)
    if (!detectedSlugline && /^(?:INT\.|EXT\.|INT\/EXT\.|EXT\/INT\.)\s+[A-Z0-9\s.,'/-]+/i.test(trimmed)) {
      detectedSlugline = trimmed.toUpperCase()
      world.slugline = detectedSlugline
    }

    // Detect character cue: centered/indented ALL CAPS line followed by dialogue
    const charMatch = trimmed.match(/^([A-Z][A-Z0-9 '.-]{1,25})(?:\s*\(.*?\))?$/)
    if (charMatch && i + 1 < lines.length) {
      const candidate = charMatch[1].trim()
      if (!SCRIPT_TRANSITIONS.has(candidate) && !candidate.startsWith("INT") && !candidate.startsWith("EXT")) {
        const nextLine = lines[i + 1].trim()
        if (nextLine && !nextLine.startsWith("(") && nextLine !== nextLine.toUpperCase()) {
          characterCounts.set(candidate, (characterCounts.get(candidate) ?? 0) + 1)
        }
      }
    }
  }

  // Sort detected characters by frequency
  const detected = [...characterCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name)

  // Update world characters if we found character cues
  if (detected.length > 0) {
    const updatedChars: Record<string, Character> = {}

    for (const name of detected) {
      const id = name.toLowerCase().replace(/[^a-z0-9]/g, "")
      const existing = world.characters[id]

      if (existing) {
        updatedChars[id] = existing
      } else {
        updatedChars[id] = {
          id,
          name,
          role: "Adopted Character",
          traits: ["complex"],
          secret: "Agenda emerging from prior scene action.",
          emotions: {
            primary: "engaged",
            intensity: 0.8,
            agenda: "Navigate the unfolding dramatic crisis.",
          },
          voice: "Authentic to script dialogue context.",
        }
      }
    }

    world.characters = updatedChars
  }

  // Index script chunks into RAG memory for episodic recall
  const paragraphs = scriptText.split(/\n\s*\n/)
  for (const p of paragraphs) {
    const clean = p.trim()
    if (clean.length > 20) {
      ragMemory.addSceneBeat(clean, detected)
    }
  }

  setActiveWorld(world)

  return {
    world,
    detectedCharacters: detected,
    slugline: detectedSlugline,
    summary: `Heuristically adopted script: ${detected.length} characters detected (${detected.join(", ")}).`,
  }
}

/**
 * AI-powered deep adoption: reads the script excerpt using Groq
 * to deeply analyze character subtext, emotional intensity, hidden agendas,
 * and active scene hazards.
 */
export async function adoptScriptWithAI(scriptText: string, signal?: AbortSignal): Promise<AdoptionResult> {
  const apiKey = storedApiKey()
  if (!apiKey) {
    return parseScriptHeuristically(scriptText)
  }

  const prompt = `Analyze this screenplay excerpt and extract structured world state and character profiles.
Return a JSON object with this exact shape:
{
  "slugline": "INT. / EXT. SCENE HEADING - TIME",
  "title": "Short descriptive scene title",
  "atmosphere": "1-2 sentences sensory atmosphere",
  "hazard": "Active hazard or conflict constraint",
  "urgency": "Stakes or timer",
  "characters": [
    {
      "name": "CHARACTER NAME IN CAPS",
      "role": "Role / Description",
      "voice": "Cadence or manner of speaking",
      "secret": "Apparent subtext or hidden secret",
      "primaryEmotion": "Core emotional state",
      "intensity": 0.8,
      "agenda": "Immediate goal in this scene"
    }
  ]
}

SCRIPT EXCERPT:
${scriptText.slice(-3000)}`

  try {
    const res = await fetch(GROQ_API_URL, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        response_format: { type: "json_object" },
        temperature: 0.2,
        messages: [
          { role: "system", content: "You are a professional screenplay script supervisor. Output valid JSON only." },
          { role: "user", content: prompt },
        ],
      }),
    })

    if (!res.ok) {
      return parseScriptHeuristically(scriptText)
    }

    const data = await res.json()
    const content = data.choices?.[0]?.message?.content ?? "{}"
    const parsed = JSON.parse(content)

    const world = getActiveWorld()
    if (parsed.slugline) world.slugline = parsed.slugline
    if (parsed.title) world.title = parsed.title
    if (parsed.atmosphere) world.atmosphere = parsed.atmosphere
    if (parsed.hazard) world.hazard = parsed.hazard
    if (parsed.urgency) world.urgency = parsed.urgency

    const detectedNames: string[] = []

    if (Array.isArray(parsed.characters) && parsed.characters.length > 0) {
      const updatedChars: Record<string, Character> = {}

      for (const c of parsed.characters) {
        const name = String(c.name || "UNNAMED").toUpperCase().trim()
        const id = name.toLowerCase().replace(/[^a-z0-9]/g, "")
        detectedNames.push(name)

        updatedChars[id] = {
          id,
          name,
          role: String(c.role || "Character"),
          voice: String(c.voice || "Natural"),
          secret: String(c.secret || "Unspoken motive"),
          traits: ["complex"],
          emotions: {
            primary: String(c.primaryEmotion || "intense"),
            intensity: typeof c.intensity === "number" ? Math.max(0, Math.min(1, c.intensity)) : 0.8,
            agenda: String(c.agenda || "Advance their interest"),
          },
        }
      }

      world.characters = updatedChars
    }

    // Index into RAG memory
    const paragraphs = scriptText.split(/\n\s*\n/)
    for (const p of paragraphs) {
      const clean = p.trim()
      if (clean.length > 20) {
        ragMemory.addSceneBeat(clean, detectedNames)
      }
    }

    setActiveWorld(world)

    return {
      world,
      detectedCharacters: detectedNames,
      slugline: parsed.slugline,
      summary: `AI analyzed and adopted script with ${detectedNames.length} characters (${detectedNames.join(", ")}).`,
    }
  } catch (err) {
    console.warn("AI adoption fallback to heuristic:", err)
    return parseScriptHeuristically(scriptText)
  }
}

