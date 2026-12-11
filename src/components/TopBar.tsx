import React from 'react';
import { motion } from 'motion/react';
import { FileText, Menu, MessageSquare } from 'lucide-react';
import { EASE_OUT_EXPO } from './MotionPrimitives';

interface TopBarProps {
  activeSection: string;
  onOpenCV: () => void;
  onOpenFeedback: () => void;
  onOpenMobileMenu: () => void;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'ai-studio', label: 'AI Studio' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
];

export default function TopBar({ activeSection, onOpenCV, onOpenFeedback, onOpenMobileMenu }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-[#06090F]/85 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="#overview"
          className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 dark:hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:focus-visible:outline-cyan-400"
        >
          Raja Chatterjee
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:focus-visible:outline-cyan-400 ${
                  isActive
                    ? 'text-blue-600 dark:text-cyan-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="topbar-active-underline"
                    transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                    className="absolute left-0 right-0 -bottom-1 h-[2px] bg-blue-600 dark:bg-cyan-400"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Quick Feedback + Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            onClick={onOpenFeedback}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-cyan-400/35 bg-blue-50/75 dark:bg-cyan-400/10 px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-cyan-300 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-100/80 dark:hover:bg-cyan-400/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-cyan-300 cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Feedback</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            onClick={onOpenCV}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 dark:bg-cyan-400 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-700 dark:hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-cyan-300 cursor-pointer shadow-xs dark:shadow-none"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download CV</span>
          </motion.button>

          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0C121E] text-slate-700 dark:text-slate-200 hover:border-blue-500/40 dark:hover:border-cyan-400/40 cursor-pointer"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
