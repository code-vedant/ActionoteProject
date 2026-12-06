import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "@/context/ThemeContext";
import { BrandLogo } from "@/Components/BrandLogo";

/* Palette (unchanged): blue-600 accent, #101c32 navy, #fbfcfe / #0b1018 backgrounds */

const features = [
  { icon: "✓", title: "Tasks that make sense", description: "Capture what needs to get done, set priorities, and keep daily tasks moving without the clutter." },
  { icon: "▦", title: "A calendar with context", description: "Bring your deadlines and plans together so you can see what is coming and prepare for it." },
  { icon: "◷", title: "Focus, one session at a time", description: "Use focused Pomodoro sessions and intentional breaks to make meaningful progress." },
  { icon: "▤", title: "Notes for every thought", description: "Keep useful ideas, quick notes, and things worth remembering in one organized space." },
  { icon: "✎", title: "A space to reflect", description: "Write daily diary entries, review your goals, and make time to notice your progress." },
  { icon: "⌁", title: "Room to create", description: "Sketch ideas and think visually with a simple drawing space built into your workflow." },
];

const steps = [
  ["Capture", "Get tasks, notes, and ideas out of your head and into one place."],
  ["Choose", "Decide what matters today and give your priorities a clear order."],
  ["Focus", "Work in intentional sessions and make space for proper breaks."],
  ["Reflect", "Review your goals and recognize the progress you are making."],
];

const faqs = [
  ["Is Actionote free to start?", "Yes. Create an account and start organizing your tasks, notes and calendar right away."],
  ["Can I use it on my phone?", "Actionote is responsive, so your workspace works on phones, tablets and desktops."],
  ["Does it have a focus timer?", "Yes. Built-in Pomodoro sessions help you work in focused blocks with proper breaks."],
  ["Where do my notes and diary entries live?", "Everything sits in your personal workspace, next to your tasks and calendar."],
];

const marquee = ["Tasks", "Calendar", "Focus Timer", "Notes", "Diary", "Drawing Board"];

