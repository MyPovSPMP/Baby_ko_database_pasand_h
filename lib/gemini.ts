import { ApiError, GoogleGenAI } from "@google/genai";
import type {
  Content,
  ContentListUnion,
  GenerateContentConfig,
  GenerateContentResponse,
} from "@google/genai";
import type { AnalysisResult, ChatMessage } from "@/components/studylens/types";

const REQUEST_TIMEOUT_MS = 60_000;
// Retries on 429/503/timeout before giving up on a given model: 1s, 2s, 4s.
const RETRY_DELAYS_MS = [1_000, 2_000, 4_000];

export class GeminiError extends Error {
  kind: "busy" | "parse" | "config" | "unknown";

  constructor(kind: GeminiError["kind"], message: string) {
    super(message);
    this.kind = kind;
    this.name = "GeminiError";
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 429 (rate limited), 503 (overloaded/unavailable), and our own request timeout are all symptoms
// of the model being overloaded right now, so all three are worth retrying. Anything else
// (bad request, auth, parse failure) will not fix itself on retry.
function isRetryableError(err: unknown): boolean {
  if (err instanceof Error && err.name === "AbortError") {
    return true;
  }
  if (err instanceof ApiError) {
    return err.status === 429 || err.status === 503;
  }
  const message = err instanceof Error ? err.message : String(err);
  return /\b429\b|\b503\b|UNAVAILABLE|rate.?limit/i.test(message);
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError("config", "GEMINI_API_KEY is not set on the server.");
  }
  return new GoogleGenAI({ apiKey });
}

// Tries GEMINI_MODEL first, then GEMINI_FALLBACK_MODEL (if set and different) on failure.
// No hardcoded model name: GEMINI_MODEL must be set in the environment.
function getModelCandidates(): string[] {
  const primary = process.env.GEMINI_MODEL;
  if (!primary) {
    throw new GeminiError("config", "GEMINI_MODEL is not set on the server.");
  }
  const fallback = process.env.GEMINI_FALLBACK_MODEL;
  return fallback && fallback !== primary ? [primary, fallback] : [primary];
}

async function generateContentAttempt(
  client: GoogleGenAI,
  model: string,
  contents: ContentListUnion,
  config: Omit<GenerateContentConfig, "abortSignal">
): Promise<GenerateContentResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await client.models.generateContent({
      model,
      contents,
      config: { ...config, abortSignal: controller.signal },
    });
  } finally {
    clearTimeout(timeout);
  }
}

// Retries a single model up to RETRY_DELAYS_MS.length times (with backoff) on 429/503 only.
async function generateContentWithRetry(
  client: GoogleGenAI,
  model: string,
  contents: ContentListUnion,
  config: Omit<GenerateContentConfig, "abortSignal">
): Promise<GenerateContentResponse> {
  const totalAttempts = RETRY_DELAYS_MS.length + 1;
  for (let attempt = 1; attempt <= totalAttempts; attempt++) {
    try {
      const response = await generateContentAttempt(client, model, contents, config);
      console.log(`[gemini] model "${model}" succeeded on attempt ${attempt}`);
      return response;
    } catch (err) {
      const isLastAttempt = attempt === totalAttempts;
      if (!isRetryableError(err) || isLastAttempt) {
        console.error(
          `[gemini] model "${model}" failed on attempt ${attempt}:`,
          err instanceof Error ? err.message : err
        );
        throw err;
      }
      const delay = RETRY_DELAYS_MS[attempt - 1];
      console.log(
        `[gemini] model "${model}" busy on attempt ${attempt}, retrying in ${delay}ms`
      );
      await sleep(delay);
    }
  }
  // Unreachable: the loop always returns or throws.
  throw new Error("generateContentWithRetry exhausted without resolving.");
}

