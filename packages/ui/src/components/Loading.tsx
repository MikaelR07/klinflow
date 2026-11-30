import React from 'react';
import { Recycle } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
  backgroundImage?: string;
  tagline?: string;
}

export const LoadingScreen = ({
  message = "Getting things ready",
  backgroundImage,
  tagline,
}: LoadingScreenProps) => {
  const isAgentApp = typeof document !== 'undefined' && document.title.toLowerCase().includes('agent');
  const resolvedBg = backgroundImage;
  const resolvedTagline = tagline ?? (isAgentApp ? 'Source · Collect · Deliver' : 'Connect · Collect · Earn');

  const animDelay = React.useMemo(() => {
    if (typeof window === 'undefined') return '0s';
    const t0 = (window as any).__KLINFLOW_LOADER_T0__;
    if (!t0) return '0s';
    const elapsed = (performance.now() - t0) % 1800;
    return `${-(elapsed / 1000).toFixed(3)}s`;
  }, []);

  if (!resolvedBg) {
    return (
      <div className="fixed inset-0 z-[9999] overflow-hidden bg-slate-50 dark:bg-[#020617] transition-opacity duration-300">
        {/* Ambient Blurry Orbs */}
        <div
          className="absolute -top-[12%] -left-[12%] w-[340px] h-[340px] rounded-full pointer-events-none blur-[60px] opacity-65 dark:opacity-100"
          style={{ background: 'radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-[12%] -right-[12%] w-[360px] h-[360px] rounded-full pointer-events-none blur-[70px] opacity-65 dark:opacity-100"
          style={{ background: 'radial-gradient(circle, rgba(20, 184, 166, 0.16) 0%, transparent 70%)' }}
        />

        {/* Frosted Blur Layer */}
        <div className="absolute inset-0 backdrop-blur-3xl bg-slate-50/65 dark:bg-[#020617]/55 pointer-events-none" />

        {/* Centered Spinner + Text */}
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
          <div
            className="relative w-16 h-16 flex items-center justify-center mb-6"
            style={{
              animation: 'converge-rotate 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite',
              animationDelay: animDelay,
            }}
            aria-label="Loading"
          >
            <div
              className="absolute w-4 h-4 rounded-full bg-emerald-600 dark:bg-white shadow-[0_0_14px_rgba(16,185,129,0.45)] dark:shadow-[0_0_16px_rgba(52,211,153,0.75)]"
              style={{
                animation: 'dot-top 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite',
                animationDelay: animDelay,
              }}
            />
            <div
              className="absolute w-4 h-4 rounded-full bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.45)] dark:shadow-[0_0_16px_rgba(52,211,153,0.75)]"
              style={{
                animation: 'dot-right 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite',
                animationDelay: animDelay,
              }}
            />
            <div
              className="absolute w-4 h-4 rounded-full bg-teal-500 dark:bg-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.45)] dark:shadow-[0_0_16px_rgba(52,211,153,0.75)]"
              style={{
                animation: 'dot-bottom 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite',
                animationDelay: animDelay,
              }}
            />
            <div
              className="absolute w-4 h-4 rounded-full bg-emerald-400 dark:bg-emerald-500 shadow-[0_0_14px_rgba(16,185,129,0.45)] dark:shadow-[0_0_16px_rgba(52,211,153,0.75)]"
              style={{
                animation: 'dot-left 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite',
                animationDelay: animDelay,
              }}
            />
            <style>{`
              @keyframes converge-rotate {
                0%, 10% { transform: rotate(0deg); }
                50% { transform: rotate(90deg); }
                90%, 100% { transform: rotate(180deg); }
              }
              @keyframes dot-top {
                0%, 12%, 88%, 100% { transform: translate(0, 0) scale(1.15); }
                45%, 55% { transform: translate(0, -20px) scale(0.85); }
              }
              @keyframes dot-right {
                0%, 12%, 88%, 100% { transform: translate(0, 0) scale(1.15); }
                45%, 55% { transform: translate(20px, 0) scale(0.85); }
              }
              @keyframes dot-bottom {
                0%, 12%, 88%, 100% { transform: translate(0, 0) scale(1.15); }
                45%, 55% { transform: translate(0, 20px) scale(0.85); }
              }
              @keyframes dot-left {
                0%, 12%, 88%, 100% { transform: translate(0, 0) scale(1.15); }
                45%, 55% { transform: translate(-20px, 0) scale(0.85); }
              }
            `}</style>
          </div>

          <p className="text-xs font-bold text-slate-900 dark:text-white/90 uppercase tracking-[0.22em] mb-1.5">
            {message}
          </p>
          <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400/90 tracking-wide">
            {resolvedTagline}
          </p>
        </div>

        {/* Minimal Brand Footer */}
        <p
          className="fixed left-0 right-0 z-20 text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500/75"
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 16px) + 28px)' }}
        >
          Klinflow
        </p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden bg-emerald-950 transition-opacity duration-300">
      {/* Full-screen Splash Image */}
      <img
        src={resolvedBg}
        alt="Loading background"
        fetchPriority="high"
        decoding="sync"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      />

      {/* Minimal Scrim for Legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.12) 100%)',
        }}
      />

      {/* Fixed Center Dual-Arc Orbital Spinner */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center"
        aria-label="Loading"
      >
        <div
          className="absolute inset-0 rounded-full border-[2.5px] border-white/15 border-t-white border-r-white/70"
          style={{ animation: 'orbit-spin 0.95s cubic-bezier(0.55, 0.2, 0.35, 0.85) infinite' }}
        />
        <div
          className="absolute inset-[9px] rounded-full border-2 border-transparent border-b-emerald-300 border-l-emerald-300/50"
          style={{ animation: 'orbit-spin-reverse 1.35s linear infinite' }}
        />
        <div
          className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(110,231,183,0.9)]"
          style={{ animation: 'core-pulse 1.5s ease-in-out infinite' }}
        />
        <style>{`
          @keyframes orbit-spin { to { transform: rotate(360deg); } }
          @keyframes orbit-spin-reverse { to { transform: rotate(-360deg); } }
          @keyframes core-pulse { 0%, 100% { transform: scale(0.85); opacity: 0.7; } 50% { transform: scale(1.25); opacity: 1; } }
        `}</style>
      </div>

      {/* Bottom Status & Tagline (No Klinflow text, already in image) */}
      <div
        className="fixed left-0 right-0 z-20 flex flex-col items-center text-center px-6 gap-1.5"
        style={{ bottom: 'calc(env(safe-area-inset-bottom, 16px) + 44px)' }}
      >
        <p className="text-[13px] font-bold text-white uppercase tracking-[0.14em] drop-shadow">
          {message}
        </p>
        <p className="text-[13px] font-semibold text-white/90 tracking-wider drop-shadow">
          {resolvedTagline}
        </p>
      </div>
    </div>
  );
};

interface SpinnerProps {
  className?: string;
  color?: string;
}

export const Spinner = ({
  className = "w-6 h-6",
  color = "text-primary",
}: SpinnerProps) => (
  <Recycle className={`${className} ${color} animate-spin-slow`} />
);