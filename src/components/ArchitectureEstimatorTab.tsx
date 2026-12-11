import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Check,
  Copy,
  Layers,
  ShieldCheck,
} from 'lucide-react';

type ScenarioId = 'rag-pipeline' | 'custom-mcp' | 'n8n-ollama' | 'ssr-vercel';

interface ScenarioSpec {
  id: ScenarioId;
  title: string;
  shortLabel: string;
  referenceLabel: string;
  referenceUrl: string;
  subtitle: string;
  copilotPrompt: string;
  deliveryFocus: string;
  engineeringLessons: [string, string, string];
}

const SCENARIOS: ScenarioSpec[] = [
  {
    id: 'rag-pipeline',
    title: 'Production RAG & Resilient AI Assistant',
    shortLabel: 'Production RAG Pipeline',
    referenceLabel: 'Read Medium Deep Dive',
    referenceUrl:
      'https://medium.com/@i.gooner168/building-a-production-rag-pipeline-from-a-fake-chatbot-to-a-verified-resilient-ai-assistant-1c89dce279c4',
    subtitle:
      'Grounded RAG using React, Node.js/Express, hybrid semantic + lexical retrieval, and Groq/Gemini multi-provider fallback.',
    copilotPrompt:
      "Tell me about Raja's Production RAG Pipeline & AI Delivery Copilot project.",
    deliveryFocus:
      'Strict CV/article source grounding, upstream 404/rate-limit resilience, and automatic Owner Inbox model-failure alerts.',
    engineeringLessons: [
      'Replaced keyword matching with verified chunk retrieval and strict no-hallucination refusal guardrails.',
      'Engineered an ordered Groq model fallback chain (recovering automatically from upstream 404s) plus Gemini resilience.',
      'Paired zero-cost lexical scoring fallback alongside Upstash Redis so retrieval never breaks under quota limits.',
    ],
  },
  {
    id: 'custom-mcp',
    title: 'Custom Portfolio MCP Server (HTTP & SSE)',
    shortLabel: 'Custom MCP Server',
    referenceLabel: 'Read Medium Debugging Log',
    referenceUrl:
      'https://medium.com/@i.gooner168/why-my-portfolio-custom-mcp-server-failed-on-vercel-and-worked-on-render-a-debugging-log-across-d2cb2151a07a',
    subtitle:
      'Node.js + Express JSON-RPC 2.0 MCP server exposing profile, certs & project tools across Streamable HTTP (/mcp) and SSE (/sse).',
    copilotPrompt:
      "Tell me about Raja's Custom Portfolio MCP Server project.",
    deliveryFocus:
      'Supporting both stateless Streamable HTTP (/api/mcp on Vercel) and persistent SSE sessions (/sse on Render).',
    engineeringLessons: [
      'Serverless functions terminate between requests—breaking stateful SSE session maps that require persistent memory on Render.',
      'Added stateless Streamable HTTP (/api/mcp) support so web and serverless clients connect reliably via JSON-RPC 2.0.',
      'Validated end-to-end tool discovery and arguments across Claude, ChatGPT Developer Mode, VS Code Copilot, Cursor, and Gemini.',
    ],
  },
  {
    id: 'n8n-ollama',
    title: 'n8n + Ollama + JEV Agent Benchmark',
    shortLabel: 'n8n & Ollama Benchmark',
    referenceLabel: 'Read Medium Benchmark',
    referenceUrl:
      'https://medium.com/@i.gooner168/i-benchmarked-a-direct-llm-call-against-an-ai-agent-in-n8n-inspired-by-typesafe-ais-jev-a00281fa762e',
    subtitle:
      'Containerized Docker + n8n benchmark comparing direct LLM emulation (JEV-inspired) against agentic local Ollama + Wiki retrieval.',
    copilotPrompt:
      "Explain Raja's JEV Emulator vs Ollama + Wiki API project in n8n.",
    deliveryFocus:
      'Measuring latency/quality trade-offs between direct JEV-style emulation and multi-step containerized n8n tool agents.',
    engineeringLessons: [
      'Direct single-hop LLM calls win on raw latency, while multi-step n8n agents add grounding via external Wiki API lookups.',
      'Running Ollama locally inside Docker eliminates per-token API bills for internal AMS CSV/Excel root-cause analysis.',
      'Inspecting intermediate JSON payloads between n8n nodes reveals where prompt drift compounds across tool hops.',
    ],
  },
  {
    id: 'ssr-vercel',
    title: 'React SSR/CSR Hybrid & Vercel CI/CD',
    shortLabel: 'SSR Hybrid & Vercel CI/CD',
    referenceLabel: 'Read CI/CD Article',
    referenceUrl:
      'https://medium.com/@i.gooner168/technical-deep-dive-resolving-branch-conflicts-ci-build-failures-in-vercel-for-multi-branch-13a20ab27fe8?sharedUserId=i.gooner168',
    subtitle:
      'First-principles React + Webpack + Express SSR/CSR architecture paired with multi-branch Vercel deployment & build isolation.',
    copilotPrompt:
      "Tell me about Raja's CSR & SSR Hybrid Architecture and Multi-Branch CI/CD Vercel deployment projects.",
    deliveryFocus:
      'Optimizing First Contentful Paint (FCP), SEO crawlability, and isolating gh-pages vs multi-branch Vercel CI rules.',
    engineeringLessons: [
      'Hand-built Webpack + Express SSR/CSR hydration pipeline clarifies bundle splitting better than opaque starter templates.',
      'Resolving gh-pages vs Vercel multi-branch conflicts prevented stale static artifacts from shadowing dynamic API routes.',
      'Adding no-store headers on mutable status/inbox routes ensures serverless deployments serve fresh distributed state.',
    ],
  },
];

