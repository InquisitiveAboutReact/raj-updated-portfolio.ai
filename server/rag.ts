import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import mammoth from 'mammoth';
import { getDocumentProxy, extractText as extractPdfText } from 'unpdf';
import { ALL_CHUNKS, type KnowledgeChunk } from '../src/data/knowledge.ts';
import { PERSONA_CONFIGS, type VisitorPersona } from '../src/data/portfolioData.ts';
import { normaliseKeyword } from './requirements.ts';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_FALLBACK_MODELS = ['openai/gpt-oss-20b', 'llama-3.1-8b-instant', 'llama-3.3-70b-versatile'];
const disabledGroqModels = new Set<string>();
const MODEL_NAME = 'gemini-4-hydrogen';
const FALLBACK_MODEL_NAME = 'gemini-3.1-flash-lite';
const GROQ_TIMEOUT_MS = 8500;
const GEMINI_TIMEOUT_MS = 10000;

function getAiClient(apiVersion?: string): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.'),
      { status: 503 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    new Promise<T>((_resolve, reject) => {
      timer = setTimeout(() => {
        reject(Object.assign(new Error(`${label} timed out.`), { status: 504 }));
      }, ms);
    }),
  ]);
}

function getGroqModelCandidates(): string[] {
  const configured = (process.env.GROQ_MODEL || '').trim().replace(/^["']|["']$/g, '').trim();
  const ordered = configured
    ? [configured, ...GROQ_FALLBACK_MODELS]
    : [...GROQ_FALLBACK_MODELS];
  const unique = Array.from(new Set(ordered)).filter((m) => m && !disabledGroqModels.has(m));
  return unique.length > 0 ? unique : ['openai/gpt-oss-20b'];
}

async function callGroqChat(params: {
  systemInstruction: string;
  userPrompt: string;
  jsonMode?: boolean;
  onFailure?: (reason: string) => void;
}): Promise<string | null> {
  const rawKey = (process.env.GROQ_API_KEY || '').trim().replace(/^["']|["']$/g, '').trim();
  if (!rawKey) return null;

  for (const model of getGroqModelCandidates()) {
    try {
      const res = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${rawKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: params.systemInstruction },
            { role: 'user', content: params.userPrompt },
          ],
          temperature: 0.2,
          max_tokens: 1200,
          ...(params.jsonMode ? { response_format: { type: 'json_object' } } : {}),
        }),
        signal: AbortSignal.timeout(GROQ_TIMEOUT_MS),
      });

      if (res.status === 404) {
        disabledGroqModels.add(model);
        params.onFailure?.(`Groq (${model}): HTTP 404`);
        console.warn(`[groq] model "${model}" returned 404; switching to fallback.`);
        continue;
      }
      if (!res.ok) {
        params.onFailure?.(`Groq (${model}): HTTP ${res.status}`);
        return null;
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data?.choices?.[0]?.message?.content?.trim() || '';
      if (!text) {
        params.onFailure?.(`Groq (${model}): Empty response`);
        return null;
      }
      if (params.jsonMode) {
        JSON.parse(text);
      }
      return text;
    } catch (err: any) {
      params.onFailure?.(`Groq (${model}): ${err?.message || 'Request failed'}`);
      return null;
    }
  }
  return null;
}

