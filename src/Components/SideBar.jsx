import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "@/context/ThemeContext";
import LogoutBtn from "./LogoutBtn";
import { BrandLogo } from "./BrandLogo";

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
    <div className="relative">
      {/* Hamburger / Close Trigger */}
      <button
        type="button"
        onClick={handleview}
        aria-label={viewSidebar ? "Close navigation" : "Open navigation"}
        aria-expanded={viewSidebar}
        className="relative z-30 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-100 dark:hover:border-blue-500"
      >
        <div className="flex h-4 w-4 flex-col justify-between">
          <span
            className={`h-[1.8px] w-4 origin-left rounded-full bg-current transition-transform duration-300 ${
              viewSidebar ? "translate-x-0.5 rotate-45" : ""
            }`}
          />
          <span
            className={`h-[1.8px] w-2.5 rounded-full bg-blue-600 transition-all duration-300 ${
              viewSidebar ? "-translate-x-2 opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`h-[1.8px] w-4 origin-left rounded-full bg-current transition-transform duration-300 ${
              viewSidebar ? "translate-x-0.5 -rotate-45" : ""
            }`}
          />
        </div>
      </button>

      {/* Mobile Backdrop */}
      {viewSidebar && (
        <div
          onClick={handleview}
          className="fixed inset-0 z-20 bg-slate-950/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed left-0 top-0 z-20 flex h-screen w-[82vw] max-w-[260px] flex-col justify-between border-r border-slate-200/90 bg-white px-4 pb-6 pt-5 shadow-xl shadow-slate-900/5 transition-transform duration-300 dark:border-white/10 dark:bg-[#151a24] ${
          viewSidebar ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top Brand + Nav Links */}
        <div>
          <div className="mb-6 flex items-center justify-between pl-12">
            <Link to="/dashboard" className="flex items-center gap-2">
                <BrandLogo />

              <span className="text-base font-bold tracking-tight text-slate-950 dark:text-white">
                Actionote<span className="text-blue-600">.</span>
              </span>
            </Link>
          </div>

          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = isActiveRoute(item.route);
              return (
                <Link
                  key={item.title}
                  to={item.route}
                  onClick={() => {
                    if (window.innerWidth < 768) handleview?.();
                  }}
                  className={`flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-[#101c32] text-white shadow-sm dark:bg-blue-600"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-slate-100 text-blue-600 dark:bg-white/[0.06] dark:text-blue-400"
                    }`}
                  >
                    <NavIcon name={item.icon} />
                  </span>
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Theme Switch & Logout */}
        <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-white/10">
          <button
            type="button"
            onClick={handleThemeSwitch}
            aria-label="Toggle theme"
            className="flex w-full items-center justify-between rounded-full border border-slate-200 bg-[#f7f9fc] px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-blue-500"
          >
            <span>Appearance</span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-slate-600 shadow-2xs dark:bg-white/10 dark:text-slate-200">
              {theme === "dark" ? "☼ Light" : "◐ Dark"}
            </span>
          </button>

          <div className="w-full">
            <LogoutBtn />
          </div>
        </div>
      </aside>
    </div>
  );
}

export default SideBar;