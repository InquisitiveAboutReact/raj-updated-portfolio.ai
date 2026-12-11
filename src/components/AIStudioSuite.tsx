import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Braces,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Cpu,
  Database,
  FileText,
  FileUp,
  GitBranch,
  Globe,
  Layers,
  MessageSquareCode,
  Mic,
  MicOff,
  MousePointerClick,
  Paperclip,
  Pause,
  Pencil,
  Play,
  Plug,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Terminal,
  Volume2,
  VolumeX,
  Webhook,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import { PERSONA_CONFIGS, SAMPLE_JDS, type VisitorPersona } from '../data/portfolioData';
import { EASE_OUT_EXPO, RevealBlock } from './MotionPrimitives';
import ArchitectureEstimatorTab from './ArchitectureEstimatorTab';

export type AIStudioTab = 'matcher' | 'copilot' | 'sandbox' | 'interview' | 'mcp' | 'arch';

interface AIStudioSuiteProps {
  persona: VisitorPersona;
  activeTab: AIStudioTab;
  onTabChange: (tab: AIStudioTab) => void;
  queuedPrompt: string | null;
  onClearQueuedPrompt: () => void;
  onAnalyticsUpdate: () => void;
  onOpenCV: () => void;
}

const TABS: Array<{ id: AIStudioTab; label: string; icon: React.ReactNode }> = [
  { id: 'matcher', label: 'JD Skill Matcher', icon: <Layers className="h-3.5 w-3.5" /> },
  { id: 'copilot', label: "Raj's ChatBot", icon: <Bot className="h-3.5 w-3.5" /> },
  { id: 'sandbox', label: 'Agent Sandbox', icon: <Workflow className="h-3.5 w-3.5" /> },
  { id: 'interview', label: 'Interview Sim', icon: <MessageSquareCode className="h-3.5 w-3.5" /> },
  { id: 'mcp', label: 'MCP Explorer', icon: <Cpu className="h-3.5 w-3.5" /> },
  { id: 'arch', label: 'Architecture Lab', icon: <BookOpen className="h-3.5 w-3.5" /> },
];

