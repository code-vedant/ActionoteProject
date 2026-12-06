import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "@/context/ThemeContext";
import { BrandLogo } from "../BrandLogo";

const copy = {
  login: {
    tag: "Welcome back",
    title: "Pick up where",
    accent: "you left off.",
    text: "Your tasks, notes and focus sessions are right where you left them.",
    panelTitle: "Make today count.",
    panelText: "A little progress adds up.",
  },
  register: {
    tag: "Hello there!",
    title: "Create your",
    accent: "workspace.",
    text: "Set up your free Actionote account in a minute and start planning your day.",
    panelTitle: "Less juggling, more doing.",
    panelText: "Tasks, notes, calendar and focus time in one calm place.",
  },
};

const chips = ["Tasks", "Calendar", "Focus Timer", "Notes", "Diary", "Drawing Board"];

export default function AuthShell({ mode = "login", children }) {
  const { theme, handleThemeSwitch } = useTheme();
  const c = copy[mode] || copy.login;

  return (
    <main className="min-h-screen w-full bg-[#fbfcfe] text-slate-900 dark:bg-[#0b1018] dark:text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-[1fr_.9fr]">
        {/* Form side */}
        <section className="flex flex-col px-4 py-5 sm:px-8 lg:px-12">
          <nav className="flex items-center justify-between rounded-full bg-[#101c32] py-2 pl-3 pr-2 shadow-xl shadow-blue-950/10">
            <Link to="/" className="flex items-center gap-2" aria-label="Actionote home">
              <BrandLogo />
              <span className="text-lg font-bold tracking-tight text-white">
                Actionote<span className="text-blue-400">.</span>
              </span>
            </Link>
            <div className="flex items-center gap-1">
              <button onClick={handleThemeSwitch} aria-label="Toggle theme" className="h-9 w-9 rounded-full text-slate-300 transition hover:bg-white/10">
                {theme === "dark" ? "☼" : "◐"}
              </button>
              <Link to="/" className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#101c32] transition hover:bg-blue-50">
                Back home
              </Link>
            </div>
          </nav>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            {/* Selection-box tag */}
            <span className="relative mb-6 inline-block self-start border border-slate-700 bg-white px-3 py-1 text-sm font-medium dark:border-slate-400 dark:bg-transparent dark:text-slate-100">
              {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((p) => (
                <i key={p} className={`absolute h-2 w-2 border border-slate-700 bg-blue-500 dark:border-slate-300 ${p}`} />
              ))}
              {c.tag}
            </span>
            <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              {c.title}
              <br />
              <span className="border-b-2 border-blue-600 pb-0.5 font-medium italic text-blue-600">{c.accent}</span>
            </h1>
            <p className="mb-8 mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">{c.text}</p>
            {children}
          </div>
        </section>

        {/* Visual side */}
        <aside className="relative hidden overflow-hidden bg-[#101c32] lg:flex lg:flex-col lg:items-center lg:justify-center lg:rounded-l-[3rem]">
          <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl" />
          <div className="absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-blue-600/30 blur-3xl" />

          <div className="relative flex h-[420px] w-[420px] items-center justify-center">
            <div className="absolute inset-0 rounded-[58%_42%_55%_45%/50%_55%_45%_50%] bg-blue-600" />
            <div className="relative z-10 w-[300px] rounded-2xl bg-white p-5 shadow-2xl shadow-black/30 dark:bg-[#151a24]">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">{c.panelTitle}</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.panelText}</p>
              <div className="mt-4 space-y-2">
                {[["Review project milestones", true], ["Finish the assignment draft", false], ["Plan tomorrow's schedule", false]].map(([t, done]) => (
                  <div key={t} className="flex items-center gap-2.5 rounded-lg bg-[#f7f9fc] px-3 py-2 dark:bg-white/[0.05]">
                    <span className={`flex h-4 w-4 items-center justify-center rounded-full border text-[9px] ${done ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 dark:border-slate-600"}`}>{done && "✓"}</span>
                    <span className={`text-[11px] ${done ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-200"}`}>{t}</span>
                  </div>
                ))}
              </div>
            </div>
            <span className="absolute right-0 top-10 z-20 rounded-full bg-[#101c32] px-4 py-2 text-xs font-semibold text-white shadow-lg ring-1 ring-white/20">Focus mode</span>
            <span className="absolute bottom-10 left-0 z-20 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#101c32] shadow-lg">Small steps, big momentum</span>
          </div>

          <div className="relative mt-10 flex max-w-sm flex-wrap justify-center gap-2 px-6">
            {chips.map((chip) => (
              <span key={chip} className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-200">{chip}</span>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}