import OpenAI from 'openai'

// lazy init — only creates the client if this module is actually used
let openai: OpenAI | null = null

function getOpenAIClient(): OpenAI {
  if (!openai) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set')
    }
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return openai
}

export interface ExtractionInput {
  subject?: string
  body: string
  snippet?: string
  from?: string
  platform: 'gmail' | 'canvas' | 'slack' | 'outlook' | 'notion' | 'discord'
}

export interface ExtractionResult {
  isTask: boolean // false = this message doesn't contain a task, skip it
  title: string
  deadline: Date | null
  estimatedMinutes: number | null
  priority: 'low' | 'medium' | 'high'
  sourceSnippet: string
  confidence: number // 0-1
}

// The system prompt is the heart of the extraction pipeline.
// Tuned to be strict — we'd rather miss a task than create a false positive.
const SYSTEM_PROMPT = `You are a task extraction assistant for a productivity app.
Your job is to determine if a message contains an actionable task that requires the recipient to DO something by a specific deadline.

Rules:
- Only extract tasks that have a clear action the recipient must take
- Must have an explicit or strongly implied deadline
- Newsletters, FYIs, and general announcements are NOT tasks
- Meeting invites ARE tasks if they require attendance or preparation
- "Reply to X" tasks have low confidence unless the reply has a deadline

Respond ONLY with a JSON object in this exact format:
{
  "isTask": boolean,
  "title": "brief action-oriented task title (max 80 chars)",
  "deadline": "ISO 8601 datetime string, or null if unclear",
  "estimatedMinutes": number or null,
  "priority": "low" | "medium" | "high",
  "sourceSnippet": "the most relevant 1-2 sentence excerpt from the message",
  "confidence": number between 0 and 1
}

Confidence guidelines:
- 0.9-1.0: explicit deadline, clear action, unambiguous
- 0.7-0.9: likely task but deadline is inferred
- 0.5-0.7: possible task, deadline unclear or action vague
- below 0.5: probably not a task, set isTask to false`

export async function extractTaskFromMessage(
  input: ExtractionInput
): Promise<ExtractionResult> {
  const client = getOpenAIClient()

  const messageContent = [
    input.subject ? `Subject: ${input.subject}` : null,
    input.from ? `From: ${input.from}` : null,
    `Platform: ${input.platform}`,
    `---`,
    input.body,
  ]
    .filter(Boolean)
    .join('\n')

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini', // gpt-4o-mini is cheaper and fast enough for extraction
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: messageContent },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1, // low temp = more consistent extractions
      max_tokens: 300,
    })

    const raw = response.choices[0]?.message?.content
    if (!raw) throw new Error('OpenAI returned empty response')

    const parsed = JSON.parse(raw) as ExtractionResult

    // parse the deadline string into a Date object
    if (parsed.deadline && typeof parsed.deadline === 'string') {
      const date = new Date(parsed.deadline)
      parsed.deadline = isNaN(date.getTime()) ? null : date
    }

    return parsed
  } catch (err) {
    // if OpenAI fails, fall back to the regex heuristics
    console.error('OpenAI extraction failed, falling back to heuristics:', err)
    return fallbackExtraction(input)
  }
}

// Regex-based fallback for when OpenAI is unavailable.
// Ported from the original server/services/extraction.js.
// Not as good but better than crashing.
function fallbackExtraction(input: ExtractionInput): ExtractionResult {
  const fullText = `${input.subject ?? ''} ${input.snippet ?? ''} ${input.body}`.toLowerCase()

  const title = input.subject?.trim() || input.body.split('.')[0].trim() || 'Untitled Task'
  let deadline: Date | null = null
  let confidence = 0.5

  const datePatterns = [
    /due\s+(?:by|before|on)\s+(\w+\s+\d{1,2},?\s+\d{4})/i,
    /deadline[:\s]+(\d{4}-\d{2}-\d{2})/i,
    /due\s+(\w+\s+\d{1,2},?\s+\d{4})/i,
  ]

  for (const pattern of datePatterns) {
    const match = fullText.match(pattern)
    if (match) {
      const parsed = new Date(match[1])
      if (!isNaN(parsed.getTime())) {
        deadline = parsed
        confidence = 0.7
        break
      }
    }
  }

  // bump confidence a bit if the message has deadline keywords
  if (!deadline && (fullText.includes('due') || fullText.includes('deadline'))) {
    confidence = 0.55
  }

  const isTask = confidence >= 0.5
  const priority: 'low' | 'medium' | 'high' = confidence >= 0.8 ? 'high' : confidence >= 0.6 ? 'medium' : 'low'

  return {
    isTask,
    title: title.slice(0, 80),
    deadline,
    estimatedMinutes: null,
    priority,
    sourceSnippet: input.snippet || input.body.slice(0, 200),
    confidence,
  }
}

// TODO: implement the LLM-as-judge validator mentioned in the spec
//       the idea is to run a second cheaper prompt that confirms/rejects
//       the first extraction — reduces false positives significantly
export async function validateExtraction(
  original: ExtractionInput,
  extracted: ExtractionResult
): Promise<{ isValid: boolean; adjustedConfidence: number }> {
  // placeholder — just returns the original confidence for now
  return {
    isValid: extracted.isTask,
    adjustedConfidence: extracted.confidence,
  }
}