export default function AIStudioSuite({
  persona,
  activeTab,
  onTabChange,
  queuedPrompt,
  onClearQueuedPrompt,
  onAnalyticsUpdate,
  onOpenCV,
}: AIStudioSuiteProps) {
  const [localQueuedPrompt, setLocalQueuedPrompt] = useState<string | null>(null);

  return (
    <section id="ai-studio" className="border-b border-slate-200 dark:border-white/[0.08] py-16 transition-colors duration-200">
      <div className="mx-auto max-w-[1280px] px-6">
        <RevealBlock className="flex flex-col gap-5">
          <div>
            <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">02. Interactive AI Workspace</div>
            <h2 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
              Verify skills, query the RAG engine, and test live protocols.
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every tool below runs against Raja’s grounded career knowledge base and live server-side Gemini endpoints.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 self-start rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-100/80 dark:bg-[#0C121E] p-1"
            role="tablist"
            aria-label="AI Workspace tools"
          >
            {TABS.map((t) => {
              const selected = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onTabChange(t.id)}
                  className={`relative inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'text-white dark:text-slate-950 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="ai-studio-active-tab"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-blue-600 dark:bg-cyan-400"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    {t.icon}
                    <span>{t.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </RevealBlock>

        <RevealBlock delay={0.05} className="mt-8 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6 sm:p-8 shadow-xs dark:shadow-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            >
              {activeTab === 'matcher' && <JDMatcherPanel onAnalyticsUpdate={onAnalyticsUpdate} />}
              {activeTab === 'copilot' && (
                <RAGCopilotPanel
                  persona={persona}
                  queuedPrompt={queuedPrompt ?? localQueuedPrompt}
                  onClearQueuedPrompt={() => {
                    onClearQueuedPrompt();
                    setLocalQueuedPrompt(null);
                  }}
                  onAnalyticsUpdate={onAnalyticsUpdate}
                  onOpenCV={onOpenCV}
                />
              )}
              {activeTab === 'sandbox' && <AgentSandboxPanel onAnalyticsUpdate={onAnalyticsUpdate} />}
              {activeTab === 'interview' && <InterviewSimulatorPanel onAnalyticsUpdate={onAnalyticsUpdate} />}
              {activeTab === 'mcp' && <MCPExplorerPanel />}
              {activeTab === 'arch' && (
                <ArchitectureEstimatorTab
                  onDiscussInCopilot={(prompt) => {
                    setLocalQueuedPrompt(prompt);
                    onTabChange('copilot');
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </RevealBlock>
      </div>
    </section>
  );
}

/* ==================== 1. JD Skill Matcher ==================== */

interface JDResult {
  score: number;
  verdict: string;
  summary: string;
  matchedSkills: Array<{ skill: string; strength: string; evidence: string; source: string | null }>;
  gaps: Array<{ skill: string; priority: string; note: string }>;
  scoring?: { met: number; partial: number; missing: number; capApplied?: boolean };
}

function JDMatcherPanel({ onAnalyticsUpdate }: { onAnalyticsUpdate: () => void }) {
  const [jdText, setJdText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<JDResult | null>(null);

  const fileToBase64 = (f: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = () => reject(new Error('Could not read file.'));
      reader.readAsDataURL(f);
    });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    if (picked.size > 3 * 1024 * 1024) {
      setError('File exceeds 3 MB limit.');
      return;
    }
    setFile(picked);
    setError('');
  };

  const handleRunMatch = async () => {
    if (!file && !jdText.trim()) {
      setError('Paste a job description, pick a sample JD, or upload a .txt/.docx/.pdf file.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const payload = file
        ? { fileName: file.name, fileBase64: await fileToBase64(file) }
        : { jd: jdText.trim() };

      const res = await fetch('/api/match-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not analyze job description.');
      setResult(data);
      onAnalyticsUpdate();
    } catch (err: any) {
      setError(err?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const scoreAccent =
    (result?.score ?? 0) >= 80
      ? 'text-emerald-600 dark:text-emerald-400'
      : (result?.score ?? 0) >= 60
        ? 'text-blue-600 dark:text-cyan-300'
        : 'text-amber-600 dark:text-amber-300';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
            Live Job Description Skill Matcher
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Scores requirement-by-requirement compatibility using only Raja’s verified profile evidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SAMPLE_JDS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setFile(null);
                setJdText(sample.content);
                setError('');
              }}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#111A2B] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors hover:border-blue-500/50 dark:hover:border-cyan-400/50 hover:text-blue-700 dark:hover:text-cyan-200 whitespace-nowrap cursor-pointer"
            >
              Load: {sample.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <textarea
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            disabled={loading || Boolean(file)}
            rows={6}
            placeholder={
              file
                ? `Using uploaded file: ${file.name}. Clear file to paste text instead.`
                : 'Paste a job description or a comma-separated skill list (e.g. React, Oracle HCM, RAG, Docker, SAFe Agile)...'
            }
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/75 dark:bg-[#06090F] p-4 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none disabled:opacity-50"
          />
        </div>

        <div className="lg:col-span-3 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#111A2B] p-4">
          <div>
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300">Document Upload</div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Supports .txt, .docx, and .pdf up to 3 MB.</p>
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-blue-400/60 dark:border-cyan-400/40 bg-blue-50 dark:bg-cyan-400/10 px-3 py-2.5 text-xs font-medium text-blue-700 dark:text-cyan-300 hover:bg-blue-100/70 dark:hover:bg-cyan-400/15">
            <FileUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{file ? file.name : 'Upload JD File'}</span>
            <input
              type="file"
              accept=".txt,.docx,.pdf"
              onChange={handleFileChange}
              disabled={loading}
              className="hidden"
            />
          </label>

          {file && (
            <button
              type="button"
              onClick={() => setFile(null)}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 underline cursor-pointer"
            >
              Remove uploaded file
            </button>
          )}

          <button
            type="button"
            onClick={handleRunMatch}
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 dark:bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 transition-colors hover:bg-blue-700 dark:hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Analyzing Fit...' : 'Run AI Fit Analysis'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200" role="alert">
          {error}
        </div>
      )}

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/60 dark:bg-[#06090F] p-6 space-y-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-white/[0.08] pb-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Verified Fit Verdict</div>
                <div className={`font-display text-xl font-semibold ${scoreAccent}`}>{result.verdict}</div>
                {result.scoring && (
                  <div className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Met {result.scoring.met} · Partial {result.scoring.partial} · Missing {result.scoring.missing}
                    {result.scoring.capApplied ? ' · Capped (missing must-have)' : ''}
                  </div>
                )}
              </div>
              <div className={`font-display text-4xl font-semibold tabular-nums ${scoreAccent}`}>
                {result.score}%
              </div>
            </div>

            {result.summary && <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{result.summary}</p>}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div>
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-3">
                  Matched Evidence ({result.matchedSkills.length})
                </div>
                <div className="space-y-2.5">
                  {result.matchedSkills.map((m, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, delay: Math.min(idx * 0.04, 0.25), ease: EASE_OUT_EXPO }}
                      className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{m.skill}</span>
                        <span className={m.strength === 'strong' ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-blue-600 dark:text-cyan-300 font-medium'}>
                          {m.strength === 'strong' ? 'Strong' : 'Partial'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{m.evidence}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-amber-700 dark:text-amber-300 mb-3">
                  Role Gaps ({result.gaps.length})
                </div>
                {result.gaps.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-4 text-xs text-slate-600 dark:text-slate-400">
                    No critical gaps detected against this job description.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {result.gaps.map((g, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24, delay: Math.min(idx * 0.04, 0.25), ease: EASE_OUT_EXPO }}
                        className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-3"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{g.skill}</span>
                          <span className="text-amber-700 dark:text-amber-300 uppercase font-mono text-[11px]">{g.priority}</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{g.note}</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==================== 2. Raj's ChatBot (Grounded RAG) ==================== */

interface ChatMessage {
  id: number;
  sender: 'user' | 'assistant';
  text: string;
  sources?: string[];
  action?: 'download_cv' | null;
  isFallback?: boolean;
  isError?: boolean;
  isStopped?: boolean;
  failedQuery?: string;
  promptText?: string;
}

const CHAT_PROGRESS_STAGES = [
  {
    headline: 'Processing your request......',
    detail: 'Tokenizing query & initializing RAG pipeline',
    badge: 'Step 1/4 · Query Parse',
  },
  {
    headline: 'Checking the knowledge base......',
    detail: 'Chunking & scoring verified profile entries',
    badge: 'Step 2/4 · Chunk Retrieval',
  },
  {
    headline: 'Cross-checking context chunks......',
    detail: 'Synthesizing grounded response via AI engine',
    badge: 'Step 3/4 · Grounded RAG',
  },
  {
    headline: 'Almost there......',
    detail: 'Verifying citations & formatting final reply',
    badge: 'Step 4/4 · Finalizing',
  },
];

interface AttachedChatDocument {
  fileName: string;
  content: string;
  wordCount: number;
  truncated?: boolean;
}

const DOC_QUICK_PROMPTS = [
  'How does Raja’s experience align with this document?',
  'Identify key technical risks or governance gaps in this brief',
  'What interview questions should we ask Raja based on this brief?',
];

function RAGCopilotPanel({
  persona,
  queuedPrompt,
  onClearQueuedPrompt,
  onAnalyticsUpdate,
  onOpenCV,
}: {
  persona: VisitorPersona;
  queuedPrompt: string | null;
  onClearQueuedPrompt: () => void;
  onAnalyticsUpdate: () => void;
  onOpenCV: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'assistant',
      text: "Hello! I am Raj's ChatBot. Ask about his 18+ years across TCS, Cognizant, and IBM, Oracle Cloud Fusion HCM & Payroll, Anthropic Claude certifications, or drop a private architecture brief (.pdf, .docx, .txt, .md) directly onto the chat window for contextual Q&A.",
      sources: ['exp-overall', 'cert-summary'],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [speakingMessageId, setSpeakingMessageId] = useState<number | null>(null);

  const [attachedDoc, setAttachedDoc] = useState<AttachedChatDocument | null>(null);
  const [docUploading, setDocUploading] = useState(false);
  const [docError, setDocError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const dragCounterRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const userStoppedRef = useRef(false);
  const speechSessionRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const voiceCancelRef = useRef(false);
  const voiceTimeoutRef = useRef<number | null>(null);
  const speechRecRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const releaseAudioStream = () => {
    if (voiceTimeoutRef.current !== null) {
      window.clearTimeout(voiceTimeoutRef.current);
      voiceTimeoutRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
  };

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      voiceCancelRef.current = true;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (speechRecRef.current) {
        try {
          speechRecRef.current.abort();
        } catch {
          // ignore
        }
      }
      releaseAudioStream();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speechSupported =
    typeof window !== 'undefined' &&
    ((Boolean(navigator?.mediaDevices?.getUserMedia) && typeof MediaRecorder !== 'undefined') ||
      'SpeechRecognition' in window ||
      'webkitSpeechRecognition' in window);

  const handleAttachFile = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['pdf', 'docx', 'txt', 'md'].includes(ext)) {
      setDocError('Unsupported file type. Drop a .pdf, .docx, .txt, or .md document.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setDocError('File exceeds the 3 MB limit.');
      return;
    }
    setDocUploading(true);
    setDocError('');
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/chat/extract-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, fileBase64: base64 }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not extract readable text from document.');
      }
      setAttachedDoc({
        fileName: data.fileName,
        content: data.content,
        wordCount: data.wordCount,
        truncated: Boolean(data.truncated),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'assistant',
          text: `Private brief attached for this session: ${data.fileName} (${data.wordCount.toLocaleString()} words extracted${data.truncated ? ', trimmed to context window' : ''}). Ask any question comparing this document against Raja’s experience.`,
          sources: ['attached-doc'],
        },
      ]);
    } catch (err: any) {
      setDocError(err?.message || 'Unable to process dropped file.');
    } finally {
      setDocUploading(false);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current += 1;
    if (e.dataTransfer?.types?.includes('Files')) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging && e.dataTransfer?.types?.includes('Files')) {
      setIsDragging(true);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped && !docUploading) {
      void handleAttachFile(dropped);
    }
  };

  useEffect(() => {
    if (!loading) {
      setLoadingStage(0);
      return;
    }
    const t1 = window.setTimeout(() => setLoadingStage(1), 850);
    const t2 = window.setTimeout(() => setLoadingStage(2), 2100);
    const t3 = window.setTimeout(() => setLoadingStage(3), 4200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [loading]);

  const stopGenerating = () => {
    if (!loading) return;
    userStoppedRef.current = true;
    abortControllerRef.current?.abort();
  };

  const sendMessage = async (
    textOverride?: string,
    retryOpts?: boolean | { isRetry?: boolean; replaceMessageId?: number }
  ) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const isRetry = typeof retryOpts === 'boolean' ? retryOpts : Boolean(retryOpts?.isRetry);
    const replaceMessageId =
      typeof retryOpts === 'object' ? retryOpts?.replaceMessageId : undefined;

    setMessages((prev) => {
      const base = isRetry
        ? prev.filter(
            (m) =>
              m.id !== replaceMessageId &&
              !((m.isError || m.isStopped) && m.failedQuery === query)
          )
        : prev;
      return isRetry ? base : [...base, { id: Date.now(), sender: 'user', text: query }];
    });
    if (!textOverride) setInput('');
    setLoadingStage(0);
    setLoading(true);
    userStoppedRef.current = false;

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 30000);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          ...(attachedDoc
            ? {
                documentContext: {
                  fileName: attachedDoc.fileName,
                  content: attachedDoc.content,
                },
              }
            : {}),
        }),
        signal: controller.signal,
      });
      const raw = await res.text();
      let data: any = null;
      try {
        data = raw ? JSON.parse(raw) : null;
      } catch {
        data = null;
      }
      if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status}). Please try again.`);
      }
      if (!data || typeof data.answer !== 'string' || !data.answer.trim()) {
        throw new Error(
          "AI chatbot can't respond right now — please try again after some time, or tap Resend."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'assistant',
          text: data.answer.trim(),
          sources: data.sources || [],
          action: data.action || null,
          isFallback: Boolean(data.isFallback),
          promptText: query,
        },
      ]);
      onAnalyticsUpdate();
    } catch (err: any) {
      const wasStoppedByUser = err?.name === 'AbortError' && userStoppedRef.current;
      const message = wasStoppedByUser
        ? 'Response generation stopped.'
        : err?.name === 'AbortError'
          ? "AI chatbot can't respond right now — the upstream AI took too long to answer. Please try again after some time."
          : err?.message || "AI chatbot can't respond right now — please try again after some time.";
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'assistant',
          text: message,
          isError: !wasStoppedByUser,
          isStopped: wasStoppedByUser,
          failedQuery: query,
          promptText: query,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      userStoppedRef.current = false;
      setLoading(false);
    }
  };

  const handleEditMessage = (text: string) => {
    setInput(text);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleResendUserMessage = (msgIndex: number, text: string) => {
    const nextMsg = messages[msgIndex + 1];
    const hasTrailingStoppedOrError =
      nextMsg?.sender === 'assistant' &&
      (nextMsg.isStopped || nextMsg.isError) &&
      nextMsg.failedQuery === text;
    void sendMessage(text, hasTrailingStoppedOrError);
  };

  useEffect(() => {
    if (queuedPrompt) {
      sendMessage(queuedPrompt);
      onClearQueuedPrompt();
    }
  }, [queuedPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, loading, loadingStage]);

  const stopSpeak = () => {
    speechSessionRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  };

  const toggleSpeak = (messageId: number, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingMessageId === messageId) {
      stopSpeak();
      return;
    }

    const sessionId = ++speechSessionRef.current;
    window.speechSynthesis.cancel();
    setSpeakingMessageId(messageId);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => {
      if (speechSessionRef.current === sessionId) {
        setSpeakingMessageId(null);
      }
    };
    utterance.onerror = () => {
      if (speechSessionRef.current === sessionId) {
        setSpeakingMessageId(null);
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  const stopVoiceRecording = (discard = false) => {
    voiceCancelRef.current = discard;
    if (voiceTimeoutRef.current !== null) {
      window.clearTimeout(voiceTimeoutRef.current);
      voiceTimeoutRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        releaseAudioStream();
      }
    } else if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    } else {
      releaseAudioStream();
    }
    setIsListening(false);
  };

  const toggleVoiceInput = async () => {
    if (isTranscribing) return;
    if (isListening) {
      stopVoiceRecording(false);
      return;
    }

    setVoiceError('');
    const canMediaRecord =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== 'undefined';

    if (canMediaRecord) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioStreamRef.current = stream;
        audioChunksRef.current = [];
        voiceCancelRef.current = false;

        const preferredMime =
          ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((m) =>
            MediaRecorder.isTypeSupported(m)
          ) || '';

        const recorder = new MediaRecorder(stream, preferredMime ? { mimeType: preferredMime } : undefined);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          const capturedMime = recorder.mimeType || preferredMime || 'audio/webm';
          const chunks = [...audioChunksRef.current];
          audioChunksRef.current = [];
          const cancelled = voiceCancelRef.current;
          releaseAudioStream();
          setIsListening(false);

          if (cancelled || chunks.length === 0) return;

          const audioBlob = new Blob(chunks, { type: capturedMime });
          if (audioBlob.size < 400) {
            setVoiceError('Recording was too short. Hold/speak a bit longer and try again.');
            return;
          }

          setIsTranscribing(true);
          try {
            const base64 = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
              reader.onerror = () => reject(new Error('Could not read recorded audio.'));
              reader.readAsDataURL(audioBlob);
            });

            const res = await fetch('/api/chat/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: base64, mimeType: capturedMime }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data?.error || 'Could not transcribe voice audio.');
            }
            const transcript = typeof data?.transcript === 'string' ? data.transcript.trim() : '';
            if (!transcript) {
              setVoiceError('No clear speech detected — please try again closer to your mic.');
              return;
            }
            setInput((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
            window.setTimeout(() => inputRef.current?.focus(), 0);
          } catch (err: any) {
            setVoiceError(err?.message || 'Voice transcription failed. Please try again.');
          } finally {
            setIsTranscribing(false);
          }
        };

        recorder.onerror = () => {
          releaseAudioStream();
          setIsListening(false);
          setVoiceError('Microphone recording encountered an error. Please try again.');
        };

        recorder.start(250);
        setIsListening(true);
        voiceTimeoutRef.current = window.setTimeout(() => stopVoiceRecording(false), 30000);
        return;
      } catch (err: any) {
        releaseAudioStream();
        setIsListening(false);
        const name = err?.name || '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
          setVoiceError(
            'Microphone access was blocked by browser or embed permissions. Allow mic access in your browser site settings and retry.'
          );
          return;
        }
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setVoiceError('No microphone device found on this system.');
          return;
        }
        if (name === 'NotReadableError' || name === 'TrackStartError') {
          setVoiceError('Microphone is busy in another app. Close other audio apps and retry.');
          return;
        }
        setVoiceError(err?.message || 'Unable to start microphone.');
        return;
      }
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceError('Voice input is not supported in this browser.');
      return;
    }

    const rec = new SR();
    speechRecRef.current = rec;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onstart = () => setIsListening(true);
    rec.onend = () => {
      speechRecRef.current = null;
      setIsListening(false);
    };
    rec.onerror = (e: any) => {
      speechRecRef.current = null;
      setIsListening(false);
      if (e?.error !== 'aborted') {
        setVoiceError(`Voice recognition error (${e?.error || 'unknown'}). Please check mic permissions.`);
      }
    };
    rec.onresult = (e: any) => {
      const transcript = e.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setInput((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
        window.setTimeout(() => inputRef.current?.focus(), 0);
      }
    };
    rec.start();
  };

  const quickPrompts = [
    ...PERSONA_CONFIGS[persona].recommendedPrompts,
    'Show me Raja’s CV / Resume',
  ];

  const activeProgress = CHAT_PROGRESS_STAGES[loadingStage] || CHAT_PROGRESS_STAGES[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
            Raj&apos;s ChatBot
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Answers strictly from retrieved career, certification, and project chunks.
          </p>
        </div>

        {speakingMessageId !== null && (
          <button
            type="button"
            onClick={stopSpeak}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/25 cursor-pointer"
          >
            <VolumeX className="h-3.5 w-3.5" />
            <span>Stop Audio</span>
          </button>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {(attachedDoc ? DOC_QUICK_PROMPTS : quickPrompts).map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(q)}
            className="rounded-lg border border-[#DCD0BA] dark:border-white/[0.08] bg-[#F7F1E6] dark:bg-[#111A2B] px-3 py-1.5 text-xs font-medium text-stone-800 dark:text-slate-200 transition-colors hover:border-blue-600 hover:bg-[#EFE6D5] hover:text-blue-700 dark:hover:border-cyan-400/50 dark:hover:bg-[#111A2B] dark:hover:text-cyan-200 text-left cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Warm Beige ChatBot Console in White & Blue Theme (Dark Theme unchanged) + Drag-and-Drop Brief Zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-2xl border transition-colors shadow-sm dark:shadow-none ${
          isDragging
            ? 'border-blue-600 dark:border-cyan-400 bg-[#EFE6D5] dark:bg-[#0A101B]'
            : 'border-[#DDD0BA] dark:border-white/[0.08] bg-[#F5EFE4] dark:bg-[#06090F]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            e.target.value = '';
            if (picked && !docUploading) void handleAttachFile(picked);
          }}
          className="hidden"
        />

        {/* Drag-and-Drop Visual Overlay */}
        <AnimatePresence>
          {isDragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-blue-600 dark:border-cyan-400 bg-[#F5EFE4]/95 dark:bg-[#06090F]/95 p-6 text-center backdrop-blur-xs"
            >
              <FileUp className="h-8 w-8 text-blue-700 dark:text-cyan-300" aria-hidden="true" />
              <div className="font-display text-base font-semibold text-stone-900 dark:text-slate-100">
                Drop private architecture doc or technical brief
              </div>
              <p className="text-xs text-stone-600 dark:text-slate-400">
                Supports .pdf, .docx, .txt, and .md (max 3 MB) — session-only, never stored in public logs
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Console Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDD0BA] dark:border-white/[0.08] bg-[#ECE2D0] dark:bg-[#0A101B] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-stone-900 dark:text-slate-200">
            <Bot className="h-4 w-4 text-blue-700 dark:text-cyan-300" aria-hidden="true" />
            <span>Raj&apos;s ChatBot · Verified RAG Console</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={docUploading || loading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4C6AE] dark:border-white/[0.12] bg-[#FFFDF9] dark:bg-[#111A2B] px-2.5 py-1 text-[11px] font-medium text-stone-800 dark:text-slate-200 hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300 disabled:opacity-50 cursor-pointer"
            >
              <Paperclip className="h-3 w-3" aria-hidden="true" />
              <span>{docUploading ? 'Reading doc...' : attachedDoc ? 'Replace Brief' : 'Drop / Attach Brief'}</span>
            </button>
            <span className="hidden sm:inline font-mono text-[11px] font-medium text-stone-600 dark:text-cyan-300/80">
              Chunk Retrieval · Instant Fallback
            </span>
          </div>
        </div>

        {/* Ephemeral Attached Private Brief Status Bar */}
        {(attachedDoc || docError || docUploading) && (
          <div className="border-b border-[#DDD0BA] dark:border-white/[0.08] bg-[#F0E7D6] dark:bg-[#0C121E] px-4 py-2 text-xs">
            {docError ? (
              <div className="flex items-center justify-between gap-2 text-rose-700 dark:text-rose-300">
                <span>{docError}</span>
                <button
                  type="button"
                  onClick={() => setDocError('')}
                  aria-label="Dismiss upload error"
                  className="text-rose-700 dark:text-rose-300 hover:opacity-75 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : docUploading ? (
              <div className="flex items-center gap-2 text-blue-700 dark:text-cyan-300">
                <FileText className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                <span>Extracting text securely for session-only contextual Q&amp;A...</span>
              </div>
            ) : (
              attachedDoc && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-blue-700 dark:text-cyan-300" aria-hidden="true" />
                    <span className="font-semibold text-stone-900 dark:text-slate-100 truncate">
                      {attachedDoc.fileName}
                    </span>
                    <span className="font-mono text-[11px] text-stone-600 dark:text-slate-400 shrink-0">
                      · {attachedDoc.wordCount.toLocaleString()} words · Private session only
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedDoc(null)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#D4C6AE] dark:border-white/[0.12] bg-[#FFFDF9] dark:bg-[#111A2B] px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                    <span>Clear Brief</span>
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {/* Chat Log */}
        <div className="h-80 overflow-y-auto bg-[#F5EFE4] dark:bg-[#06090F] p-4 space-y-4">
          {messages.map((msg, msgIndex) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 dark:bg-cyan-400/15 border border-blue-700/80 dark:border-cyan-400/30 text-white dark:text-slate-100 shadow-xs dark:shadow-none'
                    : msg.isStopped
                      ? 'bg-[#EFE6D5] dark:bg-[#111A2B] border border-[#D4C6AE] dark:border-white/[0.12] text-stone-700 dark:text-slate-300'
                      : msg.isError || msg.isFallback
                        ? 'bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-amber-950 dark:text-amber-100'
                        : 'bg-[#FFFDF9] dark:bg-[#0C121E] border border-[#E2D6C1] dark:border-white/[0.08] text-stone-800 dark:text-slate-200 shadow-2xs dark:shadow-none'
                }`}
              >
                {msg.text}

                {msg.action === 'download_cv' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onOpenCV}
                      className="rounded-lg bg-blue-600 dark:bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300 cursor-pointer"
                    >
                      Open CV Preview
                    </button>
                    <a
                      href="/Raja_Chatterjee_CV.pdf"
                      download="Raja_Chatterjee_CV.pdf"
                      className="rounded-lg border border-[#D4C6AE] dark:border-white/[0.15] px-3 py-1.5 text-xs font-medium text-stone-800 dark:text-slate-200 hover:border-blue-600 dark:hover:border-cyan-400/50"
                    >
                      Download PDF
                    </a>
                  </div>
                )}

                {msg.sender === 'assistant' && (msg.isError || msg.isStopped) && msg.failedQuery && (
                  <div
                    className={`mt-2.5 flex items-center justify-between gap-3 border-t pt-2 ${
                      msg.isStopped
                        ? 'border-[#DCD0BA] dark:border-white/[0.08]'
                        : 'border-amber-200 dark:border-amber-500/20'
                    }`}
                  >
                    <span className="text-[11px] text-stone-500 dark:text-slate-400">
                      {msg.isStopped ? 'Stopped by user' : 'Response interrupted'}
                    </span>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => sendMessage(msg.failedQuery, true)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-white disabled:opacity-50 cursor-pointer ${
                        msg.isStopped
                          ? 'bg-blue-600 dark:bg-cyan-400 dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300'
                          : 'bg-amber-600 hover:bg-amber-700'
                      }`}
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Resend</span>
                    </button>
                  </div>
                )}

                {msg.sender === 'assistant' && !msg.isError && !msg.isStopped && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECE2D0] dark:border-white/[0.06] pt-2 text-[11px] text-stone-500 dark:text-slate-400">
                    <span className="font-mono truncate">
                      {msg.sources && msg.sources.length > 0
                        ? `Sources: ${msg.sources.slice(0, 4).join(' · ')}`
                        : 'Grounded response'}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      {msg.promptText && (
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() =>
                            sendMessage(msg.promptText, {
                              isRetry: true,
                              replaceMessageId: msg.id,
                            })
                          }
                          aria-label="Resend prompt and regenerate response"
                          className="inline-flex items-center gap-1 text-stone-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-cyan-300 disabled:opacity-50 cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Resend</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleSpeak(msg.id, msg.text)}
                        aria-label={speakingMessageId === msg.id ? 'Stop reading aloud' : 'Read aloud'}
                        className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          speakingMessageId === msg.id
                            ? 'font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300'
                            : 'text-stone-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-cyan-300'
                        }`}
                      >
                        {speakingMessageId === msg.id ? (
                          <>
                            <VolumeX className="h-3.5 w-3.5" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Listen</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="mt-1 flex items-center gap-2.5 px-1 text-[11px] text-stone-500 dark:text-slate-400">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleEditMessage(msg.text)}
                    className="inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-cyan-300 disabled:opacity-40 cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleResendUserMessage(msgIndex, msg.text)}
                    className="inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-cyan-300 disabled:opacity-40 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Resend</span>
                  </button>
                </div>
              )}
            </motion.div>
          ))}

          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-[85%] rounded-xl border border-blue-300 dark:border-cyan-400/30 bg-[#FFFDF9] dark:bg-[#0C121E] px-4 py-3 text-xs space-y-2 shadow-2xs dark:shadow-none"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-blue-700 dark:text-cyan-300">
                  {activeProgress.headline}
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] text-stone-500 dark:text-slate-400">
                    {activeProgress.badge}
                  </span>
                  <button
                    type="button"
                    onClick={stopGenerating}
                    aria-label="Stop response"
                    className="inline-flex items-center gap-1 rounded-md border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/25 cursor-pointer"
                  >
                    <Square className="h-2.5 w-2.5 fill-current" />
                    <span>Stop</span>
                  </button>
                </div>
              </div>
              <div className="text-[11px] text-stone-600 dark:text-slate-400">
                {activeProgress.detail}
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-[#E5DAC6] dark:bg-white/[0.08]">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-cyan-400 dark:to-emerald-400"
                  initial={{ width: '18%' }}
                  animate={{ width: `${Math.min(95, (loadingStage + 1) * 24)}%` }}
                  transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                />
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Voice Capture / Transcription Status Bar */}
        {(isListening || isTranscribing || voiceError) && (
          <div className="border-t border-[#DDD0BA] dark:border-white/[0.08] bg-[#F0E7D6] dark:bg-[#0C121E] px-4 py-2 text-xs">
            {voiceError ? (
              <div className="flex items-center justify-between gap-2 text-rose-700 dark:text-rose-300">
                <span>{voiceError}</span>
                <button
                  type="button"
                  onClick={() => setVoiceError('')}
                  aria-label="Dismiss voice error"
                  className="text-rose-700 dark:text-rose-300 hover:opacity-75 cursor-pointer shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : isTranscribing ? (
              <div className="flex items-center gap-2 text-blue-700 dark:text-cyan-300">
                <Mic className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                <span>Converting your speech to text...</span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-medium">
                  <span className="h-2 w-2 rounded-full bg-rose-600 dark:bg-rose-400 animate-ping" />
                  <span>Listening... Speak now, then click Done to transcribe.</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stopVoiceRecording(true)}
                    className="rounded-md border border-[#D4C6AE] dark:border-white/[0.12] bg-[#FFFDF9] dark:bg-[#111A2B] px-2.5 py-0.5 text-[11px] font-medium text-stone-700 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => stopVoiceRecording(false)}
                    className="rounded-md bg-blue-600 dark:bg-cyan-400 px-2.5 py-0.5 text-[11px] font-semibold text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Docked Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!loading && !isListening && !isTranscribing) void sendMessage();
          }}
          className="flex gap-2 border-t border-[#DDD0BA] dark:border-white/[0.08] bg-[#ECE2D0] dark:bg-[#0A101B] p-3"
        >
          <button
            type="button"
            disabled={docUploading || loading || isListening || isTranscribing}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach private document or brief"
            title="Attach .pdf, .docx, .txt, or .md (or drag & drop anywhere above)"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4C6AE] dark:border-white/[0.1] bg-[#FFFDF9] dark:bg-[#111A2B] text-stone-700 dark:text-slate-300 hover:border-blue-600 hover:text-blue-700 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300 disabled:opacity-50 cursor-pointer"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading || isTranscribing}
            placeholder={
              isListening
                ? 'Listening to your microphone...'
                : isTranscribing
                  ? 'Transcribing speech into text...'
                  : loading
                    ? 'Generating grounded response — click Stop anytime...'
                    : attachedDoc
                      ? `Ask about "${attachedDoc.fileName}" vs Raja's experience...`
                      : "Ask Raj's ChatBot or drag & drop a brief (.pdf/.docx/.txt/.md)..."
            }
            className="min-w-0 flex-1 rounded-xl border border-[#D4C6AE] dark:border-white/[0.1] bg-[#FFFDF9] dark:bg-[#06090F] px-4 py-2.5 text-sm text-stone-900 dark:text-slate-100 placeholder:text-stone-500 dark:placeholder:text-slate-500 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
          />

          {speechSupported && (
            <button
              type="button"
              disabled={loading || isTranscribing}
              onClick={toggleVoiceInput}
              aria-label={isListening ? 'Stop voice recording' : 'Voice to text'}
              title={isListening ? 'Stop recording & transcribe' : 'Speak your question (voice to text)'}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors disabled:opacity-50 cursor-pointer ${
                isListening
                  ? 'border-rose-500 dark:border-rose-400 bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300 animate-pulse'
                  : 'border-[#D4C6AE] dark:border-white/[0.1] bg-[#FFFDF9] dark:bg-[#111A2B] text-stone-700 dark:text-slate-300 hover:border-blue-600 dark:hover:border-cyan-400/50 hover:text-blue-700 dark:hover:text-cyan-300'
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          )}

          {loading ? (
            <button
              type="button"
              onClick={stopGenerating}
              aria-label="Stop generating response"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 dark:bg-rose-500 px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-rose-700 dark:hover:bg-rose-400 cursor-pointer"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim() || isListening || isTranscribing}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 dark:bg-cyan-400 px-5 py-2.5 text-xs font-semibold text-white dark:text-slate-950 whitespace-nowrap shrink-0 hover:bg-blue-700 dark:hover:bg-cyan-300 disabled:opacity-50 cursor-pointer"
            >
              <span>Send</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

/* ==================== 3. Agentic Workflow Sandbox (n8n Visual Canvas) ==================== */

interface SandboxResponse {
  output: string;
  latencyMs: number;
  retrievedCount: number;
  executionSteps: Array<{ node: string; status: string; durationMs: number }>;
}

const PRESET_SANDBOX_PROMPTS = [
  'Summarize OCI and Anthropic Claude certifications',
  'Analyze enterprise delivery experience across TCS, Cognizant, and IBM',
  'What are Raja’s core AI, RAG, and MCP tech stacks?',
];

interface N8nNodeSpec {
  id: string;
  stepIdx: number;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  width: number;
  accent: 'amber' | 'emerald' | 'violet' | 'blue' | 'teal' | 'green';
  icon: React.ReactNode;
  description: string;
}

const N8N_NODES: N8nNodeSpec[] = [
  {
    id: 'webhook',
    stepIdx: 0,
    name: 'Webhook Trigger',
    subtitle: 'POST /api/sandbox',
    x: 20,
    y: 66,
    width: 156,
    accent: 'amber',
    icon: <Webhook className="h-4 w-4" />,
    description: 'Receives the portfolio prompt payload via HTTPS JSON request.',
  },
  {
    id: 'router',
    stepIdx: 1,
    name: 'If Router',
    subtitle: 'Intent & Guardrail',
    x: 248,
    y: 66,
    width: 156,
    accent: 'emerald',
    icon: <GitBranch className="h-4 w-4" />,
    description: 'Validates non-empty prompt and routes true branch to RAG retrieval.',
  },
  {
    id: 'retriever',
    stepIdx: 2,
    name: 'Vector Retriever',
    subtitle: 'Top-K Chunks',
    x: 488,
    y: 66,
    width: 160,
    accent: 'violet',
    icon: <Database className="h-4 w-4" />,
    description: 'Scores Raja’s verified career, certification, and project knowledge chunks.',
  },
  {
    id: 'agent',
    stepIdx: 3,
    name: 'AI Agent',
    subtitle: 'Grounded Gemini',
    x: 720,
    y: 66,
    width: 184,
    accent: 'blue',
    icon: <Bot className="h-4 w-4" />,
    description: 'Synthesizes structured plain-text answers strictly from retrieved chunks.',
  },
  {
    id: 'formatter',
    stepIdx: 4,
    name: 'Code Formatter',
    subtitle: 'JSON Payload',
    x: 978,
    y: 66,
    width: 158,
    accent: 'teal',
    icon: <Braces className="h-4 w-4" />,
    description: 'Normalizes output payload, step latencies, and chunk counts.',
  },
  {
    id: 'respond',
    stepIdx: 5,
    name: 'Respond Webhook',
    subtitle: '200 OK JSON',
    x: 1210,
    y: 66,
    width: 164,
    accent: 'green',
    icon: <Zap className="h-4 w-4" />,
    description: 'Returns the final structured execution trace and synthesized answer.',
  },
];

const ACCENT_CLASSES: Record<N8nNodeSpec['accent'], string> = {
  amber: 'bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300 border-amber-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300 border-emerald-500/30',
  violet: 'bg-violet-500/15 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300 border-violet-500/30',
  blue: 'bg-blue-500/15 text-blue-700 dark:bg-cyan-400/15 dark:text-cyan-300 border-blue-500/30',
  teal: 'bg-teal-500/15 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300 border-teal-500/30',
  green: 'bg-green-500/15 text-green-700 dark:bg-emerald-400/15 dark:text-emerald-300 border-green-500/30',
};

function AgentSandboxPanel({ onAnalyticsUpdate }: { onAnalyticsUpdate: () => void }) {
  const [prompt, setPrompt] = useState(PRESET_SANDBOX_PROMPTS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState<SandboxResponse | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('agent');

  const executeWorkflow = async (overridePrompt?: string) => {
    const activePrompt = (overridePrompt ?? prompt).trim();
    if (!activePrompt || loading) return;
    if (overridePrompt) setPrompt(overridePrompt);
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/sandbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: activePrompt }),
      });
      const raw = await res.text();
      let data: any = null;
      try {
        data = raw ? JSON.parse(raw) : null;
      } catch {
        data = null;
      }
      if (!res.ok) throw new Error(data?.error || 'Sandbox execution failed.');
      setResponse(data);
      setSelectedNodeId('agent');
      onAnalyticsUpdate();
    } catch (err: any) {
      setError(err?.message || 'Sandbox execution error.');
    } finally {
      setLoading(false);
    }
  };

  const selectedNode = N8N_NODES.find((n) => n.id === selectedNodeId) || N8N_NODES[3];
  const selectedStep = response?.executionSteps?.[selectedNode.stepIdx];

  const renderNodeInspectorPayload = () => {
    if (selectedNode.id === 'webhook') {
      return JSON.stringify({ method: 'POST', path: '/api/sandbox', body: { prompt } }, null, 2);
    }
    if (selectedNode.id === 'router') {
      return JSON.stringify(
        { branch: 'true', check: 'prompt.trim().length > 0', sanitizedLength: prompt.trim().length },
        null,
        2
      );
    }
    if (selectedNode.id === 'retriever') {
      return JSON.stringify(
        {
          topK: 6,
          retrievedChunks: response ? response.retrievedCount : 'Run workflow to inspect',
          strategy: 'keyword + semantic token overlap',
        },
        null,
        2
      );
    }
    if (selectedNode.id === 'agent') {
      return response
        ? response.output
        : 'Click "Execute Workflow" above to run Gemini synthesis and inspect the live agent output here.';
    }
    if (selectedNode.id === 'formatter') {
      return JSON.stringify(
        {
          outputChars: response?.output?.length || 0,
          stepsLogged: response?.executionSteps?.length || 6,
        },
        null,
        2
      );
    }
    return JSON.stringify(
      {
        status: 200,
        totalLatencyMs: response?.latencyMs ?? null,
        retrievedCount: response?.retrievedCount ?? null,
      },
      null,
      2
    );
  };

  // Edge centerpoints connecting consecutive main nodes cleanly with room for directional arrowheads
  const mainEdges = N8N_NODES.slice(0, -1).map((node, idx) => {
    const next = N8N_NODES[idx + 1];
    const isRouterTrue = node.id === 'router';
    const x1 = node.x + node.width;
    const y1 = isRouterTrue ? node.y + 38 : node.y + 50;
    const x2 = next.x - 8;
    const y2 = next.y + 50;
    const cx = (x1 + x2) / 2;
    return {
      id: `${node.id}-${next.id}`,
      d: `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`,
      midX: cx,
      midY: (y1 + y2) / 2,
      label: isRouterTrue ? 'true' : undefined,
      executed: Boolean(response?.executionSteps?.[idx + 1]),
    };
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
            n8n-Style Agentic Workflow Canvas
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Visual node graph for the live RAG pipeline. Click any node to inspect its input, parameters, and latency.
          </p>
        </div>
        {response && (
          <div className="font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap shrink-0">
            Executed 6 nodes · {response.retrievedCount} chunks · {response.latencyMs}ms
          </div>
        )}
      </div>

      {/* Presets + Execute Bar */}
      <div className="flex flex-wrap gap-2">
        {PRESET_SANDBOX_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            disabled={loading}
            onClick={() => executeWorkflow(p)}
            className={`rounded-lg border px-3 py-1.5 text-xs transition-colors cursor-pointer ${
              prompt === p
                ? 'border-blue-500/60 dark:border-cyan-400/50 bg-blue-50/90 dark:bg-cyan-400/10 text-blue-700 dark:text-cyan-300 font-medium'
                : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111A2B] text-slate-700 dark:text-slate-200 hover:border-blue-500/50 dark:hover:border-cyan-400/50'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          executeWorkflow();
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={loading}
          placeholder="Enter a workflow prompt..."
          className="min-w-0 flex-1 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/75 dark:bg-[#06090F] px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 dark:bg-emerald-400 px-5 py-3 text-xs font-semibold text-white dark:text-slate-950 whitespace-nowrap shrink-0 hover:bg-blue-700 dark:hover:bg-emerald-300 disabled:opacity-60 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" />
          <span>{loading ? 'Executing Workflow...' : 'Execute Workflow'}</span>
        </button>
      </form>

      {/* Authentic n8n Dot-Grid Node Canvas */}
      <div className="rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#070B12] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-[#0C121E] px-4 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
            <Workflow className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-300" />
            <span>Portfolio RAG Orchestration</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline 2xl:hidden font-mono text-[10px] text-slate-400 dark:text-slate-500">
              Scroll horizontally to view all 6 nodes →
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {loading ? 'Signal flowing...' : response ? 'Last run succeeded' : 'Ready to execute'}
            </span>
          </div>
        </div>

        <div
          className="overflow-x-auto"
          style={{
            backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.3) 1.1px, transparent 1.1px)',
            backgroundSize: '20px 20px',
          }}
        >
          <div className="relative h-[328px] min-w-[1394px]">
            {/* SVG Bezier Wires & Crisp Arrowhead Markers */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 1394 328"
              fill="none"
            >
              <defs>
                <marker
                  id="n8n-arrow-idle"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto"
                >
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#64748B" />
                </marker>
                <marker
                  id="n8n-arrow-running"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto"
                >
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#2563EB" />
                </marker>
                <marker
                  id="n8n-arrow-done"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto"
                >
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#10B981" />
                </marker>
                <marker
                  id="n8n-arrow-blue-sub"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto"
                >
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#3B82F6" />
                </marker>
                <marker
                  id="n8n-arrow-violet-sub"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto"
                >
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#8B5CF6" />
                </marker>
              </defs>

              {/* Main pipeline wires */}
              {mainEdges.map((edge) => {
                const strokeColor = loading
                  ? '#2563EB'
                  : edge.executed
                    ? '#10B981'
                    : '#64748B';
                const markerId = loading
                  ? 'url(#n8n-arrow-running)'
                  : edge.executed
                    ? 'url(#n8n-arrow-done)'
                    : 'url(#n8n-arrow-idle)';
                return (
                  <path
                    key={edge.id}
                    d={edge.d}
                    stroke={strokeColor}
                    strokeOpacity={loading || edge.executed ? 0.92 : 0.65}
                    strokeWidth={loading || edge.executed ? 2.4 : 2}
                    strokeDasharray={loading ? '6 5' : undefined}
                    markerEnd={markerId}
                  />
                );
              })}

              {/* Router false branch to Fallback Guard node */}
              <path
                d="M 404 134 C 446 134, 434 260, 479 260"
                stroke="#64748B"
                strokeOpacity={0.55}
                strokeWidth={1.75}
                strokeDasharray="4 4"
                markerEnd="url(#n8n-arrow-idle)"
              />

              {/* AI Agent sub-node connectors (Model + Knowledge Tool) */}
              <path
                d="M 776 164 C 776 196, 744 196, 744 224"
                stroke="#3B82F6"
                strokeOpacity={0.75}
                strokeWidth={1.85}
                strokeDasharray="4 4"
                markerEnd="url(#n8n-arrow-blue-sub)"
              />
              <path
                d="M 848 164 C 848 196, 894 196, 894 224"
                stroke="#8B5CF6"
                strokeOpacity={0.75}
                strokeWidth={1.85}
                strokeDasharray="4 4"
                markerEnd="url(#n8n-arrow-violet-sub)"
              />
            </svg>

            {/* Clean Pill Badges on Wires (Zero Collisions) */}
            {mainEdges.map((edge) => (
              <React.Fragment key={`badges-${edge.id}`}>
                {edge.label && (
                  <span
                    style={{ left: edge.midX, top: edge.midY - 26 }}
                    className="pointer-events-none absolute -translate-x-1/2 rounded-full border border-emerald-300 dark:border-emerald-500/40 bg-white dark:bg-[#0C121E] px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 shadow-2xs"
                  >
                    {edge.label}
                  </span>
                )}
                {response && !loading && (
                  <span
                    style={{ left: edge.midX, top: edge.label ? edge.midY + 14 : edge.midY - 26 }}
                    className="pointer-events-none absolute -translate-x-1/2 rounded-full border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shadow-2xs"
                  >
                    1 item
                  </span>
                )}
              </React.Fragment>
            ))}

            {/* Router false branch pill */}
            <span
              style={{ left: 438, top: 196 }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] px-2 py-0.5 font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400 shadow-2xs"
            >
              false
            </span>

            {/* Primary 6 n8n Workflow Nodes */}
            {N8N_NODES.map((node, idx) => {
              const stepData = response?.executionSteps?.[node.stepIdx];
              const isSelected = selectedNodeId === node.id;
              const isRunning = loading;
              const isDone = Boolean(stepData) && !loading;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{ left: node.x, top: node.y, width: node.width }}
                  className={`group absolute h-[94px] rounded-xl border bg-white dark:bg-[#0E1625] px-3 py-2.5 text-left shadow-sm transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 dark:border-cyan-400 ring-2 ring-blue-500/25 dark:ring-cyan-400/25'
                      : isDone
                        ? 'border-emerald-500/70 dark:border-emerald-400/60'
                        : 'border-slate-200 dark:border-white/[0.14] hover:border-blue-400/60 dark:hover:border-cyan-400/50'
                  }`}
                >
                  {/* Left Input Port */}
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className={`absolute -left-1.5 top-[44px] h-3 w-3 rounded-full border-2 border-white dark:border-[#0E1625] ${
                        isDone ? 'bg-emerald-500' : isRunning ? 'bg-blue-500' : 'bg-slate-400'
                      }`}
                    />
                  )}

                  {/* Right Output Port(s) */}
                  {node.id === 'router' ? (
                    <>
                      <span
                        aria-hidden="true"
                        className={`absolute -right-1.5 top-[32px] h-3 w-3 rounded-full border-2 border-white dark:border-[#0E1625] ${
                          isDone ? 'bg-emerald-500' : isRunning ? 'bg-blue-500' : 'bg-emerald-500'
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -right-1.5 top-[62px] h-3 w-3 rounded-full border-2 border-white dark:border-[#0E1625] bg-slate-400"
                      />
                    </>
                  ) : (
                    idx < N8N_NODES.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`absolute -right-1.5 top-[44px] h-3 w-3 rounded-full border-2 border-white dark:border-[#0E1625] ${
                          isDone ? 'bg-emerald-500' : isRunning ? 'bg-blue-500' : 'bg-slate-400'
                        }`}
                      />
                    )
                  )}

                  {/* Bottom AI Agent Sub-Ports */}
                  {node.id === 'agent' && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute bottom-[-5px] left-[51px] h-2.5 w-2.5 rotate-45 border border-blue-500 bg-white dark:bg-[#0E1625]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-[-5px] left-[123px] h-2.5 w-2.5 rotate-45 border border-violet-500 bg-white dark:bg-[#0E1625]"
                      />
                    </>
                  )}

                  {/* n8n Top Row: Icon + Status Pill */}
                  <div className="flex items-center justify-between gap-2">
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${ACCENT_CLASSES[node.accent]}`}>
                      {node.icon}
                    </div>
                    <div className="flex items-center gap-1 font-mono text-[10px]">
                      {isDone && <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />}
                      <span
                        className={
                          isRunning
                            ? 'text-blue-600 dark:text-cyan-300 font-semibold'
                            : isDone
                              ? 'text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums'
                              : 'text-slate-400 dark:text-slate-500'
                        }
                      >
                        {isRunning ? 'Running' : stepData ? `${stepData.durationMs}ms` : `Node 0${idx + 1}`}
                      </span>
                    </div>
                  </div>

                  {/* n8n Full-Width Title + Subtitle (Never Truncated) */}
                  <div className="mt-2">
                    <div className="text-xs font-semibold leading-tight text-slate-900 dark:text-slate-100">
                      {node.name}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                      {node.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* AI Agent Sub-Port Micro Labels */}
            <span
              style={{ left: 758, top: 184 }}
              className="pointer-events-none absolute -translate-x-1/2 rounded bg-white/95 dark:bg-[#0C121E]/95 px-1.5 py-0.5 font-mono text-[9px] font-medium text-blue-600 dark:text-cyan-300"
            >
              Chat Model
            </span>
            <span
              style={{ left: 874, top: 184 }}
              className="pointer-events-none absolute -translate-x-1/2 rounded bg-white/95 dark:bg-[#0C121E]/95 px-1.5 py-0.5 font-mono text-[9px] font-medium text-violet-600 dark:text-violet-300"
            >
              Tool
            </span>

            {/* Secondary Branch Node: Fallback Guard (Placed Cleanly Under Retriever, Zero Overlap) */}
            <div
              style={{ left: 488, top: 232, width: 160 }}
              className="absolute rounded-xl border border-dashed border-slate-300 dark:border-white/[0.15] bg-white/85 dark:bg-[#0E1625]/80 px-3 py-2.5 text-left"
            >
              <span
                aria-hidden="true"
                className="absolute -left-1.5 top-[22px] h-3 w-3 rounded-full border-2 border-white dark:border-[#0E1625] bg-slate-400"
              />
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">Fallback Guard</div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">400 Bad Request</div>
            </div>

            {/* AI Agent Sub-Node 1: Chat Model */}
            <div
              style={{ left: 678, top: 232, width: 132 }}
              className="absolute rounded-xl border border-blue-300 dark:border-cyan-400/35 bg-white dark:bg-[#0E1625] px-3 py-2.5 text-center shadow-2xs"
            >
              <span
                aria-hidden="true"
                className="absolute left-1/2 -top-1.5 -translate-x-1/2 h-3 w-3 rounded-full border-2 border-blue-500 bg-white dark:bg-[#0E1625]"
              />
              <div className="text-xs font-semibold text-blue-700 dark:text-cyan-300">Gemini Model</div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Chat Engine</div>
            </div>

            {/* AI Agent Sub-Node 2: Portfolio Knowledge Tool */}
            <div
              style={{ left: 826, top: 232, width: 136 }}
              className="absolute rounded-xl border border-violet-300 dark:border-violet-400/35 bg-white dark:bg-[#0E1625] px-3 py-2.5 text-center shadow-2xs"
            >
              <span
                aria-hidden="true"
                className="absolute left-1/2 -top-1.5 -translate-x-1/2 h-3 w-3 rounded-full border-2 border-violet-500 bg-white dark:bg-[#0E1625]"
              />
              <div className="text-xs font-semibold text-violet-700 dark:text-violet-300">Knowledge Tool</div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Verified Chunks</div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200">
          {error}
        </div>
      )}

      {/* Selected Node Inspector + Agent Output */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#06090F] p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.06] pb-2">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Node Inspector · {selectedNode.name}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{selectedNode.description}</div>
            </div>
            {selectedStep && (
              <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                {selectedStep.durationMs}ms
              </span>
            )}
          </div>

          <pre className="max-h-48 overflow-auto rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-3 font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
            {renderNodeInspectorPayload()}
          </pre>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#06090F] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-blue-600 dark:text-cyan-300">Final Agent Output</span>
            {response && (
              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {response.retrievedCount} chunks grounded · {response.latencyMs}ms
              </span>
            )}
          </div>
          <div className="min-h-40 rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-4 text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
            {loading
              ? 'Running Webhook → If Router → Vector Retriever → AI Agent (Gemini)...'
              : response
                ? response.output
                : 'Click "Execute Workflow" or select a preset prompt above to watch every node run and view the synthesized output.'}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 4. AI Architecture & Interview Simulator ==================== */

const INTERVIEW_SCENARIOS = [
  {
    id: 'rag-resilience',
    title: 'Production RAG Resilience',
    question: 'How did you evolve your portfolio chatbot from keyword matching to a resilient production RAG pipeline?',
  },
  {
    id: 'mcp-transport',
    title: 'MCP Server Transport Debugging',
    question: 'Why did the custom MCP server fail on serverless Vercel yet succeed on Render across Claude and Cursor?',
  },
  {
    id: 'payments-delivery',
    title: 'MAANG Payments Delivery',
    question: 'How do you govern high-throughput engineering delivery and stakeholder escalations across global teams?',
  },
  {
    id: 'oracle-payroll',
    title: 'Oracle Cloud HCM & Payroll',
    question: 'What is your approach to Oracle Cloud Fusion HCM, US/Global Payroll, and Fast Formula delivery?',
  },
];

interface InterviewResponse {
  situation: string;
  architecturalDecision: string;
  deliveryOutcome: string;
  citedIds: string[];
  followUpQuestion: string;
}

function InterviewSimulatorPanel({ onAnalyticsUpdate }: { onAnalyticsUpdate: () => void }) {
  const [scenario, setScenario] = useState(INTERVIEW_SCENARIOS[0].title);
  const [question, setQuestion] = useState(INTERVIEW_SCENARIOS[0].question);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<InterviewResponse | null>(null);

  const runSimulation = async (customScenario?: string, customQuestion?: string) => {
    const s = customScenario ?? scenario;
    const q = (customQuestion ?? question).trim();
    if (!q || loading) return;

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/interview-sim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: s, question: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Simulation failed.');
      setResult(data);
      onAnalyticsUpdate();
    } catch (err: any) {
      setError(err?.message || 'Unable to run interview simulation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
          AI Architecture &amp; Leadership Interview Simulator
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Test how Raja approaches architectural trade-offs, failure recovery, and global delivery governance in a structured STAR + Architecture format.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {INTERVIEW_SCENARIOS.map((item) => {
          const active = scenario === item.title;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setScenario(item.title);
                setQuestion(item.question);
                runSimulation(item.title, item.question);
              }}
              className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-blue-500/60 dark:border-cyan-400/60 bg-blue-50/80 dark:bg-cyan-400/10'
                  : 'border-slate-200 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#111A2B] hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{item.title}</div>
              <div className="mt-1 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-400">{item.question}</div>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSimulation();
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={loading}
          placeholder="Ask any architectural or delivery leadership interview question..."
          className="min-w-0 flex-1 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/75 dark:bg-[#06090F] px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="rounded-xl bg-blue-600 dark:bg-cyan-400 px-5 py-3 text-xs font-semibold text-white dark:text-slate-950 whitespace-nowrap shrink-0 hover:bg-blue-700 dark:hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
        >
          {loading ? 'Simulating Response...' : 'Simulate Answer'}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200">
          {error}
        </div>
      )}

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#06090F] p-5 lg:grid-cols-3"
          >
            <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-4">
              <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">Context &amp; Challenge</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">{result.situation}</p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-4">
              <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">Architectural Decision</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">{result.architecturalDecision}</p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-4">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Delivery Outcome</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">{result.deliveryOutcome}</p>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200 dark:border-white/[0.06] pt-3 text-xs">
              <span className="font-mono text-slate-500 dark:text-slate-400">
                Grounded in: {(result.citedIds || []).join(' · ')}
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuestion(result.followUpQuestion);
                  runSimulation(scenario, result.followUpQuestion);
                }}
                className="text-blue-600 dark:text-cyan-300 hover:text-blue-700 dark:hover:text-cyan-200 font-medium text-left sm:text-right cursor-pointer"
              >
                Ask follow-up: &ldquo;{result.followUpQuestion}&rdquo; →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==================== 5. Live MCP Server Explorer & Animated Connector Guide ==================== */

type McpClientId = 'gemini' | 'chatgpt' | 'claude' | 'cursor' | 'vscode';

function MCPExplorerPanel() {
  const [selectedClient, setSelectedClient] = useState<McpClientId>('gemini');
  const [activeStep, setActiveStep] = useState<number>(0);
  const [autoTour, setAutoTour] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);
  const [copiedType, setCopiedType] = useState<'http' | 'sse' | null>(null);
  const [rpcOutput, setRpcOutput] = useState<string>('');
  const [rpcLoading, setRpcLoading] = useState(false);
  const [skillQuery, setSkillQuery] = useState('AI');
  const [mcpConfig, setMcpConfig] = useState<{
    mode: 'external' | 'builtin';
    endpointUrl: string | null;
    sseEndpointUrl: string;
  }>({
    mode: 'builtin',
    endpointUrl: null,
    sseEndpointUrl: 'https://raj-portfolio-custom-mcp.onrender.com/sse',
  });
  const [liveTools, setLiveTools] = useState<Array<{ name: string; description?: string }>>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/mcp-config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.mode === 'string') {
          setMcpConfig({
            mode: data.mode === 'external' ? 'external' : 'builtin',
            endpointUrl: typeof data.endpointUrl === 'string' ? data.endpointUrl : null,
            sseEndpointUrl:
              typeof data.sseEndpointUrl === 'string' && data.sseEndpointUrl
                ? data.sseEndpointUrl
                : 'https://raj-portfolio-custom-mcp.onrender.com/sse',
          });
        }
      })
      .catch(() => {
        // fallback cleanly to origin/api/mcp + /sse
      });

    fetch('/api/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 'discover-tools', method: 'tools/list' }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rpc) => {
        const tools = rpc?.result?.tools;
        if (active && Array.isArray(tools) && tools.length > 0) {
          setLiveTools(tools);
        }
      })
      .catch(() => {
        // non-blocking tool discovery
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!autoTour) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, 2900);
    return () => clearInterval(timer);
  }, [autoTour]);

  const fallbackOriginUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/api/mcp` : 'https://your-portfolio-url/api/mcp';
  const httpEndpointUrl = mcpConfig.endpointUrl || fallbackOriginUrl;
  const sseEndpointUrl = mcpConfig.sseEndpointUrl || 'https://raj-portfolio-custom-mcp.onrender.com/sse';

  const clientGuides: Record<
    McpClientId,
    {
      label: string;
      menuPath: string[];
      connectorName: string;
      transportLabel: string;
      transportType: 'http' | 'sse';
      primaryUrl: string;
      steps: Array<{ title: string; detail: string; actionTag: string }>;
      samplePrompt: string;
      sampleTool: string;
      sampleReply: string;
      snippet: string;
    }
  > = {
    gemini: {
      label: 'Gemini',
      menuPath: ['Gemini Workspace', 'Settings', 'Extensions & MCP', '+ Add Server'],
      connectorName: 'raja-portfolio',
      transportLabel: 'Streamable HTTP (/mcp)',
      transportType: 'http',
      primaryUrl: httpEndpointUrl,
      steps: [
        { title: 'Open Gemini', detail: 'Open Gemini CLI, Code Assist, or MCP-enabled workspace', actionTag: 'Launch' },
        { title: 'Open Extensions', detail: 'Navigate to Settings → Extensions / MCP Servers', actionTag: 'Settings' },
        { title: 'Paste MCP URL', detail: `Select HTTP transport & paste ${httpEndpointUrl}`, actionTag: 'Connect' },
        { title: 'Ask Questions', detail: 'Ask Gemini directly about Raja’s Oracle HCM, AI & certs', actionTag: 'Query' },
      ],
      samplePrompt: 'Use raja-portfolio MCP to summarize Raja Chatterjee’s 18+ years and AI certifications.',
      sampleTool: 'get_candidate_profile + get_certifications',
      sampleReply: '18+ yrs enterprise delivery (IBM, Cognizant, TCS) · Claude Certified Architect & OCI GenAI.',
      snippet: `{\n  "mcpServers": {\n    "raja-portfolio": {\n      "httpUrl": "${httpEndpointUrl}"\n    }\n  }\n}`,
    },
    chatgpt: {
      label: 'ChatGPT',
      menuPath: ['ChatGPT Web / App', 'Settings', 'Apps & Connectors', 'Create Connector'],
      connectorName: 'Raja Portfolio',
      transportLabel: 'Streamable HTTP (/mcp)',
      transportType: 'http',
      primaryUrl: httpEndpointUrl,
      steps: [
        { title: 'Open ChatGPT', detail: 'Open ChatGPT Web or Desktop (Plus / Pro / Team)', actionTag: 'Launch' },
        { title: 'Apps & Connectors', detail: 'Go to Settings → Connectors → Enable Developer Mode', actionTag: 'Connectors' },
        { title: 'Add Raja’s MCP', detail: `Click Create, name it "Raja Portfolio", paste ${httpEndpointUrl}`, actionTag: 'Connect' },
        { title: 'Start Asking', detail: 'Enable connector in chat & evaluate candidate fit', actionTag: 'Query' },
      ],
      samplePrompt: 'Query Raja Portfolio MCP and evaluate fit for an Enterprise AI Delivery Manager role.',
      sampleTool: 'query_skills_and_projects("AI")',
      sampleReply: 'Strong match: Production RAG pipelines, n8n/Ollama agents, MAANG Payments delivery.',
      snippet: `Connector Name: Raja Portfolio\nMCP Server URL: ${httpEndpointUrl}\nTransport: Streamable HTTP (JSON-RPC 2.0)\nAuth: None (Read-Only Portfolio Tools)`,
    },
    claude: {
      label: 'Claude',
      menuPath: ['Claude Web / Desktop', 'Settings', 'Connectors', '+ Add Custom Connector'],
      connectorName: 'raja-portfolio',
      transportLabel: 'HTTP (/mcp) or SSE (/sse)',
      transportType: 'http',
      primaryUrl: httpEndpointUrl,
      steps: [
        { title: 'Open Claude', detail: 'Open Claude Web, Desktop App, or Claude Code CLI', actionTag: 'Launch' },
        { title: 'Open Connectors', detail: 'Go to Settings → Connectors → Add Custom Connector', actionTag: 'Connectors' },
        { title: 'Add MCP Endpoint', detail: `Paste ${httpEndpointUrl} (or ${sseEndpointUrl} for SSE)`, actionTag: 'Connect' },
        { title: 'Start Asking', detail: 'Approve tool read access & ask about Raja’s impact', actionTag: 'Query' },
      ],
      samplePrompt: 'Using raja-portfolio, list Raja’s Anthropic Claude and OCI credentials.',
      sampleTool: 'get_certifications',
      sampleReply: 'Claude Certified Architect – Professional · Claude Certified Developer · OCI GenAI Professional.',
      snippet: `# Streamable HTTP (Recommended)\nclaude mcp add raja-portfolio ${httpEndpointUrl} --transport http\n\n# Or Legacy SSE Endpoint\nclaude mcp add raja-portfolio ${sseEndpointUrl} --transport sse`,
    },
    cursor: {
      label: 'Cursor',
      menuPath: ['Cursor IDE', 'Cursor Settings', 'Features → MCP', '+ Add New MCP Server'],
      connectorName: 'raja-portfolio',
      transportLabel: 'SSE (Server-Sent Events /sse)',
      transportType: 'sse',
      primaryUrl: sseEndpointUrl,
      steps: [
        { title: 'Open Cursor', detail: 'Launch Cursor IDE and open Preferences / Settings', actionTag: 'Launch' },
        { title: 'MCP Settings', detail: 'Open Features → MCP Servers → + Add New Server (SSE)', actionTag: 'MCP Tab' },
        { title: 'Paste SSE URL', detail: `Select SSE type & paste ${sseEndpointUrl} in .cursor/mcp.json`, actionTag: 'Connect' },
        { title: 'Ask in Agent Mode', detail: 'Open Composer Agent & query Raja’s technical stack', actionTag: 'Query' },
      ],
      samplePrompt: 'Call query_skills_and_projects for "Oracle" and "RAG".',
      sampleTool: 'query_skills_and_projects',
      sampleReply: 'Oracle HCM Cloud Fusion (US/Global Payroll), grounded RAG + MCP server architecture.',
      snippet: `{\n  "mcpServers": {\n    "raja-portfolio": {\n      "url": "${sseEndpointUrl}"\n    }\n  }\n}`,
    },
    vscode: {
      label: 'VS Code',
      menuPath: ['VS Code', 'Command Palette', 'MCP: Add Server', 'SSE Endpoint'],
      connectorName: 'raja-portfolio',
      transportLabel: 'SSE (Server-Sent Events /sse)',
      transportType: 'sse',
      primaryUrl: sseEndpointUrl,
      steps: [
        { title: 'Open VS Code', detail: 'Open GitHub Copilot Chat in Agent Mode', actionTag: 'Launch' },
        { title: 'MCP: Add Server', detail: 'Press Ctrl/Cmd+Shift+P and select MCP: Add Server', actionTag: 'Palette' },
        { title: 'Paste SSE URL', detail: `Select HTTP/SSE transport and enter ${sseEndpointUrl}`, actionTag: 'Connect' },
        { title: 'Query Tools Live', detail: 'Invoke #raja-portfolio tools directly inside chat', actionTag: 'Query' },
      ],
      samplePrompt: 'Run get_candidate_profile and summarize Raja’s core leadership roles.',
      sampleTool: 'get_candidate_profile',
      sampleReply: 'Technical Delivery Leader across IBM, Cognizant & TCS · AI/RAG & Oracle Cloud HCM.',
      snippet: `{\n  "mcpServers": {\n    "raja-portfolio": {\n      "type": "sse",\n      "url": "${sseEndpointUrl}",\n      "tools": ["*"]\n    }\n  }\n}`,
    },
  };

  const activeGuide = clientGuides[selectedClient];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeGuide.snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCopySpecificUrl = (type: 'http' | 'sse', url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1800);
  };

  const invokeMcp = async (method: string, params?: Record<string, unknown>) => {
    setRpcLoading(true);
    try {
      const res = await fetch('/api/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
      });
      const json = await res.json();
      setRpcOutput(JSON.stringify(json, null, 2));
    } catch (err: any) {
      setRpcOutput(JSON.stringify({ error: err?.message || 'MCP call failed' }, null, 2));
    } finally {
      setRpcLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
              How Recruiters &amp; Engineers Use Raja’s MCP
            </h3>
            <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 dark:border-cyan-400/35 bg-blue-50 dark:bg-cyan-400/10 px-2 py-0.5 font-mono text-[11px] font-medium text-blue-700 dark:text-cyan-300">
              <Globe className="h-3 w-3" />
              <span>{mcpConfig.mode === 'external' ? 'Live Dual MCP (HTTP + SSE)' : 'Portfolio Built-in MCP'}</span>
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Use <span className="font-mono text-xs">/mcp</span> for Gemini, ChatGPT &amp; Claude, or <span className="font-mono text-xs">/sse</span> for Cursor &amp; VS Code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleCopySpecificUrl('http', httpEndpointUrl)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              activeGuide.transportType === 'http'
                ? 'border-blue-300 dark:border-cyan-400/45 bg-blue-50 dark:bg-cyan-400/15 text-blue-700 dark:text-cyan-200'
                : 'border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#111A2B] text-slate-700 dark:text-slate-200 hover:border-blue-400/50'
            }`}
          >
            {copiedType === 'http' ? <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <Plug className="h-3.5 w-3.5" />}
            <span>{copiedType === 'http' ? 'HTTP URL Copied' : 'Copy HTTP (/mcp)'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopySpecificUrl('sse', sseEndpointUrl)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              activeGuide.transportType === 'sse'
                ? 'border-blue-300 dark:border-cyan-400/45 bg-blue-50 dark:bg-cyan-400/15 text-blue-700 dark:text-cyan-200'
                : 'border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#111A2B] text-slate-700 dark:text-slate-200 hover:border-blue-400/50'
            }`}
          >
            {copiedType === 'sse' ? <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <Webhook className="h-3.5 w-3.5" />}
            <span>{copiedType === 'sse' ? 'SSE URL Copied' : 'Copy SSE (/sse)'}</span>
          </button>
        </div>
      </div>

      {/* Assistant Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-100/80 dark:bg-[#06090F] p-1">
          {(Object.keys(clientGuides) as McpClientId[]).map((clientId) => {
            const selected = selectedClient === clientId;
            return (
              <button
                key={clientId}
                type="button"
                onClick={() => {
                  setSelectedClient(clientId);
                  setActiveStep(0);
                }}
                className={`relative rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selected ? 'text-blue-700 dark:text-cyan-300 font-semibold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="mcp-client-pill"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-white dark:bg-cyan-400/15 border border-blue-200 dark:border-cyan-400/40 shadow-2xs dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{clientGuides[clientId].label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAutoTour((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#111A2B] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40 dark:hover:border-cyan-400/40 cursor-pointer whitespace-nowrap shrink-0"
        >
          {autoTour ? <Pause className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-300" /> : <Play className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-300" />}
          <span>{autoTour ? 'Pause Tour' : 'Play Animated Tour'}</span>
        </button>
      </div>

      {/* Animated Interactive Walkthrough Canvas */}
      <div
        className="rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#070B12] overflow-hidden"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.24) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        {/* Canvas Top Bar + Animated Progress Track */}
        <div className="border-b border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-[#0C121E]">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100">
              <Plug className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-300" />
              <span>{activeGuide.label} Connector Setup</span>
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-full">
              {activeGuide.primaryUrl}
            </div>
          </div>
          <div className="h-1 w-full bg-slate-100 dark:bg-white/[0.05]">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-cyan-400 dark:to-emerald-400"
              initial={false}
              animate={{ width: `${((activeStep + 1) / 4) * 100}%` }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            />
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* 4 Animated Clickable Step Nodes */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            {activeGuide.steps.map((step, idx) => {
              const isCurrent = activeStep === idx;
              const isCompleted = idx < activeStep;
              return (
                <div key={step.title} className="relative flex items-stretch gap-2">
                  <motion.button
                    type="button"
                    onClick={() => {
                      setAutoTour(false);
                      setActiveStep(idx);
                    }}
                    animate={{
                      y: isCurrent ? -3 : 0,
                      scale: isCurrent ? 1.015 : 1,
                    }}
                    transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                    className={`relative flex-1 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-blue-600 dark:border-cyan-400 bg-white dark:bg-[#0E1829] shadow-md shadow-blue-500/10 dark:shadow-cyan-500/10'
                        : isCompleted
                          ? 'border-emerald-500/45 dark:border-emerald-400/40 bg-white/95 dark:bg-[#0E1625]'
                          : 'border-slate-200 dark:border-white/[0.1] bg-white/80 dark:bg-[#0C121E]/85 hover:border-blue-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span
                        className={`font-semibold ${
                          isCurrent
                            ? 'text-blue-600 dark:text-cyan-300'
                            : isCompleted
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        Step 0{idx + 1}
                      </span>
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <span
                          className={`text-[10px] font-medium ${
                            isCurrent ? 'text-blue-600 dark:text-cyan-300' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {step.actionTag}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{step.title}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 break-words">
                      {step.detail}
                    </p>
                  </motion.button>

                  {idx < activeGuide.steps.length - 1 && (
                    <div className="hidden md:flex items-center justify-center shrink-0">
                      <motion.div
                        animate={{
                          x: isCurrent || isCompleted ? [0, 4, 0] : 0,
                          opacity: isCurrent || isCompleted ? 1 : 0.35,
                        }}
                        transition={{
                          repeat: isCurrent ? Infinity : 0,
                          duration: 1.2,
                          ease: 'easeInOut',
                        }}
                        className={isCurrent || isCompleted ? 'text-blue-600 dark:text-cyan-300' : 'text-slate-400'}
                      >
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </motion.div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Animated Visual UI Spotlight Stage */}
          <div className="rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0B121E] p-4 sm:p-5 shadow-xs dark:shadow-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${selectedClient}-${activeStep}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-white/[0.07] pb-2.5 text-xs">
                  <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                    <MousePointerClick className="h-4 w-4 text-blue-600 dark:text-cyan-300" />
                    <span>
                      Visual Preview · Step 0{activeStep + 1}: {activeGuide.steps[activeStep].title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {activeGuide.menuPath.map((crumb, cIdx) => (
                      <React.Fragment key={crumb}>
                        <span
                          className={
                            cIdx === activeStep
                              ? 'font-semibold text-blue-600 dark:text-cyan-300'
                              : cIdx < activeStep
                                ? 'text-slate-700 dark:text-slate-300'
                                : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          {crumb}
                        </span>
                        {cIdx < activeGuide.menuPath.length - 1 && <ChevronRight className="h-3 w-3 shrink-0" />}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {activeStep === 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-center rounded-lg border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#06090F] p-4">
                    <div className="sm:col-span-8 space-y-1.5">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        1. Launch {activeGuide.label}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Open {activeGuide.label} on your machine and locate the settings or connector preferences panel.
                      </p>
                    </div>
                    <div className="sm:col-span-4 flex justify-start sm:justify-end">
                      <motion.div
                        initial={{ scale: 0.94 }}
                        animate={{ scale: 1 }}
                        className="inline-flex items-center gap-2 rounded-lg border border-blue-500/40 dark:border-cyan-400/40 bg-blue-50 dark:bg-cyan-400/10 px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-cyan-300"
                      >
                        <span>{activeGuide.menuPath[0]}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </motion.div>
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#06090F] p-4 space-y-3">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      2. Navigate to Connectors / MCP Servers
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {activeGuide.menuPath.slice(1).map((item, i) => (
                        <motion.div
                          key={item}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.12 }}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${
                            i === activeGuide.menuPath.slice(1).length - 1
                              ? 'border-blue-600 dark:border-cyan-400 bg-blue-600 dark:bg-cyan-400 text-white dark:text-slate-950 font-semibold'
                              : 'border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0E1625] text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span>{item}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#06090F] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        3. Register Raja’s MCP Server URL
                      </span>
                      <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                        {activeGuide.transportLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <div className="sm:col-span-4 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0C121E] px-3 py-2 text-xs">
                        <div className="text-[10px] text-slate-400">Connector Name</div>
                        <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {activeGuide.connectorName}
                        </div>
                      </div>
                      <div className="sm:col-span-8 flex items-center justify-between gap-2 rounded-lg border border-blue-300 dark:border-cyan-400/40 bg-white dark:bg-[#0C121E] px-3 py-2 text-xs">
                        <div className="min-w-0">
                          <div className="text-[10px] text-slate-400">
                            {activeGuide.transportType === 'sse' ? 'SSE Endpoint URL' : 'Streamable HTTP Endpoint URL'}
                          </div>
                          <div className="truncate font-mono font-semibold text-blue-700 dark:text-cyan-300">
                            {activeGuide.primaryUrl}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopySpecificUrl(activeGuide.transportType, activeGuide.primaryUrl)}
                          className="rounded-md bg-blue-600 dark:bg-cyan-400 px-2.5 py-1 text-[11px] font-semibold text-white dark:text-slate-950 shrink-0 cursor-pointer"
                        >
                          {copiedType === activeGuide.transportType ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#06090F] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        <span>4. Connected — Ask Any Question Live</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => invokeMcp('tools/call', { name: 'get_candidate_profile', arguments: {} })}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 dark:bg-cyan-400 px-3 py-1.5 text-[11px] font-semibold text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300 cursor-pointer"
                      >
                        <Play className="h-3 w-3" />
                        <span>Run Live Tool Test</span>
                      </button>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] px-3 py-2 text-slate-700 dark:text-slate-200">
                        <span className="font-semibold text-blue-700 dark:text-cyan-300">Prompt: </span>
                        &ldquo;{activeGuide.samplePrompt}&rdquo;
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 dark:border-emerald-400/25 bg-emerald-50/70 dark:bg-emerald-400/10 px-3 py-2 text-emerald-900 dark:text-emerald-200">
                        <span className="font-mono text-[11px]">Tool → {activeGuide.sampleTool}</span>
                        <span className="text-xs">{activeGuide.sampleReply}</span>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Config Snippet + Live JSON-RPC 2.0 Tester */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {activeGuide.label} Connector Configuration ({activeGuide.transportLabel})
          </div>
          <div className="relative rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/90 dark:bg-[#06090F] p-4">
            <button
              type="button"
              onClick={handleCopy}
              className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#111A2B] px-2.5 py-1 text-[11px] text-slate-700 dark:text-slate-200 hover:border-blue-500/40 dark:hover:border-cyan-400/40 cursor-pointer"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <AnimatePresence mode="wait">
              <motion.pre
                key={`${selectedClient}-${activeGuide.primaryUrl}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="overflow-x-auto font-mono text-xs leading-relaxed text-blue-900 dark:text-cyan-300 pr-16"
              >
                {activeGuide.snippet}
              </motion.pre>
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Live JSON-RPC 2.0 Tester */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>
              Live MCP Tool Tester {mcpConfig.mode === 'external' ? '(Live Render MCP)' : '(Built-In)'}
            </span>
            {liveTools.length > 0 && (
              <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
                {liveTools.length} live tools connected
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => invokeMcp('tools/list')}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#111A2B] px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-blue-500/50 dark:hover:border-cyan-400/50 cursor-pointer"
            >
              tools/list
            </button>
            {(liveTools.length > 0
              ? liveTools.filter((t) => t.name !== 'query_skills_and_projects').map((t) => t.name)
              : [
                  'get_candidate_profile',
                  'get_certifications',
                  'get_portfolio_projects',
                  'get_architectural_focus_areas',
                ]
            ).map((toolName) => (
              <button
                key={toolName}
                type="button"
                onClick={() => invokeMcp('tools/call', { name: toolName, arguments: {} })}
                className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#111A2B] px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-blue-500/50 dark:hover:border-cyan-400/50 cursor-pointer"
              >
                {toolName}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder="Skill keyword (e.g. Oracle, React, AI)..."
              className="min-w-0 flex-1 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50/75 dark:bg-[#06090F] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                invokeMcp('tools/call', {
                  name: 'query_skills_and_projects',
                  arguments: { keyword: skillQuery },
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 dark:bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-950 whitespace-nowrap shrink-0 hover:bg-blue-700 dark:hover:bg-cyan-300 cursor-pointer"
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>Run Tool</span>
            </button>
          </div>

          <div className="h-44 overflow-auto rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/90 dark:bg-[#06090F] p-3">
            <pre className="font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-300">
              {rpcLoading
                ? 'Calling POST /api/mcp ...'
                : rpcOutput || 'Click any MCP method above to inspect the live JSON-RPC 2.0 response.'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
