import React, { useState, useEffect, useRef, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Outlet } from "react-router-dom";
import shiba from "../assets/Icons/shiba.webp";
import SideBar from "@/Components/SideBar";
import TagsService from "@/Services/tags.service";
import { setTags } from "@/Store/tags.store";
import { ScreenProvider } from "@/context/ScreenContext";

const MOTIVATORS = [
  "You've got this!",
  "Small steps, big momentum.",
  "Make today intentional.",
  "Focus on what matters.",
];

function Dashboard() {
  const [viewSidebar, setViewSidebar] = useState(false);
  const [viewBox, setViewBox] = useState(false);
  const [isNavbarVisible, setIsNavbarVisible] = useState(true);

  const lastScrollY = useRef(0);
  const menuRef = useRef(null);

  const accessToken = useSelector((state) => state.auth.accessToken);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const motivator = useMemo(
    () => MOTIVATORS[Math.floor(Math.random() * MOTIVATORS.length)],
    []
  );

  useEffect(() => {
    document.title = "Dashboard | Actionote";
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 48) {
        setIsNavbarVisible(false);
      } else {
        setIsNavbarVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!viewBox) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setViewBox(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setViewBox(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [viewBox]);

  useEffect(() => {
    if (!accessToken) return;
    const fetchUserTags = async () => {
      try {
        const res = await TagsService.getUserTags(accessToken);
        dispatch(setTags(res.data));
      } catch (error) {
        console.error(error);
      }
    };
    fetchUserTags();
  }, [accessToken, dispatch]);

  const handleSidebarToggle = () => setViewSidebar((prev) => !prev);

  return (
    <ScreenProvider>
      <main className="min-h-screen w-full overflow-x-hidden bg-[#fbfcfe] text-slate-900 selection:bg-blue-200 selection:text-blue-950 dark:bg-[#0b1018] dark:text-slate-100">
        {/* Persistent Sidebar Rail (Desktop) & Drawer (Mobile) */}
        <SideBar viewSidebar={viewSidebar} handleview={handleSidebarToggle} />

        {/* Top Navigation Bar */}
        <header
          className={`fixed left-0 top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-[#fbfcfe]/90 px-4 backdrop-blur-md transition-all duration-300 dark:border-white/[0.07] dark:bg-[#0b1018]/90 sm:px-6 ${
            isNavbarVisible ? "translate-y-0" : "-translate-y-full"
          } ${viewSidebar ? "md:pl-72" : "md:pl-24"}`}
        >
          {/* Left: Mobile Drawer Trigger + Brand Title (shown when sidebar rail is collapsed on desktop) */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSidebarToggle}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 md:hidden dark:border-white/10 dark:bg-[#151a24] dark:text-slate-200"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
                <path
                  d="M3.5 6h13M3.5 10h9M3.5 14h13"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            {!viewSidebar && (
              <Link
                to="/dashboard"
                className="text-lg font-bold tracking-tight text-slate-950 dark:text-white"
              >
                Actionote<span className="text-blue-600">.</span>
              </Link>
            )}
          </div>

          {/* Right: User Profile Trigger & Dropdown */}
          <div ref={menuRef} className="relative ml-auto">
            <button
              type="button"
              onClick={() => setViewBox((prev) => !prev)}
              aria-expanded={viewBox}
              aria-label="Open account menu"
              className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white py-1 pl-1 pr-3 shadow-2xs transition hover:border-blue-600 dark:border-white/10 dark:bg-[#151a24] dark:hover:border-blue-500"
            >
              <img
                src={user?.avatar || shiba}
                alt={user?.fullName || "User avatar"}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200 dark:ring-white/15"
              />
              <span className="hidden max-w-[120px] truncate text-xs font-semibold text-slate-800 dark:text-slate-100 sm:block">
                {user?.fullName?.split(" ")[0] || "Workspace"}
              </span>
              <svg
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                  viewBox ? "rotate-180" : ""
                }`}
                viewBox="0 0 20 20"
                fill="none"
              >
                <path
                  d="m5 7.5 5 5 5-5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {viewBox && (
              <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xl shadow-slate-900/15 dark:border-white/10 dark:bg-[#151a24]">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    {motivator}
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewBox(false)}
                    aria-label="Close account menu"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="mb-4 flex items-center gap-3">
                  <img
                    src={user?.avatar || shiba}
                    alt=""
                    className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-blue-600/20"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                      {user?.fullName || "Welcome back"}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user?.email || "Personal workspace"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/dashboard/profile"
                    onClick={() => setViewBox(false)}
                    className="group flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-[#f7f9fc] p-3 text-center transition hover:border-blue-600 hover:bg-blue-50/50 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-blue-500"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-blue-600 shadow-2xs transition group-hover:bg-blue-600 group-hover:text-white dark:bg-white/10 dark:text-blue-400">
                      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
                        <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.6" />
                        <path
                          d="M4.5 16.5c.9-2.7 3.1-4 5.5-4s4.6 1.3 5.5 4"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Profile
                    </span>
                  </Link>

                  <Link
                    to="/dashboard/tags"
                    onClick={() => setViewBox(false)}
                    className="group flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-[#f7f9fc] p-3 text-center transition hover:border-blue-600 hover:bg-blue-50/50 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-blue-500"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-blue-600 shadow-2xs transition group-hover:bg-blue-600 group-hover:text-white dark:bg-white/10 dark:text-blue-400">
                      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
                        <path
                          d="M3.5 10.2V4.5a1 1 0 0 1 1-1h5.7a1 1 0 0 1 .7.3l5.3 5.3a1 1 0 0 1 0 1.4l-5.7 5.7a1 1 0 0 1-1.4 0l-5.3-5.3a1 1 0 0 1-.3-.7Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                        <circle cx="7" cy="7" r="1" fill="currentColor" />
                      </svg>
                    </span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Tags
                    </span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Main Workspace Outlet (Always clears the 76px icon rail on desktop) */}
        <section
          className={`mt-16 min-h-[calc(100vh-4rem)] w-full transition-all duration-300 ${
            viewSidebar ? "md:pl-64" : "md:pl-[76px]"
          }`}
        >
          <Outlet />
        </section>
      </main>
    </ScreenProvider>
  );
}

export default Dashboard;