function ArrowIcon({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10h11M10 5l5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
      <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Pill button with a circular arrow, like the video's CTAs */
function PillLink({ to, children, onClick, variant = "dark" }) {
  const styles =
    variant === "dark"
      ? "bg-[#101c32] text-white dark:bg-blue-600"
      : "bg-white text-[#101c32] dark:bg-white";
  const circle = variant === "dark" ? "bg-white text-[#101c32]" : "bg-blue-600 text-white";
  const inner = (
    <>
      <span className="pl-5 pr-3 text-sm font-semibold">{children}</span>
      <span className={`flex h-9 w-9 items-center justify-center rounded-full transition group-hover:translate-x-0.5 ${circle}`}>
        <ArrowIcon />
      </span>
    </>
  );
  const cls = `group inline-flex items-center rounded-full p-1 shadow-lg shadow-blue-900/10 transition hover:-translate-y-0.5 ${styles}`;
  return to ? <Link to={to} className={cls}>{inner}</Link> : <button onClick={onClick} className={cls}>{inner}</button>;
}

function SectionTitle({ eyebrow, children, light }) {
  return (
    <div>
      <p className={`flex items-center gap-2 text-sm ${light ? "text-slate-300" : "text-slate-600 dark:text-slate-300"}`}>
        <span className="h-0.5 w-3 bg-blue-500" /> {eyebrow}
      </p>
      <h2 className={`mt-2 text-3xl font-semibold tracking-tight sm:text-4xl ${light ? "text-white" : "text-slate-950 dark:text-white"}`}>{children}</h2>
    </div>
  );
}

function ProductPreview() {
  return (
    <div className="relative z-10 w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/20 dark:border-white/10 dark:bg-[#151a24]">
      <div className="flex items-center justify-between border-b border-slate-100 px-1 pb-3 dark:border-white/10">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>
        <span className="text-[10px] font-medium text-slate-400">actionote / today</span>
        <span className="h-5 w-5 rounded-full bg-blue-100 dark:bg-blue-500/20" />
      </div>
      <div className="grid grid-cols-[1.2fr_.8fr] gap-3 pt-3">
        <div className="rounded-xl border border-slate-100 p-3 dark:border-white/10">
          <p className="mb-1 text-xs font-semibold text-slate-800 dark:text-slate-100">Today's priorities</p>
          {[["Review project milestones", true], ["Finish the assignment draft", false], ["Plan tomorrow's schedule", false]].map(([task, done]) => (
            <div key={task} className="flex items-center gap-2 border-t border-slate-100 py-2.5 first:border-0 dark:border-white/10">
              <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${done ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 dark:border-slate-600"}`}>{done && <CheckIcon />}</span>
              <span className={`text-[11px] ${done ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-200"}`}>{task}</span>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-[#f7f9fc] p-3 text-center dark:bg-white/[0.04]">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">Focus</p>
          <div className="mx-auto my-3 flex h-20 w-20 items-center justify-center rounded-full border-[5px] border-blue-600 text-lg font-semibold text-slate-900 dark:text-white">24:08</div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">Session 1 of 4</p>
        </div>
      </div>
      <div className="mt-3 flex h-14 items-end gap-2 rounded-xl border border-slate-100 p-3 dark:border-white/10">
        {[35, 58, 43, 78, 55, 92, 66].map((h, i) => (
          <div key={i} className="flex-1 rounded-t-sm bg-blue-600" style={{ height: `${h}%`, opacity: i === 5 ? 1 : 0.5 }} />
        ))}
      </div>
    </div>
  );
}

/* Rotating circular badge, like the "Hire me" badge in the video */
function SpinBadge() {
  return (
    <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#101c32] shadow-xl">
      <svg viewBox="0 0 100 100" className="am-spin absolute inset-0 h-full w-full" aria-hidden="true">
        <defs><path id="am-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" /></defs>
        <text fill="#fff" fontSize="11" fontWeight="600" letterSpacing="3">
          <textPath href="#am-circle">START FREE • START FREE • START FREE •</textPath>
        </text>
      </svg>
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white">↗</span>
    </div>
  );
}

export default function Homepage() {
  const { theme, handleThemeSwitch } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenuOpen(false);
  };

  const navItems = [["Features", "features"], ["How it works", "how-it-works"], ["FAQ", "faq"]];

  return (
    <main className="min-h-screen w-full overflow-hidden bg-[#fbfcfe] text-slate-900 selection:bg-blue-200 selection:text-blue-950 dark:bg-[#0b1018] dark:text-slate-100">
      <style>{`
        @keyframes am-marquee { to { transform: translateX(-50%); } }
        @keyframes am-spin { to { transform: rotate(360deg); } }
        .am-marquee { animation: am-marquee 28s linear infinite; }
        .am-spin { animation: am-spin 14s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .am-marquee, .am-spin { animation: none; } }
      `}</style>

      {/* Floating pill navigation */}
      <header className="relative z-30 mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <nav className="flex items-center justify-between rounded-full bg-[#101c32] py-2 pl-3 pr-2 shadow-xl shadow-blue-950/10">
          <Link to="/" className="flex items-center gap-2" aria-label="Actionote home">
           <BrandLogo />
           <span className="text-lg font-bold tracking-tight text-white">Actionote<span className="text-blue-400">.</span></span>
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            {navItems.map(([label, id]) => (
              <button key={id} onClick={() => scrollTo(id)} className="text-xs font-medium text-slate-300 transition hover:text-blue-400">{label}</button>
            ))}
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <button onClick={handleThemeSwitch} aria-label="Toggle theme" className="h-9 w-9 rounded-full text-slate-300 transition hover:bg-white/10">{theme === "dark" ? "☼" : "◐"}</button>
            <Link to="/login" className="px-3 text-xs font-semibold text-slate-200 transition hover:text-blue-400">Log in</Link>
            <Link to="/register" className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#101c32] transition hover:bg-blue-50">Get started</Link>
          </div>
          <div className="flex items-center gap-1 md:hidden">
            <button onClick={handleThemeSwitch} aria-label="Toggle theme" className="h-9 w-9 rounded-full text-slate-200">{theme === "dark" ? "☼" : "◐"}</button>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#101c32]">{menuOpen ? "Close" : "Menu"}</button>
          </div>
        </nav>
        {menuOpen && (
          <div className="mt-2 flex flex-col gap-1 rounded-3xl border border-slate-200 bg-white p-3 shadow-xl dark:border-white/10 dark:bg-[#151c28] md:hidden">
            {navItems.map(([label, id]) => <button key={id} onClick={() => scrollTo(id)} className="rounded-xl px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5">{label}</button>)}
            <Link to="/login" className="rounded-xl px-3 py-2 text-sm text-slate-600 dark:text-slate-300">Log in</Link>
            <Link to="/register" className="mt-1 rounded-full bg-blue-600 px-3 py-2.5 text-center text-sm font-semibold text-white">Get started</Link>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-24 pt-14 sm:px-6 lg:grid-cols-2 lg:pt-20">
        <div className="text-center lg:text-left">
          {/* Selection-box tag */}
          <span className="relative mb-7 inline-block border border-slate-700 bg-white px-3 py-1 text-sm font-medium dark:border-slate-400 dark:bg-transparent">
            {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((p) => (
              <i key={p} className={`absolute h-2 w-2 border border-slate-700 bg-blue-500 dark:border-slate-300 ${p}`} />
            ))}
            Hello there!
          </span>
          <h1 className="text-[2.6rem] font-semibold leading-[1.1] tracking-tight text-slate-950 dark:text-white sm:text-6xl">
            Less juggling,
            <br />
            <span className="border-b-2 border-blue-600 pb-0.5 font-medium italic text-blue-600">more doing.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-base leading-7 text-slate-500 dark:text-slate-400 lg:mx-0">
            Actionote brings your tasks, notes, calendar, goals, and focus time into one calm workspace, so you can spend less time organizing and more time making progress.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start sm:justify-center">
            <PillLink to="/register">Start organizing free</PillLink>
            <button onClick={() => scrollTo("features")} className="rounded-full border border-slate-800 px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-900 hover:text-white dark:border-slate-300 dark:text-slate-200 dark:hover:bg-white dark:hover:text-slate-900">Explore features</button>
          </div>
        </div>

        {/* Blob + preview + floating chips */}
        <div className="relative mx-auto flex min-h-[380px] w-full max-w-[520px] items-center justify-center">
          <div className="absolute inset-x-4 inset-y-6 rounded-[58%_42%_55%_45%/50%_55%_45%_50%] bg-blue-600" />
          <ProductPreview />
          <span className="absolute -top-2 right-0 z-20 sm:right-[-10px]"><SpinBadge /></span>
          <span className="absolute bottom-6 right-0 z-20 rounded-full bg-[#101c32] px-4 py-2 text-xs font-semibold text-white shadow-lg">Focus mode</span>
          <span className="absolute -left-1 bottom-0 z-20 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#101c32] shadow-lg dark:bg-slate-100">Small steps, big momentum</span>
        </div>
      </section>

      {/* Diagonal marquee strip */}
      <div className="relative -mt-6 h-28 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-full bg-[#101c32] [clip-path:polygon(0_55%,100%_10%,100%_100%,0_100%)]" />
        <div className="absolute inset-x-0 top-5 h-16 -skew-y-1 overflow-hidden bg-blue-600">
          <div className="am-marquee flex h-full w-max items-center gap-10 whitespace-nowrap">
            {[...marquee, ...marquee, ...marquee, ...marquee].map((item, i) => (
              <span key={i} className="flex items-center gap-10 text-lg font-semibold text-white">{item}<span className="text-blue-200">✳</span></span>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-24 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionTitle eyebrow="Features">
            Everything you need <span className="font-medium italic text-blue-600">to move forward</span>
          </SectionTitle>
          <PillLink to="/register">Create account</PillLink>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <article key={f.title} className="rounded-2xl bg-slate-100/80 p-6 dark:bg-white/[0.04]">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl font-semibold text-blue-600 shadow-sm dark:bg-blue-500/10 dark:text-blue-300">{f.icon}</span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-900 dark:text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{f.description}</p>
              <Link to="/register" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 transition hover:text-blue-600 dark:text-slate-200">Learn more <ArrowIcon className="h-3.5 w-3.5 text-blue-600" /></Link>
            </article>
          ))}
        </div>
      </section>

      {/* How it works: full-bleed navy */}
      <section id="how-it-works" className="scroll-mt-16 bg-[#101c32]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
          <div className="relative mx-auto flex h-72 w-72 items-center justify-center rounded-full bg-blue-600 sm:h-80 sm:w-80">
            <div className="text-center text-white">
              <p className="text-6xl font-semibold tracking-tight">4</p>
              <p className="mt-1 text-sm text-blue-100">simple steps<br />to a steadier day</p>
            </div>
            {["Capture", "Choose", "Focus", "Reflect"].map((label, i) => (
              <span key={label} className={`absolute rounded-full px-3 py-1.5 text-xs font-semibold shadow-lg ${i % 2 ? "bg-white text-[#101c32]" : "bg-[#101c32] text-white ring-1 ring-white/20"} ${["left-0 top-8", "-right-4 top-24", "-left-4 bottom-20", "bottom-4 right-6"][i]}`}>{label}</span>
            ))}
          </div>
          <div>
            <SectionTitle eyebrow="How it works" light>
              Turn good intentions into <span className="font-medium italic text-blue-400">a daily rhythm</span>
            </SectionTitle>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">Start with what matters, give it a place in your day, and make steady progress. Actionote keeps the pieces connected.</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {steps.map(([title, desc]) => (
                <div key={title} className="rounded-2xl bg-white/[0.06] p-4">
                  <h3 className="text-sm font-semibold text-white">{title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-300">{desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-8"><PillLink to="/register" variant="light">Build your workspace</PillLink></div>
          </div>
        </div>
      </section>

      {/* FAQ accordion */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-16 px-4 py-24 sm:px-6">
        <div className="text-center [&>div>p]:justify-center">
          <SectionTitle eyebrow="FAQ">
            Questions? <span className="font-medium italic text-blue-600">Look here</span>
          </SectionTitle>
        </div>
        <div className="mt-10 space-y-3">
          {faqs.map(([q, a], i) => {
            const open = openFaq === i;
            return (
              <div key={q} className={`rounded-2xl transition-colors ${open ? "bg-blue-600 text-white" : "bg-slate-100/80 dark:bg-white/[0.04]"}`}>
                <button onClick={() => setOpenFaq(open ? -1 : i)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold">
                  {q}
                  <span className="text-lg leading-none">{open ? "−" : "+"}</span>
                </button>
                {open && <p className="px-5 pb-5 text-sm leading-6 text-blue-50">{a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#101c32] px-6 py-14 text-center sm:px-12 sm:py-16">
          <div className="absolute -left-16 -top-24 h-64 w-64 rounded-full bg-blue-500/30 blur-3xl" />
          <div className="absolute -bottom-32 -right-10 h-72 w-72 rounded-full bg-blue-600/30 blur-3xl" />
          <div className="relative mx-auto max-w-xl [&>div>p]:justify-center">
            <SectionTitle eyebrow="Let's get started" light>
              Your next productive day <span className="font-medium italic text-blue-400">starts here</span>
            </SectionTitle>
            <p className="mt-4 text-sm leading-7 text-slate-300">Create your Actionote workspace and bring a little more clarity to the way you plan, focus, and get things done.</p>
            <div className="mt-7"><PillLink to="/register" variant="light">Get started with Actionote</PillLink></div>
          </div>
        </div>
      </section>

      {/* Footer — inspired by the reference, using Actionote's own palette */}
      <footer className="mx-4 mb-4 overflow-hidden rounded-[2rem] bg-[#061432] text-white sm:mx-6 lg:mx-8">
        <div className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{ backgroundImage: "linear-gradient(to right, rgba(148,163,184,.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,.22) 1px, transparent 1px)", backgroundSize: "100px 100px" }}
          />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-7 pb-20 pt-20 sm:px-10 lg:grid-cols-[1.7fr_1fr_1fr_1fr] lg:gap-16 lg:pb-24 lg:pt-24">
            <div>
              <Link to="/" className="inline-flex items-center gap-3" aria-label="Actionote home">
                <BrandLogo />
                <span className="text-2xl font-bold tracking-tight">Actionote<span className="text-blue-400">.</span></span>
              </Link>
              <p className="mt-6 max-w-xs text-sm leading-7 text-slate-300">
                One calm workspace for your tasks, notes, calendar, goals and focus sessions. Plan with clarity and make progress every day.
              </p>
              <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-blue-100">
                <span className="h-2 w-2 rounded-full bg-blue-400" /> Made for intentional work
              </div>
            </div>

            <div>
              <h3 className="mb-6 text-sm font-semibold text-slate-400">Product</h3>
              <ul className="space-y-4 text-sm">
                <li><button onClick={() => scrollTo("features")} className="transition hover:text-blue-400">Features</button></li>
                <li><button onClick={() => scrollTo("how-it-works")} className="transition hover:text-blue-400">How it works</button></li>
                <li><Link to="/register" className="transition hover:text-blue-400">Get started</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-6 text-sm font-semibold text-slate-400">Explore</h3>
              <ul className="space-y-4 text-sm">
                <li><button onClick={() => scrollTo("features")} className="transition hover:text-blue-400">Tasks &amp; Notes</button></li>
                <li><button onClick={() => scrollTo("features")} className="transition hover:text-blue-400">Calendar &amp; Goals</button></li>
                <li><button onClick={() => scrollTo("features")} className="transition hover:text-blue-400">Focus Timer</button></li>
                <li><button onClick={() => scrollTo("faq")} className="transition hover:text-blue-400">FAQs</button></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-6 text-sm font-semibold text-slate-400">Account</h3>
              <ul className="space-y-4 text-sm">
                <li><Link to="/login" className="transition hover:text-blue-400">Log in</Link></li>
                <li><Link to="/register" className="transition hover:text-blue-400">Create account</Link></li>
                <li><button onClick={() => scrollTo("faq")} className="transition hover:text-blue-400">Help &amp; FAQs</button></li>
              </ul>
            </div>
          </div>
          <div className="relative mx-auto max-w-6xl px-5 pb-5 sm:px-10">
            <div className="flex flex-col gap-3 rounded-t-3xl border border-white/10 bg-white/[0.07] px-6 py-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <span>© {new Date().getFullYear()} Actionote. All rights reserved.</span>
              <span>Plan better. Focus deeper. Do more.</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}