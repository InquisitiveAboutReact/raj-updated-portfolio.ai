import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Maximize2, X } from 'lucide-react';
import { TECHNICAL_ARTICLES } from '../data/portfolioData';
import { EASE_OUT_EXPO, RevealBlock, StaggerContainer, StaggerItem } from './MotionPrimitives';

interface WorkAndArticlesSectionProps {
  onTrackEvent: (metric: string) => void;
}

interface LiveMcpProject {
  name: string;
  status: string;
  summary: string;
  technologies: string[];
  architectureFocus: string[];
}

const FALLBACK_MCP_PROJECTS: LiveMcpProject[] = [
  {
    name: 'Hybrid RAG for Portfolio Website',
    status: 'In progress / prototype',
    summary:
      'A cost-conscious website RAG pipeline combining local vector similarity during development with deterministic text matching as a serverless production fallback.',
    technologies: ['RAG', 'Ollama', 'Vector Search', 'Upstash Vector', 'Vercel', 'React'],
    architectureFocus: ['Hybrid semantic and lexical retrieval', 'Zero-cost graceful fallback'],
  },
  {
    name: 'Custom Portfolio MCP Server',
    status: 'Deployed / connected for testing',
    summary:
      'A Node.js MCP service that exposes portfolio profile, certification, and skills/project search tools to compatible MCP clients.',
    technologies: ['MCP', 'Node.js', 'Express', 'SSE', 'Streamable HTTP', 'Render'],
    architectureFocus: ['Streamable HTTP & SSE transports', 'Session management'],
  },
  {
    name: 'AI-powered AMS Automation Hub',
    status: 'Design / MVP planning',
    summary:
      'An interview and portfolio demonstration concept for ingesting CSV/Excel incident dumps, analyzing incidents with a local LLM, and supporting root-cause analysis.',
    technologies: ['n8n', 'Ollama', 'Local LLM', 'Incident Management'],
    architectureFocus: ['Workflow automation', 'Root-cause analysis assistance'],
  },
  {
    name: 'Local MCP System with Ollama and Llama 3.2',
    status: 'Technical article / learning project',
    summary:
      'A locally run LLM and custom MCP filesystem-tool concept using stdio and JSON-RPC, with CLI and MCP Inspector interaction.',
    technologies: ['MCP', 'Ollama', 'Llama 3.2', 'stdio', 'JSON-RPC'],
    architectureFocus: ['Local-first AI', 'Offline-capable workflows'],
  },
  {
    name: 'AI-enabled React Portfolio',
    status: 'Implemented / iterating',
    summary:
      'A React portfolio website using a Vite-based build and deployment with an AI portfolio assistant and live analytics.',
    technologies: ['React', 'Vite', 'RAG', 'Analytics'],
    architectureFocus: ['Frontend deployment', 'Portfolio analytics'],
  },
];

