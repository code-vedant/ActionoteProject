import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "@/context/ThemeContext";
import { BrandLogo } from "@/Components/BrandLogo";

const modules = [
  {
    number: "01",
    name: "Tasks",
    tagline: "Turn intentions into action.",
    description: "Capture the things you need to do, set priorities and due dates, and keep your next steps visible. Link tasks to goals, notes and focus sessions so the work stays connected.",
    image: "/images/todo.png",
    points: ["Priorities and due dates", "Scheduled tasks in your calendar", "Task-to-goal progress"],
    tone: "blue",
  },
  {
    number: "02",
    name: "Calendar",
    tagline: "See your time, not just your tasks.",
    description: "Plan around real commitments. Calendar events and scheduled tasks come together in one agenda, giving you a clearer view of what is next without creating duplicate tasks.",
    image: "/images/calendar.png",
    points: ["Events and scheduled tasks", "A combined upcoming agenda", "A clearer view of your week"],
    tone: "violet",
  },
  {
    number: "03",
    name: "Focus timer",
    tagline: "Give important work your attention.",
    description: "Start a Pomodoro session from a task and keep the session connected to the work you chose. Build a more intentional rhythm of focused work and breaks.",
    image: "/images/pomodo.png",
    points: ["Task-linked focus sessions", "Work and break intervals", "A record of completed sessions"],
    tone: "cyan",
  },
  {
    number: "04",
    name: "Notes",
    tagline: "Keep ideas close to the work.",
    description: "Save thoughts, reference material and plans in one place. Connect a note to a task so the context you need is never far from the action.",
    image: "/images/notes.png",
    points: ["A home for useful ideas", "Notes linked to tasks", "Organize with tags"],
    tone: "amber",
  },
  {
    number: "05",
    name: "Goals",
    tagline: "Make progress visible.",
    description: "Break bigger intentions into tasks you can complete. Actionote calculates progress from linked tasks, helping you see how everyday actions contribute to a larger goal.",
    image: null,
    points: ["Monthly goals", "Progress from completed tasks", "A practical connection between plans and action"],
    tone: "green",
  },
  {
    number: "06",
    name: "Diary & Drawing",
    tagline: "Make space to reflect and create.",
    description: "Use a private diary to reflect on your day and a drawing space to sketch ideas. Productivity is not only about checking boxes; it is also about thinking clearly.",
    image: "/images/draw.png",
    points: ["Daily reflection", "A visual space for ideas", "One workspace for planning and thinking"],
    tone: "rose",
  },
];

const workflow = [
  ["Capture", "Write down a task, idea or commitment."],
  ["Plan", "Give tasks a place in your calendar and connect them to goals."],
  ["Focus", "Start a timer for the task you are working on."],
  ["Reflect", "Review progress, notes and what you want to do next."],
];

