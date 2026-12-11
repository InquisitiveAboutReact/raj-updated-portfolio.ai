import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Award } from 'lucide-react';
import { CERTIFICATIONS, RAJA_PROFILE, TIMELINE_MILESTONES } from '../data/portfolioData';
import { EASE_OUT_EXPO, RevealBlock, StaggerContainer, StaggerItem } from './MotionPrimitives';

export default function CredentialsAndTimeline() {
  const [certFilter, setCertFilter] = useState<'all' | 'anthropic' | 'oracle' | 'safe' | 'cloud'>('all');

  const visibleCerts =
    certFilter === 'all' ? CERTIFICATIONS : CERTIFICATIONS.filter((c) => c.category === certFilter);

  return (
    <>
      {/* Certifications Section */}
      <section id="certifications" className="border-b border-slate-200 dark:border-white/[0.08] py-16 transition-colors duration-200">
        <div className="mx-auto max-w-[1280px] px-6">
          <RevealBlock className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">04. Verified Credentials</div>
              <h2 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
                Anthropic Claude, AI-Empowered SAFe, Oracle AI &amp; Cloud.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100/80 dark:bg-[#0C121E] p-1">
              {(
                [
                  { id: 'all', label: `All (${CERTIFICATIONS.length})` },
                  { id: 'anthropic', label: 'Anthropic Claude' },
                  { id: 'safe', label: 'SAFe Agile' },
                  { id: 'oracle', label: 'Oracle Cloud' },
                  { id: 'cloud', label: 'Azure & ITIL' },
                ] as const
              ).map((tab) => {
                const selected = certFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCertFilter(tab.id)}
                    className={`relative rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selected
                        ? 'text-white dark:text-cyan-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="cert-filter-active"
                        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-blue-600 dark:bg-cyan-400/15 border border-blue-600 dark:border-cyan-400/40"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </RevealBlock>

          <motion.div
            layout
            className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {visibleCerts.map((cert) => (
                <motion.article
                  layout
                  key={cert.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#0C121E] p-5 transition-colors hover:border-blue-500/40 dark:hover:border-cyan-400/35"
                >
                  <div>
                    {cert.image ? (
                      <div className="mb-4 flex h-36 items-center justify-center overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#06090F] p-3">
                        <img
                          src={cert.image}
                          alt={cert.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="max-h-full w-auto object-contain"
                        />
                      </div>
                    ) : (
                      <div className="mb-4 flex h-36 items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#06090F] text-blue-600 dark:text-cyan-300">
                        <Award className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}

                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {cert.issuer} · {cert.year}
                    </div>
                    <h3 className="font-display mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                      {cert.title}
                    </h3>
                  </div>

                  {cert.badgeUrl && (
                    <a
                      href={cert.badgeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 border-t border-slate-200/80 dark:border-white/[0.06] pt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <span>Verify on Credly</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={RAJA_PROFILE.credly}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] px-4 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:border-emerald-500/50 dark:hover:border-emerald-400/50"
            >
              <span>View Verified Credly Badges</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={RAJA_PROFILE.trailblazer}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/50 dark:hover:border-cyan-400/50"
            >
              <span>Salesforce Trailblazer Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Experience & Career History Section — Spacious Full-Width Editorial Ledger */}
      <section id="experience" className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/40 dark:bg-transparent py-20 transition-colors duration-200">
        <div className="mx-auto max-w-[1280px] px-6">
          <RevealBlock className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">05. Career History</div>
              <h2 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
                18+ years across global enterprise programs.
              </h2>
              <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Progression from hands-on systems engineering to leading high-throughput MAANG payments, global retail, and Oracle Cloud Fusion HCM transformations.
              </p>
            </div>

            <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              {TIMELINE_MILESTONES.length} Career Chapters · 2008 – Present
            </div>
          </RevealBlock>

          {/* Core Capabilities Strip */}
          <RevealBlock delay={0.04} className="mt-8 border-y border-slate-200 dark:border-white/[0.08] py-6">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4">
              Core Delivery &amp; Architecture Capabilities
            </div>
            <div className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
              {RAJA_PROFILE.coreSkills.map((skill) => (
                <div key={skill} className="flex items-start gap-2.5 text-xs font-medium leading-relaxed text-slate-700 dark:text-slate-200">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-cyan-400" aria-hidden="true" />
                  <span>{skill}</span>
                </div>
              ))}
            </div>
          </RevealBlock>

          {/* Spacious 12-Column Editorial Career Ledger */}
          <StaggerContainer className="mt-10 space-y-5">
            {TIMELINE_MILESTONES.map((item, idx) => (
              <StaggerItem key={`${item.company}-${idx}`}>
                <motion.article
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                  className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6 sm:p-8 shadow-2xs dark:shadow-none transition-colors hover:border-blue-500/40 dark:hover:border-cyan-400/35"
                >
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
                    {/* Left Column: Period, Organization, Client, Domain */}
                    <div className="lg:col-span-4 space-y-1.5">
                      <div className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-300 tabular-nums">
                        {item.period}
                      </div>
                      <h3 className="font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                        {item.company}
                      </h3>
                      {item.project && (
                        <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {item.project}
                        </div>
                      )}
                      <div className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                        {item.domain}
                      </div>
                    </div>

                    {/* Right Column: Role, Narrative Description, Structured Key Outcomes */}
                    <div className="lg:col-span-8 lg:border-l lg:border-slate-200/80 dark:lg:border-white/[0.08] lg:pl-10 space-y-4">
                      <div className="text-sm font-semibold text-blue-700 dark:text-cyan-200">
                        {item.role}
                      </div>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.description}
                      </p>

                      <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
                        {item.highlights.map((h) => (
                          <div
                            key={h}
                            className="flex items-start gap-2 text-xs leading-snug text-slate-600 dark:text-slate-400"
                          >
                            <span
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-cyan-400"
                              aria-hidden="true"
                            />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>
    </>
  );
}
