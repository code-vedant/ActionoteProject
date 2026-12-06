import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "@/context/ThemeContext";
import LogoutBtn from "./LogoutBtn";

function BrandMark({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M17.2 6.5C18.2 4.5 21 4.5 22 6.5L33.5 30.5C34.2 32 33.1 33.7 31.4 33.7H26.8C25.8 33.7 24.9 33.1 24.5 32.2L19.6 21.4L14.7 32.2C14.3 33.1 13.4 33.7 12.4 33.7H7.8C6.1 33.7 5 32 5.7 30.5L17.2 6.5Z"
        fill="currentColor"
      />
      <path
        d="M13.5 22.8L18.4 27.6L34.2 11.4"
        stroke="#3b82f6"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="34.2" cy="11.4" r="2.3" fill="#60a5fa" />
    </svg>
  );
}

function NavIcon({ name }) {
  const props = {
    className: "h-4 w-4 shrink-0",
    viewBox: "0 0 20 20",
    fill: "none",
    "aria-hidden": "true",
  };

  switch (name) {
    case "home":
      return (
        <svg {...props}>
          <path
            d="M3 9.5 10 4l7 5.5V16a1 1 0 0 1-1 1h-4v-4H8v4H4a1 1 0 0 1-1-1V9.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "todo":
      return (
        <svg {...props}>
          <path
            d="m4 10 3.5 3.5L16 5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "calendar":
      return (
        <svg {...props}>
          <rect
            x="3"
            y="4"
            width="14"
            height="13"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M7 2.5v3M13 2.5v3M3 8h14"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "diary":
      return (
        <svg {...props}>
          <path
            d="M5 3.5h9A1.5 1.5 0 0 1 15.5 5v10a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M7.5 7.5h5M7.5 10.5h5M7.5 13.5h3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "notes":
      return (
        <svg {...props}>
          <path
            d="M4.5 3.5h8L15.5 6.5V16a.5.5 0 0 1-.5.5H4.5A.5.5 0 0 1 4 16V4a.5.5 0 0 1 .5-.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M7 10h6M7 13h4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "pomodoro":
      return (
        <svg {...props}>
          <circle
            cx="10"
            cy="11"
            r="6"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M10 8v3l2 1.5M8 2.5h4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "draw":
    default:
      return (
        <svg {...props}>
          <path
            d="M13.5 3.5a2.12 2.12 0 0 1 3 3L6.5 16.5 3 17l.5-3.5 10-10Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

const navItems = [
  { title: "Home", icon: "home", route: "/dashboard" },
  { title: "To-Do Lists", icon: "todo", route: "/dashboard/todo" },
  { title: "Calendar", icon: "calendar", route: "/dashboard/calendar" },
  { title: "Diary", icon: "diary", route: "/dashboard/diary" },
  { title: "Notes", icon: "notes", route: "/dashboard/notes" },
  { title: "Pomodoro", icon: "pomodoro", route: "/dashboard/pomodoro" },
  { title: "Draw", icon: "draw", route: "/dashboard/draw" },
];

function SideBar({ viewSidebar, handleview }) {
  const { pathname } = useLocation();
  const { theme, handleThemeSwitch } = useTheme();

  const isActiveRoute = (route) => {
    if (route === "/dashboard") {
      return pathname === "/dashboard" || pathname === "/dashboard/";
    }
    return pathname.startsWith(route);
  };

  return (
    <>
      {/* Mobile Backdrop (only visible when expanded on small screens) */}
      {viewSidebar && (
        <div
          onClick={handleview}
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Persistent Rail on Desktop (w-[76px] closed -> w-64 open), Slide Drawer on Mobile */}
      <aside
        className={`fixed left-0 top-0 z-40 flex h-screen flex-col justify-between border-r border-slate-200/90 bg-white px-3 pb-5 pt-4 shadow-xl shadow-slate-900/5 transition-all duration-300 dark:border-white/10 dark:bg-[#151a24] md:shadow-none ${
          viewSidebar
            ? "w-[82vw] max-w-[260px] translate-x-0 md:w-64"
            : "-translate-x-full md:w-[76px] md:translate-x-0"
        }`}
      >
        {/* Top Section: Logo with Hover Toggle + Nav Links */}
        <div>
          <div className="mb-6 flex h-11 items-center justify-between px-1">
            {/* Hoverable Logo Container */}
            <div className="group/logo relative flex items-center gap-2.5">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#101c32] text-white shadow-xs dark:bg-white dark:text-[#101c32]">
                {/* Brand Emblem (fades out on hover to reveal toggle button) */}
                <Link
                  to="/dashboard"
                  aria-label="Actionote Dashboard"
                  className="flex h-full w-full items-center justify-center transition-opacity duration-200 group-hover/logo:opacity-0 group-focus-within/logo:opacity-0"
                >
                  <BrandMark className="h-5 w-5" />
                </Link>

                {/* Expand / Collapse Button revealed on hovering the logo */}
                <button
                  type="button"
                  onClick={handleview}
                  title={viewSidebar ? "Collapse sidebar" : "Expand sidebar"}
                  aria-label={viewSidebar ? "Collapse sidebar" : "Expand sidebar"}
                  aria-expanded={viewSidebar}
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-blue-600 text-white opacity-0 transition-all duration-200 hover:bg-blue-500 group-hover/logo:opacity-100 group-focus-within/logo:opacity-100"
                >
                  <svg
                    className={`h-4 w-4 transition-transform duration-300 ${
                      viewSidebar ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 20 20"
                    fill="none"
                  >
                    <path
                      d="M7.5 4.5 13 10l-5.5 5.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* Wordmark (visible when expanded) */}
              {viewSidebar && (
                <Link
                  to="/dashboard"
                  className="truncate text-lg font-bold tracking-tight text-slate-950 dark:text-white"
                >
                  Actionote<span className="text-blue-600">.</span>
                </Link>
              )}
            </div>

            {/* Mobile-only Close Button */}
            {viewSidebar && (
              <button
                type="button"
                onClick={handleview}
                aria-label="Close sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white md:hidden"
              >
                ✕
              </button>
            )}
          </div>

          {viewSidebar && (
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Workspace
            </p>
          )}

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const active = isActiveRoute(item.route);
              return (
                <Link
                  key={item.title}
                  to={item.route}
                  title={!viewSidebar ? item.title : undefined}
                  onClick={() => {
                    if (window.innerWidth < 768) handleview?.();
                  }}
                  className={`group/nav relative flex items-center rounded-full py-2 text-sm font-medium transition ${
                    viewSidebar
                      ? "gap-3 px-3"
                      : "justify-center px-0"
                  } ${
                    active
                      ? "bg-[#101c32] text-white shadow-sm dark:bg-blue-600"
                      : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-slate-100 text-blue-600 group-hover/nav:bg-white dark:bg-white/[0.06] dark:text-blue-400 dark:group-hover/nav:bg-white/10"
                    }`}
                  >
                    <NavIcon name={item.icon} />
                  </span>

                  {viewSidebar ? (
                    <span className="truncate">{item.title}</span>
                  ) : (
                    /* Floating tooltip when collapsed */
                    <span className="pointer-events-none fixed left-[84px] z-50 hidden whitespace-nowrap rounded-lg bg-[#101c32] px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/nav:opacity-100 md:block dark:bg-slate-800">
                      {item.title}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Controls: Theme Toggle + Logout */}
        <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-white/10">
          <button
            type="button"
            onClick={handleThemeSwitch}
            title={!viewSidebar ? (theme === "dark" ? "Switch to Light" : "Switch to Dark") : undefined}
            aria-label="Toggle theme"
            className={`flex w-full items-center rounded-full border border-slate-200 bg-[#f7f9fc] py-2.5 text-xs font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-blue-500 ${
              viewSidebar ? "justify-between px-4" : "justify-center px-0"
            }`}
          >
            {viewSidebar ? (
              <>
                <span>Appearance</span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-slate-600 shadow-2xs dark:bg-white/10 dark:text-slate-200">
                  {theme === "dark" ? "☼ Light" : "◐ Dark"}
                </span>
              </>
            ) : (
              <span className="text-sm leading-none">
                {theme === "dark" ? "☼" : "◐"}
              </span>
            )}
          </button>

          <LogoutBtn compact={!viewSidebar} />
        </div>
      </aside>
    </>
  );
}

export default SideBar;