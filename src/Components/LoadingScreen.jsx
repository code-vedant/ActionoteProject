import { useEffect, useState } from "react";
import { BrandLogo } from "./BrandLogo";

const LoadingScreen = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
    }, 1400);

    const removeTimer = setTimeout(() => {
      setIsVisible(false);
    }, 1850);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Actionote"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#fbfcfe] px-6 text-slate-900 transition-opacity duration-500 dark:bg-[#0b1018] dark:text-white ${
        isFading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <style>{`
        @keyframes am-progress {
          0% { transform: translateX(-100%); }
          60% { transform: translateX(-15%); }
          100% { transform: translateX(0%); }
        }
        .am-progress-bar {
          animation: am-progress 1.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Ambient Blue Glow */}
      <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-blue-500/10 blur-3xl dark:bg-blue-600/15" />

      {/* Center Brand Lockup */}
      <div className="relative flex flex-col items-center">
        {/* Emblem Pill */}
        <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xl shadow-blue-950/5 dark:border-white/10 dark:bg-[#151a24]">
          <BrandLogo/>
          <span className="absolute -right-1 -top-1 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-blue-600" />
          </span>
        </div>

        {/* Wordmark */}
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
          Actionote<span className="text-blue-600">.</span>
        </h1>
        <p className="mt-1.5 text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
          Less juggling,{" "}
          <span className="italic text-blue-600 dark:text-blue-400">
            more doing.
          </span>
        </p>

        {/* Smooth Progress Track */}
        <div className="mt-6 h-1 w-40 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
          <div className="am-progress-bar h-full w-full rounded-full bg-blue-600" />
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;