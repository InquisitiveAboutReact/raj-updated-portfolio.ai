import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Award, Bot, Code2, MessageSquare, Moon, SlidersHorizontal, Sun } from 'lucide-react';
import { PERSONA_CONFIGS, RAJA_PROFILE, type VisitorPersona } from '../data/portfolioData';
import { EASE_OUT_EXPO } from './MotionPrimitives';

interface HeroSectionProps {
  theme: 'light' | 'dark';
  onThemeChange: (next: 'light' | 'dark') => void;
  persona: VisitorPersona;
  onPersonaChange: (next: VisitorPersona) => void;
  onOpenCopilot: () => void;
  onOpenCV: () => void;
  onOpenMessageRaja: () => void;
  onTrackEvent: (metric: string) => void;
}

export default function HeroSection({
  theme,
  onThemeChange,
  persona,
  onPersonaChange,
  onOpenCopilot,
  onOpenCV,
  onOpenMessageRaja,
  onTrackEvent,
}: HeroSectionProps) {
  const activeConfig = PERSONA_CONFIGS[persona];

  return (
    <section id="overview" className="relative border-b border-slate-200 dark:border-white/[0.08] ai-radial-glow transition-colors duration-200">
      <div className="mx-auto max-w-[1280px] px-6 pt-10 pb-14 lg:pt-14 lg:pb-16">
        {/* Personalization Lens & Theme Bar */}
        <div className="mb-10 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-slate-200/80 dark:border-white/[0.06] pb-5">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            <span>Personalize view for your role</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="text-slate-900 dark:text-slate-300 font-medium">{activeConfig.roleTitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Persona Mode Tabs */}
            <div
              className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0C121E] p-1"
              role="tablist"
              aria-label="Visitor personalization mode"
            >
              {(Object.keys(PERSONA_CONFIGS) as VisitorPersona[]).map((key) => {
                const item = PERSONA_CONFIGS[key];
                const selected = persona === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onPersonaChange(key)}
                    className={`relative rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      selected
                        ? 'text-blue-700 dark:text-cyan-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="hero-persona-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-white dark:bg-cyan-400/15 border border-blue-600/25 dark:border-cyan-400/40 shadow-xs dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Theme Toggler */}
            <div
              className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0C121E] p-1"
              role="group"
              aria-label="Color theme switcher"
            >
              <button
                type="button"
                aria-pressed={theme === 'light'}
                onClick={() => onThemeChange('light')}
                className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  theme === 'light'
                    ? 'text-blue-700'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {theme === 'light' && (
                  <motion.span
                    layoutId="hero-theme-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-white border border-blue-600/25 shadow-xs"
                  />
                )}
                <Sun className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">White &amp; Blue</span>
              </button>

              <button
                type="button"
                aria-pressed={theme === 'dark'}
                onClick={() => onThemeChange('dark')}
                className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  theme === 'dark'
                    ? 'text-cyan-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {theme === 'dark' && (
                  <motion.span
                    layoutId="hero-theme-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-cyan-400/15 border border-cyan-400/40"
                  />
                )}
                <Moon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">Dark</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hero 2-Column Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Left Column: Editorial Identity & AI Focus */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="text-blue-600 dark:text-cyan-300 font-semibold">Technical Delivery Leader</span>
                <span aria-hidden="true">·</span>
                <span>Enterprise AI &amp; Cloud Architecture</span>
                <span aria-hidden="true">·</span>
                <span>Tata Consultancy Services</span>
              </div>

              <h1 className="font-display text-balance text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                Making complex enterprise AI systems clear.
              </h1>

              <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {RAJA_PROFILE.summary}
              </p>

              {/* Dynamic Persona Tailoring Callout */}
              <div className="mt-6 rounded-xl border border-blue-200/80 dark:border-white/[0.08] bg-blue-50/50 dark:bg-[#0C121E] p-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={persona}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  >
                    <div className="text-xs font-semibold text-blue-700 dark:text-cyan-300">
                      Tailored Focus · {activeConfig.label}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {activeConfig.headlineEmphasis}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
                onClick={onOpenCopilot}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 dark:bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-700 dark:hover:bg-cyan-300 cursor-pointer shadow-xs dark:shadow-none"
              >
                <Bot className="h-4 w-4" aria-hidden="true" />
                <span>Ask Raj&apos;s ChatBot</span>
              </motion.button>

              <motion.a
                href="#ai-studio"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-blue-500/50 hover:text-blue-700 dark:hover:border-cyan-400/50 dark:hover:text-cyan-200"
              >
                <span>Test Role Fit</span>
              </motion.a>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
                onClick={onOpenCV}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-transparent px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-slate-300 hover:text-slate-950 dark:hover:border-white/25 dark:hover:text-white cursor-pointer"
              >
                <span>View CV PDF</span>
              </motion.button>

              <a
                href={RAJA_PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                onClick={() => onTrackEvent('ref_linkedin')}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 dark:hover:text-cyan-300"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>

          {/* Right Column: Portrait & Direct AI/Contact Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#0C121E] p-6"
          >
            <div className="flex items-center gap-5">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#111A2B]">
                <img
                  src="/assets/raja-profile-2026.jpg"
                  alt="Raja Chatterjee portrait"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                  {RAJA_PROFILE.name}
                </div>
                <div className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Oracle HCM Fusion · Anthropic Claude Architect · React &amp; Node.js
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <span>Available for strategic leadership &amp; advisory</span>
                </div>
              </div>
            </div>

            <div className="my-5 border-t border-slate-200 dark:border-white/[0.06] pt-4">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Core Architecture Pillars</div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-800 dark:text-slate-200">
                <div className="rounded-lg bg-white dark:bg-[#111A2B] px-3 py-2 border border-slate-200/80 dark:border-white/[0.05]">
                  Production RAG &amp; MCP
                </div>
                <div className="rounded-lg bg-white dark:bg-[#111A2B] px-3 py-2 border border-slate-200/80 dark:border-white/[0.05]">
                  Oracle Cloud Fusion HCM
                </div>
                <div className="rounded-lg bg-white dark:bg-[#111A2B] px-3 py-2 border border-slate-200/80 dark:border-white/[0.05]">
                  React Micro-Frontends
                </div>
                <div className="rounded-lg bg-white dark:bg-[#111A2B] px-3 py-2 border border-slate-200/80 dark:border-white/[0.05]">
                  n8n &amp; Ollama Agents
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-200 dark:border-white/[0.06] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-400">Target Engagement</span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  Global Remote · BLR / HYD
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-medium text-slate-700 dark:text-slate-200">
                <div className="rounded-lg border border-slate-200/80 dark:border-white/[0.06] bg-white dark:bg-[#111A2B] px-2 py-1.5">
                  Delivery Lead
                </div>
                <div className="rounded-lg border border-slate-200/80 dark:border-white/[0.06] bg-white dark:bg-[#111A2B] px-2 py-1.5">
                  AI Architect
                </div>
                <div className="rounded-lg border border-slate-200/80 dark:border-white/[0.06] bg-white dark:bg-[#111A2B] px-2 py-1.5">
                  UI Principal
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={onOpenMessageRaja}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-950 whitespace-nowrap transition-colors hover:bg-blue-600 dark:hover:bg-cyan-300 cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Message Raja</span>
                </button>
                <a
                  href={RAJA_PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => onTrackEvent('ref_github')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#111A2B] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40 hover:text-blue-600 dark:hover:border-cyan-400/40 dark:hover:text-cyan-300"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={RAJA_PROFILE.credly}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#111A2B] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40 hover:text-blue-600 dark:hover:border-cyan-400/40 dark:hover:text-cyan-300"
                >
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Credly</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Metric Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.16, ease: EASE_OUT_EXPO }}
          className="mt-10 grid grid-cols-2 gap-6 border-t border-slate-200 dark:border-white/[0.08] pt-8 lg:grid-cols-4"
        >
          <div>
            <div className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">18+ Years</div>
            <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">Global IT Delivery · TCS, Cognizant, IBM</div>
          </div>
          <div>
            <div className="font-display text-2xl font-semibold text-blue-600 dark:text-cyan-300 tabular-nums">9 Credentials</div>
            <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">Anthropic Claude, Oracle AI &amp; HCM, Azure</div>
          </div>
          <div>
            <div className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">360° Ownership</div>
            <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">MAANG Payments, Retail &amp; UI Architecture</div>
          </div>
          <div>
            <div className="font-display text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">Live AI Stack</div>
            <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">Gemini RAG, JD Matcher, Sandbox &amp; MCP</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
