import fs from 'node:fs';
import path from 'node:path';

export interface FeedbackEntry {
  id: string;
  type: string;
  title: string;
  message: string;
  timestamp: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  message: string;
  timestamp: string;
  read: boolean;
  kind?: 'visitor' | 'model_failure';
}

export interface ChatLogEntry {
  id: string;
  question: string;
  answer: string;
  timestamp: string;
  isFallback?: boolean;
}

export interface ModelFailureEntry {
  id: string;
  feature: 'RAG ChatBot' | 'JD Matcher';
  provider: string;
  model: string;
  error: string;
  inputPreview: string;
  timestamp: string;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'messages.json');
const CHAT_LOGS_FILE = path.resolve(DATA_DIR, 'chat-logs.json');
const MODEL_FAILURES_FILE = path.resolve(DATA_DIR, 'model-failures.json');

/* ---------- Upstash Redis REST Persistence (Matches Vercel -> Upstash Schema) ---------- */

const LIVE_KEYS = {
  totalVisitors: 'portfolio:totalVisitors',
  cvDownloads: 'portfolio:cvDownloads',
  copilotQueries: 'portfolio:copilotQueries',
  hireRequests: 'portfolio:hireRequests',
  jdMatchExecuted: 'portfolio:jd_match_executed',
  projectsEngagement: 'portfolio:projectsEngagement',
  timelineEngagement: 'portfolio:timelineEngagement',
  totalScrollScore: 'portfolio:totalScrollScore',
  scrollSubmissions: 'portfolio:scrollSubmissions',
  sandboxExecutions: 'portfolio:sandboxExecutions',
  recentQueries: 'portfolio:recentQueries',
  refDirect: 'portfolio:ref_direct',
  refGithub: 'portfolio:ref_github',
  refLinkedin: 'portfolio:ref_linkedin',
  refOthers: 'portfolio:ref_others',
  refWhatsapp: 'portfolio:ref_whatsapp',
  feedback: 'portfolio:feedback',
  globalStatus: 'portfolio_global_status',
  jdTotal: 'jd-stats:total',
  jdSummary: 'jd-stats:summary',
  jdVerdict: 'jd-stats:verdict',
  jdScoreBuckets: 'jd-stats:score-buckets',
  jdReqChecked: 'jd-stats:req-checked',
  jdReqMissing: 'jd-stats:req-missing',
  messages: 'portfolio:messages',
  chatLogs: 'portfolio:chatLogs',
  modelFailures: 'portfolio:modelFailures',
  adminHash: 'portfolio:admin_hash',
} as const;

function normalizeEnvToken(val: string | undefined): string {
  return (val || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/^Bearer\s+/i, '')
    .trim();
}

function getUpstashConfig(): { url: string; token: string } | null {
  const rawUrl = (process.env.UPSTASH_REDIS_REST_URL || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim()
    .replace(/\/+$/, '');
  const token = normalizeEnvToken(process.env.UPSTASH_REDIS_REST_TOKEN);
  if (!rawUrl || !token) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host === '169.254.169.254'
    ) {
      return null;
    }
    return { url: parsed.origin, token };
  } catch {
    return null;
  }
}

export function isUpstashConfigured(): boolean {
  return getUpstashConfig() !== null;
}

async function upstashCommand(command: unknown[]): Promise<unknown> {
  const cfg = getUpstashConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: unknown };
    return json?.result ?? null;
  } catch {
    return null;
  }
}

