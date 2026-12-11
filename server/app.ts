import 'dotenv/config';
import express from 'express';
import {
  answerPortfolioQuestion,
  draftInboxReply,
  evaluateJobDescription,
  extractDocumentForChat,
  generatePersonalizedBrief,
  runAgentSandbox,
  runInterviewSimulator,
  summarizeInboxMessages,
  transcribeVoiceAudio,
} from './rag.ts';
import {
  bootstrapAdminPasscode,
  getAdminAuthStatus,
  issueAdminToken,
  requireAdmin,
  verifyAdminPasscode,
} from './auth.ts';
import {
  addChatLog,
  addContactMessage,
  addFeedback,
  addModelFailureLog,
  clearModelFailures,
  deleteContactMessage,
  getAnalyticsDashboard,
  getContactMessageById,
  getRecruiterInsights,
  getStatus,
  incrementMetric,
  initStore,
  isUpstashConfigured,
  listChatLogs,
  listContactMessages,
  listFeedback,
  listModelFailures,
  markContactMessageRead,
  recordJdStats,
  refreshOwnerInboxFromUpstash,
  setStatus,
  subscribeToContactMessages,
} from './store.ts';
import { CERTIFICATIONS, RAJA_PROFILE, type VisitorPersona } from '../src/data/portfolioData.ts';

function validateSafeHttpsUrl(raw: string): URL | null {
  const trimmed = raw
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/(?:\\r|\\n)+$/g, '')
    .trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '[::1]' ||
      host.endsWith('.local') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host === '169.254.169.254'
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function dispatchOptionalPushWebhook(entry: {
  id: string;
  name: string;
  message: string;
  timestamp: string;
}) {
  const rawWebhook = (process.env.PUSH_WEBHOOK_URL || process.env.SLACK_WEBHOOK_URL || '').trim();
  const parsed = validateSafeHttpsUrl(rawWebhook);
  if (!parsed) return;
  try {
    const preview = entry.message.length > 160 ? `${entry.message.slice(0, 160)}...` : entry.message;
    const host = parsed.hostname.toLowerCase();
    const signal = AbortSignal.timeout(5000);

    let webhookRes: Response;
    if (host.includes('slack.com') || host.includes('slack-gov.com')) {
      const compactPreview = preview.replace(/\s+/g, ' ').trim();
      webhookRes = await fetch(parsed.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `New portfolio message from *${entry.name}*: ${compactPreview}`,
        }),
        signal,
      });
    } else if (host.includes('discord.com') || host.includes('discordapp.com')) {
      webhookRes = await fetch(parsed.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: `**New Portfolio Message from ${entry.name}**\n${preview}` }),
        signal,
      });
    } else {
      webhookRes = await fetch(parsed.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          Title: `New Portfolio Message from ${entry.name}`,
        },
        body: preview,
        signal,
      });
    }

    await webhookRes.text().catch(() => '');
    if (!webhookRes.ok) {
      console.warn(`[webhook] delivery failed with status ${webhookRes.status}`);
    }
  } catch (err) {
    console.warn('[webhook] delivery error:', err instanceof Error ? err.message : 'unknown');
  }
}

async function notifyModelFailure(params: {
  feature: 'RAG ChatBot' | 'JD Matcher';
  provider: string;
  model: string;
  error: string;
  inputPreview: string;
}) {
  const cleanInput = params.inputPreview.replace(/\s+/g, ' ').trim().slice(0, 180) || '(no input)';
  const cleanError = params.error.replace(/\s+/g, ' ').trim().slice(0, 260) || 'Unknown model failure';
  try {
    await addModelFailureLog({
      feature: params.feature,
      provider: params.provider,
      model: params.model,
      error: cleanError,
      inputPreview: cleanInput,
    });
    const savedAlert = await addContactMessage({
      name: `[Model Alert] ${params.feature} Failed`,
      message: `Model: ${params.model} (${params.provider})\nError: ${cleanError}\nInput: ${cleanInput}`,
      kind: 'model_failure',
    });
    await dispatchOptionalPushWebhook(savedAlert);
  } catch (alertErr) {
    console.warn(
      '[model-failure-alert] error:',
      alertErr instanceof Error ? alertErr.message : 'unknown'
    );
  }
}

