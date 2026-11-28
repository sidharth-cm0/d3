import { storedApiKey, streamCompletion } from "../llm/cerebras.ts"
import type { Steering, TextSource } from "../text/text-stream.ts"
import { countWords } from "../text/words.ts"
import { SCREENPLAY_OPENINGS } from "./openings.ts"
import { ragMemory } from "./rag-memory.ts"
import {
  buildSteeredScriptUserMessage,
  createScreenplaySystemPrompt,
  SCREENPLAY_REQUEST,
} from "./scribe-prompt.ts"
import { getActiveWorld } from "./world.ts"

const MAX_ECHO_WORDS = 6

export const liveScreenplaySource: TextSource = {
  expand: expandToScreenplayStart,
  complete: completeScreenplay,
}

function expandToScreenplayStart(text: string): string {
  const words = text.match(/\S+/g) ?? []
  if (words.length === 0) {
    return SCREENPLAY_OPENINGS[0]
  }

  const candidate = SCREENPLAY_OPENINGS.find((opening) => {
    const openingWords = opening.split(/\s+/)
    return openingWords.length >= words.length && words.every((w, i) => w === openingWords[i])
  })

  return candidate ?? text
}

async function* completeScreenplay(prefix: string, steering: Steering, signal: AbortSignal) {
  const apiKey = storedApiKey()
  if (!apiKey) throw new Error("Configure your Gemini API key in .env or settings")

  const world = getActiveWorld()
  const systemPrompt = createScreenplaySystemPrompt(world)
  const userMessage = buildSteeredScriptUserMessage(prefix, steering, world)

  let head: string | undefined = ""
  let accumulatedChunk = ""

  for await (const delta of streamCompletion({
    apiKey,
    system: systemPrompt,
    user: userMessage,
    temperature: SCREENPLAY_REQUEST.temperature,
    maxCompletionTokens: SCREENPLAY_REQUEST.maxCompletionTokens,
    signal,
  })) {
    accumulatedChunk += delta

    if (head === undefined) {
      yield delta
      continue
    }

    head += delta
    if (countWords(head) <= MAX_ECHO_WORDS) continue

    yield ` ${withoutEcho(prefix, head)}`
    head = undefined
  }

  const rest = head && withoutEcho(prefix, head)
  if (rest) yield ` ${rest}`

  // Record completed beat to RAG memory for future callbacks
  if (accumulatedChunk.trim()) {
    ragMemory.addSceneBeat(accumulatedChunk.trim(), ["MARA", "KAEL", "ORION"])
  }
}

function withoutEcho(prefix: string, head: string): string {
  const start = head.trimStart()
  const tail = (prefix.match(/\S+/g) ?? []).slice(-MAX_ECHO_WORDS).map(bareWord)
  const words = [...start.matchAll(/\S+/g)]

  for (let count = Math.min(tail.length, words.length); count > 0; count--) {
    const isEcho = tail.slice(-count).every((word, i) => word !== "" && word === bareWord(words[i][0]))
    if (isEcho) return start.slice(words[count - 1].index + words[count - 1][0].length).trimStart()
  }

  return start
}

function bareWord(word: string) {
  return word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")
}