// Tries each model candidate in order (each with its own retry sequence),
// only throwing once every candidate has failed.
async function generateWithFallback(
  client: GoogleGenAI,
  contents: ContentListUnion,
  config: Omit<GenerateContentConfig, "abortSignal">
): Promise<GenerateContentResponse> {
  let lastError: unknown;
  for (const model of getModelCandidates()) {
    try {
      return await generateContentWithRetry(client, model, contents, config);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

function classifyError(err: unknown): GeminiError {
  if (err instanceof GeminiError) return err;
  if (isRetryableError(err)) {
    return new GeminiError(
      "busy",
      "The AI is busy right now, retrying usually works in a minute."
    );
  }
  // Never surface the raw error (which may include verbose API/JSON detail) to the client.
  return new GeminiError("unknown", "Something went wrong talking to the AI. Please try again.");
}

const ANALYZE_SYSTEM_INSTRUCTION = `You are a careful, friendly teacher. Transcribe the page exactly as written, without fixing mistakes. Detect the subject. Check the content for errors (wrong steps, formulas, facts, spelling or grammar). If the page contains questions or problems, solve them step by step. If handwriting is unclear, say so in 'notes' instead of guessing. Use LaTeX for math. Never use em dashes or en dashes. Use commas, periods or colons instead. Return ONLY JSON.`;

const ANALYZE_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    subject: { type: "string" },
    transcription: { type: "string" },
    summary: { type: "string" },
    errors: {
      type: "array",
      items: {
        type: "object",
        properties: {
          location: { type: "string" },
          issue: { type: "string" },
          correction: { type: "string" },
        },
        required: ["location", "issue", "correction"],
      },
    },
    solutions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          steps: { type: "array", items: { type: "string" } },
          answer: { type: "string" },
        },
        required: ["question", "steps", "answer"],
      },
    },
    notes: { type: "string" },
  },
  required: ["subject", "transcription", "summary", "errors", "solutions", "notes"],
};

// The system instruction tells the model not to use em/en dashes, but models don't always
// comply, so this is a backstop before any AI text reaches the UI.
function stripDashes(text: string): string {
  return text.replace(/\s*[—]\s*/g, ", ").replace(/[–]/g, "-");
}

function sanitizeAnalysisResult(result: AnalysisResult): AnalysisResult {
  return {
    subject: stripDashes(result.subject),
    transcription: stripDashes(result.transcription),
    summary: stripDashes(result.summary),
    errors: result.errors.map((e) => ({
      location: stripDashes(e.location),
      issue: stripDashes(e.issue),
      correction: stripDashes(e.correction),
    })),
    solutions: result.solutions.map((s) => ({
      question: stripDashes(s.question),
      steps: s.steps.map(stripDashes),
      answer: stripDashes(s.answer),
    })),
    notes: stripDashes(result.notes),
  };
}

function parseAnalysisResult(text: string): AnalysisResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new GeminiError("parse", "The AI's response wasn't valid JSON.");
  }
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("subject" in parsed) ||
    !("transcription" in parsed)
  ) {
    throw new GeminiError("parse", "The AI's response was missing expected fields.");
  }
  const p = parsed as Partial<AnalysisResult>;
  return {
    subject: p.subject ?? "Unknown",
    transcription: p.transcription ?? "",
    summary: p.summary ?? "",
    errors: Array.isArray(p.errors) ? p.errors : [],
    solutions: Array.isArray(p.solutions) ? p.solutions : [],
    notes: p.notes ?? "",
  };
}

export async function analyzeImage(
  base64Data: string,
  mimeType: string
): Promise<AnalysisResult> {
  const client = getClient();
  const contents: Content[] = [
    {
      role: "user",
      parts: [
        { inlineData: { mimeType, data: base64Data } },
        { text: "Analyze this notebook/textbook page." },
      ],
    },
  ];

  try {
    const response = await generateWithFallback(client, contents, {
      systemInstruction: ANALYZE_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: ANALYZE_RESPONSE_SCHEMA,
    });

    const text = response.text;
    if (!text) {
      throw new GeminiError("parse", "The AI returned an empty response.");
    }
    return sanitizeAnalysisResult(parseAnalysisResult(text));
  } catch (err) {
    throw classifyError(err);
  }
}

const DOUBT_SYSTEM_INSTRUCTION = `You are a careful, friendly teacher helping a student with a follow-up question about a page you already analyzed. Use the page's transcription and your prior analysis as context. Keep answers short and clear. Use LaTeX for math. Never use em dashes or en dashes. Use commas, periods or colons instead. Reply in plain text (not JSON).`;

export async function askDoubt(
  pageContext: AnalysisResult,
  question: string,
  history: ChatMessage[]
): Promise<string> {
  const client = getClient();
  const contextText = `Page context (JSON):\n${JSON.stringify(pageContext)}`;
  const contents: Content[] = [
    { role: "user", parts: [{ text: contextText }] },
    ...history.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: question }] },
  ];

  try {
    const response = await generateWithFallback(client, contents, {
      systemInstruction: DOUBT_SYSTEM_INSTRUCTION,
    });

    const text = response.text;
    if (!text) {
      throw new GeminiError("parse", "The AI returned an empty response.");
    }
    return stripDashes(text);
  } catch (err) {
    throw classifyError(err);
  }
}