function parseGeminiError(err: any): {
  status: number;
  message: string;
  retryable: boolean;
  canFallback: boolean;
} {
  const rawMessage = typeof err?.message === 'string' ? err.message.trim() : '';
  let extractedMsg = rawMessage;
  let apiStatus = '';
  let code = Number(err?.status || err?.code || 0);

  if (rawMessage.startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage);
      const inner = parsed?.error || parsed;
      if (typeof inner?.code === 'number') code = inner.code;
      if (typeof inner?.status === 'string') apiStatus = inner.status;
      if (typeof inner?.message === 'string') extractedMsg = inner.message;
    } catch {
      // Keep rawMessage when not JSON
    }
  }

  if (code === 429 || apiStatus === 'RESOURCE_EXHAUSTED') {
    const isDailyQuota = /per day|FreeTier|exceeded your current quota/i.test(extractedMsg);
    return {
      status: 429,
      retryable: false,
      canFallback: true,
      message: isDailyQuota
        ? 'Gemini free-tier daily quota has been reached for this key. Please select a billing-enabled key in Settings > Secrets or try again later.'
        : 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (code === 503 || code === 504 || apiStatus === 'UNAVAILABLE' || /timed out/i.test(extractedMsg)) {
    return {
      status: code === 504 ? 504 : 503,
      retryable: true,
      canFallback: true,
      message: 'AI service is currently busy or slow to respond. Please try again in a moment.',
    };
  }
  if (code === 403 || apiStatus === 'PERMISSION_DENIED' || /API_KEY_INVALID/i.test(extractedMsg)) {
    return {
      status: 403,
      retryable: false,
      canFallback: false,
      message: 'Gemini API key is invalid or unauthorized. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (code === 404 || apiStatus === 'NOT_FOUND') {
    return {
      status: 502,
      retryable: false,
      canFallback: true,
      message: 'Configured Gemini model is currently unavailable.',
    };
  }
  if (code >= 500 || /fetch failed|ECONNRESET|ETIMEDOUT|network/i.test(extractedMsg)) {
    return {
      status: code >= 500 ? code : 503,
      retryable: true,
      canFallback: true,
      message: 'Temporary connection issue reaching Gemini AI. Please try again.',
    };
  }

  return {
    status: code >= 400 && code < 600 ? code : 500,
    retryable: false,
    canFallback: false,
    message: extractedMsg || 'Unable to reach Gemini AI right now.',
  };
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: {
    contents: string;
    config?: Record<string, any>;
  }
) {
  let lastParsed: { status: number; message: string; retryable: boolean; canFallback: boolean } | null = null;

  try {
    return await withTimeout(
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: params.contents,
        config: params.config,
      }),
      GEMINI_TIMEOUT_MS,
      'Primary Gemini model'
    );
  } catch (err: any) {
    lastParsed = parseGeminiError(err);
  }

  if (lastParsed?.canFallback) {
    try {
      const fallbackConfig = params.config ? { ...params.config } : undefined;
      if (fallbackConfig && 'thinkingConfig' in fallbackConfig) {
        delete fallbackConfig.thinkingConfig;
      }
      return await withTimeout(
        ai.models.generateContent({
          model: FALLBACK_MODEL_NAME,
          contents: params.contents,
          config: fallbackConfig,
        }),
        GEMINI_TIMEOUT_MS,
        'Fallback Gemini Flash Lite'
      );
    } catch (fallbackErr: any) {
      const fallbackParsed = parseGeminiError(fallbackErr);
      if (lastParsed.status !== 429 || fallbackParsed.status === 429) {
        lastParsed = fallbackParsed;
      }
    }
  }

  throw Object.assign(
    new Error(lastParsed?.message || 'Unable to reach Gemini AI right now.'),
    { status: lastParsed?.status || 503 }
  );
}

/* ---------- Retrieval Engine over Knowledge Chunks ---------- */

function tokenize(text: string): string[] {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.\-/ ]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

export interface ScoredChunk extends KnowledgeChunk {
  score: number;
}

