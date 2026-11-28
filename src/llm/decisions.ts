import {
  DEFAULT_GEMINI_KEY,
  DEFAULT_GROQ_KEY,
  GEMINI_KEY_STORAGE,
  isGroqCoolingDown,
  isValidGeminiKey,
  storedGeminiKey,
  storedGroqKey,
} from "./cerebras.ts"

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
const GEMINI_MODEL = "gemini-3.5-flash-lite"
const GEMINI_FALLBACK_MODEL = "gemini-3.8-flash"

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
const GROQ_MODEL = "openai/gpt-oss-20b"

export const KEY_STORAGE = GEMINI_KEY_STORAGE
export { storedGeminiKey }

export type Resolution = "low" | "medium" | "high" | "ultra_high"

export type ContentBlock =
  | { type: "text"; text: string }
  | { type: "image"; data: string; mime_type: string; resolution?: Resolution }
  | { type: "audio"; data: string; mime_type: string }
  | { type: "video"; data: string; mime_type: string; resolution?: Exclude<Resolution, "ultra_high"> }

export type Question =
  | { type: "noul"; instructions: string; criteria?: { true_description?: string; false_description?: string } }
  | { type: "choice"; instructions: string; criteria: Record<string, string> }
  | { type: "score"; instructions: string; criteria: string[] }

export type Answer =
  | { type: "noul"; noul: number; confidence: number }
  | { type: "choice"; choice: string; probabilities: Record<string, number>; confidence: number }
  | { type: "score"; score: number; probabilities: Record<string, number>; legend: Record<string, string>; confidence: number }

export type DecisionResponse = {
  answers: Record<string, Answer>
  usage: {
    total_input_tokens: number
    input_tokens_by_modality: { modality: string; tokens: number }[]
    total_output_tokens: number
    total_tokens: number
  }
}

export type DecisionRequest = {
  model: string
  input: string | ContentBlock[]
  questions: Record<string, Question>
}