function Arrow({ className = "h-4 w-4" }) {
  return <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function Header() {
  const { theme, handleThemeSwitch } = useTheme();
  return (
    <header className="relative z-20 mx-auto max-w-6xl px-4 pt-5 sm:px-6">
      <nav className="flex items-center justify-between rounded-full bg-[#101c32] py-2 pl-3 pr-2 shadow-xl shadow-blue-950/10">
        <Link to="/" className="flex items-center gap-2" aria-label="Actionote home">
          <BrandLogo />
          <span className="text-lg font-bold tracking-tight text-white">Actionote<span className="text-blue-400">.</span></span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link to="/" className="hidden px-2 text-xs font-medium text-slate-300 transition hover:text-blue-400 sm:inline">Home</Link>
          <a href="#modules" className="hidden px-2 text-xs font-medium text-slate-300 transition hover:text-blue-400 sm:inline">Explore modules</a>
          <button onClick={handleThemeSwitch} aria-label="Toggle theme" className="h-9 w-9 rounded-full text-slate-200 transition hover:bg-white/10">{theme === "dark" ? "☼" : "◐"}</button>
          <Link to="/login" className="hidden px-2 text-xs font-semibold text-slate-200 transition hover:text-blue-400 sm:inline">Log in</Link>
          <Link to="/register" className="rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#101c32] transition hover:bg-blue-50 sm:px-5">Get started</Link>
        </div>
      </nav>
    </header>
  );
}

function ModuleCard({ item, index }) {
  return (
    <article className={`group overflow-hidden rounded-[1.6rem] border border-slate-200/80 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/5 dark:border-white/10 dark:bg-[#121a27] ${index % 3 === 1 ? "lg:translate-y-8" : ""}`}>
      <div className="flex items-center justify-between px-6 pt-6">
        <span className="text-xs font-semibold tracking-[0.18em] text-blue-600 dark:text-blue-400">MODULE {item.number}</span>
        <span className="rounded-full border border-slate-200 px-3 py-1 text-[10px] font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">Included workspace</span>
      </div>
      <div className="px-6 pb-6 pt-4">
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">{item.tagline}</p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">{item.name}</h3>
        <p className="mt-3 min-h-[88px] text-sm leading-6 text-slate-500 dark:text-slate-400">{item.description}</p>
        <ul className="mt-5 space-y-2.5">
          {item.points.map((point) => <li key={point} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"><span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">✓</span>{point}</li>)}
        </ul>
      </div>
      {item.image ? (
        <div className="mx-4 mb-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#0b1018]">
          <img src={item.image} alt={`${item.name} interface preview`} loading="lazy" className="h-44 w-full object-cover object-top transition duration-500 group-hover:scale-[1.02] sm:h-52" />
        </div>
      ) : (
        <div className="mx-4 mb-4 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-emerald-50 via-white to-blue-50 dark:from-emerald-500/10 dark:via-[#0b1018] dark:to-blue-500/10 sm:h-52">
          <div className="grid grid-cols-2 gap-3">
            <div className="w-28 rounded-xl border border-emerald-100 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#172333]"><span className="text-[10px] text-slate-400">MONTHLY GOAL</span><div className="mt-2 text-lg font-semibold text-slate-800 dark:text-white">68%</div><div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-white/10"><div className="h-1.5 w-2/3 rounded-full bg-emerald-500" /></div></div>
            <div className="w-28 rounded-xl border border-blue-100 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#172333]"><span className="text-[10px] text-slate-400">DAILY CHECK-IN</span><div className="mt-3 text-sm font-semibold text-slate-800 dark:text-white">Keep going.</div><div className="mt-2 text-xs text-blue-500">One step at a time</div></div>
          </div>
        </div>
      )}
    </article>
  );
}

export default function ProductPage() {
  return (
    <main className="min-h-screen w-full overflow-hidden bg-[#fbfcfe] text-slate-900 selection:bg-blue-200 selection:text-blue-950 dark:bg-[#0b1018] dark:text-slate-100">
      <Header />
      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-20 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:pb-28 lg:pt-28">
        <div className="absolute -left-32 top-12 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-blue-700 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-300"><span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> ONE WORKSPACE. CONNECTED TOOLS.</span>
          <h1 className="mt-7 max-w-2xl text-5xl font-semibold leading-[1.06] tracking-[-0.045em] text-[#101c32] dark:text-white sm:text-6xl lg:text-7xl">Everything you need to make <span className="font-medium italic text-blue-600">progress.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-500 dark:text-slate-400">Actionote brings planning, focus and reflection into one connected productivity workspace. Your tasks, calendar, notes, goals and focus sessions work together, so you spend less time switching tools and more time doing meaningful work.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/register" className="group inline-flex items-center gap-4 rounded-full bg-[#101c32] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 dark:bg-blue-600">Explore Actionote <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#101c32] transition group-hover:translate-x-0.5"><Arrow /></span></Link>
            <a href="#modules" className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-600 dark:border-white/15 dark:text-slate-200">See what’s inside</a>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400"><span>✓ Connected by design</span><span>✓ Built for everyday work</span><span>✓ Your personal workspace</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[510px]">
          <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-blue-500/20 via-violet-500/10 to-cyan-400/20 blur-2xl" />
          <div className="relative overflow-hidden rounded-[1.8rem] border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#121a27]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/10"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-red-400"/><span className="h-2.5 w-2.5 rounded-full bg-amber-400"/><span className="h-2.5 w-2.5 rounded-full bg-emerald-400"/></div><span className="text-[10px] font-semibold tracking-wider text-slate-400">ACTIONOTE / WORKSPACE</span><span className="h-7 w-7 rounded-full bg-blue-50 dark:bg-blue-500/15"/></div>
            <div className="grid grid-cols-[1fr_1fr] gap-3 pt-4">
              <div className="rounded-2xl bg-[#f6f8fc] p-4 dark:bg-white/[0.04]"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Today’s focus</p><p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">Make it count.</p><div className="mt-4 space-y-3">{["Finish project outline","Review weekly goals","Prepare tomorrow"].map((x,i)=><div key={x} className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300"><span className={`flex h-4 w-4 items-center justify-center rounded-full border ${i===0?"border-blue-600 bg-blue-600 text-white":"border-slate-300 dark:border-slate-600"}`}>{i===0?"✓":""}</span>{x}</div>)}</div></div>
              <div className="rounded-2xl bg-[#101c32] p-4 text-white"><p className="text-[10px] font-semibold uppercase tracking-wider text-blue-200">Focus session</p><div className="mx-auto my-5 flex h-28 w-28 items-center justify-center rounded-full border-[5px] border-blue-400/90 text-2xl font-semibold">24:08</div><p className="text-center text-[10px] text-slate-300">Focused on your priorities</p></div>
              <div className="col-span-2 rounded-2xl border border-slate-100 p-4 dark:border-white/10"><div className="flex items-center justify-between"><p className="text-xs font-semibold text-slate-800 dark:text-white">Your week, in view</p><span className="text-[10px] text-blue-600">Agenda</span></div><div className="mt-4 grid grid-cols-7 gap-2">{["M","T","W","T","F","S","S"].map((d,i)=><div key={`${d}${i}`} className="text-center"><span className="text-[9px] text-slate-400">{d}</span><div className={`mx-auto mt-2 flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-semibold ${i===2?"bg-blue-600 text-white":"bg-slate-50 text-slate-600 dark:bg-white/5 dark:text-slate-300"}`}>{12+i}</div></div>)}</div><div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">Tasks</span><span className="rounded-full bg-violet-50 px-3 py-1.5 text-[10px] font-medium text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">Calendar events</span><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">Goals</span></div></div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-[#172333]"><p className="text-[10px] text-slate-400">A little progress</p><p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">Every day adds up.</p></div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white/70 py-8 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 text-center sm:grid-cols-4 sm:px-6">
          {[["01","Plan with clarity"],["02","Focus with intention"],["03","Keep context connected"],["04","Reflect and improve"]].map(([n,t])=><div key={n}><p className="text-xs font-bold tracking-[0.2em] text-blue-600 dark:text-blue-400">{n}</p><p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">{t}</p></div>)}
        </div>
      </section>

      <section id="modules" className="mx-auto max-w-6xl scroll-mt-8 px-4 py-24 sm:px-6 lg:py-28">
        <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">The Actionote workspace</p><h2 className="mt-4 text-4xl font-semibold tracking-tight text-[#101c32] dark:text-white sm:text-5xl">One product. Every part of your day.</h2><p className="mt-5 text-sm leading-7 text-slate-500 dark:text-slate-400">Each tool has a clear purpose. The real difference is how they connect, helping you move naturally from planning to doing and reflecting.</p></div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{modules.map((item,index)=><ModuleCard key={item.name} item={item} index={index}/>)}</div>
      </section>

      <section className="bg-[#101c32] py-24 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr]">
            <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">The connected workflow</p><h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Your tools should work <span className="font-medium italic text-blue-400">together.</span></h2><p className="mt-5 max-w-md text-sm leading-7 text-slate-300">Actionote is designed around the way work actually happens. A task can be scheduled, focused on, supported by a note and counted toward a goal—without making copies of the same work.</p></div>
            <div className="grid gap-3 sm:grid-cols-2">{workflow.map(([title,desc],i)=><div key={title} className="rounded-2xl border border-white/10 bg-white/[0.06] p-6"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold">{`0${i+1}`}</div><h3 className="mt-5 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{desc}</p></div>)}</div>
          </div>
          <div className="mt-12 rounded-2xl border border-blue-300/20 bg-blue-500/10 px-6 py-5 text-sm leading-6 text-blue-100"><strong className="text-white">Connected, not complicated.</strong> Tasks remain your source of truth. Calendar, focus sessions, notes and goals add context around the work instead of creating duplicate records.</div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-24 text-center sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">Make room for what matters</p>
        <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-[#101c32] dark:text-white sm:text-5xl">A clearer plan. A calmer mind. More meaningful progress.</h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400">Bring your everyday productivity into one place with Actionote.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/register" className="inline-flex items-center gap-4 rounded-full bg-[#101c32] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white shadow-lg dark:bg-blue-600">Create your workspace <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#101c32]"><Arrow /></span></Link><Link to="/" className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 dark:border-white/15 dark:text-slate-200">Back to home</Link></div>
      </section>

      <footer className="mx-4 mb-4 overflow-hidden rounded-[2rem] bg-[#061432] text-white sm:mx-6 lg:mx-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-7 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10"><Link to="/" className="inline-flex items-center gap-3"><BrandLogo/><span className="text-xl font-bold">Actionote<span className="text-blue-400">.</span></span></Link><p className="max-w-sm text-xs leading-6 text-slate-300">One calm workspace for planning, focus, ideas and everyday progress.</p><div className="flex gap-5 text-xs text-slate-300"><Link to="/" className="hover:text-blue-400">Home</Link><Link to="/login" className="hover:text-blue-400">Log in</Link><Link to="/register" className="hover:text-blue-400">Get started</Link></div></div>
        <div className="border-t border-white/10 px-7 py-4 text-center text-[11px] text-slate-400 sm:px-10 sm:text-left">© {new Date().getFullYear()} Actionote. All rights reserved.</div>
      </footer>
    </main>
  );
}
