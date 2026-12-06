import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const QUICK_ROUTES = [
  {
    name: "Dashboard",
    path: "/dashboard",
    desc: "Overview widgets, daily progress, and quick workspace access.",
    badge: "Home",
  },
  {
    name: "Notes",
    path: "/dashboard/notes",
    desc: "Rich-text notes, drafts, and structured project documentation.",
    badge: "Editor",
  },
  {
    name: "Todos",
    path: "/dashboard/todo",
    desc: "Daily checklists, priorities, and task completion tracking.",
    badge: "Tasks",
  },
  {
    name: "Calendar",
    path: "/dashboard/calendar",
    desc: "Schedule events, milestones, and timeboxed sessions.",
    badge: "Schedule",
  },
  {
    name: "Tags",
    path: "/dashboard/tags",
    desc: "Color-coded labels to filter and organize items across modules.",
    badge: "Labels",
  },
  {
    name: "Profile",
    path: "/dashboard/profile",
    desc: "Account details, avatar settings, and password security.",
    badge: "Account",
  },
];

function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();
  const [filterText, setFilterText] = useState("");

  useEffect(() => {
    document.title = "404 Page Not Found | Actionote";
  }, []);

  const filteredRoutes = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return QUICK_ROUTES;
    return QUICK_ROUTES.filter(
      (route) =>
        route.name.toLowerCase().includes(q) ||
        route.desc.toLowerCase().includes(q) ||
        route.path.toLowerCase().includes(q)
    );
  }, [filterText]);

  const handleQuickJump = (e) => {
    e.preventDefault();
    if (filteredRoutes.length > 0) {
      navigate(filteredRoutes[0].path);
    }
  };

  return (
    <section className="min-h-screen w-full bg-[#fbfcfe] px-4 py-8 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        {/* Top Studio Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="h-0.5 w-3 bg-blue-600" /> Navigation Recovery
          </p>
          <span className="rounded-full border border-slate-200/90 bg-white px-3.5 py-1 text-[11px] font-semibold text-slate-500 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-400">
            Error Code: 404
          </span>
        </div>

        {/* Hero 404 Split Card */}
        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#151a24] lg:grid-cols-12 lg:p-8">
          {/* Left Column: Copy & Primary Actions */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                Route not found
              </span>

              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                This page isn&apos;t on the{" "}
                <span className="font-medium italic text-blue-600">
                  workspace map
                </span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                The link you followed may be broken, outdated, or belong to a
                route that was renamed. Jump straight back to your dashboard or
                open one of your core Actionote modules below.
              </p>
            </div>

            {/* Requested Path Diagnostic Pill */}
            <div className="rounded-2xl border border-slate-200/80 bg-[#f7f9fc] px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Requested URL Path
              </p>
              <p className="mt-1 break-all font-mono text-xs font-medium text-slate-700 dark:text-slate-200">
                {location.pathname}
                {location.search}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/dashboard"
                className="group inline-flex items-center rounded-full bg-[#101c32] p-1 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <span className="pl-4 pr-2.5 text-xs font-semibold">
                  Go to Dashboard
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#101c32] transition group-hover:translate-x-0.5">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M6 10h8m-3.5-3.5L14 10l-3.5 3.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </Link>

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
              >
                Previous page
              </button>
            </div>
          </div>

          {/* Right Column: Visual 404 Display & Checklist */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#f7f9fc] p-6 dark:border-white/10 dark:bg-white/[0.025] lg:col-span-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </p>
                <p className="mt-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Workspace services online
                </p>
              </div>
              <span className="rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold text-blue-600 dark:text-blue-400">
                404
              </span>
            </div>

            <div className="my-6 text-center">
              <div className="text-7xl font-bold tracking-tighter text-slate-950 dark:text-white sm:text-8xl">
                4<span className="italic text-blue-600">0</span>4
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Missing or moved view
              </p>
            </div>

            <div className="space-y-2 border-t border-slate-200/80 pt-4 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
              <p className="font-semibold text-slate-800 dark:text-white">
                Common reasons this happens:
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                • A bookmark points to an older URL structure.
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                • A typo was entered in the address bar.
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                • Your session expired before reaching a nested view.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Destination Filter & Module Directory */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#151a24] lg:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 dark:border-white/10 md:flex-row md:items-center">
            <div>
              <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                Jump to a workspace section
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Filter destinations or press Enter to open the top match
              </p>
            </div>

            <form
              onSubmit={handleQuickJump}
              className="relative w-full md:w-72"
            >
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter notes, todos, calendar..."
                className="w-full rounded-full border border-slate-200 bg-[#f7f9fc] py-2 pl-9 pr-4 text-xs font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              />
              <svg
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                viewBox="0 0 20 20"
                fill="none"
              >
                <circle
                  cx="9"
                  cy="9"
                  r="5.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="m13.2 13.2 3.3 3.3"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </form>
          </div>

          {filteredRoutes.length === 0 ? (
            <div className="my-6 rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-white/10">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                No workspace routes match &ldquo;{filterText}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setFilterText("")}
                className="mt-2 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Reset filter
              </button>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRoutes.map((route) => (
                <Link
                  key={route.path}
                  to={route.path}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#f7f9fc] p-4 transition hover:-translate-y-0.5 hover:border-blue-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-blue-500/50 dark:hover:bg-white/[0.05]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-950 transition group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                        {route.name}
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 shadow-2xs dark:bg-white/10 dark:text-slate-300">
                        {route.badge}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {route.desc}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                    <span>Open {route.name}</span>
                    <span className="transition group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default NotFound;