import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  MessageSquare,
  Moon,
  RefreshCw,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Sun,
  ThumbsUp,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { getDocumentProxy } from 'unpdf';
import { EASE_OUT_EXPO } from './MotionPrimitives';

const DEFAULT_CV_URL = '/Raja_Chatterjee_CV.pdf';

interface RenderedPdfLink {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  url: string;
}

interface RenderedPdfPage {
  pageNumber: number;
  width: number;
  height: number;
  dataUrl: string;
  links: RenderedPdfLink[];
}

function isSafeHref(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  return /^(https?:\/\/|mailto:)/i.test(url.trim());
}

function InteractivePdfViewer({ cvUrl }: { cvUrl: string }) {
  const [pages, setPages] = useState<RenderedPdfPage[]>([]);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    setPages([]);
    setTotalPages(0);

    (async () => {
      try {
        const res = await fetch(cvUrl);
        if (!res.ok) throw new Error('Unable to load PDF');
        const buf = new Uint8Array(await res.arrayBuffer());
        const doc = await getDocumentProxy(buf);
        if (cancelled) {
          void doc.loadingTask?.destroy?.();
          return;
        }
        setTotalPages(doc.numPages);

        for (let p = 1; p <= doc.numPages; p++) {
          if (cancelled) break;
          const page = await doc.getPage(p);
          const scale = 1.6;
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;
          const annots = await page.getAnnotations({ intent: 'display' });
          const links: RenderedPdfLink[] = [];
          for (const ann of annots) {
            if (ann?.subtype === 'Link' && isSafeHref(ann?.url) && Array.isArray(ann?.rect) && ann.rect.length === 4) {
              const p1 = viewport.convertToViewportPoint(ann.rect[0], ann.rect[1]);
              const p2 = viewport.convertToViewportPoint(ann.rect[2], ann.rect[3]);
              const left = Math.min(p1[0], p2[0]);
              const top = Math.min(p1[1], p2[1]);
              const width = Math.abs(p2[0] - p1[0]);
              const height = Math.abs(p2[1] - p1[1]);
              if (width > 2 && height > 2) {
                links.push({
                  leftPct: (left / viewport.width) * 100,
                  topPct: (top / viewport.height) * 100,
                  widthPct: (width / viewport.width) * 100,
                  heightPct: (height / viewport.height) * 100,
                  url: ann.url.trim(),
                });
              }
            }
          }

          if (cancelled) break;
          const rendered: RenderedPdfPage = {
            pageNumber: p,
            width: canvas.width,
            height: canvas.height,
            dataUrl: canvas.toDataURL('image/png'),
            links,
          };
          setPages((prev) => [...prev, rendered]);
          if (p === 1) setLoading(false);
        }

        if (!cancelled) setLoading(false);
        void doc.loadingTask?.destroy?.();
      } catch {
        if (!cancelled) {
          setFailed(true);
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [cvUrl]);

  if (failed) {
    return (
      <iframe
        src={cvUrl}
        title="Raja Chatterjee CV PDF"
        className="h-full min-h-[500px] w-full border-0 bg-white"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4 sm:p-6">
      <div className="flex w-full max-w-[780px] flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] px-3.5 py-2 text-[11px] text-slate-600 dark:text-slate-300">
        <span>
          {totalPages > 0
            ? `Interactive Preview · ${pages.length} / ${totalPages} pages loaded`
            : 'Loading interactive CV preview...'}
        </span>
        <span className="font-medium text-blue-600 dark:text-cyan-300">
          All profile, GitHub, LinkedIn &amp; article links are clickable
        </span>
      </div>

      {loading && pages.length === 0 && (
        <div className="flex h-96 w-full max-w-[780px] flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] text-xs text-slate-500 dark:text-slate-400">
          <RefreshCw className="h-5 w-5 animate-spin text-blue-600 dark:text-cyan-300" />
          <span>Rendering CV pages &amp; interactive links...</span>
        </div>
      )}

      {pages.map((page) => (
        <div
          key={page.pageNumber}
          className="relative w-full max-w-[780px] overflow-hidden rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white shadow-sm"
        >
          <img
            src={page.dataUrl}
            alt={`Raja Chatterjee CV — Page ${page.pageNumber}`}
            className="block h-auto w-full select-none"
          />
          {page.links.map((link, idx) => (
            <a
              key={`${page.pageNumber}-${idx}`}
              href={link.url}
              {...(link.url.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
              title={`Open ${link.url}`}
              aria-label={`Open link ${link.url}`}
              style={{
                left: `${link.leftPct}%`,
                top: `${link.topPct}%`,
                width: `${link.widthPct}%`,
                height: `${link.heightPct}%`,
              }}
              className="absolute z-10 rounded-xs bg-blue-500/0 transition-colors hover:bg-blue-500/15 hover:ring-1 hover:ring-blue-600/60"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ==================== CV Modal ==================== */

export function CVModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<'preview' | 'upload'>('preview');
  const [cvUrl, setCvUrl] = useState(DEFAULT_CV_URL);
  const [fileName, setFileName] = useState('Raja_Chatterjee_CV.pdf');
  const [pinVerified, setPinVerified] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('custom_raja_cv_base64');
    const savedName = localStorage.getItem('custom_raja_cv_name');
    if (saved) {
      setCvUrl(saved);
      if (savedName) setFileName(savedName);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.type !== 'application/pdf') {
      setStatusMsg('Please select a valid PDF file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      try {
        localStorage.setItem('custom_raja_cv_base64', dataUrl);
        localStorage.setItem('custom_raja_cv_name', f.name);
      } catch {
        // Ignore quota limits
      }
      setCvUrl(dataUrl);
      setFileName(f.name);
      setStatusMsg(`Loaded ${f.name} for preview.`);
      setTab('preview');
    };
    reader.readAsDataURL(f);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Curriculum Vitae Viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 dark:bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] text-slate-900 dark:text-slate-100 shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] px-6 py-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                  Raja Chatterjee — Curriculum Vitae
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Technical Delivery Leader &amp; Enterprise AI Architect (18+ Years)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={cvUrl}
                  download={fileName}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 dark:bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF</span>
                </a>
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-[#111A2B] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/50 dark:hover:border-cyan-400/50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open Tab</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close CV modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#111A2B] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#06090F] px-6 py-2">
              <button
                type="button"
                onClick={() => setTab('preview')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  tab === 'preview'
                    ? 'bg-blue-50 dark:bg-cyan-400/15 text-blue-700 dark:text-cyan-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Preview PDF
              </button>
              <button
                type="button"
                onClick={() => setTab('upload')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  tab === 'upload'
                    ? 'bg-blue-50 dark:bg-cyan-400/15 text-blue-700 dark:text-cyan-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Update Session CV
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100/80 dark:bg-[#06090F]">
              {tab === 'preview' ? (
                <InteractivePdfViewer cvUrl={cvUrl} />
              ) : (
                <div className="mx-auto max-w-md p-8 space-y-4">
                  {!pinVerified ? (
                    <div className="space-y-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Admin Verification</div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Enter admin PIN to replace the session CV preview.
                      </p>
                      <input
                        type="password"
                        inputMode="numeric"
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        placeholder="Enter PIN"
                        className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#06090F] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (pinInput === '7890') {
                            setPinVerified(true);
                            setStatusMsg('');
                          } else {
                            setStatusMsg('Incorrect PIN.');
                          }
                        }}
                        className="w-full rounded-lg bg-blue-600 dark:bg-cyan-400 py-2 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
                      >
                        Verify
                      </button>
                      {statusMsg && <p className="text-xs text-rose-600 dark:text-rose-400">{statusMsg}</p>}
                    </div>
                  ) : (
                    <div className="space-y-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6 text-center">
                      <Upload className="mx-auto h-8 w-8 text-blue-600 dark:text-cyan-300" />
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Upload New PDF CV</div>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={handleFile}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="rounded-lg bg-blue-600 dark:bg-cyan-400 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
                      >
                        Choose PDF File
                      </button>
                      {fileName !== 'Raja_Chatterjee_CV.pdf' && (
                        <button
                          type="button"
                          onClick={() => {
                            localStorage.removeItem('custom_raja_cv_base64');
                            localStorage.removeItem('custom_raja_cv_name');
                            setCvUrl(DEFAULT_CV_URL);
                            setFileName('Raja_Chatterjee_CV.pdf');
                            setTab('preview');
                          }}
                          className="block w-full text-xs text-slate-500 dark:text-slate-400 underline cursor-pointer"
                        >
                          Restore Default CV
                        </button>
                      )}
                      {statusMsg && <p className="text-xs text-emerald-600 dark:text-emerald-400">{statusMsg}</p>}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export interface OwnerMessage {
  id: string;
  name: string;
  message: string;
  timestamp: string;
  read: boolean;
  kind?: 'visitor' | 'model_failure';
}

export interface FeedbackItem {
  id: string;
  type: string;
  title: string;
  message: string;
  timestamp: string;
}

export interface ChatLogItem {
  id: string;
  question: string;
  answer: string;
  timestamp: string;
  isFallback?: boolean;
}

export interface ModelFailureItem {
  id: string;
  feature: 'RAG ChatBot' | 'JD Matcher';
  provider: string;
  model: string;
  error: string;
  inputPreview: string;
  timestamp: string;
}

/* ==================== Visitor Feedback Hub Modal (Public) ==================== */

export function FeedbackModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [feedbackType, setFeedbackType] = useState<'Feature Request' | 'Bug Report' | 'Performance'>('Feature Request');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: feedbackType,
          title: title || 'Portfolio Feedback',
          message,
        }),
      });
      setDone(true);
      setTimeout(() => {
        setDone(false);
        setTitle('');
        setMessage('');
        onClose();
      }, 1500);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Feedback Hub"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 dark:bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] p-6 text-slate-900 dark:text-slate-100 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <MessageSquare className="h-4 w-4 text-blue-600 dark:text-cyan-300" />
                <span>Feedback Hub</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {done ? (
              <div className="py-10 text-center">
                <div className="font-display text-lg font-semibold text-emerald-600 dark:text-emerald-400">Feedback Recorded</div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Thank you for helping refine the platform.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {(['Feature Request', 'Bug Report', 'Performance'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFeedbackType(t)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        feedbackType === t
                          ? 'bg-blue-600 dark:bg-cyan-400 text-white dark:text-slate-950 font-semibold'
                          : 'border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#06090F] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Short title..."
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#06090F] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
                />
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your suggestion, issue, or analytics idea..."
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#06090F] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-4 py-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-blue-600 dark:bg-cyan-400 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300 cursor-pointer"
                  >
                    {submitting ? 'Saving...' : 'Send Feedback'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ==================== Owner-Only Inbox & Push Console ==================== */

export function OwnerInboxModal({
  isOpen,
  onClose,
  authToken,
  onAuthTokenChange,
  pushEnabled,
  pushPermission,
  onTogglePush,
  onSendTestNotification,
  onUnreadCountChange,
  syncTick = 0,
}: {
  isOpen: boolean;
  onClose: () => void;
  authToken: string | null;
  onAuthTokenChange: (token: string | null) => void;
  pushEnabled: boolean;
  pushPermission: string;
  onTogglePush: () => void;
  onSendTestNotification: () => void;
  onUnreadCountChange: (count: number) => void;
  syncTick?: number;
}) {
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [inboxMessages, setInboxMessages] = useState<OwnerMessage[]>([]);
  const [inboxChats, setInboxChats] = useState<ChatLogItem[]>([]);
  const [inboxFeedback, setInboxFeedback] = useState<FeedbackItem[]>([]);
  const [inboxFailures, setInboxFailures] = useState<ModelFailureItem[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxSubTab, setInboxSubTab] = useState<'messages' | 'chats' | 'feedback' | 'failures'>('messages');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [digestLoading, setDigestLoading] = useState(false);
  const [digestResult, setDigestResult] = useState<{ overview: string; themes: string[] } | null>(null);
  const [inboxActionError, setInboxActionError] = useState('');
  const [draftsById, setDraftsById] = useState<Record<string, string>>({});
  const [draftLoadingId, setDraftLoadingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedOwnerLink, setCopiedOwnerLink] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const loadAdminStatusAndMessages = async (tokenOverride?: string | null) => {
    const activeToken = tokenOverride ?? authToken;
    try {
      const statusRes = await fetch('/api/admin/status', { cache: 'no-store' });
      const statusData = await statusRes.json();
      setNeedsSetup(Boolean(statusData.needsSetup));
    } catch {
      // ignore status error
    }

    if (!activeToken) return;
    setInboxLoading(true);
    setInboxActionError('');
    try {
      const res = await fetch('/api/contact/messages', {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      if (res.status === 401) {
        onAuthTokenChange(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (res.ok) {
        const list = Array.isArray(data.messages) ? data.messages : [];
        setInboxMessages(list);
        setInboxChats(Array.isArray(data.chatLogs) ? data.chatLogs : []);
        setInboxFeedback(Array.isArray(data.feedback) ? data.feedback : []);
        setInboxFailures(Array.isArray(data.modelFailures) ? data.modelFailures : []);
        onUnreadCountChange(list.filter((m: OwnerMessage) => !m.read).length);
      }
    } finally {
      setInboxLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAdminStatusAndMessages();
    }
  }, [isOpen, syncTick]);

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim()) return;
    setAuthLoading(true);
    setAuthError('');
    try {
      const endpoint = needsSetup ? '/api/admin/bootstrap' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Authentication failed.');
      }
      onAuthTokenChange(data.token);
      setNeedsSetup(false);
      setPasscodeInput('');
      await loadAdminStatusAndMessages(data.token);
    } catch (err: any) {
      setAuthError(err?.message || 'Unable to authenticate.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleToggleRead = async (msg: OwnerMessage) => {
    if (!authToken) return;
    const nextRead = !msg.read;
    const nextList = inboxMessages.map((m) => (m.id === msg.id ? { ...m, read: nextRead } : m));
    setInboxMessages(nextList);
    onUnreadCountChange(nextList.filter((m) => !m.read).length);
    try {
      const res = await fetch(`/api/contact/messages/${encodeURIComponent(msg.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ read: nextRead }),
      });
      if (!res.ok) throw new Error('Update failed.');
    } catch {
      setInboxMessages(inboxMessages);
      onUnreadCountChange(inboxMessages.filter((m) => !m.read).length);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/contact/messages/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const nextList = inboxMessages.filter((m) => m.id !== id);
        setInboxMessages(nextList);
        onUnreadCountChange(nextList.filter((m) => !m.read).length);
      }
    } catch {
      // ignore error
    }
  };

  const handleClearFailures = async () => {
    if (!authToken || inboxFailures.length === 0) return;
    try {
      const res = await fetch('/api/contact/failures', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setInboxFailures([]);
      }
    } catch {
      // ignore error
    }
  };

  const handleSummarizeInbox = async () => {
    if (!authToken || digestLoading) return;
    setDigestLoading(true);
    setInboxActionError('');
    try {
      const res = await fetch('/api/contact/summarize', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not summarize inbox.');
      setDigestResult(data);
    } catch (err: any) {
      setInboxActionError(err?.message || 'Unable to generate Gemini summary.');
    } finally {
      setDigestLoading(false);
    }
  };

  const handleDraftReply = async (id: string) => {
    if (!authToken || draftLoadingId) return;
    setDraftLoadingId(id);
    setInboxActionError('');
    try {
      const res = await fetch('/api/contact/draft-reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not draft reply.');
      setDraftsById((prev) => ({ ...prev, [id]: data.draft || '' }));
    } catch (err: any) {
      setInboxActionError(err?.message || 'Unable to draft reply.');
    } finally {
      setDraftLoadingId(null);
    }
  };

  const handleCopyDraft = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const unreadCount = inboxMessages.filter((m) => !m.read).length;
  const visibleMessages = unreadOnly ? inboxMessages.filter((m) => !m.read) : inboxMessages;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Private Owner Inbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 dark:bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full rounded-2xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] p-6 text-slate-900 dark:text-slate-100 shadow-2xl transition-all ${
              authToken ? 'max-w-3xl' : 'max-w-md'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Lock className="h-4 w-4 text-blue-600 dark:text-cyan-300" />
                <span>Private Owner Inbox</span>
              </div>
              <div className="flex items-center gap-2">
                {authToken && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${window.location.origin}/?owner=inbox`;
                        navigator.clipboard?.writeText(url).catch(() => {});
                        setCopiedOwnerLink(true);
                        setTimeout(() => setCopiedOwnerLink(false), 1800);
                      }}
                      title="Copy direct Owner Inbox link (?owner=inbox) to bookmark on phone or laptop"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-cyan-300 cursor-pointer"
                    >
                      {copiedOwnerLink ? (
                        <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>{copiedOwnerLink ? 'Copied Link' : 'Owner URL'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAuthTokenChange(null);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-300 cursor-pointer"
                    >
                      <LogOut className="h-3 w-3" />
                      <span>Lock</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Owner Inbox"
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {!authToken ? (
              <form onSubmit={handleAdminSubmit} className="mt-4 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#06090F] p-4 space-y-2">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {needsSetup ? 'Set Up Private Owner Passcode' : 'Owner Verification Required'}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {needsSetup
                      ? 'Create an owner passcode (minimum 8 characters) to unlock your private inbox and enable push alerts. You can also set ADMIN_PASSCODE in Settings → Secrets.'
                      : 'Only you can view submitted messages, Raj’s ChatBot logs, and push alerts. Enter your passcode to continue.'}
                  </p>
                </div>

                <input
                  type="password"
                  required
                  minLength={needsSetup ? 8 : 1}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder={needsSetup ? 'Create owner passcode (min 8 chars)...' : 'Enter owner passcode...'}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#06090F] px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
                />

                {authError && (
                  <div className="rounded-lg border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-200">
                    {authError}
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-4 py-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="rounded-lg bg-blue-600 dark:bg-cyan-400 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300 cursor-pointer"
                  >
                    {authLoading ? 'Verifying...' : needsSetup ? 'Claim & Open Inbox' : 'Unlock Inbox'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 space-y-4">
                {/* Push Notification Controls Bar (Owner Only) */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 dark:border-cyan-400/25 bg-blue-50/60 dark:bg-cyan-400/5 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    {pushEnabled ? (
                      <BellRing className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Bell className="h-4 w-4 text-blue-600 dark:text-cyan-300 shrink-0" />
                    )}
                    <span>
                      {pushEnabled
                        ? 'Instant Push Alerts enabled for new visitor messages.'
                        : pushPermission === 'denied'
                          ? 'Browser notifications are blocked in your browser settings.'
                          : 'Enable push notifications to get instant alerts when a visitor sends a message.'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onTogglePush}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                        pushEnabled
                          ? 'border border-emerald-300 dark:border-emerald-400/40 bg-white dark:bg-[#0C121E] text-emerald-700 dark:text-emerald-300'
                          : 'bg-blue-600 dark:bg-cyan-400 text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300'
                      }`}
                    >
                      {pushEnabled ? 'Push Alerts: On' : 'Enable Push Alerts'}
                    </button>
                    {pushEnabled && (
                      <button
                        type="button"
                        onClick={onSendTestNotification}
                        className="rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40 cursor-pointer whitespace-nowrap"
                      >
                        Test Alert
                      </button>
                    )}
                  </div>
                </div>

                {/* Inbox Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setInboxSubTab('messages')}
                      className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer tabular-nums ${
                        inboxSubTab === 'messages'
                          ? 'bg-blue-600 dark:bg-cyan-400 text-white dark:text-slate-950 font-semibold'
                          : 'border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111A2B] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Messages ({inboxMessages.length}{unreadCount > 0 ? ` · ${unreadCount} unread` : ''})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInboxSubTab('chats')}
                      className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer tabular-nums ${
                        inboxSubTab === 'chats'
                          ? 'bg-blue-600 dark:bg-cyan-400 text-white dark:text-slate-950 font-semibold'
                          : 'border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111A2B] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      ChatBot Chats ({inboxChats.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInboxSubTab('feedback')}
                      className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer tabular-nums ${
                        inboxSubTab === 'feedback'
                          ? 'bg-blue-600 dark:bg-cyan-400 text-white dark:text-slate-950 font-semibold'
                          : 'border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111A2B] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Feedback ({inboxFeedback.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInboxSubTab('failures')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium cursor-pointer tabular-nums ${
                        inboxSubTab === 'failures'
                          ? 'bg-rose-600 dark:bg-rose-500 text-white font-semibold'
                          : inboxFailures.length > 0
                            ? 'border border-rose-300 dark:border-rose-400/40 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300'
                            : 'border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111A2B] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>Model Failures ({inboxFailures.length})</span>
                    </button>
                    {inboxSubTab === 'messages' && (
                      <button
                        type="button"
                        onClick={() => setUnreadOnly((v) => !v)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                          unreadOnly
                            ? 'border-blue-500/60 dark:border-cyan-400/50 bg-blue-50 dark:bg-cyan-400/15 text-blue-700 dark:text-cyan-300'
                            : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#06090F] text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Unread Only
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {inboxSubTab === 'failures' && inboxFailures.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearFailures}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100/70 cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Clear Log</span>
                      </button>
                    )}
                    {inboxSubTab === 'messages' && (
                      <button
                        type="button"
                        onClick={handleSummarizeInbox}
                        disabled={digestLoading || inboxMessages.filter((m) => m.kind !== 'model_failure').length === 0}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-cyan-400/40 bg-blue-50 dark:bg-cyan-400/10 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-cyan-300 hover:bg-blue-100/70 dark:hover:bg-cyan-400/20 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{digestLoading ? 'Summarizing...' : 'Summarize with Gemini'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => loadAdminStatusAndMessages()}
                      disabled={inboxLoading}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#111A2B] px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:border-blue-500/50 cursor-pointer"
                    >
                      <RefreshCw className={`h-3 w-3 ${inboxLoading ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>
                </div>

                {inboxActionError && (
                  <div className="rounded-lg border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-200">
                    {inboxActionError}
                  </div>
                )}

                {digestResult && inboxSubTab === 'messages' && (
                  <div className="rounded-xl border border-blue-200 dark:border-cyan-400/30 bg-blue-50/70 dark:bg-cyan-400/10 p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-blue-800 dark:text-cyan-300">Gemini Inbox Digest</span>
                      <button
                        type="button"
                        onClick={() => setDigestResult(null)}
                        className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                    <p className="leading-relaxed text-slate-700 dark:text-slate-200">{digestResult.overview}</p>
                    {digestResult.themes.length > 0 && (
                      <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-4">
                        {digestResult.themes.map((t, idx) => (
                          <li key={idx}>{t}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <div className="max-h-72 overflow-y-auto space-y-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#06090F] p-3">
                  {inboxSubTab === 'messages' ? (
                    visibleMessages.length === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                        {unreadOnly
                          ? 'No unread messages remaining.'
                          : 'No visitor messages submitted yet. Notes sent via "Message Raja" appear here immediately.'}
                      </div>
                    ) : (
                      visibleMessages.map((msg) => {
                        const isFailureAlert =
                          msg.kind === 'model_failure' || msg.name.startsWith('[Model Alert]');
                        return (
                        <div
                          key={msg.id}
                          className={`rounded-lg border p-3.5 space-y-2 transition-colors ${
                            msg.read
                              ? 'border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E]'
                              : isFailureAlert
                                ? 'border-rose-300 dark:border-rose-400/45 bg-rose-50/40 dark:bg-rose-500/10'
                                : 'border-blue-300 dark:border-cyan-400/40 bg-blue-50/35 dark:bg-[#10192A]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              {isFailureAlert && (
                                <ShieldAlert className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                              )}
                              <span
                                className={`font-semibold ${
                                  isFailureAlert
                                    ? 'text-rose-700 dark:text-rose-300'
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {msg.name}
                              </span>
                              {!msg.read && (
                                <span
                                  className={`font-mono text-[11px] font-semibold ${
                                    isFailureAlert
                                      ? 'text-rose-600 dark:text-rose-300'
                                      : 'text-blue-600 dark:text-cyan-300'
                                  }`}
                                >
                                  · Unread
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {new Date(msg.timestamp).toLocaleString()}
                            </span>
                          </div>

                          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                            {msg.message}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-white/[0.06]">
                            <button
                              type="button"
                              onClick={() => handleToggleRead(msg)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#111A2B] px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40 cursor-pointer"
                            >
                              <MailOpen className="h-3 w-3" />
                              <span>{msg.read ? 'Mark Unread' : 'Mark Read'}</span>
                            </button>

                            {!isFailureAlert && (
                              <button
                                type="button"
                                onClick={() => handleDraftReply(msg.id)}
                                disabled={draftLoadingId === msg.id}
                                className="inline-flex items-center gap-1 rounded-md border border-blue-200 dark:border-cyan-400/35 bg-blue-50 dark:bg-cyan-400/10 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:text-cyan-300 hover:bg-blue-100/70 disabled:opacity-50 cursor-pointer"
                              >
                                <Sparkles className="h-3 w-3" />
                                <span>{draftLoadingId === msg.id ? 'Drafting...' : 'Draft Reply'}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="ml-auto inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-white/[0.08] px-2.5 py-1 text-[11px] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Delete</span>
                            </button>
                          </div>

                          {draftsById[msg.id] && (
                            <div className="mt-2 rounded-lg border border-blue-200 dark:border-cyan-400/25 bg-slate-50 dark:bg-[#06090F] p-3 space-y-2">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-blue-700 dark:text-cyan-300">Gemini Reply Draft</span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyDraft(msg.id, draftsById[msg.id])}
                                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 cursor-pointer"
                                >
                                  {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3 w-3" />}
                                  <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                                </button>
                              </div>
                              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                                {draftsById[msg.id]}
                              </p>
                            </div>
                          )}
                        </div>
                        );
                      })
                    )
                  ) : inboxSubTab === 'chats' ? (
                    inboxChats.length === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                        No ChatBot conversations recorded yet. Questions visitors ask Raj&apos;s ChatBot will appear here automatically.
                      </div>
                    ) : (
                      inboxChats.map((chat) => (
                        <div
                          key={chat.id}
                          className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-3.5 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-blue-700 dark:text-cyan-300">Visitor Question</span>
                              {chat.isFallback && (
                                <span className="rounded bg-amber-100 dark:bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-300">
                                  Fallback Reply
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {new Date(chat.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="rounded-md bg-slate-50 dark:bg-[#06090F] px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
                            {chat.question}
                          </p>
                          <div className="space-y-1">
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              Raj&apos;s ChatBot Reply
                            </div>
                            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                              {chat.answer}
                            </p>
                          </div>
                        </div>
                      ))
                    )
                  ) : inboxSubTab === 'failures' ? (
                    inboxFailures.length === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                        No model failures recorded. If RAG ChatBot or JD Matcher encounters an API/model failure, alerts appear both here and in Messages.
                      </div>
                    ) : (
                      inboxFailures.map((fail) => (
                        <div
                          key={fail.id}
                          className="rounded-lg border border-rose-200 dark:border-rose-500/30 bg-white dark:bg-[#0C121E] p-3.5 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded bg-rose-100 dark:bg-rose-500/20 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                                <ShieldAlert className="h-3 w-3" />
                                {fail.feature}
                              </span>
                              <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                                {fail.provider} · {fail.model}
                              </span>
                            </div>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {new Date(fail.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="rounded-md bg-rose-50/70 dark:bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-800 dark:text-rose-200 whitespace-pre-wrap">
                            {fail.error}
                          </p>
                          {fail.inputPreview && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-400">
                              <span className="font-semibold">Visitor Input:</span> {fail.inputPreview}
                            </p>
                          )}
                        </div>
                      ))
                    )
                  ) : inboxFeedback.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                      No feedback reactions submitted yet.
                    </div>
                  ) : (
                    inboxFeedback.map((fb) => (
                      <div
                        key={fb.id}
                        className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C121E] p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {fb.type} · {fb.title}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {new Date(fb.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">{fb.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ==================== Inline Quick Reaction Widget ==================== */

export function InlineReactionBar({
  onOpenFeedbackHub,
}: {
  onOpenFeedbackHub?: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const reactions = [
    {
      label: 'Helpful & Clear',
      icon: ThumbsUp,
      activeClass:
        'border-emerald-500/60 dark:border-emerald-400/60 bg-emerald-50 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300',
    },
    {
      label: 'Great AI Tools',
      icon: Sparkles,
      activeClass:
        'border-blue-600/60 dark:border-cyan-400/60 bg-blue-50 dark:bg-cyan-400/15 text-blue-700 dark:text-cyan-300',
    },
    {
      label: 'Needs Refinement',
      icon: SlidersHorizontal,
      activeClass:
        'border-amber-500/60 dark:border-amber-400/60 bg-amber-50 dark:bg-amber-400/15 text-amber-800 dark:text-amber-300',
    },
  ] as const;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || submitting) return;
    setSubmitting(true);
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: `Reaction: ${selected}`, message: note || selected }),
      }).catch(() => {});
      setSent(true);
      setTimeout(() => {
        setSent(false);
        setSelected(null);
        setNote('');
      }, 2500);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-blue-200/80 dark:border-cyan-400/25 bg-gradient-to-br from-blue-50/70 via-white to-slate-50/70 dark:from-[#0E172A] dark:via-[#0C121E] dark:to-[#08101C] p-6 sm:p-7 shadow-sm dark:shadow-none">
      {sent ? (
        <div className="flex items-center justify-center gap-2 py-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>Thanks—your feedback was sent directly to Raja.</span>
        </div>
      ) : (
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
              Visitor Feedback
            </div>
            <h3 className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              How useful was this AI portfolio &amp; studio?
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Tap a quick reaction in one click, or open the Feedback Hub for feature ideas and bug reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {reactions.map(({ label, icon: Icon, activeClass }) => {
              const isSelected = selected === label;
              return (
                <motion.button
                  key={label}
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelected(isSelected ? null : label)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    isSelected
                      ? activeClass
                      : 'border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#111A2B] text-slate-700 dark:text-slate-200 hover:border-blue-400/60 dark:hover:border-cyan-400/45 shadow-2xs dark:shadow-none'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </motion.button>
              );
            })}

            {onOpenFeedbackHub && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenFeedbackHub}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 dark:bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 whitespace-nowrap cursor-pointer shadow-xs hover:bg-blue-700 dark:hover:bg-cyan-300 transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Write Feedback</span>
              </motion.button>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {selected && !sent && (
          <motion.form
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            onSubmit={handleSubmit}
            className="mt-5 flex flex-col gap-2.5 sm:flex-row border-t border-blue-200/60 dark:border-white/[0.08] pt-4"
          >
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={`Add an optional note for "${selected}"...`}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#06090F] px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 dark:bg-emerald-400 px-5 py-2.5 text-xs font-semibold text-white dark:text-slate-950 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{submitting ? 'Sending...' : 'Send Reaction'}</span>
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==================== Message Raja Modal (No-PII, Visitor Facing) ==================== */

const PII_HINT_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b|(?:\+?\d[\d\s\-()]{7,}\d)/i;

export function MessageRajaModal({
  isOpen,
  onClose,
  onMessageSent,
}: {
  isOpen: boolean;
  onClose: () => void;
  onMessageSent?: () => void;
}) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const hasPotentialPii = PII_HINT_PATTERN.test(name) || PII_HINT_PATTERN.test(message);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMsg = message.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (cleanMsg.length < 5) {
      setError('Please enter a brief message (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, message: cleanMsg }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not send message. Please try again.');
      }
      setSent(true);
      setName('');
      setMessage('');
      onMessageSent?.();
    } catch (err: any) {
      setError(err?.message || 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setError('');
    setSent(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label="Message Raja"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 dark:bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0C121E] p-6 text-slate-900 dark:text-slate-100 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-blue-600 dark:text-cyan-300" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Message Raja
                </h3>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close message form"
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mandatory No-PII Advisory */}
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-400/25 bg-amber-50/75 dark:bg-amber-400/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              <span>
                Privacy notice: Please do not share or add any PII data (such as email addresses, phone numbers, home addresses, or IDs).
              </span>
            </div>

            {sent ? (
              <div className="mt-4 rounded-xl border border-emerald-200 dark:border-emerald-400/30 bg-emerald-50/70 dark:bg-emerald-400/10 p-6 text-center space-y-2.5">
                <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <div className="font-display text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  Message sent to Raja
                </div>
                <p className="text-xs text-emerald-700 dark:text-slate-300">
                  Thank you for reaching out. Your note has been delivered directly to Raja.
                </p>
                <div className="pt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="rounded-lg border border-emerald-300 dark:border-emerald-400/40 bg-white dark:bg-[#0C121E] px-3.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 cursor-pointer"
                  >
                    Send another
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-lg bg-blue-600 dark:bg-cyan-400 px-3.5 py-1.5 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="modal-contact-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Your Name
                  </label>
                  <input
                    id="modal-contact-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={submitting}
                    placeholder="e.g. Alex Morgan"
                    className="w-full rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/75 dark:bg-[#06090F] px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="modal-contact-message" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Message
                  </label>
                  <textarea
                    id="modal-contact-message"
                    required
                    rows={4}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={submitting}
                    placeholder="Share project context, role scope, or your question (no PII)..."
                    className="w-full rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/75 dark:bg-[#06090F] px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 dark:focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {hasPotentialPii && (
                  <div className="rounded-lg border border-amber-300 dark:border-amber-400/35 bg-amber-50 dark:bg-amber-400/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                    Heads up: It looks like your text may contain an email address or phone number. Please remove any PII before sending.
                  </div>
                )}

                {error && (
                  <div className="rounded-lg border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-200" role="alert">
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-xl border border-slate-200 dark:border-white/[0.1] px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 dark:bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-cyan-300 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ==================== Mobile Drawer ==================== */

export function MobileDrawer({
  isOpen,
  onClose,
  onOpenCV,
  onOpenFeedback,
  onOpenMessageRaja,
  theme,
  onToggleTheme,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOpenCV: () => void;
  onOpenFeedback: () => void;
  onOpenMessageRaja: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}) {
  const links = [
    { href: '#overview', label: 'Overview' },
    { href: '#analytics', label: 'Analytics' },
    { href: '#ai-studio', label: 'AI Studio' },
    { href: '#work', label: 'Work' },
    { href: '#certifications', label: 'Certifications' },
    { href: '#experience', label: 'Experience' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs md:hidden"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-72 flex-col justify-between border-l border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0C121E] p-6"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-4">
                <span className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">Navigation</span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-5 flex flex-col gap-3">
                {links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={onClose}
                    className="rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="space-y-2 border-t border-slate-200 dark:border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-[#111A2B] py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                    <span>Switch to Dark Mode</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    <span>Switch to White &amp; Blue</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCV();
                }}
                className="w-full rounded-lg bg-blue-600 dark:bg-cyan-400 py-2.5 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
              >
                Download CV (PDF)
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenMessageRaja();
                }}
                className="w-full rounded-lg border border-blue-200 dark:border-cyan-400/35 bg-blue-50/70 dark:bg-cyan-400/10 py-2.5 text-xs font-semibold text-blue-700 dark:text-cyan-300 cursor-pointer"
              >
                Message Raja
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFeedback();
                }}
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.12] py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Send Feedback
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
