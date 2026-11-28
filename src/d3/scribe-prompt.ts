import { strengthLevelOf, valueOf, type Control } from "../text/dimension.ts"
import type { Steering } from "../text/text-stream.ts"
import { ragMemory } from "./rag-memory.ts"
import { DEFAULT_SCREENPLAY_WORLD, type WorldState } from "./world.ts"

export const SCREENPLAY_MAX_WORDS = 350

export function createScreenplaySystemPrompt(world: WorldState = DEFAULT_SCREENPLAY_WORLD): string {
  const charactersDesc = Object.values(world.characters)
    .map(
      (c) =>
        `- ${c.name} (${c.role}): Voice: ${c.voice}. State: ${c.emotions.primary} (intensity ${c.emotions.intensity}). Current Agenda: "${c.emotions.agenda}". Secret: ${c.secret}`,
    )
    .join("\n")

  return `You are THE SCRIBE, an elite Hollywood screenwriter and dramatic engine.
You write strictly in standard professional screenplay format (Master Scene format).

SETTING & WORLD STATE:
Scene: ${world.slugline}
Atmosphere: ${world.atmosphere}
Physical Hazard: ${world.hazard}
Crisis Urgency: ${world.urgency}

CHARACTERS IN SCENE:
${charactersDesc}

SCREENPLAY FORMATTING RULES:
1. Output ONLY authentic screenplay elements:
   - Action lines (concise, visceral, present tense).
   - Character cues in ALL CAPS (e.g. MARA, KAEL, ORION).
   - Occasional parentheticals in parentheses on their own line (e.g. (beat), (whispering), (coldly)).
   - Dialogue indented below character cue.
2. CONTINUATION CONTINUITY:
   - The user message gives the SCRIPT SO FAR, which may end mid-sentence or mid-dialogue.
   - Your very first word directly continues from where the script cut off.
   - NEVER repeat, echo, or restart the last line.
3. KEY PHRASES & ATTENTION LOCKS:
   - If KEY PHRASES are listed, the very next lines MUST directly confront or build upon them, especially the [bracketed] words.
4. FUTURE STEERING VECTORS (CONTROLS):
   - "tension": at explosive/high, escalate the conflict immediately (screaming, physical grabs, weapons, accusations). At simmering/low, keep hostility buried under venomous restraint.
   - "mode": "snappy dialogue" favors sharp, rhythmic verbal exchanges; "tense action" emphasizes physical blocking, console manipulation, and environmental peril; "visual subtext" emphasizes loaded glances and unspoken tension.
   - "focus": makes that specific character take initiative, challenge the others, or deliver the key line.
   - "subtext": at raw/direct, characters spit out brutal truths; at guarded/deceptive, they lie, deflect, and use double meanings.
   - "pacing": urgent crisis cuts dialogue short with overlapping interruptions; slow burn lets silence and dread breathe.
5. Plain text only. No markdown bolding, no HTML tags, no preamble, no meta-commentary.
6. Write 80 to 250 words per chunk. Stop on a complete screenplay beat or line.`
}

export function buildSteeredScriptUserMessage(
  prefix: string,
  { leads, controls }: Steering,
  _world: WorldState = DEFAULT_SCREENPLAY_WORLD,
): string {
  const blocks: [string, string[]][] = []

  // 1. Attention Leads / Locks
  if (leads.length > 0) {
    blocks.push([
      "KEY PHRASES (ATTENTION LOCKS)",
      leads.map(({ before, keyword, after }) => `${before}[${keyword}]${after}`),
    ])

    // 2. On-Demand RAG Retrieval for the locked phrases
    const query = leads.map((l) => `${l.before} ${l.keyword} ${l.after}`).join(" ")
    const retrieved = ragMemory.retrieve(query, undefined, 2)
    if (retrieved.length > 0) {
      blocks.push([
        "RELEVANT BACKSTORY & LORE (RETRIEVED VIA RAG MEMORY)",
        retrieved.map((r) => `[${r.title}]: ${r.content}`),
      ])
    }
  }

  // 3. Controls / Future Vectors
  if (controls.length > 0) {
    blocks.push(["FUTURE STEERING CONTROLS", controls.map(controlLine)])
  }

  // 4. Script So Far (Capped to recent scene context to protect TPM token budget)
  const words = prefix.trim().split(/\s+/)
  const recentPrefix = words.length > 300 ? "... " + words.slice(-300).join(" ") : prefix
  blocks.push(["SCRIPT SO FAR", [recentPrefix]])

  return blocks
    .filter(([, lines]) => lines.length)
    .map(([header, lines]) => `${header}\n${lines.join("\n")}`)
    .join("\n\n")
}

function controlLine({ dimension, position, strength }: Control) {
  const options = dimension.kind === "choice" ? ` (options: ${dimension.options.join(", ")})` : ""
  return `${dimension.name}: ${valueOf({ dimension, position })}${options} (${strengthLevelOf(strength)})`
}

export const SCREENPLAY_REQUEST = {
  system: createScreenplaySystemPrompt(DEFAULT_SCREENPLAY_WORLD),
  temperature: 0.85,
  maxCompletionTokens: 350,
}