export default function WorkAndArticlesSection({ onTrackEvent }: WorkAndArticlesSectionProps) {
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);
  const [liveProjects, setLiveProjects] = useState<LiveMcpProject[]>(FALLBACK_MCP_PROJECTS);
  const [projectsSyncedLive, setProjectsSyncedLive] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'work-projects',
        method: 'tools/call',
        params: { name: 'get_portfolio_projects', arguments: {} },
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rpc) => {
        const text = rpc?.result?.content?.[0]?.text;
        if (!active || typeof text !== 'string') return;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLiveProjects(parsed);
          setProjectsSyncedLive(true);
        }
      })
      .catch(() => {
        // Keep clean verified fallback projects
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="work" className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/40 dark:bg-transparent py-16 transition-colors duration-200">
      <div className="mx-auto max-w-[1280px] px-6">
        <RevealBlock>
          <div className="text-xs font-semibold text-blue-600 dark:text-cyan-300">03. Selected Work &amp; Engineering Writing</div>
          <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-display text-balance text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
              Production AI systems, n8n benchmarks, and architecture deep dives.
            </h2>
            <p className="max-w-[46ch] text-sm text-slate-600 dark:text-slate-400">
              Real experiments across retrieval pipelines, stateful MCP servers, local Ollama orchestration, and React SSR.
            </p>
          </div>
        </RevealBlock>

        {/* Featured Case Study: JEV Emulator vs Ollama + Wiki API */}
        <RevealBlock delay={0.05} className="mt-10 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6 lg:p-8 shadow-xs dark:shadow-none">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <span className="text-blue-600 dark:text-cyan-300 font-semibold">Featured Benchmark</span>
              <span aria-hidden="true"> · </span>
              <span>n8n + Ollama + Wiki RAG</span>
            </div>
            <button
              type="button"
              onClick={() =>
                setLightboxImage({
                  src: '/assets/n8n.png',
                  alt: 'JEV Emulator vs Ollama and Wiki API Architecture',
                })
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-cyan-300 dark:hover:text-cyan-200 self-start sm:self-auto cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Expand Architecture Diagram</span>
            </button>
          </div>

          <h3 className="font-display mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">
            JEV Emulator vs. Ollama + Wiki Retrieval Pipeline
          </h3>
          <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Comparative benchmark analyzing direct LLM emulation layers against containerized n8n AI agents, local Ollama inference, and retrieval-augmented Wiki APIs.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
            <button
              type="button"
              onClick={() =>
                setLightboxImage({
                  src: '/assets/n8n.png',
                  alt: 'JEV Emulator vs Ollama and Wiki API Architecture',
                })
              }
              className="lg:col-span-5 group overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#06090F] p-2 text-left cursor-pointer"
            >
              <img
                src="/assets/n8n.png"
                alt="n8n workflow comparing direct LLM call against agentic RAG pipeline"
                referrerPolicy="no-referrer"
                className="h-full max-h-[320px] w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
              />
            </button>

            <div className="lg:col-span-7 overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08] bg-black">
              <video
                controls
                preload="metadata"
                className="h-full max-h-[340px] w-full object-contain bg-black"
              >
                <source src="/assets/n8n_jev_prod.mp4" type="video/mp4" />
                Your browser does not support video playback.
              </video>
            </div>
          </div>
        </RevealBlock>

        {/* Live Projects Synced via Custom MCP Server */}
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              AI &amp; Architecture Projects
            </div>
            <div className="font-mono text-[11px] text-blue-600 dark:text-cyan-300">
              {projectsSyncedLive ? 'Synced live from Render MCP' : 'Portfolio MCP Catalog'}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {liveProjects.map((proj) => (
              <div
                key={proj.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-5 shadow-2xs dark:shadow-none"
              >
                <div>
                  <div className="font-mono text-[11px] text-blue-600 dark:text-cyan-300">
                    {proj.status}
                  </div>
                  <h3 className="font-display mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {proj.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {proj.summary}
                  </p>
                </div>
                <div className="mt-4 border-t border-slate-100 dark:border-white/[0.06] pt-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {(proj.technologies || []).slice(0, 5).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Medium Technical Articles */}
        <div className="mt-10">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4">Published Technical Articles</div>
          <StaggerContainer className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {TECHNICAL_ARTICLES.map((article) => (
              <StaggerItem key={article.id}>
                <motion.a
                  href={article.url}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  onClick={() => onTrackEvent('ref_others')}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-5 transition-colors duration-150 hover:border-blue-500/40 dark:hover:border-cyan-400/40 shadow-xs dark:shadow-none"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        <span className="text-blue-600 dark:text-cyan-300 font-semibold">{article.tag}</span>
                        <span aria-hidden="true"> · </span>
                        <span>Medium Deep Dive</span>
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-slate-400 dark:text-slate-500 transition-colors group-hover:text-blue-600 dark:group-hover:text-cyan-300"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="mb-4 h-48 overflow-hidden rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-slate-50 dark:bg-[#06090F]">
                      <img
                        src={article.image}
                        alt={article.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain p-2 transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                    </div>

                    <h3 className="font-display text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-cyan-200 transition-colors">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{article.summary}</p>
                  </div>
                </motion.a>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        {/* 2 Engineering Foundations (SSR / CSR GitHub Repos) */}
        <StaggerContainer className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <StaggerItem>
            <motion.a
              href="https://github.com/InquisitiveAboutReact/SSR-NextJS-Heroku"
              target="_blank"
              rel="noreferrer"
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              onClick={() => onTrackEvent('ref_github')}
              className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6 transition-colors hover:border-blue-500/40 dark:hover:border-cyan-400/40 shadow-xs dark:shadow-none"
            >
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="text-blue-600 dark:text-cyan-300 font-semibold">Engineering Repo</span>
                  <span aria-hidden="true"> · </span>
                  <span>Next.js &amp; Express</span>
                </div>
                <h3 className="font-display mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-cyan-200">
                  Server-Side Rendering with Next.js
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Faster, resilient web experiences optimizing First Contentful Paint and SEO.
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-cyan-300" />
            </motion.a>
          </StaggerItem>

          <StaggerItem>
            <motion.a
              href="https://github.com/InquisitiveAboutReact/SSR-CSR-Express-Webpack-React"
              target="_blank"
              rel="noreferrer"
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              onClick={() => onTrackEvent('ref_github')}
              className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6 transition-colors hover:border-blue-500/40 dark:hover:border-cyan-400/40 shadow-xs dark:shadow-none"
            >
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="text-blue-600 dark:text-cyan-300 font-semibold">Architecture Repo</span>
                  <span aria-hidden="true"> · </span>
                  <span>React &amp; Webpack</span>
                </div>
                <h3 className="font-display mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-cyan-200">
                  Hybrid CSR &amp; SSR from First Principles
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Custom Express + Webpack rendering setup balancing interactivity and server hydration.
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-cyan-300" />
            </motion.a>
          </StaggerItem>
        </StaggerContainer>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLightboxImage(null)}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 dark:bg-black/85 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] max-w-5xl rounded-2xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] p-4 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close expanded diagram"
                className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#06090F] text-slate-700 dark:text-slate-200 hover:border-blue-500/50 dark:hover:border-cyan-400/50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxImage.src}
                alt={lightboxImage.alt}
                className="max-h-[80vh] w-auto rounded-lg object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
