import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowUpRight,
  BellRing,
  Bot,
  Lock,
  Mail,
  MessageSquare,
  Moon,
  Send,
  ShieldAlert,
  Sun,
  X,
} from 'lucide-react';
import TopBar from './components/TopBar';
import HeroSection from './components/HeroSection';
import PersonalizedAnalyticsDashboard from './components/PersonalizedAnalyticsDashboard';
import AIStudioSuite, { type AIStudioTab } from './components/AIStudioSuite';
import WorkAndArticlesSection from './components/WorkAndArticlesSection';
import CredentialsAndTimeline from './components/CredentialsAndTimeline';
import {
  CVModal,
  FeedbackModal,
  InlineReactionBar,
  MessageRajaModal,
  MobileDrawer,
  OwnerInboxModal,
} from './components/ModalsAndWidgets';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { RAJA_PROFILE, type VisitorPersona } from './data/portfolioData';

const trackEvent = async (metric: string, value: number | null = null) => {
  try {
    await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metric, value }),
    });
  } catch {
    // Non-blocking telemetry
  }
};

export type PortfolioTheme = 'light' | 'dark';

export default function App() {
  const [theme, setTheme] = useState<PortfolioTheme>(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem('portfolio_theme') === 'dark' ? 'dark' : 'light';
      } catch {
        return 'light';
      }
    }
    return 'light';
  });
  const [persona, setPersona] = useState<VisitorPersona>('recruiter');
  const [activeSection, setActiveSection] = useState('overview');
  const [aiTab, setAiTab] = useState<AIStudioTab>('matcher');
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);
  const [analyticsRefresh, setAnalyticsRefresh] = useState(0);

  const [isCVOpen, setIsCVOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isMessageOpen, setIsMessageOpen] = useState(false);
  const [isOwnerInboxOpen, setIsOwnerInboxOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Owner-only state (token scoped strictly to owner browser session)
  const [ownerToken, setOwnerTokenState] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return sessionStorage.getItem('owner_inbox_token');
    } catch {
      return null;
    }
  });
  const setOwnerToken = useCallback((nextToken: string | null) => {
    setOwnerTokenState(nextToken);
    try {
      if (nextToken) {
        sessionStorage.setItem('owner_inbox_token', nextToken);
      } else {
        sessionStorage.removeItem('owner_inbox_token');
      }
    } catch {
      // ignore sessionStorage errors
    }
  }, []);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pushPermission, setPushPermission] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [pushEnabled, setPushEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') return false;
    try {
      return localStorage.getItem('owner_push_enabled') === 'true' && Notification.permission === 'granted';
    } catch {
      return false;
    }
  });
  const [incomingAlert, setIncomingAlert] = useState<{ id: string; name: string; message: string } | null>(null);
  const [inboxSyncTick, setInboxSyncTick] = useState(0);

  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);
  const knownMessageIdsRef = useRef<Set<string> | null>(null);
  const alertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pushEnabledRef = useRef(pushEnabled);
  useEffect(() => {
    pushEnabledRef.current = pushEnabled;
  }, [pushEnabled]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('portfolio_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const maxScrollRef = useRef(0);
  const trackedWork = useRef(false);
  const trackedExperience = useRef(false);

  const triggerAnalyticsRefresh = useCallback(() => setAnalyticsRefresh((n) => n + 1), []);

  const ensureServiceWorker = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
    if (swRegRef.current) return swRegRef.current;
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      swRegRef.current = reg;
      return reg;
    } catch {
      return null;
    }
  }, []);

  const triggerOwnerNotification = useCallback(
    async (title: string, body: string) => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      const truncated = body.length > 140 ? `${body.slice(0, 140)}...` : body;
      try {
        const reg = await ensureServiceWorker();
        if (reg && 'showNotification' in reg) {
          await reg.showNotification(title, {
            body: truncated,
            tag: 'raja-owner-inbox',
            data: { url: '/?owner=inbox' },
          });
          return;
        }
      } catch {
        // Fallback to standard Notification API
      }
      try {
        const note = new Notification(title, { body: truncated });
        note.onclick = () => {
          window.focus();
          setIsOwnerInboxOpen(true);
        };
      } catch {
        // Ignore browser notification errors in restricted contexts
      }
    },
    [ensureServiceWorker]
  );

  const notifyNewMessages = useCallback(
    (newMessages: Array<{ id: string; name: string; message: string }>) => {
      if (newMessages.length === 0) return;
      const latest = newMessages[0];
      setInboxSyncTick((t) => t + 1);
      triggerAnalyticsRefresh();
      setIncomingAlert({
        id: String(latest.id || Date.now()),
        name: String(latest.name),
        message: String(latest.message),
      });
      if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
      alertTimerRef.current = setTimeout(() => setIncomingAlert(null), 9000);
      if (pushEnabledRef.current) {
        const title =
          newMessages.length > 1
            ? `${newMessages.length} new portfolio messages`
            : `New message from ${latest.name}`;
        const body =
          newMessages.length > 1
            ? `Latest from ${latest.name}: ${latest.message}`
            : String(latest.message);
        void triggerOwnerNotification(title, body);
      }
    },
    [triggerAnalyticsRefresh, triggerOwnerNotification]
  );

  const handleTogglePush = useCallback(async () => {
    if (typeof Notification === 'undefined') {
      setPushPermission('unsupported');
      return;
    }
    if (pushEnabled) {
      setPushEnabled(false);
      try {
        localStorage.setItem('owner_push_enabled', 'false');
      } catch {
        // ignore storage errors
      }
      return;
    }

    try {
      const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      setPushPermission(perm);
      if (perm === 'granted') {
        await ensureServiceWorker();
        setPushEnabled(true);
        try {
          localStorage.setItem('owner_push_enabled', 'true');
        } catch {
          // ignore storage errors
        }
        await triggerOwnerNotification(
          'Owner Push Alerts Enabled',
          'You will receive instant alerts whenever a visitor sends a message.'
        );
      }
    } catch {
      // ignore permission errors
    }
  }, [pushEnabled, ensureServiceWorker, triggerOwnerNotification]);

  const handleSendTestNotification = useCallback(() => {
    void triggerOwnerNotification(
      'Test Portfolio Alert',
      'Browser push notifications are active for your Private Owner Inbox.'
    );
  }, [triggerOwnerNotification]);

  const handleOpenCV = () => {
    trackEvent('cvDownloads').then(triggerAnalyticsRefresh);
    setIsCVOpen(true);
  };

  const handleOpenCopilot = (prompt?: string) => {
    setAiTab('copilot');
    if (prompt) setQueuedPrompt(prompt);
    document.getElementById('ai-studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Track initial visit, referral query, owner deep link, section views, scroll depth, and keyboard shortcuts
  useEffect(() => {
    if (!sessionStorage.getItem('portfolio_visited')) {
      sessionStorage.setItem('portfolio_visited', 'true');
      trackEvent('totalVisitors').then(triggerAnalyticsRefresh);
    }

    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (!ref && !sessionStorage.getItem('tracked_direct')) {
      sessionStorage.setItem('tracked_direct', 'true');
      trackEvent('ref_direct');
    }

    if (params.get('owner') === 'inbox' || window.location.hash === '#owner') {
      setIsOwnerInboxOpen(true);
    }

    const onSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OPEN_OWNER_INBOX') {
        setIsOwnerInboxOpen(true);
      }
    };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
    }

    const onScroll = () => {
      const top = window.scrollY;
      const docH = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docH > 0) {
        const pct = Math.round((top / docH) * 100);
        if (pct > maxScrollRef.current) maxScrollRef.current = pct;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onBeforeUnload = () => {
      if (maxScrollRef.current > 0) {
        trackEvent('scrollDepthScore', maxScrollRef.current);
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setIsOwnerInboxOpen((prev) => !prev);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsFeedbackOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const sectionIds = ['overview', 'analytics', 'ai-studio', 'work', 'certifications', 'experience'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
            if (entry.target.id === 'work' && !trackedWork.current) {
              trackedWork.current = true;
              trackEvent('projectsEngagement');
            }
            if (entry.target.id === 'experience' && !trackedExperience.current) {
              trackedExperience.current = true;
              trackEvent('timelineEngagement');
            }
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.08 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('keydown', onKeyDown);
      observer.disconnect();
    };
  }, [triggerAnalyticsRefresh]);

  // Authenticated hybrid SSE + serverless polling for instant owner alerts & unread badge
  useEffect(() => {
    if (!ownerToken) {
      knownMessageIdsRef.current = null;
      setUnreadCount(0);
      setIncomingAlert(null);
      return;
    }

    void ensureServiceWorker();
    let cancelled = false;
    const controller = new AbortController();

    const syncInboxMessages = async () => {
      try {
        const res = await fetch('/api/contact/messages', {
          headers: { Authorization: `Bearer ${ownerToken}` },
          cache: 'no-store',
          signal: controller.signal,
        });
        if (res.status === 401) {
          return;
        }
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const list = Array.isArray(data?.messages) ? data.messages : [];
        const unread = list.filter((m: { read?: boolean }) => !m.read).length;
        setUnreadCount(unread);

        const nextIds = new Set<string>(list.map((m: { id: string }) => String(m.id)));
        if (knownMessageIdsRef.current === null) {
          knownMessageIdsRef.current = nextIds;
          return;
        }

        const arrived = list.filter(
          (m: { id?: string; name?: string; message?: string }) =>
            m?.id && m?.name && m?.message && !knownMessageIdsRef.current!.has(String(m.id))
        );
        knownMessageIdsRef.current = nextIds;
        if (arrived.length > 0) {
          notifyNewMessages(arrived);
        }
      } catch {
        // Ignore abort or transient poll failure
      }
    };

    const connectStream = async () => {
      try {
        const res = await fetch('/api/admin/events', {
          headers: { Authorization: `Bearer ${ownerToken}` },
          signal: controller.signal,
        });
        if (res.status === 401) {
          setOwnerToken(null);
          return;
        }
        if (!res.ok || !res.body) return;

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done || cancelled) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() || '';

          for (const frame of frames) {
            const trimmed = frame.trim();
            if (!trimmed || trimmed.startsWith(':')) continue;
            let eventType = 'message';
            const dataLines: string[] = [];
            for (const line of trimmed.split('\n')) {
              if (line.startsWith('event:')) eventType = line.slice(6).trim();
              else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
            }
            if (dataLines.length === 0) continue;
            try {
              const payload = JSON.parse(dataLines.join('\n'));
              if (eventType === 'connected' && typeof payload?.unread === 'number') {
                setUnreadCount(payload.unread);
              } else if (eventType === 'new_message' && payload?.name && payload?.message) {
                const msgId = String(payload.id || Date.now());
                if (knownMessageIdsRef.current?.has(msgId)) continue;
                if (!knownMessageIdsRef.current) {
                  knownMessageIdsRef.current = new Set([msgId]);
                } else {
                  knownMessageIdsRef.current.add(msgId);
                }
                setUnreadCount((c) => c + 1);
                notifyNewMessages([
                  {
                    id: msgId,
                    name: String(payload.name),
                    message: String(payload.message),
                  },
                ]);
              }
            } catch {
              // ignore malformed SSE JSON frame
            }
          }
        }
      } catch {
        // AbortError or stream closed (expected on serverless)
      }
    };

    void syncInboxMessages();
    void connectStream();

    const pollTimer = setInterval(() => {
      if (!cancelled) void syncInboxMessages();
    }, 10000);

    const onFocusOrCheck = () => {
      if (!cancelled && document.visibilityState !== 'hidden') {
        void syncInboxMessages();
      }
    };
    window.addEventListener('focus', onFocusOrCheck);
    document.addEventListener('visibilitychange', onFocusOrCheck);
    window.addEventListener('owner-inbox-check', onFocusOrCheck);

    return () => {
      cancelled = true;
      controller.abort();
      clearInterval(pollTimer);
      window.removeEventListener('focus', onFocusOrCheck);
      document.removeEventListener('visibilitychange', onFocusOrCheck);
      window.removeEventListener('owner-inbox-check', onFocusOrCheck);
      if (alertTimerRef.current) {
        clearTimeout(alertTimerRef.current);
        alertTimerRef.current = null;
      }
    };
  }, [ownerToken, setOwnerToken, ensureServiceWorker, notifyNewMessages]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-slate-900 dark:bg-[#06090F] dark:text-[#F1F5F9] ai-grid-backdrop transition-colors duration-200">
        <ScrollProgressBar />

        <TopBar
          activeSection={activeSection}
          onOpenCV={handleOpenCV}
          onOpenFeedback={() => setIsFeedbackOpen(true)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        {/* Owner-Only Live Incoming Message Toast */}
        <AnimatePresence>
          {ownerToken && incomingAlert && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              className="fixed top-20 right-5 z-50 w-80 rounded-2xl border border-blue-300 dark:border-cyan-400/45 bg-white/95 dark:bg-[#0C121E]/95 p-4 shadow-2xl backdrop-blur-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-cyan-300">
                  <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>New message from {incomingAlert.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIncomingAlert(null)}
                  aria-label="Dismiss notification"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                {incomingAlert.message}
              </p>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIncomingAlert(null);
                    setIsOwnerInboxOpen(true);
                  }}
                  className="rounded-lg bg-blue-600 dark:bg-cyan-400 px-3 py-1.5 text-[11px] font-semibold text-white dark:text-slate-950 cursor-pointer"
                >
                  Open Inbox
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main>
          <HeroSection
            theme={theme}
            onThemeChange={setTheme}
            persona={persona}
            onPersonaChange={setPersona}
            onOpenCopilot={() => handleOpenCopilot()}
            onOpenCV={handleOpenCV}
            onOpenMessageRaja={() => setIsMessageOpen(true)}
            onTrackEvent={(m) => trackEvent(m).then(triggerAnalyticsRefresh)}
          />

          <PersonalizedAnalyticsDashboard
            persona={persona}
            refreshSignal={analyticsRefresh}
            onPromptSelect={(prompt) => handleOpenCopilot(prompt)}
          />

          <AIStudioSuite
            persona={persona}
            activeTab={aiTab}
            onTabChange={setAiTab}
            queuedPrompt={queuedPrompt}
            onClearQueuedPrompt={() => setQueuedPrompt(null)}
            onAnalyticsUpdate={triggerAnalyticsRefresh}
            onOpenCV={handleOpenCV}
          />

          <WorkAndArticlesSection onTrackEvent={(m) => trackEvent(m).then(triggerAnalyticsRefresh)} />

          <CredentialsAndTimeline />

          {/* Reaction Bar */}
          <section className="py-12">
            <div className="mx-auto max-w-[1280px] px-6">
              <InlineReactionBar onOpenFeedbackHub={() => setIsFeedbackOpen(true)} />
            </div>
          </section>
        </main>

        <footer className="border-t border-slate-200 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#06090F] py-14 transition-colors duration-200">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <div className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
                  Have a cloud delivery or AI program worth moving?
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Let’s make the complicated parts feel simple. Reach out directly with a quick note or connect on LinkedIn and GitHub.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700 dark:text-slate-300 pt-1">
                <a
                  href={RAJA_PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('ref_linkedin')}
                  className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-cyan-300"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={RAJA_PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('ref_github')}
                  className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-cyan-300"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsFeedbackOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-cyan-400/35 bg-blue-50/80 dark:bg-cyan-400/10 px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-cyan-300 hover:bg-blue-100/80 dark:hover:bg-cyan-400/20 cursor-pointer transition-colors"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Share Feedback</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0C121E] p-6 shadow-xs dark:shadow-none space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-blue-600 dark:text-cyan-300" aria-hidden="true" />
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                        Direct Note to Raja
                      </h3>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Click below to open the message form and send a quick note regarding roles, architecture reviews, or AI advisory.
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsMessageOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 dark:bg-cyan-400 px-5 py-3 text-xs font-semibold text-white dark:text-slate-950 shadow-sm hover:bg-blue-700 dark:hover:bg-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Message Raja</span>
                  </motion.button>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-400/25 bg-amber-50/70 dark:bg-amber-400/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
                  <span>
                    Privacy notice: Please avoid sharing PII (such as email addresses, phone numbers, or personal IDs) in quick notes.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-8 flex max-w-[1280px] flex-col gap-2 border-t border-slate-200 dark:border-white/[0.06] px-6 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span>© 2026 Raja Chatterjee. All rights reserved.</span>
              <button
                type="button"
                onClick={() => setIsOwnerInboxOpen(true)}
                aria-label="Owner Inbox (Passcode Protected)"
                title="Owner Inbox — Locked for Raja (Ctrl/Cmd + Shift + I)"
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  ownerToken
                    ? 'text-blue-600 dark:text-cyan-300 bg-blue-50 dark:bg-cyan-400/10'
                    : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300'
                }`}
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Owner Inbox</span>
              </button>
            </div>
            <span className="font-mono tabular-nums">
              Updated {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </footer>

        {/* Quick Floating Dock: (Owner Inbox only if signed in) + Message Raja + Theme Toggler + AI Copilot */}
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
          {ownerToken && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsOwnerInboxOpen(true)}
              aria-label="Open Private Owner Inbox"
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300 dark:border-cyan-400/45 bg-blue-50/95 dark:bg-[#0C121E]/95 px-3 py-2.5 text-xs font-semibold text-blue-700 dark:text-cyan-300 shadow-lg backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {pushEnabled ? (
                <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Inbox{unreadCount > 0 ? ` (${unreadCount})` : ''}</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15 }}
            onClick={() => setIsMessageOpen(true)}
            aria-label="Message Raja"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.14] bg-white/95 dark:bg-[#0C121E]/95 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-lg backdrop-blur-md transition-colors hover:border-blue-500/50 hover:text-blue-600 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-300" aria-hidden="true" />
            <span>Message Raja</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15 }}
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to Midnight Dark theme' : 'Switch to White & Blue theme'}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.14] bg-white/95 dark:bg-[#0C121E]/95 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-lg backdrop-blur-md transition-colors hover:border-blue-500/50 hover:text-blue-600 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                <span className="hidden sm:inline">Dark Mode</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span className="hidden sm:inline">White &amp; Blue</span>
              </>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15 }}
            onClick={() => handleOpenCopilot()}
            aria-label="Open Raj's ChatBot in AI Studio"
            className="inline-flex items-center gap-2 rounded-xl border border-blue-600/25 dark:border-cyan-400/40 bg-blue-600 dark:bg-[#0C121E]/95 px-4 py-2.5 text-xs font-semibold text-white dark:text-cyan-300 shadow-lg backdrop-blur-md transition-colors hover:bg-blue-700 dark:hover:bg-cyan-400 dark:hover:text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bot className="h-4 w-4" aria-hidden="true" />
            <span>Raj&apos;s ChatBot</span>
          </motion.button>
        </div>

        <CVModal isOpen={isCVOpen} onClose={() => setIsCVOpen(false)} />
        <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
        <MessageRajaModal
          isOpen={isMessageOpen}
          onClose={() => setIsMessageOpen(false)}
          onMessageSent={() => {
            triggerAnalyticsRefresh();
            window.dispatchEvent(new CustomEvent('owner-inbox-check'));
          }}
        />
        <OwnerInboxModal
          isOpen={isOwnerInboxOpen}
          onClose={() => setIsOwnerInboxOpen(false)}
          authToken={ownerToken}
          onAuthTokenChange={setOwnerToken}
          pushEnabled={pushEnabled}
          pushPermission={pushPermission}
          onTogglePush={handleTogglePush}
          onSendTestNotification={handleSendTestNotification}
          onUnreadCountChange={setUnreadCount}
          syncTick={inboxSyncTick}
        />
        <MobileDrawer
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          onOpenCV={handleOpenCV}
          onOpenFeedback={() => setIsFeedbackOpen(true)}
          onOpenMessageRaja={() => setIsMessageOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        <Analytics />
      </div>
    </MotionConfig>
  );
}
