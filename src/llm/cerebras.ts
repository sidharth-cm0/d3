// Multi-Provider LLM Engine: Gemini 3.5 Flash (Default) + Groq (Fallback)

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
const GEMINI_PRIMARY_MODEL = "gemini-3.5-flash-lite"
const GEMINI_FALLBACK_MODEL = "gemini-3.8-flash"

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
const GROQ_PRIMARY_MODEL = "openai/gpt-oss-20b"
const GROQ_FALLBACK_MODEL = "openai/gpt-oss-20b"

export const DEFAULT_GEMINI_KEY =
  (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() || ""

export const DEFAULT_GROQ_KEY =
  (import.meta.env.VITE_GROQ_API_KEY as string | undefined)?.trim() || ""

export const GEMINI_KEY_STORAGE = "gemini-api-key"
export const GROQ_KEY_STORAGE = "groq-api-key"
export const KEY_STORAGE = GEMINI_KEY_STORAGE

export const isValidGeminiKey = (k?: string) => Boolean(k && k.trim().length >= 10)
export const storedGeminiKey = () => {
  const k = localStorage.getItem(GEMINI_KEY_STORAGE)?.trim() || DEFAULT_GEMINI_KEY
  return isValidGeminiKey(k) ? k : ""
}
export const storedGroqKey = () => localStorage.getItem(GROQ_KEY_STORAGE)?.trim() || DEFAULT_GROQ_KEY
export const storedApiKey = () => storedGeminiKey() || storedGroqKey()

let groqCooldownUntil = 0
export const isGroqCoolingDown = () => Date.now() < groqCooldownUntil

export type CompletionRequest = {
  apiKey?: string
  system: string
  user: string
  temperature: number
  maxCompletionTokens: number
  signal: AbortSignal
}

export async function* streamCompletion({
  apiKey,
  system,
  user,
  temperature,
  maxCompletionTokens,
  signal,
}: CompletionRequest) {
  const geminiKey = apiKey && isValidGeminiKey(apiKey) ? apiKey : storedGeminiKey()
  const groqKey = storedGroqKey()

  let response: Response | null = null
  let activeProvider: "gemini" | "groq" = geminiKey ? "gemini" : "groq"

  // 1. Try Gemini (Default Provider)
  if (geminiKey) {
    const modelsToTry = [GEMINI_PRIMARY_MODEL, GEMINI_FALLBACK_MODEL, "gemini-flash-latest"]
    for (const model of modelsToTry) {
      if (signal.aborted) return
      try {
        response = await fetch(GEMINI_API_URL, {
          method: "POST",
          signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${geminiKey}`,
          },
          body: JSON.stringify({
            model,
            stream: true,
            temperature,
            max_tokens: Math.min(maxCompletionTokens, 350),
            messages: [
              { role: "system", content: system },
              { role: "user", content: user },
            ],
          }),
        })

        if (response.ok) {
          activeProvider = "gemini"
          break
        } else {
          console.warn(`Gemini model ${model} returned HTTP ${response.status}. Trying fallback...`)
          response = null
        }
      } catch (err: any) {
        if (signal.aborted) return
        console.warn(`Gemini model ${model} stream error:`, err?.message || err)
        response = null
      }
    }
  }

  // 2. Try Groq (Ultra-Fast 0ms Engine with TPM Protection)
  if (!response && groqKey) {
    activeProvider = "groq"

    // Check if we are in cooldown from a recent 429
    if (Date.now() < groqCooldownUntil) {
      const waitMs = Math.max(100, groqCooldownUntil - Date.now())
      console.warn(`Groq rate limit cooldown active. Waiting ${waitMs}ms before sending request...`)
      await new Promise((r) => setTimeout(r, waitMs))
      if (signal.aborted) return
    }

    const cappedTokens = Math.min(maxCompletionTokens, 350)
    let model = GROQ_PRIMARY_MODEL

    try {
      response = await fetch(GROQ_API_URL, {
        method: "POST",
        signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model,
          stream: true,
          temperature,
          max_completion_tokens: cappedTokens,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
      })

      // Automatic intelligent backoff if 429 occurs
      if (response.status === 429) {
        const errText = await response.text()
        console.warn("Groq 429 rate limit received:", errText)
        
        // Parse "Please try again in X.Xs"
        const match = errText.match(/try again in ([\d.]+)s/i)
        const waitSec = match ? Math.min(parseFloat(match[1]) + 0.5, 5) : 2.5
        groqCooldownUntil = Date.now() + Math.ceil(waitSec * 1000)

        console.warn(`Backing off for ${waitSec}s, then retrying with 200 tokens...`)
        await new Promise((r) => setTimeout(r, Math.ceil(waitSec * 1000)))
        if (signal.aborted) return

        response = await fetch(GROQ_API_URL, {
          method: "POST",
          signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model: GROQ_FALLBACK_MODEL,
            stream: true,
            temperature,
            max_completion_tokens: 200,
            messages: [
              { role: "system", content: system },
              { role: "user", content: user },
            ],
          }),
        })
      }
    } catch (err: any) {
      if (signal.aborted) return
      console.error("Groq fallback error:", err?.message || err)
      throw err
    }
  }

  if (!response || !response.ok) {
    const status = response ? response.status : "No Provider"
    const text = response ? await response.text() : "No response from Gemini or Groq"
    throw new Error(`LLM Error (${activeProvider}): ${status} ${text}`)
  }

  if (!response.body) throw new Error("no response body")

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ""

  while (true) {
    const { done, value } = await reader.read()
    if (done) return
    buffer += value

    const events = buffer.split("\n")
    buffer = events.pop() ?? ""

    for (const line of events) {
      const data = line.startsWith("data:") ? line.slice(5).trim() : ""
      if (!data || data === "[DONE]") continue
      try {
        const parsed = JSON.parse(data)
        const content = parsed.choices?.[0]?.delta?.content
        if (content) yield content as string
      } catch {
        // skip malformed/partial chunks
      }
    }
  }
}
