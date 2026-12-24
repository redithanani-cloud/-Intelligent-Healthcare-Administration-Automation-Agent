import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface OpeningIntroProps {
  onComplete: () => void;
}

export function OpeningIntro({ onComplete }: OpeningIntroProps) {
  const [exiting, setExiting] = useState(false);

  const triggerExit = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 520);
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const autoTimer = window.setTimeout(
      () => {
        triggerExit();
      },
      prefersReduced ? 900 : 3400
    );
    return () => window.clearTimeout(autoTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-slate-950 via-[#082f49] to-[#0f3d47] px-6 py-8 text-white transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-label="Medi Adim ai opening animation"
    >
      {/* Ambient architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(45,212,191,0.14) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Top Skip Intro Action */}
      <div className="relative z-10 flex w-full max-w-6xl items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-sky-200/80 whitespace-nowrap shrink-0">
          Healthcare Administrative Demo
        </span>
        <button
          type="button"
          onClick={triggerExit}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Skip Intro
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center Logo & Glowing Medical Symbol */}
      <div className="relative z-10 flex flex-col items-center text-center my-auto pt-4">
        <div className="relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
          <div className="animate-intro-glow absolute inset-0 rounded-full bg-gradient-to-tr from-sky-500/45 via-teal-400/45 to-cyan-300/35 blur-2xl" />
          <div className="animate-intro-logo relative flex h-24 w-24 items-center justify-center rounded-2xl border border-sky-200/40 bg-white/10 shadow-2xl backdrop-blur-md sm:h-28 sm:w-28">
            <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
              <defs>
                <linearGradient id="introCrossGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7dd3fc" />
                  <stop offset="55%" stopColor="#2dd4bf" />
                  <stop offset="100%" stopColor="#e0f2fe" />
                </linearGradient>
              </defs>
              <rect x="24" y="8" width="16" height="48" rx="4" fill="url(#introCrossGrad)" />
              <rect x="8" y="24" width="48" height="16" rx="4" fill="url(#introCrossGrad)" />
              <path
                d="M14 33 L24 33 L28 24 L34 40 L39 29 L43 33 L50 33"
                fill="none"
                stroke="#0c4a6e"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <h1 className="animate-intro-logo mt-6 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Medi Adim <span className="text-teal-300">ai</span>
        </h1>
        <p className="animate-intro-logo mt-2 max-w-md text-sm text-sky-100/85 sm:text-base">
          Intelligent Healthcare Administrative Automation Agent
        </p>

        {/* Smooth loading progress bar */}
        <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-white/15">
          <div className="animate-intro-progress h-full w-full rounded-full bg-gradient-to-r from-sky-400 to-teal-300" />
        </div>
      </div>

      {/* Emerging Futuristic Hospital Silhouette */}
      <div className="animate-intro-hospital relative z-10 w-full max-w-4xl">
        <div className="relative overflow-hidden rounded-t-2xl border border-b-0 border-sky-200/20 bg-gradient-to-t from-sky-950/80 via-slate-900/50 to-transparent px-4 pt-6 pb-0">
          <div className="animate-intro-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-teal-300/20 to-transparent" />
          <svg
            viewBox="0 0 800 180"
            className="mx-auto block w-full max-w-3xl text-sky-200"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="bldgFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(186,230,253,0.28)" />
                <stop offset="100%" stopColor="rgba(15,118,110,0.12)" />
              </linearGradient>
              <linearGradient id="atriumGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(94,234,212,0.45)" />
                <stop offset="100%" stopColor="rgba(14,165,233,0.08)" />
              </linearGradient>
            </defs>
            {/* Left wing */}
            <path
              d="M60 180 L60 72 Q60 54 78 54 L265 54 L265 180 Z"
              fill="url(#bldgFill)"
              stroke="rgba(125,211,252,0.5)"
              strokeWidth="1.5"
            />
            {/* Right wing */}
            <path
              d="M535 180 L535 46 Q535 28 553 28 L722 28 Q740 28 740 46 L740 180 Z"
              fill="url(#bldgFill)"
              stroke="rgba(125,211,252,0.5)"
              strokeWidth="1.5"
            />
            {/* Central curved glass atrium */}
            <path
              d="M265 180 L265 36 Q400 8 535 36 L535 180 Z"
              fill="url(#atriumGlow)"
              stroke="rgba(94,234,212,0.65)"
              strokeWidth="1.8"
            />
            {/* Horizontal architectural glass bands */}
            {[78, 102, 126, 150].map((y) => (
              <g key={y} opacity="0.5">
                <line x1="78" y1={y} x2="250" y2={y} stroke="#7dd3fc" strokeWidth="1.5" />
                <line x1="280" y1={y} x2="520" y2={y} stroke="#99f6e4" strokeWidth="1.5" />
                <line x1="550" y1={y} x2="722" y2={y} stroke="#7dd3fc" strokeWidth="1.5" />
              </g>
            ))}
            {/* Entrance canopy & medical emblem */}
            <rect x="348" y="138" width="104" height="42" rx="4" fill="rgba(12,74,110,0.8)" stroke="#5eead4" strokeWidth="1.5" />
            <rect x="394" y="64" width="12" height="32" rx="2" fill="#99f6e4" />
            <rect x="384" y="74" width="32" height="12" rx="2" fill="#99f6e4" />
            {/* Horizon line */}
            <line x1="0" y1="179" x2="800" y2="179" stroke="rgba(125,211,252,0.55)" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
  );
}