export function retrieveChunks(query: string, opts?: { categoryFilter?: string; topK?: number }): ScoredChunk[] {
  const tokens = tokenize(query);
  const queryLower = query.toLowerCase();
  const topK = opts?.topK ?? 8;

  const pool = opts?.categoryFilter
    ? ALL_CHUNKS.filter((c) => c.category.toLowerCase() === opts.categoryFilter!.toLowerCase())
    : ALL_CHUNKS;

  const scored: ScoredChunk[] = pool.map((chunk) => {
    const textLower = chunk.text.toLowerCase();
    const idLower = chunk.id.toLowerCase();
    let score = 0;

    for (const kw of chunk.keywords) {
      if (queryLower.includes(kw.toLowerCase())) {
        score += 3.0;
      }
    }

    for (const tok of tokens) {
      if (chunk.keywords.some((kw) => kw.toLowerCase().includes(tok))) {
        score += 1.6;
      }
      if (textLower.includes(tok)) {
        score += 1.0;
      }
      if (idLower.includes(tok)) {
        score += 0.8;
      }
    }

    // Normalize relative to query size so scores are comparable
    const denom = Math.max(4, tokens.length * 1.4);
    const normScore = Math.min(0.99, score / denom);

    return {
      ...chunk,
      score: Number(normScore.toFixed(3)),
    };
  });

  return scored
    .filter((c) => c.score > 0.15)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

/* ---------- 1. Grounded RAG — Raj's ChatBot ---------- */

const CV_PATTERN = /\b(cv|resume|curriculum vitae)\b|download profile/i;
const PROJECT_PATTERN = /\b(projects?|portfolio)\b/i;

export interface ChatDocumentContext {
  fileName: string;
  content: string;
}

export async function answerPortfolioQuestion(question: string, documentContext?: ChatDocumentContext | null) {
  const cleanQuestion = question.trim().slice(0, 600);
  const safeDocName = documentContext?.fileName
    ? documentContext.fileName.replace(/[\r\n<>"]/g, '').trim().slice(0, 120)
    : '';
  const cleanDocContent = documentContext?.content
    ? normaliseText(documentContext.content).slice(0, MAX_DOC_CONTEXT_CHARS)
    : '';
  const hasDocument = Boolean(safeDocName && cleanDocContent.length >= 20);

  if (!hasDocument && CV_PATTERN.test(cleanQuestion)) {
    return {
      answer: "Here is Raja's professional CV! You can preview or download the PDF directly below:",
      sources: ['contact-info'],
      action: 'download_cv' as const,
      retrievedContext: [{ id: 'contact-cv', category: 'document', score: 1 }],
    };
  }

  const isProjectQuestion = PROJECT_PATTERN.test(cleanQuestion);
  const retrievalQuery = hasDocument
    ? `${cleanQuestion}\n${cleanDocContent.slice(0, 1800)}`
    : cleanQuestion;

  let matches = isProjectQuestion
    ? retrieveChunks(retrievalQuery, { categoryFilter: 'project', topK: 6 })
    : [];

  if (matches.length === 0) {
    matches = retrieveChunks(retrievalQuery, { topK: hasDocument ? 8 : 7 });
  }

  if (matches.length === 0) {
    matches = ALL_CHUNKS.filter((c) =>
      ['exp-overall', 'comp-summary', 'cert-summary', 'skill-cloud-ai', 'skill-delivery-leadership'].includes(c.id)
    ).map((c) => ({ ...c, score: 0.42 }));
  }

  const context = matches.map((m) => `[${m.id} | ${m.category}] ${m.text}`).join('\n\n');
  const projectRule = isProjectQuestion
    ? '- The user is asking about PROJECTS. List only entries that describe projects. Never present employers or job roles as projects.'
    : '- Answer concisely from the most relevant entries without padding unrelated employers or skills.';

  const documentRule = hasDocument
    ? `- A private document ("${safeDocName}") is attached for this session. Ground your analysis in BOTH the attached document and Raja's portfolio context below, mapping concrete fit, risks, or architecture trade-offs cleanly. Never invent details missing from both sources.`
    : '- Answer ONLY from the CONTEXT below. Do not invent facts.';

  const systemInstruction = `You are Raj's ChatBot — Raja Chatterjee's AI Portfolio Assistant.

RULES:
${documentRule}
- Never share any personal email address or phone number. If neither source contains a requested detail, say so briefly and suggest contacting Raja via the "Message Raja" feature on the website or via LinkedIn.
${projectRule}
- Write crisp, plain text (no markdown bold asterisks, no tables, no HTML).
- Use hyphen-prefixed lines ("- ") for lists.
- Keep the answer under ${hasDocument ? 190 : 140} words.

RAJA PORTFOLIO CONTEXT:
${context}${
    hasDocument
      ? `\n\nATTACHED PRIVATE DOCUMENT (${safeDocName}):\n<<<\n${cleanDocContent}\n>>>`
      : ''
  }`;

  const responseSources = hasDocument ? ['attached-doc', ...matches.map((m) => m.id)] : matches.map((m) => m.id);
  const retrievedContext = hasDocument
    ? [
        { id: `attached-doc:${safeDocName}`, category: 'private-document', score: 1 },
        ...matches.map((m) => ({ id: m.id, category: m.category, score: m.score })),
      ]
    : matches.map((m) => ({ id: m.id, category: m.category, score: m.score }));

  // 1) Primary: Groq Free Tier (if GROQ_API_KEY is configured)
  const groqErrors: string[] = [];
  const groqAnswer = await callGroqChat({
    systemInstruction,
    userPrompt: `QUESTION: ${cleanQuestion}`,
    onFailure: (reason) => groqErrors.push(reason),
  });
  if (groqAnswer) {
    return {
      answer: groqAnswer.replace(/\*\*(.*?)\*\*/g, '$1').trim(),
      sources: responseSources,
      retrievedContext,
      action: null,
    };
  }

  // 2) Fallback: Gemini (primary -> flash-lite with per-call timeouts)
  let geminiErrorMsg = '';
  try {
    const ai = getAiClient();
    const response = await generateContentWithRetry(ai, {
      contents: `QUESTION: ${cleanQuestion}`,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const answer = (response.text || '').replace(/\*\*(.*?)\*\*/g, '$1').trim();
    if (answer) {
      return {
        answer,
        sources: responseSources,
        retrievedContext,
        action: null,
      };
    }
    geminiErrorMsg = 'Gemini returned an empty answer.';
  } catch (err: any) {
    geminiErrorMsg = err?.message || 'Gemini request failed.';
  }

  // 3) Final graceful fallback message so visitors never hit a dead crash screen
  return {
    answer:
      "AI chatbot can't respond right now — please try again after some time, or use the \"Message Raja\" button below to reach Raja directly.",
    sources: responseSources,
    retrievedContext,
    action: null,
    isFallback: true,
    failureDetail: {
      provider: groqErrors.length > 0 ? 'Groq + Gemini' : 'Gemini',
      model:
        groqErrors.length > 0
          ? `${getGroqModelCandidates()[0]} -> ${MODEL_NAME} / ${FALLBACK_MODEL_NAME}`
          : `${MODEL_NAME} -> ${FALLBACK_MODEL_NAME}`,
      error: [groqErrors.slice(-1)[0], geminiErrorMsg].filter(Boolean).join(' | '),
    },
  };
}

/* ---------- 2. Live JD Skill Matcher ---------- */

const MAX_JD_CHARS = 8000;
const MAX_DOC_CONTEXT_CHARS = 12000;
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const ALLOWED_EXT = ['txt', 'md', 'docx', 'pdf'];
const RECENT_YEAR = 2024;
const LAST_USED_RE = /Last used:\s*(\d{4})/i;
const WEIGHTS: Record<'must' | 'should' | 'nice', number> = { must: 3, should: 2, nice: 1 };
const STATUS_FACTOR: Record<'met' | 'partial' | 'missing', number> = { met: 1, partial: 0.5, missing: 0 };
const MUST_HAVE_CAP = 70;

const JD_SIGNALS = [
  /responsibilit/i,
  /requirement/i,
  /qualification/i,
  /\bexperience\b/i,
  /\bmust\b/i,
  /\bpreferred\b/i,
  /\bskills?\b/i,
  /\bcandidates?\b/i,
  /\bapply\b/i,
  /\byears? of\b/i,
  /\bcertif/i,
  /\brole\b/i,
  /we are looking|join (our|us)|about the role/i,
];

const DOCUMENT_ANCHORS = [
  /responsibilit/i,
  /requirements?/i,
  /qualifications?/i,
  /about the role|we are looking|join (our|us)|what you('|’)ll/i,
];

async function extractTextFromFile(fileName: string, fileBase64: string): Promise<string> {
  const ext = (fileName || '').split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_EXT.includes(ext)) {
    throw Object.assign(new Error('Unsupported file type. Use .pdf, .docx, .txt, or .md.'), { status: 400 });
  }

  const buffer = Buffer.from(fileBase64, 'base64');
  if (buffer.length > MAX_FILE_BYTES) {
    throw Object.assign(new Error('File is too large. The limit is 3 MB.'), { status: 413 });
  }

  if (ext === 'txt' || ext === 'md') return buffer.toString('utf-8');

  if (ext === 'docx') {
    const { value } = await mammoth.extractRawText({ buffer });
    return value;
  }

  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text } = await extractPdfText(pdf, { mergePages: true });
  return Array.isArray(text) ? text.join('\n') : text;
}

export async function extractDocumentForChat(input: { fileName: string; fileBase64: string }) {
  const cleanName = String(input.fileName || 'document.txt').replace(/[\r\n<>"]/g, '').trim().slice(0, 120) || 'document';
  const raw = await extractTextFromFile(cleanName, input.fileBase64 || '');
  const fullNormalized = normaliseText(raw);
  if (fullNormalized.length < 20) {
    throw Object.assign(
      new Error('Could not extract readable text from this file. Ensure it is not an image-only scan.'),
      { status: 422 }
    );
  }
  const truncated = fullNormalized.length > MAX_DOC_CONTEXT_CHARS;
  const content = fullNormalized.slice(0, MAX_DOC_CONTEXT_CHARS);
  const wordCount = content.split(/\s+/).filter(Boolean).length;
  return {
    fileName: cleanName,
    content,
    wordCount,
    charCount: content.length,
    truncated,
  };
}

function normaliseText(raw: string): string {
  return String(raw || '')
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/-\n(?=[a-z])/g, '')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function keywordsFrom(text: string): string[] | null {
  const items = text
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 60);
  return items.length >= 2 && items.length <= 15 ? items : null;
}

export async function evaluateJobDescription(input: {
  jd?: string;
  fileName?: string;
  fileBase64?: string;
}) {
  const fromFile = Boolean(input.fileBase64);
  const rawText = fromFile
    ? await extractTextFromFile(input.fileName || '', input.fileBase64 || '')
    : String(input.jd || '');

  let text = normaliseText(rawText).slice(0, MAX_JD_CHARS);
  if (text.length < 30) {
    throw Object.assign(new Error('Please provide a fuller job description or at least 2 comma-separated skills.'), {
      status: 400,
    });
  }

  const words = text.split(/\s+/).filter(Boolean).length;
  const signals = JD_SIGNALS.filter((re) => re.test(text)).length;

  let mode: 'document' | 'keywords';
  if (fromFile) {
    if (words < 50 || signals < 3 || !DOCUMENT_ANCHORS.some((re) => re.test(text))) {
      throw Object.assign(
        new Error('This file does not look like a job description. Upload a posting with responsibilities and requirements.'),
        { status: 422 }
      );
    }
    mode = 'document';
  } else if (words >= 50 && signals >= 3) {
    mode = 'document';
  } else if (text.length <= 400 && keywordsFrom(text)) {
    mode = 'keywords';
    text = [...new Set((keywordsFrom(text) || []).map(normaliseKeyword).filter(Boolean))].join(', ');
  } else {
    throw Object.assign(
      new Error('Please paste a full job description or a comma-separated list of skills (e.g. React, Oracle HCM, RAG, Docker).'),
      { status: 422 }
    );
  }

  // Gather broad profile evidence (plus query-matched top chunks)
  const retrieved = retrieveChunks(text, { topK: 14 });
  const coreIds = new Set(retrieved.map((c) => c.id));
  const fullEvidence = [
    ...retrieved,
    ...ALL_CHUNKS.filter((c) => !coreIds.has(c.id)).map((c) => ({ ...c, score: 0.2 })),
  ].slice(0, 22);

  const byId = new Map(fullEvidence.map((e) => [e.id, e]));
  const context = fullEvidence.map((e) => `[${e.id} | ${e.category}] ${e.text}`).join('\n\n');

  const modeRule =
    mode === 'keywords'
      ? 'MODE: SKILL LIST. Treat each skill or keyword as one requirement and set isJobDescription to true.'
      : 'Check whether the input is a genuine job posting. If it is clearly not a job posting (e.g., recipe, random essay), set isJobDescription to false and return an empty requirements array.';

  const ai = getAiClient();
  const response = await generateContentWithRetry(ai, {
    contents:
      mode === 'keywords'
        ? `SKILL LIST:\n<<<\n${text}\n>>>`
        : `JOB DESCRIPTION:\n<<<\n${text}\n>>>`,
    config: {
      systemInstruction: `You are assessing how well Raja Chatterjee fits a job description or skill list.
${modeRule}
Extract up to 15 distinct requirements.
Priority: "must" (required/mandatory), "should" (preferred/skill list), "nice" (nice-to-have/plus).
Status using ONLY PROFILE EVIDENCE: "met" (fully supported), "partial" (partially supported), "missing" (no supporting evidence).
Rules:
- Copy sourceId character-for-character from the bracketed ID at the start of a PROFILE EVIDENCE line, or null when missing.
- Quote or closely paraphrase the cited evidence when met/partial, or "" when missing.
- Never award a credential unless the evidence explicitly includes it.

PROFILE EVIDENCE:
${context}`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isJobDescription: { type: Type.BOOLEAN },
          summary: { type: Type.STRING },
          requirements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                requirement: { type: Type.STRING },
                priority: { type: Type.STRING },
                status: { type: Type.STRING },
                sourceId: { type: Type.STRING, nullable: true },
                evidence: { type: Type.STRING },
                note: { type: Type.STRING },
              },
              required: ['requirement', 'priority', 'status', 'evidence', 'note'],
            },
          },
        },
        required: ['isJobDescription', 'summary', 'requirements'],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const parsed = JSON.parse((response.text || '{}').trim());
  if (mode === 'document' && parsed.isJobDescription === false) {
    throw Object.assign(
      new Error('This does not look like a job description. Paste or upload a job posting with requirements.'),
      { status: 422 }
    );
  }

  const rawList = Array.isArray(parsed.requirements) ? parsed.requirements : [];
  const requirements = rawList
    .slice(0, 15)
    .map((r: any) => {
      const priority: 'must' | 'should' | 'nice' =
        mode === 'keywords'
          ? 'should'
          : r.priority === 'must' || r.priority === 'should' || r.priority === 'nice'
            ? r.priority
            : 'nice';
      let status: 'met' | 'partial' | 'missing' =
        r.status === 'met' || r.status === 'partial' || r.status === 'missing' ? r.status : 'missing';
      const evidence = String(r.evidence || '').trim();
      const src = r.sourceId ? byId.get(String(r.sourceId).trim()) || null : null;

      if (status !== 'missing' && !evidence) status = 'missing';
      if (status === 'met' && src?.text) {
        const m = LAST_USED_RE.exec(src.text);
        if (m && Number(m[1]) < RECENT_YEAR) status = 'partial';
      }

      return {
        requirement: String(r.requirement || '').trim(),
        priority,
        status,
        evidence: status === 'missing' ? '' : evidence,
        source: status === 'missing' ? null : src?.category || 'profile',
        note: String(r.note || '').trim(),
      };
    })
    .filter((r: any) => r.requirement);

  if (requirements.length === 0) {
    throw Object.assign(new Error('Could not extract clear requirements from this input.'), { status: 422 });
  }

  const totalPoints = requirements.reduce((sum: number, r: any) => sum + WEIGHTS[r.priority as 'must' | 'should' | 'nice'], 0);
  const earnedPoints = requirements.reduce(
    (sum: number, r: any) =>
      sum + WEIGHTS[r.priority as 'must' | 'should' | 'nice'] * STATUS_FACTOR[r.status as 'met' | 'partial' | 'missing'],
    0
  );
  const rawScore = totalPoints ? (earnedPoints / totalPoints) * 100 : 0;
  const mustHaveMissing = requirements.some((r: any) => r.priority === 'must' && r.status === 'missing');
  const score = Math.min(100, Math.max(0, Math.round(mustHaveMissing ? Math.min(rawScore, MUST_HAVE_CAP) : rawScore)));
  const verdict = score >= 80 ? 'Strong fit' : score >= 60 ? 'Good fit' : score >= 40 ? 'Partial fit' : 'Weak fit';

  return {
    score,
    verdict,
    summary: String(parsed.summary || ''),
    matchedSkills: requirements
      .filter((r: any) => r.status !== 'missing')
      .map((r: any) => ({
        skill: r.requirement,
        strength: r.status === 'met' ? 'strong' : 'moderate',
        evidence: r.evidence,
        source: r.source,
      })),
    gaps: requirements
      .filter((r: any) => r.status === 'missing')
      .map((r: any) => ({
        skill: r.requirement,
        priority: r.priority,
        note: r.note || 'No supporting evidence found in profile.',
      })),
    sources: retrieved.slice(0, 6).map((e) => ({
      title: `${e.category} · ${e.id}`,
      snippet: e.text.length > 160 ? `${e.text.slice(0, 160)}...` : e.text,
    })),
    scoring: {
      met: requirements.filter((r: any) => r.status === 'met').length,
      partial: requirements.filter((r: any) => r.status === 'partial').length,
      missing: requirements.filter((r: any) => r.status === 'missing').length,
      mustHaveMissing,
      capApplied: mustHaveMissing && rawScore > MUST_HAVE_CAP,
    },
  };
}

/* ---------- 3. Personalized Executive Brief ---------- */

export async function generatePersonalizedBrief(persona: VisitorPersona, analyticsSummary: Record<string, unknown>) {
  const cfg = PERSONA_CONFIGS[persona] || PERSONA_CONFIGS.recruiter;
  const context = ALL_CHUNKS.map((c) => `[${c.id}] ${c.text}`).join('\n');

  const ai = getAiClient();
  const response = await generateContentWithRetry(ai, {
    contents: `Generate a personalized executive evaluation brief for a visitor with role: "${cfg.roleTitle}".
Visitor Priority: ${cfg.focusSummary}
Current Live Portfolio Telemetry: ${JSON.stringify(analyticsSummary)}

GROUNDING PROFILE:
${context}`,
    config: {
      systemInstruction:
        'You synthesize a concise, factual executive brief tailored to the visitor persona using only the provided profile data and telemetry. Return valid JSON matching the schema.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          executiveSummary: { type: Type.STRING },
          topProofPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          suggestedNextAction: { type: Type.STRING },
        },
        required: ['headline', 'executiveSummary', 'topProofPoints', 'suggestedNextAction'],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return JSON.parse((response.text || '{}').trim());
}

/* ---------- 4. Agentic Workflow Sandbox ---------- */

export async function runAgentSandbox(prompt: string) {
  const cleanPrompt = prompt.trim().slice(0, 500);
  const retrieved = retrieveChunks(cleanPrompt, { topK: 6 });
  const context = retrieved.map((c) => `[${c.id}] ${c.text}`).join('\n\n');

  const startMs = Date.now();
  const ai = getAiClient();
  const response = await generateContentWithRetry(ai, {
    contents: `Workflow Input Prompt: ${cleanPrompt}\n\nRetrieved Knowledge:\n${context}`,
    config: {
      systemInstruction:
        'You are the AI Agent node inside an n8n orchestration sandbox for Raja Chatterjee’s portfolio. Respond concisely in plain text with structured bullet points using only the retrieved knowledge.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });
  const latencyMs = Date.now() - startMs;

  return {
    output: (response.text || '').trim(),
    latencyMs,
    retrievedCount: retrieved.length,
    executionSteps: [
      { node: 'Webhook Trigger', status: 'success', durationMs: 12 },
      { node: 'If Router (Portfolio Query)', status: 'success', durationMs: 8 },
      { node: 'Knowledge Vector Retriever', status: 'success', durationMs: 24 },
      { node: 'AI Agent (Gemini)', status: 'success', durationMs: latencyMs },
      { node: 'Code Formatter', status: 'success', durationMs: 6 },
      { node: 'Respond to Webhook', status: 'success', durationMs: 5 },
    ],
  };
}

/* ---------- 5. AI Architecture & Delivery Interview Simulator ---------- */

export async function runInterviewSimulator(scenario: string, question: string) {
  const retrieved = retrieveChunks(`${scenario} ${question}`, { topK: 7 });
  const context = retrieved.map((c) => `[${c.id}] ${c.text}`).join('\n\n');

  const ai = getAiClient();
  const response = await generateContentWithRetry(ai, {
    contents: `Scenario Focus: ${scenario}\nInterviewer Question: ${question}\n\nGrounded Experience & Architecture Context:\n${context}`,
    config: {
      systemInstruction:
        'You are simulating how Raja Chatterjee (Technical Delivery Leader & Enterprise AI Architect, 18+ years) answers a technical or leadership interview question based strictly on his verified portfolio background. Return structured JSON with situation, architecturalDecision, deliveryOutcome, and followUpQuestion.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          situation: { type: Type.STRING },
          architecturalDecision: { type: Type.STRING },
          deliveryOutcome: { type: Type.STRING },
          citedIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          followUpQuestion: { type: Type.STRING },
        },
        required: ['situation', 'architecturalDecision', 'deliveryOutcome', 'citedIds', 'followUpQuestion'],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return JSON.parse((response.text || '{}').trim());
}

/* ---------- 6. Gemini Owner Inbox Digest & Reply Draft ---------- */

export async function summarizeInboxMessages(
  messages: Array<{ id: string; name: string; message: string; timestamp: string; read: boolean }>
) {
  if (messages.length === 0) {
    return {
      overview: 'Your Owner Inbox is currently empty.',
      themes: [],
    };
  }

  const ai = getAiClient();
  const payloadText = messages
    .slice(0, 20)
    .map((m, idx) => `${idx + 1}. From ${m.name} (${m.read ? 'Read' : 'Unread'}, ${m.timestamp}): ${m.message}`)
    .join('\n');

  const response = await generateContentWithRetry(ai, {
    contents: `Recent visitor inquiries sent to Raja Chatterjee's portfolio:\n\n${payloadText}`,
    config: {
      systemInstruction:
        'You summarize visitor inquiries for Raja Chatterjee (Technical Delivery Leader & Enterprise AI Architect). Return structured JSON with a crisp 1-2 sentence overview and up to 4 short bullet themes.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overview: { type: Type.STRING },
          themes: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['overview', 'themes'],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return JSON.parse((response.text || '{}').trim());
}

export async function draftInboxReply(senderName: string, visitorMessage: string) {
  const retrieved = retrieveChunks(visitorMessage, { topK: 5 });
  const context = retrieved.map((c) => `[${c.id}] ${c.text}`).join('\n\n');

  const ai = getAiClient();
  const response = await generateContentWithRetry(ai, {
    contents: `Visitor Name: ${senderName}\nVisitor Message: ${visitorMessage}\n\nRelevant Verified Profile Context:\n${context}`,
    config: {
      systemInstruction:
        'Write a concise, warm, professional reply on behalf of Raja Chatterjee responding to this visitor inquiry. Ground any technical/experience claims strictly in the provided context. Do not invent contact emails or phone numbers; invite them to continue the conversation via LinkedIn if appropriate. Keep it under 120 words.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return { draft: (response.text || '').trim() };
}

/* ---------- 7. Voice Audio Transcription (gemini-3.5-transcribe) ---------- */

const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/mpeg',
  'audio/mp3',
  'audio/aac',
]);

export async function transcribeVoiceAudio(params: {
  audioBase64: string;
  mimeType?: string;
}): Promise<{ transcript: string }> {
  const cleanBase64 = (params.audioBase64 || '').trim();
  if (!cleanBase64) {
    throw Object.assign(new Error('No audio data received.'), { status: 400 });
  }
  const approxBytes = Math.floor((cleanBase64.length * 3) / 4);
  if (approxBytes > 5 * 1024 * 1024) {
    throw Object.assign(new Error('Voice clip exceeds 5 MB limit.'), { status: 400 });
  }

  const baseMime = (params.mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
  const safeMime = ALLOWED_AUDIO_MIME_TYPES.has(baseMime) ? baseMime : 'audio/webm';

  const contents = {
    parts: [
      {
        inlineData: {
          mimeType: safeMime,
          data: cleanBase64,
        },
      },
      {
        text: 'Transcribe the spoken words cleanly as plain text in the language spoken (primarily English). Do not include timestamps, speaker labels, or filler commentary. If only silence or unintelligible background noise is present, return an empty string.',
      },
    ],
  };

  try {
    const transcribeAi = getAiClient('v1beta');
    const response = await withTimeout(
      transcribeAi.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents,
      }),
      GEMINI_TIMEOUT_MS,
      'Audio transcription'
    );
    return { transcript: (response.text || '').trim() };
  } catch (err: any) {
    const parsed = parseGeminiError(err);
    if (!parsed.canFallback) {
      throw Object.assign(new Error(parsed.message), { status: parsed.status });
    }
    try {
      const fallbackAi = getAiClient();
      const response = await withTimeout(
        fallbackAi.models.generateContent({
          model: MODEL_NAME,
          contents,
          config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
        }),
        GEMINI_TIMEOUT_MS,
        'Audio transcription'
      );
      return { transcript: (response.text || '').trim() };
    } catch (fallbackErr: any) {
      const fallbackParsed = parseGeminiError(fallbackErr);
      throw Object.assign(new Error(fallbackParsed.message), { status: fallbackParsed.status });
    }
  }
}


