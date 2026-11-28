import { isGroqCoolingDown, storedApiKey, streamCompletion } from "../llm/cerebras.ts"
import type { AttentionBox, AttentionSource } from "../text/attention.ts"
import { wordSpans } from "../text/segments.ts"

const MAX_BOXES = 3

const SYSTEM_PROMPT = `
You are a screenplay narrative intelligence engine.
The user message is a scene from a dramatic screenplay, cut off where the writer is currently steering.
Identify 1 to 3 pivotal dramatic phrases (character lies, threats, ultimatums, hazards, or unaddressed secrets) in the existing script that the very next line of dialogue or action MUST build upon or react to.

- Pick 1 to 3 phrases: exact unbroken spans of 2 to 7 consecutive words from the script.
- In every phrase, wrap the single most critical dramatic word in [brackets].
- Output one phrase per line and nothing else.

EXAMPLE
Script: MARA: Tell me that was the secondary manifold clearing. KAEL: Pressure in Sector Four is zero. It blew.
Assistant:
secondary [manifold] clearing
Sector Four is [zero]
It [blew]
`.trim()

export const liveScreenplayAttention: AttentionSource = async function* (text, signal) {
  const apiKey = storedApiKey()
  if (!apiKey) return

  // Rate limit protection: skip LLM attention during Groq cooldown
  if (isGroqCoolingDown()) return

  const textWords = wordsOf(text)
  const recentSlice = textWords.slice(-150).join(" ")
  const yielded = new Set<number>()

  try {
    const deltas = streamCompletion({
      apiKey,
      system: SYSTEM_PROMPT,
      user: recentSlice,
      temperature: 0.2,
      maxCompletionTokens: 80,
      signal,
    })

    for await (const line of linesOf(deltas)) {
      const box = boxFromLine(line, textWords)
      if (!box || yielded.has(box.keyword)) continue
      yielded.add(box.keyword)
      yield box
      if (yielded.size >= MAX_BOXES) return
    }
  } catch {
    // Graceful silent fallback on 429 rate limit
    return
  }
}

async function* linesOf(deltas: AsyncIterable<string>) {
  let buffer = ""
  for await (const delta of deltas) {
    const lines = (buffer + delta).split("\n")
    buffer = lines.pop()!
    yield* lines
  }
  yield buffer
}

function boxFromLine(line: string, textWords: string[]): AttentionBox | undefined {
  const open = line.indexOf("[")
  const close = line.indexOf("]", open)
  const hasBrackets = open !== -1 && close !== -1
  const phrase = wordsOf(line.replace(/[[\]]/g, ""))
  if (!phrase.length) return

  const keywordWords = hasBrackets ? wordsOf(line.slice(open + 1, close)) : []
  const offset = hasBrackets ? wordsOf(line.slice(0, open)).length : phrase.length - 1
  const keyword = hasBrackets ? keywordWords[0] : phrase[offset]

  const at = lastIndexOfSequence(textWords, phrase)
  if (at !== -1 && offset < phrase.length) return { keyword: at + offset, before: offset, after: phrase.length - 1 - offset }

  const keywordAt = hasBrackets && keyword ? textWords.lastIndexOf(keyword) : -1
  if (keywordAt !== -1) return { keyword: keywordAt, before: 0, after: 0 }
}

function lastIndexOfSequence(haystack: string[], needle: string[]) {
  for (let at = haystack.length - needle.length; at >= 0; at--) {
    if (needle.every((word, i) => haystack[at + i] === word)) return at
  }
  return -1
}

function wordsOf(text: string) {
  const normalized = text.replaceAll("’", "'")
  return wordSpans(normalized).map(({ start, end }) => normalized.slice(start, end).toLowerCase())
}

