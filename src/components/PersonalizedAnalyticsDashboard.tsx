import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart3, Calendar, RefreshCw, Sparkles, TrendingUp } from 'lucide-react';
import { PERSONA_CONFIGS, type VisitorPersona } from '../data/portfolioData';
import { EASE_OUT_EXPO, RevealBlock, StaggerContainer, StaggerItem } from './MotionPrimitives';

interface AnalyticsPayload {
  totalVisitors: number;
  avgScrollDepth: string;
  avgScrollNumber: number;
  timelineEngagement: string;
  projectsEngagement: string;
  cvDownloads: number;
  copilotQueries: number;
  hireRequests: number;
  jdMatchExecuted: number;
  sandboxExecutions: number;
  topQuery: string;
  recentQueries: string[];
  referrals: Array<{
    source: string;
    count: number;
    percent: number;
    color: string;
  }>;
  chartData: Array<{
    date: string;
    heightPct: number;
    visitors: number;
    aiInteractions: number;
    active: boolean;
  }>;
}

interface InsightsPayload {
  ready: boolean;
  total: number;
  medianScore: number;
  topVerdict: string;
  topRequirements: Array<{ name: string; count: number; pct: number }>;
  topMissing: Array<{ name: string; count: number; pct: number }>;
  summary: string;
  updatedAt: string;
}

interface BriefPayload {
  headline: string;
  executiveSummary: string;
  topProofPoints: string[];
  suggestedNextAction: string;
}

interface PersonalizedAnalyticsDashboardProps {
  persona: VisitorPersona;
  refreshSignal: number;
  onPromptSelect: (prompt: string) => void;
}