async function upstashPipeline(commands: unknown[][]): Promise<Array<{ result?: unknown }> | null> {
  const cfg = getUpstashConfig();
  if (!cfg || commands.length === 0) return null;
  try {
    const res = await fetch(`${cfg.url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return Array.isArray(json) ? json : null;
  } catch {
    return null;
  }
}

function parseRedisNum(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim() !== '') {
    const n = Number(val);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function parseHgetAllToRecord(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (Array.isArray(raw)) {
    for (let i = 0; i + 1 < raw.length; i += 2) {
      const k = String(raw[i]);
      const v = Number(raw[i + 1]);
      if (k && Number.isFinite(v)) out[k] = v;
    }
  } else if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      const num = Number(v);
      if (Number.isFinite(num)) out[k] = num;
    }
  }
  return out;
}

/* ---------- Local Disk Fallback for Messages ---------- */

function loadPersistedMessages(): ContactMessage[] {
  try {
    if (!MESSAGES_FILE.startsWith(DATA_DIR + path.sep) || !fs.existsSync(MESSAGES_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(MESSAGES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is ContactMessage =>
          Boolean(m) &&
          typeof m.id === 'string' &&
          typeof m.name === 'string' &&
          typeof m.message === 'string' &&
          typeof m.timestamp === 'string'
      )
      .map((m) => ({ ...m, read: Boolean(m.read) }))
      .slice(0, 50);
  } catch {
    return [];
  }
}

async function savePersistedMessages(items: ContactMessage[]): Promise<void> {
  try {
    if (MESSAGES_FILE.startsWith(DATA_DIR + path.sep)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(MESSAGES_FILE, JSON.stringify(items.slice(0, 50), null, 2), 'utf8');
    }
  } catch {
    // Non-fatal persistence fallback (expected on read-only serverless filesystems)
  }
  if (getUpstashConfig()) {
    await upstashCommand(['SET', LIVE_KEYS.messages, JSON.stringify(items.slice(0, 50))]);
  }
}

function loadPersistedChatLogs(): ChatLogEntry[] {
  try {
    if (!CHAT_LOGS_FILE.startsWith(DATA_DIR + path.sep) || !fs.existsSync(CHAT_LOGS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(CHAT_LOGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (c): c is ChatLogEntry =>
          Boolean(c) &&
          typeof c.id === 'string' &&
          typeof c.question === 'string' &&
          typeof c.answer === 'string' &&
          typeof c.timestamp === 'string'
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

function savePersistedChatLogsLocally(items: ChatLogEntry[]) {
  try {
    if (!CHAT_LOGS_FILE.startsWith(DATA_DIR + path.sep)) return;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CHAT_LOGS_FILE, JSON.stringify(items.slice(0, 50), null, 2), 'utf8');
  } catch {
    // Non-fatal local persistence fallback
  }
}

function loadPersistedModelFailures(): ModelFailureEntry[] {
  try {
    if (!MODEL_FAILURES_FILE.startsWith(DATA_DIR + path.sep) || !fs.existsSync(MODEL_FAILURES_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(MODEL_FAILURES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (f): f is ModelFailureEntry =>
          Boolean(f) &&
          typeof f.id === 'string' &&
          typeof f.feature === 'string' &&
          typeof f.error === 'string' &&
          typeof f.timestamp === 'string'
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

function savePersistedModelFailuresLocally(items: ModelFailureEntry[]) {
  try {
    if (!MODEL_FAILURES_FILE.startsWith(DATA_DIR + path.sep)) return;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(MODEL_FAILURES_FILE, JSON.stringify(items.slice(0, 50), null, 2), 'utf8');
  } catch {
    // Non-fatal local persistence fallback
  }
}

function parseFeedbackFromRedisList(rawList: unknown): FeedbackEntry[] {
  if (!Array.isArray(rawList)) return [];
  const parsedItems: FeedbackEntry[] = [];
  for (const item of rawList) {
    if (typeof item !== 'string') continue;
    try {
      const obj = JSON.parse(item);
      if (obj && typeof obj.message === 'string') {
        parsedItems.push({
          id: String(obj.id || `fb_${parsedItems.length}`),
          type: String(obj.type || obj.category || 'Feedback'),
          title: String(obj.title || obj.subject || 'Portfolio Feedback'),
          message: String(obj.message),
          timestamp: String(
            obj.timestamp || (obj.createdAt ? new Date(obj.createdAt).toISOString() : new Date().toISOString())
          ),
        });
      }
    } catch {
      // ignore non-JSON entry
    }
  }
  return parsedItems.slice(0, 50);
}

function parseChatLogsFromRedisList(rawList: unknown): ChatLogEntry[] {
  if (!Array.isArray(rawList)) return [];
  const parsedItems: ChatLogEntry[] = [];
  for (const item of rawList) {
    if (typeof item !== 'string') continue;
    try {
      const obj = JSON.parse(item);
      if (obj && typeof obj.question === 'string' && typeof obj.answer === 'string') {
        parsedItems.push({
          id: String(obj.id || `chat_${parsedItems.length}`),
          question: String(obj.question),
          answer: String(obj.answer),
          timestamp: String(obj.timestamp || new Date().toISOString()),
          isFallback: Boolean(obj.isFallback),
        });
      }
    } catch {
      // ignore non-JSON entry
    }
  }
  return parsedItems.slice(0, 50);
}

function parseModelFailuresFromRedisList(rawList: unknown): ModelFailureEntry[] {
  if (!Array.isArray(rawList)) return [];
  const parsedItems: ModelFailureEntry[] = [];
  for (const item of rawList) {
    if (typeof item !== 'string') continue;
    try {
      const obj = JSON.parse(item);
      if (obj && typeof obj.feature === 'string' && typeof obj.error === 'string') {
        parsedItems.push({
          id: String(obj.id || `fail_${parsedItems.length}`),
          feature: obj.feature === 'JD Matcher' ? 'JD Matcher' : 'RAG ChatBot',
          provider: String(obj.provider || 'AI Provider'),
          model: String(obj.model || 'Unknown'),
          error: String(obj.error),
          inputPreview: String(obj.inputPreview || ''),
          timestamp: String(obj.timestamp || new Date().toISOString()),
        });
      }
    } catch {
      // ignore non-JSON entry
    }
  }
  return parsedItems.slice(0, 50);
}

/* ---------- State Models ---------- */

export interface AnalyticsState {
  cvDownloads: number;
  copilotQueries: number;
  hireRequests: number;
  totalVisitors: number;
  timelineEngagement: number;
  projectsEngagement: number;
  jdMatchExecuted: number;
  sandboxExecutions: number;
  totalScrollScore: number;
  scrollSubmissions: number;
  referrals: {
    linkedin: number;
    github: number;
    direct: number;
    whatsapp: number;
    others: number;
  };
  recentQueries: string[];
}

export interface JdInsightsState {
  total: number;
  verdicts: Record<string, number>;
  scoreBuckets: Record<number, number>;
  reqChecked: Record<string, number>;
  reqMissing: Record<string, number>;
  lastSummary: string;
  updatedAt: string;
}

const analyticsState: AnalyticsState = {
  cvDownloads: 58,
  copilotQueries: 142,
  hireRequests: 24,
  totalVisitors: 1846,
  timelineEngagement: 1265,
  projectsEngagement: 1390,
  jdMatchExecuted: 47,
  sandboxExecutions: 63,
  totalScrollScore: 1480,
  scrollSubmissions: 20,
  referrals: {
    linkedin: 742,
    github: 486,
    direct: 348,
    whatsapp: 162,
    others: 108,
  },
  recentQueries: [
    "Tell me about Raja's experience in MAANG Payments & Oracle Retail",
    'How did you deploy the custom MCP server across Claude and Cursor?',
    'Summarize OCI Enterprise AI & Anthropic Claude certifications',
  ],
};

const jdInsightsState: JdInsightsState = {
  total: 47,
  verdicts: {
    'Strong fit': 29,
    'Good fit': 13,
    'Partial fit': 5,
  },
  scoreBuckets: {
    5: 3,
    6: 7,
    7: 11,
    8: 18,
    9: 8,
  },
  reqChecked: {
    'Tech DM': 41,
    'Gen AI': 38,
    React: 35,
    'Oracle HCM': 29,
    RAG: 27,
    Docker: 24,
    MCP: 19,
  },
  reqMissing: {
    PMP: 9,
    'Java / Spring Boot': 6,
    Terraform: 4,
  },
  lastSummary:
    '47 job descriptions analysed so far. The median fit is about 82%, with Tech DM, Gen AI, and React checked most often.',
  updatedAt: new Date().toISOString(),
};

const feedbackEntries: FeedbackEntry[] = [];
const contactMessages: ContactMessage[] = loadPersistedMessages();
const chatLogs: ChatLogEntry[] = loadPersistedChatLogs();
const modelFailureLogs: ModelFailureEntry[] = loadPersistedModelFailures();
let globalStatus: { status: string; updatedAt: number; ttlHours: number } | null = null;
let persistedAdminHash: string | null = null;

/* ---------- Real-time New Message Subscribers (Push / SSE) ---------- */

type ContactListener = (msg: ContactMessage) => void;
const contactListeners = new Set<ContactListener>();

export function subscribeToContactMessages(listener: ContactListener): () => void {
  contactListeners.add(listener);
  return () => {
    contactListeners.delete(listener);
  };
}

export async function initStore(): Promise<void> {
  if (!getUpstashConfig()) return;

  try {
    const scalarKeys = [
      LIVE_KEYS.totalVisitors,
      LIVE_KEYS.cvDownloads,
      LIVE_KEYS.copilotQueries,
      LIVE_KEYS.hireRequests,
      LIVE_KEYS.jdMatchExecuted,
      LIVE_KEYS.projectsEngagement,
      LIVE_KEYS.timelineEngagement,
      LIVE_KEYS.totalScrollScore,
      LIVE_KEYS.scrollSubmissions,
      LIVE_KEYS.sandboxExecutions,
      LIVE_KEYS.refDirect,
      LIVE_KEYS.refGithub,
      LIVE_KEYS.refLinkedin,
      LIVE_KEYS.refOthers,
      LIVE_KEYS.refWhatsapp,
      LIVE_KEYS.recentQueries,
      LIVE_KEYS.jdTotal,
      LIVE_KEYS.jdSummary,
      LIVE_KEYS.globalStatus,
      LIVE_KEYS.messages,
      LIVE_KEYS.adminHash,
    ];

    const pipeRes = await upstashPipeline([
      ['MGET', ...scalarKeys],
      ['HGETALL', LIVE_KEYS.jdVerdict],
      ['HGETALL', LIVE_KEYS.jdScoreBuckets],
      ['HGETALL', LIVE_KEYS.jdReqChecked],
      ['HGETALL', LIVE_KEYS.jdReqMissing],
      ['LRANGE', LIVE_KEYS.feedback, 0, 49],
      ['LRANGE', LIVE_KEYS.chatLogs, 0, 49],
      ['LRANGE', LIVE_KEYS.modelFailures, 0, 49],
    ]);

    if (!pipeRes) return;

    const scalars = Array.isArray(pipeRes[0]?.result) ? (pipeRes[0].result as Array<string | null>) : [];
    const [
      rawVisitors,
      rawCv,
      rawCopilot,
      rawHire,
      rawJdExec,
      rawProjEng,
      rawTimeEng,
      rawScrollScore,
      rawScrollSubs,
      rawSandbox,
      rawRefDirect,
      rawRefGithub,
      rawRefLinkedin,
      rawRefOthers,
      rawRefWhatsapp,
      rawRecentQueries,
      rawJdTotal,
      rawJdSummary,
      rawGlobalStatus,
      rawMessages,
      rawAdminHash,
    ] = scalars;

    // Hydrate live counters if present in Upstash (using exact Vercel -> Upstash counters)
    const hasAnyCounter =
      rawVisitors !== null || rawCv !== null || rawCopilot !== null || rawJdExec !== null;
    if (hasAnyCounter) {
      analyticsState.totalVisitors = parseRedisNum(rawVisitors, 0);
      analyticsState.cvDownloads = parseRedisNum(rawCv, 0);
      analyticsState.copilotQueries = parseRedisNum(rawCopilot, 0);
      analyticsState.hireRequests = parseRedisNum(rawHire, 0);
      analyticsState.jdMatchExecuted = parseRedisNum(rawJdExec, 0);
      analyticsState.projectsEngagement = parseRedisNum(rawProjEng, 0);
      analyticsState.timelineEngagement = parseRedisNum(rawTimeEng, 0);
      analyticsState.totalScrollScore = parseRedisNum(rawScrollScore, 0);
      analyticsState.scrollSubmissions = parseRedisNum(rawScrollSubs, 0);
      analyticsState.sandboxExecutions = parseRedisNum(rawSandbox, 0);
      analyticsState.referrals = {
        direct: parseRedisNum(rawRefDirect, 0),
        github: parseRedisNum(rawRefGithub, 0),
        linkedin: parseRedisNum(rawRefLinkedin, 0),
        others: parseRedisNum(rawRefOthers, 0),
        whatsapp: parseRedisNum(rawRefWhatsapp, 0),
      };
    }

    if (rawRecentQueries) {
      try {
        const parsed = JSON.parse(rawRecentQueries);
        if (Array.isArray(parsed) && parsed.length > 0) {
          analyticsState.recentQueries = parsed.filter((q): q is string => typeof q === 'string').slice(0, 5);
        }
      } catch {
        // Keep defaults
      }
    }

    // Hydrate real JD stats from jd-stats:* keys
    const verdicts = parseHgetAllToRecord(pipeRes[1]?.result);
    const scoreBucketsRaw = parseHgetAllToRecord(pipeRes[2]?.result);
    const reqChecked = parseHgetAllToRecord(pipeRes[3]?.result);
    const reqMissing = parseHgetAllToRecord(pipeRes[4]?.result);

    if (rawJdTotal !== null || Object.keys(verdicts).length > 0 || Object.keys(reqChecked).length > 0) {
      jdInsightsState.total = parseRedisNum(rawJdTotal, Object.values(verdicts).reduce((a, b) => a + b, 0));
      jdInsightsState.verdicts = verdicts;
      const numericBuckets: Record<number, number> = {};
      for (const [k, v] of Object.entries(scoreBucketsRaw)) {
        const b = Number(k);
        if (Number.isFinite(b)) numericBuckets[b] = v;
      }
      jdInsightsState.scoreBuckets = numericBuckets;
      jdInsightsState.reqChecked = reqChecked;
      jdInsightsState.reqMissing = reqMissing;

      if (rawJdSummary) {
        try {
          const parsedSum = JSON.parse(rawJdSummary);
          if (typeof parsedSum?.text === 'string') {
            jdInsightsState.lastSummary = parsedSum.text;
          }
          if (typeof parsedSum?.generatedAt === 'number') {
            jdInsightsState.updatedAt = new Date(parsedSum.generatedAt).toISOString();
          }
        } catch {
          if (typeof rawJdSummary === 'string') jdInsightsState.lastSummary = rawJdSummary;
        }
      }
    }

    // Hydrate Redis list portfolio:feedback
    const parsedFeedback = parseFeedbackFromRedisList(pipeRes[5]?.result);
    if (parsedFeedback.length > 0) {
      feedbackEntries.splice(0, feedbackEntries.length, ...parsedFeedback);
    }

    // Hydrate Redis list portfolio:chatLogs
    const parsedChats = parseChatLogsFromRedisList(pipeRes[6]?.result);
    if (parsedChats.length > 0) {
      chatLogs.splice(0, chatLogs.length, ...parsedChats);
    }

    // Hydrate Redis list portfolio:modelFailures
    const parsedFailures = parseModelFailuresFromRedisList(pipeRes[7]?.result);
    if (parsedFailures.length > 0) {
      modelFailureLogs.splice(0, modelFailureLogs.length, ...parsedFailures);
    }

    if (rawGlobalStatus) {
      try {
        const parsed = JSON.parse(rawGlobalStatus);
        if (parsed && typeof parsed.status === 'string') {
          globalStatus = {
            status: parsed.status,
            updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
            ttlHours: typeof parsed.ttlHours === 'number' ? parsed.ttlHours : 2,
          };
        }
      } catch {
        // ignore invalid status
      }
    }

    if (rawMessages) {
      try {
        const parsed = JSON.parse(rawMessages);
        if (Array.isArray(parsed)) {
          contactMessages.splice(
            0,
            contactMessages.length,
            ...parsed
              .filter((m): m is ContactMessage => Boolean(m?.id && m?.name && m?.message))
              .map((m) => ({ ...m, read: Boolean(m.read) }))
              .slice(0, 50)
          );
        }
      } catch {
        // Keep local disk messages
      }
    }

    if (typeof rawAdminHash === 'string' && rawAdminHash.includes(':')) {
      persistedAdminHash = rawAdminHash;
    }
  } catch {
    // Non-fatal fallback to in-memory / local disk
  }
}

export function getStoredAdminHash(): string | null {
  return persistedAdminHash;
}

export async function setStoredAdminHash(hash: string): Promise<void> {
  persistedAdminHash = hash;
  if (getUpstashConfig()) {
    await upstashCommand(['SET', LIVE_KEYS.adminHash, hash]);
  }
}

export async function refreshAdminHashFromUpstash(): Promise<void> {
  if (!getUpstashConfig()) return;
  try {
    const raw = await upstashCommand(['GET', LIVE_KEYS.adminHash]);
    if (typeof raw === 'string' && raw.includes(':')) {
      persistedAdminHash = raw;
    }
  } catch {
    // ignore transient Upstash error
  }
}

/* ---------- Analytics & Insights Mutations ---------- */

export async function incrementMetric(
  metric: string,
  value?: number | null,
  queryText?: string
): Promise<void> {
  if (metric === 'scrollDepthScore' && typeof value === 'number' && Number.isFinite(value)) {
    const score = Math.round(Math.min(100, Math.max(0, value)));
    analyticsState.totalScrollScore += score;
    analyticsState.scrollSubmissions += 1;
    if (getUpstashConfig()) {
      await upstashPipeline([
        ['INCRBY', LIVE_KEYS.totalScrollScore, score],
        ['INCR', LIVE_KEYS.scrollSubmissions],
      ]);
    }
    return;
  }

  let redisKey: string | null = null;
  switch (metric) {
    case 'cvDownloads':
      analyticsState.cvDownloads += 1;
      redisKey = LIVE_KEYS.cvDownloads;
      break;
    case 'copilotQueries':
      analyticsState.copilotQueries += 1;
      redisKey = LIVE_KEYS.copilotQueries;
      if (queryText) {
        analyticsState.recentQueries = [queryText, ...analyticsState.recentQueries].slice(0, 5);
        if (getUpstashConfig()) {
          await upstashCommand([
            'SET',
            LIVE_KEYS.recentQueries,
            JSON.stringify(analyticsState.recentQueries),
          ]);
        }
      }
      break;
    case 'hireRequests':
      analyticsState.hireRequests += 1;
      redisKey = LIVE_KEYS.hireRequests;
      break;
    case 'totalVisitors':
      analyticsState.totalVisitors += 1;
      redisKey = LIVE_KEYS.totalVisitors;
      break;
    case 'timelineEngagement':
      analyticsState.timelineEngagement += 1;
      redisKey = LIVE_KEYS.timelineEngagement;
      break;
    case 'projectsEngagement':
      analyticsState.projectsEngagement += 1;
      redisKey = LIVE_KEYS.projectsEngagement;
      break;
    case 'jd_match_executed':
      analyticsState.jdMatchExecuted += 1;
      redisKey = LIVE_KEYS.jdMatchExecuted;
      break;
    case 'sandboxExecutions':
      analyticsState.sandboxExecutions += 1;
      redisKey = LIVE_KEYS.sandboxExecutions;
      break;
    case 'ref_linkedin':
      analyticsState.referrals.linkedin += 1;
      redisKey = LIVE_KEYS.refLinkedin;
      break;
    case 'ref_github':
      analyticsState.referrals.github += 1;
      redisKey = LIVE_KEYS.refGithub;
      break;
    case 'ref_direct':
      analyticsState.referrals.direct += 1;
      redisKey = LIVE_KEYS.refDirect;
      break;
    case 'ref_whatsapp':
      analyticsState.referrals.whatsapp += 1;
      redisKey = LIVE_KEYS.refWhatsapp;
      break;
    case 'ref_others':
      analyticsState.referrals.others += 1;
      redisKey = LIVE_KEYS.refOthers;
      break;
    default:
      break;
  }

  if (redisKey && getUpstashConfig()) {
    await upstashCommand(['INCR', redisKey]);
  }
}

export function getAnalyticsDashboard(startDate?: string, endDate?: string) {
  const avgScroll =
    analyticsState.scrollSubmissions > 0
      ? Math.round(analyticsState.totalScrollScore / analyticsState.scrollSubmissions)
      : 49;
  const visitors = Math.max(1, analyticsState.totalVisitors);
  const timelinePct = Math.min(100, Math.round((analyticsState.timelineEngagement / visitors) * 100));
  const projectsPct = Math.min(100, Math.round((analyticsState.projectsEngagement / visitors) * 100));

  const r = analyticsState.referrals;
  const totalRef = Math.max(1, r.linkedin + r.github + r.direct + r.whatsapp + r.others);

  const end = endDate ? new Date(endDate) : new Date();
  const start = startDate ? new Date(startDate) : new Date(end.getTime() - 6 * 86400000);
  const diffDays = Math.min(
    14,
    Math.max(2, Math.ceil(Math.abs(end.getTime() - start.getTime()) / 86400000) + 1)
  );

  const chartData = Array.from({ length: diffDays }, (_, i) => {
    const d = new Date(start.getTime() + i * 86400000);
    const labelDate = Number.isNaN(d.getTime())
      ? `Day ${i + 1}`
      : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const seedVal = 42 + ((i * 19 + analyticsState.totalVisitors) % 52);
    const isLast = i === diffDays - 1;
    const visitorsCount = Math.round((visitors / 18) * (seedVal / 100) + (isLast ? 38 : 12));
    const aiInteractions = Math.round(visitorsCount * 0.28);
    return {
      date: labelDate,
      heightPct: isLast ? 96 : seedVal,
      visitors: visitorsCount,
      aiInteractions,
      active: isLast,
    };
  });

  return {
    totalVisitors: analyticsState.totalVisitors,
    avgScrollDepth: `${avgScroll}%`,
    avgScrollNumber: avgScroll,
    timelineEngagement: `${timelinePct}%`,
    projectsEngagement: `${projectsPct}%`,
    cvDownloads: analyticsState.cvDownloads,
    copilotQueries: analyticsState.copilotQueries,
    hireRequests: analyticsState.hireRequests,
    jdMatchExecuted: analyticsState.jdMatchExecuted,
    sandboxExecutions: analyticsState.sandboxExecutions,
    topQuery: analyticsState.recentQueries[0],
    recentQueries: analyticsState.recentQueries,
    referrals: [
      {
        source: 'LinkedIn Post',
        count: r.linkedin,
        percent: Math.round((r.linkedin / totalRef) * 100),
        color: '#38BDF8',
      },
      {
        source: 'GitHub Profile',
        count: r.github,
        percent: Math.round((r.github / totalRef) * 100),
        color: '#10B981',
      },
      {
        source: 'Direct / Bookmark',
        count: r.direct,
        percent: Math.round((r.direct / totalRef) * 100),
        color: '#22D3EE',
      },
      {
        source: 'WhatsApp / Personal Share',
        count: r.whatsapp,
        percent: Math.round((r.whatsapp / totalRef) * 100),
        color: '#F59E0B',
      },
      {
        source: 'Other Channels',
        count: r.others,
        percent: Math.round((r.others / totalRef) * 100),
        color: '#94A3B8',
      },
    ],
    chartData,
  };
}

export async function recordJdStats(result: {
  score: number;
  verdict: string;
  matchedSkills?: Array<{ skill: string }>;
  gaps?: Array<{ skill: string }>;
}): Promise<void> {
  analyticsState.jdMatchExecuted += 1;
  jdInsightsState.total += 1;
  jdInsightsState.verdicts[result.verdict] = (jdInsightsState.verdicts[result.verdict] || 0) + 1;
  const bucket = Math.min(9, Math.floor(result.score / 10));
  jdInsightsState.scoreBuckets[bucket] = (jdInsightsState.scoreBuckets[bucket] || 0) + 1;

  const pipeCmds: unknown[][] = [
    ['INCR', LIVE_KEYS.jdMatchExecuted],
    ['INCR', LIVE_KEYS.jdTotal],
    ['HINCRBY', LIVE_KEYS.jdVerdict, result.verdict, 1],
    ['HINCRBY', LIVE_KEYS.jdScoreBuckets, String(bucket), 1],
  ];

  for (const m of result.matchedSkills || []) {
    const key = m.skill.slice(0, 32);
    jdInsightsState.reqChecked[key] = (jdInsightsState.reqChecked[key] || 0) + 1;
    pipeCmds.push(['HINCRBY', LIVE_KEYS.jdReqChecked, key, 1]);
  }
  for (const g of result.gaps || []) {
    const key = g.skill.slice(0, 32);
    jdInsightsState.reqChecked[key] = (jdInsightsState.reqChecked[key] || 0) + 1;
    jdInsightsState.reqMissing[key] = (jdInsightsState.reqMissing[key] || 0) + 1;
    pipeCmds.push(['HINCRBY', LIVE_KEYS.jdReqChecked, key, 1]);
    pipeCmds.push(['HINCRBY', LIVE_KEYS.jdReqMissing, key, 1]);
  }

  const medianScore = computeMedianFromBuckets();
  const topReq = Object.entries(jdInsightsState.reqChecked).sort((a, b) => b[1] - a[1])[0]?.[0];
  jdInsightsState.lastSummary = topReq
    ? `${jdInsightsState.total} job descriptions analysed so far. The median fit is about ${medianScore}%, and ${topReq} is checked most often.`
    : `${jdInsightsState.total} job descriptions analysed so far. The median fit is about ${medianScore}%.`;
  jdInsightsState.updatedAt = new Date().toISOString();

  pipeCmds.push([
    'SET',
    LIVE_KEYS.jdSummary,
    JSON.stringify({ text: jdInsightsState.lastSummary, generatedAt: Date.now() }),
  ]);

  if (getUpstashConfig()) {
    await upstashPipeline(pipeCmds);
  }
}

function computeMedianFromBuckets(): number {
  let running = 0;
  for (let b = 0; b <= 9; b++) {
    running += jdInsightsState.scoreBuckets[b] || 0;
    if (running >= jdInsightsState.total / 2) return b * 10 + 5;
  }
  return 78;
}

export function getRecruiterInsights() {
  const verdictList = Object.entries(jdInsightsState.verdicts).sort((a, b) => b[1] - a[1]);
  const totalSafe = Math.max(1, jdInsightsState.total);
  const topRequirements = Object.entries(jdInsightsState.reqChecked)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({
      name,
      count,
      pct: Math.min(100, Math.round((count / totalSafe) * 100)),
    }));
  const topMissing = Object.entries(jdInsightsState.reqMissing)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, count]) => ({
      name,
      count,
      pct: Math.min(100, Math.round((count / totalSafe) * 100)),
    }));

  return {
    ready: true,
    total: jdInsightsState.total,
    medianScore: computeMedianFromBuckets(),
    topVerdict: verdictList[0]?.[0] || 'Strong fit',
    topRequirements,
    topMissing,
    summary: jdInsightsState.lastSummary,
    updatedAt: jdInsightsState.updatedAt,
  };
}

export async function addFeedback(
  entry: Omit<FeedbackEntry, 'id' | 'timestamp'>
): Promise<FeedbackEntry> {
  const item: FeedbackEntry = {
    id: `fb_${Date.now()}`,
    type: entry.type || 'General Feedback',
    title: entry.title || 'Feedback Entry',
    message: entry.message || '',
    timestamp: new Date().toISOString(),
  };
  feedbackEntries.unshift(item);
  if (feedbackEntries.length > 50) feedbackEntries.length = 50;
  if (getUpstashConfig()) {
    await upstashPipeline([
      ['LPUSH', LIVE_KEYS.feedback, JSON.stringify(item)],
      ['LTRIM', LIVE_KEYS.feedback, 0, 49],
    ]);
  }
  return item;
}

export function listFeedback() {
  return feedbackEntries.slice(0, 20);
}

export function getStatus() {
  return globalStatus;
}

export async function setStatus(next: { status: string; updatedAt: number; ttlHours: number }) {
  globalStatus = next;
  if (getUpstashConfig()) {
    await upstashCommand(['SET', LIVE_KEYS.globalStatus, JSON.stringify(globalStatus)]);
  }
  return globalStatus;
}

export async function addContactMessage(entry: {
  name: string;
  message: string;
  kind?: 'visitor' | 'model_failure';
}): Promise<ContactMessage> {
  await refreshOwnerInboxFromUpstash();
  const item: ContactMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: entry.name,
    message: entry.message,
    timestamp: new Date().toISOString(),
    read: false,
    ...(entry.kind ? { kind: entry.kind } : {}),
  };
  contactMessages.unshift(item);
  if (contactMessages.length > 50) {
    contactMessages.length = 50;
  }
  await savePersistedMessages(contactMessages);

  for (const listener of contactListeners) {
    try {
      listener(item);
    } catch {
      // ignore subscriber failure
    }
  }
  return item;
}

export function listContactMessages() {
  return contactMessages.slice(0, 50);
}

export function getContactMessageById(id: string) {
  return contactMessages.find((m) => m.id === id) || null;
}

export async function markContactMessageRead(id: string, read: boolean): Promise<ContactMessage | null> {
  await refreshOwnerInboxFromUpstash();
  const found = contactMessages.find((m) => m.id === id);
  if (!found) return null;
  found.read = read;
  await savePersistedMessages(contactMessages);
  return found;
}

export async function deleteContactMessage(id: string): Promise<boolean> {
  await refreshOwnerInboxFromUpstash();
  const idx = contactMessages.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  contactMessages.splice(idx, 1);
  await savePersistedMessages(contactMessages);
  return true;
}

export async function addChatLog(entry: {
  question: string;
  answer: string;
  isFallback?: boolean;
}): Promise<ChatLogEntry> {
  const item: ChatLogEntry = {
    id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    question: entry.question,
    answer: entry.answer,
    timestamp: new Date().toISOString(),
    isFallback: Boolean(entry.isFallback),
  };
  chatLogs.unshift(item);
  if (chatLogs.length > 50) chatLogs.length = 50;
  savePersistedChatLogsLocally(chatLogs);

  if (getUpstashConfig()) {
    await upstashPipeline([
      ['LPUSH', LIVE_KEYS.chatLogs, JSON.stringify(item)],
      ['LTRIM', LIVE_KEYS.chatLogs, 0, 49],
    ]);
  }
  return item;
}

export function listChatLogs() {
  return chatLogs.slice(0, 50);
}

export async function addModelFailureLog(entry: {
  feature: 'RAG ChatBot' | 'JD Matcher';
  provider: string;
  model: string;
  error: string;
  inputPreview: string;
}): Promise<ModelFailureEntry> {
  const item: ModelFailureEntry = {
    id: `fail_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    feature: entry.feature,
    provider: entry.provider,
    model: entry.model,
    error: entry.error,
    inputPreview: entry.inputPreview,
    timestamp: new Date().toISOString(),
  };
  modelFailureLogs.unshift(item);
  if (modelFailureLogs.length > 50) modelFailureLogs.length = 50;
  savePersistedModelFailuresLocally(modelFailureLogs);

  if (getUpstashConfig()) {
    await upstashPipeline([
      ['LPUSH', LIVE_KEYS.modelFailures, JSON.stringify(item)],
      ['LTRIM', LIVE_KEYS.modelFailures, 0, 49],
    ]);
  }
  return item;
}

export function listModelFailures() {
  return modelFailureLogs.slice(0, 50);
}

export async function clearModelFailures(): Promise<void> {
  modelFailureLogs.length = 0;
  savePersistedModelFailuresLocally([]);
  if (getUpstashConfig()) {
    await upstashCommand(['DEL', LIVE_KEYS.modelFailures]);
  }
}

export async function refreshOwnerInboxFromUpstash(): Promise<void> {
  if (!getUpstashConfig()) return;
  try {
    const res = await upstashPipeline([
      ['GET', LIVE_KEYS.messages],
      ['LRANGE', LIVE_KEYS.chatLogs, 0, 49],
      ['LRANGE', LIVE_KEYS.feedback, 0, 49],
      ['LRANGE', LIVE_KEYS.modelFailures, 0, 49],
    ]);
    if (!res) return;

    const rawMsgs = res[0]?.result;
    if (typeof rawMsgs === 'string') {
      try {
        const parsed = JSON.parse(rawMsgs);
        if (Array.isArray(parsed)) {
          contactMessages.splice(
            0,
            contactMessages.length,
            ...parsed
              .filter((m): m is ContactMessage => Boolean(m?.id && m?.name && m?.message))
              .map((m) => ({ ...m, read: Boolean(m.read) }))
              .slice(0, 50)
          );
        }
      } catch {
        // ignore invalid json
      }
    }

    const parsedChats = parseChatLogsFromRedisList(res[1]?.result);
    if (parsedChats.length > 0) {
      chatLogs.splice(0, chatLogs.length, ...parsedChats);
    }

    const parsedFeedback = parseFeedbackFromRedisList(res[2]?.result);
    if (parsedFeedback.length > 0) {
      feedbackEntries.splice(0, feedbackEntries.length, ...parsedFeedback);
    }

    const parsedFailures = parseModelFailuresFromRedisList(res[3]?.result);
    if (parsedFailures.length > 0) {
      modelFailureLogs.splice(0, modelFailureLogs.length, ...parsedFailures);
    } else if (Array.isArray(res[3]?.result) && res[3].result.length === 0) {
      modelFailureLogs.length = 0;
    }
  } catch {
    // non-fatal sync error
  }
}