export default function ArchitectureEstimatorTab({
  onDiscussInCopilot,
}: {
  onDiscussInCopilot?: (prompt: string) => void;
}) {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('rag-pipeline');
  const [copied, setCopied] = useState<boolean>(false);

  const scenario = useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId]
  );

  const handleCopyNotes = async () => {
    const markdown = [
      `# ${scenario.title}`,
      `Reference Article: ${scenario.referenceUrl}`,
      ``,
      `Summary: ${scenario.subtitle}`,
      ``,
      `## Verified Learnings`,
      ...scenario.engineeringLessons.map((lesson, idx) => `${idx + 1}. ${lesson}`),
      ``,
      `Focus Area: ${scenario.deliveryFocus}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors cleanly
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-cyan-300">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Architecture Notes · Grounded in Raja&apos;s Published Projects &amp; Medium Articles</span>
          </div>
          <h3 className="font-display mt-1 text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Explore engineering learnings across Raja&apos;s documented architectures.
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Select any real build from Raja&apos;s Medium deep dives or GitHub repos below to inspect verified design takeaways.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyNotes}
          className="inline-flex items-center gap-1.5 self-start lg:self-auto shrink-0 rounded-lg border border-blue-200 dark:border-cyan-400/35 bg-blue-50/80 dark:bg-cyan-400/10 px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-cyan-300 hover:bg-blue-100/80 dark:hover:bg-cyan-400/20 cursor-pointer transition-colors"
        >
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{copied ? 'Notes Copied' : 'Copy Notes'}</span>
        </button>
      </div>

      {/* 4 Real Projects & Medium Articles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SCENARIOS.map((item) => {
          const active = item.id === scenarioId;
          return (
            <div
              key={item.id}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                active
                  ? 'border-blue-600 dark:border-cyan-400 bg-blue-50/75 dark:bg-cyan-400/10'
                  : 'border-slate-200 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#06090F]/70 hover:border-blue-400/50 dark:hover:border-cyan-400/40'
              }`}
            >
              <button
                type="button"
                onClick={() => setScenarioId(item.id)}
                className="text-left cursor-pointer w-full"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-semibold ${
                      active ? 'text-blue-700 dark:text-cyan-300' : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                  {active && <Check className="h-4 w-4 text-blue-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-3">
                  {item.subtitle}
                </p>
              </button>

              <a
                href={item.referenceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-cyan-300 hover:underline"
              >
                <BookOpen className="h-3 w-3" aria-hidden="true" />
                <span>{item.referenceLabel}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          );
        })}
      </div>

      {/* Verified Learnings from Selected Build */}
      <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-[#06090F]/60 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>Verified Learnings from Raja&apos;s Published Build — {scenario.shortLabel}</span>
          </div>
          <a
            href={scenario.referenceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-cyan-300 hover:underline"
          >
            <span>Source Article</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <ul className="space-y-2.5 text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          {scenario.engineeringLessons.map((lesson, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="font-mono tabular-nums text-xs font-semibold text-blue-600 dark:text-cyan-300 mt-0.5">
                0{i + 1}.
              </span>
              <span>{lesson}</span>
            </li>
          ))}
        </ul>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-200">Focus Area:</span>{' '}
          {scenario.deliveryFocus}
        </p>

        {onDiscussInCopilot && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200 dark:border-white/[0.08] pt-4">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Ask Raj&apos;s RAG ChatBot about the real implementation behind this project.
            </div>
            <button
              type="button"
              onClick={() => onDiscussInCopilot(scenario.copilotPrompt)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 dark:bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ask Raj&apos;s ChatBot About This Build</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