export async function createDecisions(apiKey: string, request: DecisionRequest, signal: AbortSignal): Promise<DecisionResponse> {
  const geminiToken = apiKey || storedGeminiKey() || DEFAULT_GEMINI_KEY
  const groqToken = storedGroqKey() || DEFAULT_GROQ_KEY

  const defaultAnswers: Record<string, Answer> = {}
  for (const [key, q] of Object.entries(request.questions)) {
    if (q.type === "score") defaultAnswers[key] = { type: "score", score: 1, probabilities: {}, legend: {}, confidence: 0.5 }
    else if (q.type === "noul") defaultAnswers[key] = { type: "noul", noul: 0.5, confidence: 0.5 }
    else defaultAnswers[key] = { type: "choice", choice: Object.keys(q.criteria)[0] ?? "", probabilities: {}, confidence: 0.5 }
  }

  const inputText = typeof request.input === "string"
    ? request.input
    : Array.isArray(request.input)
    ? request.input.map((b) => (b.type === "text" ? b.text : "")).join("\n")
    : JSON.stringify(request.input)

  const questionsDescription = Object.entries(request.questions)
    .map(([key, q]) => {
      if (q.type === "score") {
        return `Question "${key}": ${q.instructions}\nCriteria levels (choose index 0 to ${q.criteria.length - 1}):\n${q.criteria.map((c, i) => `  ${i}: ${c}`).join("\n")}`
      }
      if (q.type === "noul") {
        return `Question "${key}": ${q.instructions}\nCriteria:\n  True: ${q.criteria?.true_description ?? "Yes"}\n  False: ${q.criteria?.false_description ?? "No"}`
      }
      return `Question "${key}": ${q.instructions}\nChoices: ${JSON.stringify(q.criteria)}`
    })
    .join("\n\n")

  const system = `You are a precise narrative decision evaluator. Analyze the input and answer each question.
You MUST respond with a JSON object containing an "answers" object where each key matches the question key:
- For "score" questions: { "type": "score", "score": <number index between 0 and max level> }
- For "noul" questions: { "type": "noul", "noul": <1 for true, 0 for false>, "confidence": 0.9 }
- For "choice" questions: { "type": "choice", "choice": "<choice key>" }`

  // If Groq is cooling down from a recent 429, don't spam the network; return instant default answers
  if (isGroqCoolingDown()) {
    return {
      answers: defaultAnswers,
      usage: { total_input_tokens: 0, input_tokens_by_modality: [], total_output_tokens: 0, total_tokens: 0 },
    }
  }

  // Trim input text to recent 120 words to strictly conserve token budget
  const trimmedInput = inputText.trim().split(/\s+/).slice(-120).join(" ")

  const user = `INPUT:\n${trimmedInput}\n\nQUESTIONS:\n${questionsDescription}`

  // 1. Try Gemini first (Default)
  let response: Response | null = null
  if (geminiToken && isValidGeminiKey(geminiToken)) {
    const models = [GEMINI_MODEL, GEMINI_FALLBACK_MODEL, "gemini-flash-latest"]
    for (const model of models) {
      if (signal.aborted) break
      try {
        response = await fetch(GEMINI_API_URL, {
          method: "POST",
          signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${geminiToken}`,
          },
          body: JSON.stringify({
            model,
            response_format: { type: "json_object" },
            temperature: 0.1,
            max_tokens: 150,
            messages: [
              { role: "system", content: system },
              { role: "user", content: user },
            ],
          }),
        })

        if (response.ok) {
          break
        } else {
          response = null
        }
      } catch {
        response = null
      }
    }
  }

  // 2. Fallback to Groq
  if (!response && groqToken && !isGroqCoolingDown()) {
    try {
      response = await fetch(GROQ_API_URL, {
        method: "POST",
        signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqToken}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          response_format: { type: "json_object" },
          temperature: 0.1,
          max_completion_tokens: 150,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
      })
    } catch {
      response = null
    }
  }

  if (!response || !response.ok) {
    return {
      answers: defaultAnswers,
      usage: { total_input_tokens: 0, input_tokens_by_modality: [], total_output_tokens: 0, total_tokens: 0 },
    }
  }

  try {
    const data = await response.json()
    const content = data.choices?.[0]?.message?.content ?? "{}"
    const cleanJson = content.replace(/```json/g, "").replace(/```/g, "").trim()
    const parsed = JSON.parse(cleanJson)

    const answers: Record<string, Answer> = {}

    for (const [key, q] of Object.entries(request.questions)) {
      const ans = parsed.answers?.[key] ?? parsed[key]
      if (!ans) {
        answers[key] = defaultAnswers[key]
        continue
      }

      if (q.type === "score") {
        const rawScore = typeof ans.score === "number" ? ans.score : Number(ans) || 0
        const clampedScore = Math.max(0, Math.min(q.criteria.length - 1, Math.round(rawScore)))
        const probs: Record<string, number> = {}
        q.criteria.forEach((_, i) => {
          probs[String(i)] = i === clampedScore ? 0.8 : 0.2 / (q.criteria.length - 1)
        })
        answers[key] = {
          type: "score",
          score: clampedScore,
          probabilities: probs,
          legend: Object.fromEntries(q.criteria.map((c, i) => [String(i), c])),
          confidence: 0.85,
        }
      } else if (q.type === "noul") {
        const isTrue = ans.noul === 1 || ans === true || ans.noul === true
        answers[key] = {
          type: "noul",
          noul: isTrue ? 1 : 0,
          confidence: ans.confidence ?? 0.85,
        }
      } else {
        const choice = ans.choice ?? ans
        answers[key] = {
          type: "choice",
          choice: String(choice),
          probabilities: { [String(choice)]: 1.0 },
          confidence: 0.85,
        }
      }
    }

    return {
      answers,
      usage: {
        total_input_tokens: data.usage?.prompt_tokens ?? 0,
        input_tokens_by_modality: [],
        total_output_tokens: data.usage?.completion_tokens ?? 0,
        total_tokens: data.usage?.total_tokens ?? 0,
      },
    }
  } catch (err) {
    console.warn("Failed to parse decisions response:", err)
    return {
      answers: defaultAnswers,
      usage: { total_input_tokens: 0, input_tokens_by_modality: [], total_output_tokens: 0, total_tokens: 0 },
    }
  }
}