export default function PersonalizedAnalyticsDashboard({
  persona,
  refreshSignal,
  onPromptSelect,
}: PersonalizedAnalyticsDashboardProps) {
  const todayStr = new Date().toISOString().split('T')[0];
  const getDaysAgoStr = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().split('T')[0];
  };

  const [rangePreset, setRangePreset] = useState<'7d' | '14d' | '30d'>('7d');
  const [startDate, setStartDate] = useState(() => getDaysAgoStr(6));
  const [endDate, setEndDate] = useState(todayStr);

  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [insights, setInsights] = useState<InsightsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const [brief, setBrief] = useState<BriefPayload | null>(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefError, setBriefError] = useState('');

  const personaConfig = PERSONA_CONFIGS[persona];

  const handlePresetRange = (preset: '7d' | '14d' | '30d') => {
    setRangePreset(preset);
    const days = preset === '7d' ? 6 : preset === '14d' ? 13 : 29;
    setStartDate(getDaysAgoStr(days));
    setEndDate(todayStr);
  };

  const fetchDashboardData = async () => {
    try {
      const [aRes, iRes] = await Promise.all([
        fetch(`/api/analytics?startDate=${startDate}&endDate=${endDate}`),
        fetch('/api/insights', { cache: 'no-store' }),
      ]);
      if (aRes.ok) {
        const aJson = await aRes.json();
        if (aJson?.data) setAnalytics(aJson.data);
      }
      if (iRes.ok) {
        const iJson = await iRes.json();
        setInsights(iJson);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [startDate, endDate, refreshSignal]);

  const handleGenerateBrief = async () => {
    setBriefLoading(true);
    setBriefError('');
    try {
      const res = await fetch('/api/personalized-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not generate brief.');
      setBrief(data);
    } catch (err: any) {
      setBriefError(err?.message || 'Unable to generate personalized brief.');
    } finally {
      setBriefLoading(false);
    }
  };

  return (
    <section id="analytics" className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/40 dark:bg-transparent py-16 transition-colors duration-200">
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Section Header + Date Controls */}
        <RevealBlock className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
              01. Personalized Analytics &amp; Telemetry
            </div>
            <h2 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
              Live portfolio intelligence, tailored for {personaConfig.label}.
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {personaConfig.focusSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-1">
              {(['7d', '14d', '30d'] as const).map((preset) => {
                const selected = rangePreset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handlePresetRange(preset)}
                    className={`relative rounded-md px-2.5 py-1 text-xs font-medium uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selected
                        ? 'text-blue-700 dark:text-cyan-300'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="analytics-range-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-blue-50 dark:bg-cyan-400/15 border border-blue-600/25 dark:border-cyan-400/40"
                      />
                    )}
                    <span className="relative z-10">{preset}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
              <input
                type="date"
                value={startDate}
                max={endDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start date"
                className="bg-transparent font-mono text-xs text-slate-800 dark:text-slate-200 focus:outline-none tabular-nums"
              />
              <span className="text-slate-400 dark:text-slate-600">–</span>
              <input
                type="date"
                value={endDate}
                min={startDate}
                max={todayStr}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End date"
                className="bg-transparent font-mono text-xs text-slate-800 dark:text-slate-200 focus:outline-none tabular-nums"
              />
            </div>

            <motion.button
              type="button"
              whileHover={{ rotate: 45 }}
              whileTap={{ scale: 0.92, rotate: 180 }}
              transition={{ duration: 0.2 }}
              onClick={fetchDashboardData}
              aria-label="Refresh analytics"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] text-slate-600 dark:text-slate-300 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:hover:border-cyan-400/40 dark:hover:text-cyan-300 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.button>
          </div>
        </RevealBlock>

        {/* Personalized AI Executive Brief Card */}
        <RevealBlock delay={0.05} className="mt-8 rounded-2xl border border-blue-200 dark:border-cyan-400/25 bg-white dark:bg-[#0C121E] p-6 shadow-xs dark:shadow-none">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>AI Executive Synthesis</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span className="text-slate-600 dark:text-slate-400 font-medium">{personaConfig.roleTitle}</span>
              </div>
              <h3 className="font-display mt-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
                {brief?.headline || `Generate a live AI brief calibrated for ${personaConfig.label}`}
              </h3>
            </div>

            <button
              type="button"
              onClick={handleGenerateBrief}
              disabled={briefLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 dark:bg-cyan-400 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 dark:hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{briefLoading ? 'Synthesizing...' : brief ? 'Regenerate Brief' : 'Generate Personalized Brief'}</span>
            </button>
          </div>

          {briefError && (
            <p className="mt-3 text-xs text-rose-600 dark:text-rose-400" role="alert">
              {briefError}
            </p>
          )}

          <AnimatePresence mode="wait">
            {brief ? (
              <motion.div
                key="brief-loaded"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
                className="mt-5 grid grid-cols-1 gap-6 border-t border-slate-200 dark:border-white/[0.06] pt-5 lg:grid-cols-12"
              >
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{brief.executiveSummary}</p>
                  <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">
                    Recommended next step: <span className="text-slate-700 dark:text-slate-300 font-normal">{brief.suggestedNextAction}</span>
                  </div>
                </div>
                <div className="lg:col-span-5 space-y-2 border-t border-slate-200 dark:border-white/[0.06] pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Key Proof Points</div>
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {brief.topProofPoints?.map((pt, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono text-blue-600 dark:text-cyan-400 tabular-nums">0{i + 1}.</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`brief-prompts-${persona}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 dark:border-white/[0.06] pt-4"
              >
                <span className="text-xs text-slate-600 dark:text-slate-400">Suggested AI prompts for {personaConfig.label}:</span>
                {personaConfig.recommendedPrompts.map((prompt) => (
                  <motion.button
                    key={prompt}
                    type="button"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => onPromptSelect(prompt)}
                    className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111A2B] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 transition-colors hover:border-blue-500/50 hover:text-blue-700 dark:hover:border-cyan-400/50 dark:hover:text-cyan-200 text-left cursor-pointer"
                  >
                    {prompt}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </RevealBlock>

        {/* 6-Metric Live Telemetry Grid */}
        {loading && !analytics ? (
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E]" />
            ))}
          </div>
        ) : (
          analytics && (
            <StaggerContainer className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-6">
              <MetricTile
                label="Total Visitors"
                value={analytics.totalVisitors.toLocaleString()}
                sub={`Avg scroll ${analytics.avgScrollDepth}`}
                accent="text-slate-900 dark:text-slate-50"
              />
              <MetricTile
                label="ChatBot Queries"
                value={analytics.copilotQueries.toLocaleString()}
                sub="RAG + Interview Twin"
                accent="text-blue-600 dark:text-cyan-300"
              />
              <MetricTile
                label="JD Fit Analyses"
                value={(insights?.total ?? analytics.jdMatchExecuted).toLocaleString()}
                sub={`Median ${insights ? Math.round(insights.medianScore) : 82}% fit`}
                accent="text-emerald-700 dark:text-emerald-400"
              />
              <MetricTile
                label="CV Downloads"
                value={analytics.cvDownloads.toLocaleString()}
                sub="Verified PDF requests"
                accent="text-slate-900 dark:text-slate-50"
              />
              <MetricTile
                label="Sandbox Runs"
                value={analytics.sandboxExecutions.toLocaleString()}
                sub="Agent workflow traces"
                accent="text-blue-600 dark:text-cyan-300"
              />
              <MetricTile
                label="Hire & Contact"
                value={analytics.hireRequests.toLocaleString()}
                sub={`Projects view ${analytics.projectsEngagement}`}
                accent="text-slate-900 dark:text-slate-50"
              />
            </StaggerContainer>
          )
        )}

        {/* Main Dashboard Visualization Row */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Traffic & AI Interaction Chart */}
          <RevealBlock delay={0.05} className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  <BarChart3 className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
                  <span>Traffic &amp; AI Engagement Over Time</span>
                </div>
                <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                  Daily visitor activity and AI feature interactions
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-blue-600 dark:bg-cyan-400" />
                  Visitors
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-emerald-600 dark:bg-emerald-400" />
                  AI Queries
                </span>
              </div>
            </div>

            <div className="mt-8 flex h-56 items-end gap-2 sm:gap-3 border-b border-slate-200 dark:border-white/[0.08] pb-3">
              {analytics?.chartData.map((bar, idx) => {
                const isHovered = hoveredBar === idx;
                return (
                  <div
                    key={bar.date + idx}
                    onMouseEnter={() => setHoveredBar(idx)}
                    onMouseLeave={() => setHoveredBar(null)}
                    className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <AnimatePresence>
                      {(isHovered || bar.active) && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.15 }}
                          className="pointer-events-none absolute -top-9 z-10 whitespace-nowrap rounded-md border border-slate-200 dark:border-white/[0.12] bg-slate-900 dark:bg-[#06090F] px-2 py-1 font-mono text-[11px] text-white dark:text-slate-100 tabular-nums shadow-lg"
                        >
                          {bar.visitors} visits · {bar.aiInteractions} AI
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div className="flex w-full items-end justify-center gap-1 h-44">
                      <motion.div
                        initial={{ scaleY: 0.08 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.5, delay: Math.min(idx * 0.03, 0.3), ease: EASE_OUT_EXPO }}
                        style={{ height: `${bar.heightPct}%`, transformOrigin: 'bottom' }}
                        className={`w-full max-w-[18px] rounded-t-sm transition-colors duration-150 ${
                          bar.active || isHovered
                            ? 'bg-blue-600 dark:bg-cyan-400'
                            : 'bg-blue-600/45 dark:bg-cyan-400/50'
                        }`}
                      />
                      <motion.div
                        initial={{ scaleY: 0.08 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.5, delay: Math.min(idx * 0.03 + 0.05, 0.35), ease: EASE_OUT_EXPO }}
                        style={{
                          height: `${Math.max(16, Math.round(bar.heightPct * 0.48))}%`,
                          transformOrigin: 'bottom',
                        }}
                        className="w-full max-w-[10px] rounded-t-sm bg-emerald-500/85 dark:bg-emerald-400/75"
                      />
                    </div>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums truncate max-w-full">
                      {bar.date}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Recent Queries & Section Funnel */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Recent ChatBot Prompts</div>
                <div className="space-y-1.5">
                  {(analytics?.recentQueries || []).slice(0, 3).map((q, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onPromptSelect(q)}
                      className="block w-full truncate rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#111A2B] px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-300 transition-colors hover:border-blue-500/40 hover:text-blue-700 dark:hover:border-cyan-400/40 dark:hover:text-cyan-200 cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Traffic Referral Attribution</div>
                <div className="space-y-2">
                  {(analytics?.referrals || []).slice(0, 4).map((ref) => (
                    <div key={ref.source} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-700 dark:text-slate-300 truncate">{ref.source}</span>
                      <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                        <span className="text-slate-500 dark:text-slate-400">{ref.percent}%</span>
                        <span className="text-slate-900 dark:text-slate-200 w-10 text-right">{ref.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </RevealBlock>

          {/* Right: Live Recruiter Skill Demand Insights */}
          <RevealBlock delay={0.1} className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6 flex flex-col justify-between shadow-xs dark:shadow-none">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Recruiter Demand Intelligence</span>
                </div>
                <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums font-medium">
                  {insights?.topVerdict || 'Strong fit'}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {insights?.summary ||
                  'Aggregate statistics from live job description evaluations. Only counts are displayed.'}
              </p>

              {/* Top Requirements Checked */}
              <div className="mt-6">
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-3">
                  Most Requested Skills in Evaluated JDs
                </div>
                <div className="space-y-3">
                  {(insights?.topRequirements || []).slice(0, 5).map((req, idx) => (
                    <div key={req.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-800 dark:text-slate-200">{req.name}</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {req.pct}% ({req.count})
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
                        <motion.div
                          initial={{ scaleX: 0.06 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.55, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                          className="h-full rounded-full bg-blue-600 dark:bg-cyan-400"
                          style={{
                            width: `${Math.max(4, Math.min(100, req.pct))}%`,
                            transformOrigin: 'left',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Most Often Missing */}
              <div className="mt-6 border-t border-slate-200 dark:border-white/[0.06] pt-5">
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-3">
                  Frequent Gap Flags Across JDs
                </div>
                <div className="space-y-2.5">
                  {(insights?.topMissing || []).slice(0, 3).map((gap) => (
                    <div key={gap.name} className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 dark:text-slate-300">{gap.name}</span>
                      <span className="font-mono text-amber-700 dark:text-amber-300 tabular-nums">{gap.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 dark:border-white/[0.06] pt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Section Engagement: Timeline {analytics?.timelineEngagement || '68%'}</span>
              <a href="#ai-studio" className="text-blue-600 hover:text-blue-700 dark:text-cyan-300 dark:hover:text-cyan-200 font-medium whitespace-nowrap">
                Run JD Match →
              </a>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}

function MetricTile({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <StaggerItem>
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
        className="h-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-4 transition-colors hover:border-blue-500/35 dark:hover:border-white/[0.16] shadow-xs dark:shadow-none"
      >
        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{label}</div>
        <div className={`font-display mt-1.5 text-2xl font-semibold tabular-nums ${accent}`}>
          {value}
        </div>
        <div className="mt-1 text-[11px] text-slate-500 truncate">{sub}</div>
      </motion.div>
    </StaggerItem>
  );
}