export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  /* ---------- API Routes ---------- */

  app.post('/api/chat/extract-document', async (req, res) => {
    const fileName = typeof req.body?.fileName === 'string' ? req.body.fileName : '';
    const fileBase64 = typeof req.body?.fileBase64 === 'string' ? req.body.fileBase64 : '';
    if (!fileName || !fileBase64) {
      return res.status(400).json({ error: 'Please attach a valid .pdf, .docx, .txt, or .md file.' });
    }
    try {
      const extracted = await extractDocumentForChat({ fileName, fileBase64 });
      return res.status(200).json(extracted);
    } catch (err: any) {
      const status = err?.status || 500;
      return res.status(status).json({ error: err?.message || 'Unable to parse attached document.' });
    }
  });

  app.post('/api/chat/transcribe', async (req, res) => {
    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64 : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'audio/webm';
    if (!audioBase64) {
      return res.status(400).json({ error: 'No recorded audio payload provided.' });
    }
    try {
      const result = await transcribeVoiceAudio({ audioBase64, mimeType });
      return res.status(200).json(result);
    } catch (err: any) {
      const status = err?.status || 500;
      return res.status(status).json({ error: err?.message || 'Unable to transcribe voice audio.' });
    }
  });

  app.post('/api/chat', async (req, res) => {
    const question = req.body?.question;
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Missing question' });
    }
    const rawDoc = req.body?.documentContext;
    const documentContext =
      rawDoc && typeof rawDoc.fileName === 'string' && typeof rawDoc.content === 'string'
        ? {
            fileName: rawDoc.fileName.slice(0, 120),
            content: rawDoc.content.slice(0, 12000),
          }
        : null;
    try {
      const cleanQuestion = question.trim().slice(0, 600);
      const [, rawResult] = await Promise.all([
        incrementMetric('copilotQueries', null, cleanQuestion.slice(0, 120)),
        answerPortfolioQuestion(question, documentContext),
      ]);
      const { failureDetail, ...publicResult } = rawResult as typeof rawResult & {
        failureDetail?: { provider: string; model: string; error: string };
      };
      const logQuestion = documentContext?.fileName
        ? `${cleanQuestion} [Attached brief: ${documentContext.fileName}]`
        : cleanQuestion;
      await addChatLog({
        question: logQuestion,
        answer: typeof publicResult.answer === 'string' ? publicResult.answer : '',
        isFallback: Boolean((publicResult as { isFallback?: boolean }).isFallback),
      });
      if ((publicResult as { isFallback?: boolean }).isFallback) {
        await notifyModelFailure({
          feature: 'RAG ChatBot',
          provider: failureDetail?.provider || 'Groq + Gemini',
          model: failureDetail?.model || 'openai/gpt-oss-20b -> gemini-4-hydrogen',
          error: failureDetail?.error || 'AI providers failed; fallback reply shown.',
          inputPreview: logQuestion,
        });
      }
      return res.status(200).json(publicResult);
    } catch (err: any) {
      const status = err?.status || 500;
      await notifyModelFailure({
        feature: 'RAG ChatBot',
        provider: 'Groq + Gemini',
        model: 'openai/gpt-oss-20b -> gemini-4-hydrogen',
        error: err?.message || `HTTP ${status} failure`,
        inputPreview: question.trim().slice(0, 180),
      });
      return res.status(status).json({ error: err?.message || 'Unable to answer question right now.' });
    }
  });

  app.post('/api/match-jd', async (req, res) => {
    try {
      const result = await evaluateJobDescription({
        jd: req.body?.jd,
        fileName: req.body?.fileName,
        fileBase64: req.body?.fileBase64,
      });
      await recordJdStats(result);
      return res.status(200).json(result);
    } catch (err: any) {
      const status = err?.status || 500;
      const isUserInputRejection = status === 400 || status === 413 || status === 422;
      if (!isUserInputRejection) {
        const preview = req.body?.fileName
          ? `Uploaded JD file: ${String(req.body.fileName)}`
          : typeof req.body?.jd === 'string'
            ? req.body.jd
            : '';
        await notifyModelFailure({
          feature: 'JD Matcher',
          provider: 'Gemini',
          model: 'gemini-4-hydrogen -> gemini-3.1-flash-lite',
          error: err?.message || `HTTP ${status} JD evaluation failure`,
          inputPreview: preview,
        });
      }
      return res.status(status).json({ error: err?.message || 'Analysis failed. Please try again.' });
    }
  });

  app.get('/api/insights', async (_req, res) => {
    if (process.env.VERCEL && isUpstashConfigured()) {
      await initStore();
    }
    res.status(200).json(getRecruiterInsights());
  });

  app.get('/api/analytics', async (req, res) => {
    if (process.env.VERCEL && isUpstashConfigured()) {
      await initStore();
    }
    const startDate = typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
    const endDate = typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
    res.status(200).json({ success: true, data: getAnalyticsDashboard(startDate, endDate) });
  });

  app.post('/api/analytics', async (req, res) => {
    const { metric, value, queryText } = req.body || {};
    if (typeof metric === 'string' && metric.trim()) {
      await incrementMetric(metric.trim(), typeof value === 'number' ? value : null, queryText);
    }
    res.status(200).json({ success: true, data: getAnalyticsDashboard() });
  });

  app.post('/api/personalized-brief', async (req, res) => {
    const persona = (req.body?.persona || 'recruiter') as VisitorPersona;
    try {
      const snapshot = getAnalyticsDashboard();
      const brief = await generatePersonalizedBrief(persona, {
        totalVisitors: snapshot.totalVisitors,
        avgScrollDepth: snapshot.avgScrollDepth,
        jdMatchExecuted: snapshot.jdMatchExecuted,
        copilotQueries: snapshot.copilotQueries,
      });
      res.status(200).json(brief);
    } catch (err: any) {
      const status = err?.status || 500;
      res.status(status).json({ error: err?.message || 'Could not generate personalized brief.' });
    }
  });

  app.get('/api/sandbox-status', (_req, res) => {
    res.status(200).json({ status: 'online' });
  });

  app.post('/api/sandbox', async (req, res) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    if (!prompt) return res.status(400).json({ error: 'Prompt is required' });
    try {
      const [, result] = await Promise.all([
        incrementMetric('sandboxExecutions'),
        runAgentSandbox(prompt),
      ]);
      return res.status(200).json(result);
    } catch (err: any) {
      const status = err?.status || 500;
      return res.status(status).json({ error: err?.message || 'Sandbox execution failed.' });
    }
  });

  app.post('/api/interview-sim', async (req, res) => {
    const scenario = typeof req.body?.scenario === 'string' ? req.body.scenario.trim() : '';
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!scenario || !question) {
      return res.status(400).json({ error: 'Scenario and question are required.' });
    }
    try {
      const [, result] = await Promise.all([
        incrementMetric('copilotQueries', null, question.slice(0, 120)),
        runInterviewSimulator(scenario, question),
      ]);
      return res.status(200).json(result);
    } catch (err: any) {
      const status = err?.status || 500;
      return res.status(status).json({ error: err?.message || 'Interview simulator failed.' });
    }
  });

  app.get('/api/mcp-config', (_req, res) => {
    const externalUrl = validateSafeHttpsUrl(process.env.MCP_ENDPOINT_URL || '');
    const explicitSseUrl = validateSafeHttpsUrl(process.env.MCP_SSE_URL || '');
    const sseEndpointUrl =
      explicitSseUrl?.toString() ||
      (externalUrl
        ? externalUrl.toString().replace(/\/mcp\/?$/, '/sse')
        : 'https://raj-portfolio-custom-mcp.onrender.com/sse');
    return res.status(200).json({
      mode: externalUrl ? 'external' : 'builtin',
      endpointUrl: externalUrl ? externalUrl.toString() : null,
      sseEndpointUrl,
    });
  });

  let cachedMcpSession: { endpoint: string; sessionId: string } | null = null;

  const parseMcpUpstreamBody = (contentType: string, rawText: string, fallbackId: unknown) => {
    if (contentType.includes('text/event-stream')) {
      const dataLines = rawText
        .split('\n')
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trim())
        .filter(Boolean);
      const lastPayload = dataLines[dataLines.length - 1];
      if (lastPayload) {
        return JSON.parse(lastPayload);
      }
    }
    try {
      return JSON.parse(rawText);
    } catch {
      return {
        jsonrpc: '2.0',
        id: fallbackId ?? null,
        error: { code: -32603, message: rawText.slice(0, 300) || 'Invalid response from external MCP endpoint.' },
      };
    }
  };

  const establishExternalMcpSession = async (endpointUrl: string, baseHeaders: Record<string, string>) => {
    const initRes = await fetch(endpointUrl, {
      method: 'POST',
      headers: baseHeaders,
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'init-session',
        method: 'initialize',
        params: {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'portfolio-mcp-explorer', version: '1.0.0' },
        },
      }),
    });
    const sessionId = initRes.headers.get('mcp-session-id');
    await initRes.text().catch(() => '');
    if (sessionId) {
      cachedMcpSession = { endpoint: endpointUrl, sessionId };
      await fetch(endpointUrl, {
        method: 'POST',
        headers: { ...baseHeaders, 'Mcp-Session-Id': sessionId },
        body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
      }).catch(() => {});
    }
    return sessionId;
  };

  app.post('/api/mcp', async (req, res) => {
    const externalUrl = validateSafeHttpsUrl(process.env.MCP_ENDPOINT_URL || '');
    if (externalUrl) {
      const endpointStr = externalUrl.toString();
      try {
        const baseHeaders: Record<string, string> = {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
        };
        const mcpToken = (process.env.MCP_AUTH_TOKEN || '').trim();
        if (mcpToken) {
          baseHeaders.Authorization = `Bearer ${mcpToken}`;
        }

        const incomingSid = typeof req.headers['mcp-session-id'] === 'string' ? req.headers['mcp-session-id'] : '';
        let sessionId =
          incomingSid || (cachedMcpSession?.endpoint === endpointStr ? cachedMcpSession.sessionId : null);

        if (req.body?.method !== 'initialize' && !sessionId) {
          sessionId = await establishExternalMcpSession(endpointStr, baseHeaders);
        }

        const sendToUpstream = async (sid: string | null) => {
          const reqHeaders: Record<string, string> = { ...baseHeaders };
          if (sid) reqHeaders['Mcp-Session-Id'] = sid;
          return fetch(endpointStr, {
            method: 'POST',
            headers: reqHeaders,
            body: JSON.stringify(req.body || {}),
          });
        };

        let upstream = await sendToUpstream(sessionId);
        let upstreamSid = upstream.headers.get('mcp-session-id');
        if (upstreamSid) {
          cachedMcpSession = { endpoint: endpointStr, sessionId: upstreamSid };
        }

        if ((upstream.status === 400 || upstream.status === 404) && req.body?.method !== 'initialize') {
          const errPreview = await upstream.text();
          if (/session/i.test(errPreview)) {
            cachedMcpSession = null;
            const freshSid = await establishExternalMcpSession(endpointStr, baseHeaders);
            if (freshSid) {
              upstream = await sendToUpstream(freshSid);
              upstreamSid = upstream.headers.get('mcp-session-id') || freshSid;
            }
          } else {
            return res
              .status(upstream.status)
              .json(parseMcpUpstreamBody(upstream.headers.get('content-type') || '', errPreview, req.body?.id));
          }
        }

        if (upstreamSid) {
          res.setHeader('Mcp-Session-Id', upstreamSid);
        }

        if (req.body?.method === 'notifications/initialized' && upstream.status === 202) {
          return res.status(202).end();
        }

        const contentType = upstream.headers.get('content-type') || '';
        const rawText = await upstream.text();
        return res.status(upstream.status).json(parseMcpUpstreamBody(contentType, rawText, req.body?.id));
      } catch (err: any) {
        return res.status(502).json({
          jsonrpc: '2.0',
          id: req.body?.id ?? null,
          error: { code: -32000, message: err?.message || 'Unable to reach configured external MCP endpoint.' },
        });
      }
    }

    const { id, method, params } = req.body || {};

    if (method === 'notifications/initialized') {
      return res.status(202).end();
    }

    if (method === 'initialize') {
      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2025-06-18',
          capabilities: { tools: {} },
          serverInfo: { name: 'raja-chatterjee-portfolio-mcp', version: '2.0.0' },
        },
      });
    }

    if (method === 'tools/list') {
      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: {
          tools: [
            {
              name: 'get_candidate_profile',
              description: 'Returns executive summary of Raja Chatterjee',
              inputSchema: { type: 'object', properties: {} },
            },
            {
              name: 'get_certifications',
              description: 'Retrieves list of verified technical & AI certifications',
              inputSchema: { type: 'object', properties: {} },
            },
            {
              name: 'query_skills_and_projects',
              description: 'Searches candidate skills and architectural focus areas',
              inputSchema: {
                type: 'object',
                properties: { keyword: { type: 'string', description: 'Skill or domain keyword' } },
                required: ['keyword'],
              },
            },
          ],
        },
      });
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const args = params?.arguments || {};

      if (toolName === 'get_candidate_profile') {
        return res.status(200).json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    name: RAJA_PROFILE.name,
                    headline: RAJA_PROFILE.headline,
                    experience: `${RAJA_PROFILE.experienceYears} years`,
                    summary: RAJA_PROFILE.summary,
                  },
                  null,
                  2
                ),
              },
            ],
          },
        });
      }

      if (toolName === 'get_certifications') {
        return res.status(200).json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  CERTIFICATIONS.map((c) => `${c.title} (${c.issuer}, ${c.year})`),
                  null,
                  2
                ),
              },
            ],
          },
        });
      }

      if (toolName === 'query_skills_and_projects') {
        const keyword = String(args?.keyword || '').toLowerCase();
        const matchedSkills = RAJA_PROFILE.coreSkills.filter((s) => s.toLowerCase().includes(keyword));
        return res.status(200).json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify({ query: args?.keyword || '', matchedSkills }, null, 2),
              },
            ],
          },
        });
      }

      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Tool not found: ${toolName}` },
      });
    }

    return res.status(200).json({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  });

  app.get('/api/feedback', async (_req, res) => {
    if (process.env.VERCEL && isUpstashConfigured()) {
      await refreshOwnerInboxFromUpstash();
    }
    res.status(200).json({ items: listFeedback() });
  });

  app.post('/api/feedback', async (req, res) => {
    const { type, title, message } = req.body || {};
    const entry = await addFeedback({ type, title, message });
    res.status(200).json({ success: true, entry });
  });

  app.post('/api/contact', async (req, res) => {
    const rawName = req.body?.name;
    const rawMessage = req.body?.message;

    if (typeof rawName !== 'string' || typeof rawMessage !== 'string') {
      return res.status(400).json({ error: 'Name and message must be valid text.' });
    }

    const sanitizeText = (val: string) => val.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
    const name = sanitizeText(rawName);
    const message = sanitizeText(rawMessage);

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ error: 'Please provide your name (2–100 characters).' });
    }
    if (message.length < 5 || message.length > 1500) {
      return res.status(400).json({ error: 'Please provide a message (5–1500 characters).' });
    }

    const saved = await addContactMessage({ name, message });
    await Promise.all([
      incrementMetric('hireRequests'),
      dispatchOptionalPushWebhook(saved),
    ]);
    return res.status(200).json({ success: true, id: saved.id });
  });

  app.get('/api/admin/status', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(await getAdminAuthStatus());
  });

  app.get('/api/admin/events', requireAdmin, async (req, res) => {
    await refreshOwnerInboxFromUpstash();
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    res.write(
      `event: connected\ndata: ${JSON.stringify({ ok: true, unread: listContactMessages().filter((m) => !m.read).length })}\n\n`
    );

    const unsubscribe = subscribeToContactMessages((msg) => {
      res.write(`event: new_message\ndata: ${JSON.stringify(msg)}\n\n`);
    });

    const keepalive = setInterval(() => {
      res.write(': keepalive\n\n');
    }, 25000);

    req.on('close', () => {
      clearInterval(keepalive);
      unsubscribe();
    });
  });

  app.post('/api/admin/bootstrap', async (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const outcome = await bootstrapAdminPasscode(passcode);
    if (!outcome.ok) {
      return res.status(outcome.status).json({ error: outcome.error });
    }
    const token = issueAdminToken();
    return res.status(200).json({ success: true, token });
  });

  app.post('/api/admin/login', async (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!passcode || !(await verifyAdminPasscode(passcode))) {
      return res.status(401).json({ error: 'Invalid admin passcode.' });
    }
    const token = issueAdminToken();
    return res.status(200).json({ success: true, token });
  });

  app.get('/api/contact/messages', requireAdmin, async (_req, res) => {
    await refreshOwnerInboxFromUpstash();
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      messages: listContactMessages(),
      chatLogs: listChatLogs(),
      feedback: listFeedback(),
      modelFailures: listModelFailures(),
    });
  });

  app.delete('/api/contact/failures', requireAdmin, async (_req, res) => {
    await clearModelFailures();
    return res.status(200).json({ success: true });
  });

  app.patch('/api/contact/messages/:id', requireAdmin, async (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    const read = Boolean(req.body?.read);
    const updated = await markContactMessageRead(id, read);
    if (!updated) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    return res.status(200).json({ success: true, message: updated });
  });

  app.delete('/api/contact/messages/:id', requireAdmin, async (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    const removed = await deleteContactMessage(id);
    if (!removed) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    return res.status(200).json({ success: true });
  });

  app.post('/api/contact/summarize', requireAdmin, async (_req, res) => {
    await refreshOwnerInboxFromUpstash();
    try {
      const visitorMessages = listContactMessages().filter((m) => m.kind !== 'model_failure');
      const digest = await summarizeInboxMessages(visitorMessages);
      return res.status(200).json(digest);
    } catch (err: any) {
      const status = err?.status || 500;
      return res.status(status).json({ error: err?.message || 'Unable to summarize inbox right now.' });
    }
  });

  app.post('/api/contact/draft-reply', requireAdmin, async (req, res) => {
    await refreshOwnerInboxFromUpstash();
    const id = typeof req.body?.id === 'string' ? req.body.id : '';
    const found = getContactMessageById(id);
    if (!found) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    try {
      const result = await draftInboxReply(found.name, found.message);
      return res.status(200).json(result);
    } catch (err: any) {
      const status = err?.status || 500;
      return res.status(status).json({ error: err?.message || 'Unable to generate reply draft.' });
    }
  });

  app.get('/api/status', async (_req, res) => {
    if (process.env.VERCEL && isUpstashConfigured()) {
      await initStore();
    }
    res.status(200).json(getStatus());
  });

  app.post('/api/status', async (req, res) => {
    const saved = await setStatus(req.body);
    res.status(200).json({ success: true, status: saved });
  });

  return app;
}
