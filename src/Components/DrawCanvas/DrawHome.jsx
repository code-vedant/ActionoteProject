import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import PrevDrawsCard from "./PrevDrawsCard";
import DrawService from "@/Services/draw.service";

function DrawHome() {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const [prevDrawings, setPrevDrawings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    document.title = "Draw & Sketch | Actionote";
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    let isMounted = true;

    const fetchDrawings = async () => {
      setLoading(true);
      try {
        const res = await DrawService.getDrawingsForUser(accessToken);
        if (isMounted) {
          setPrevDrawings(Array.isArray(res?.data) ? res.data : []);
        }
      } catch (error) {
        console.error("Error fetching drawings:", error.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDrawings();
    return () => {
      isMounted = false;
    };
  }, [accessToken]);

  const filteredDrawings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return prevDrawings;
    return prevDrawings.filter((project) =>
      (project?.title || project?.name || "untitled sketch")
        .toLowerCase()
        .includes(q)
    );
  }, [prevDrawings, searchQuery]);

  return (
    <section className="min-h-full w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header & Primary Action */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="h-0.5 w-3 bg-blue-600" /> Creative Studio
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Draw &amp;{" "}
              <span className="font-medium italic text-blue-600">sketch</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Pill */}
            <div className="relative">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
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
                  d="m13.5 13.5 3.5 3.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sketches..."
                className="w-48 rounded-full border border-slate-200/90 bg-white py-2 pl-9 pr-4 text-xs text-slate-800 outline-none transition focus:w-60 focus:border-blue-600 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-100 dark:focus:border-blue-500 sm:w-56"
              />
            </div>

            {/* New Canvas Pill CTA (Desktop) */}
            <Link
              to="/dashboard/draw/startedNewDrawing"
              className="group hidden items-center rounded-full bg-[#101c32] p-1 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 lg:inline-flex"
            >
              <span className="pl-4 pr-2.5 text-xs font-semibold">
                New canvas
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#101c32] transition group-hover:rotate-90">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M10 4.5v11M4.5 10h11"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Notice Banner */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 p-4 text-xs text-slate-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-slate-200 lg:hidden">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
                <path
                  d="M13.5 3.5a2.12 2.12 0 0 1 3 3L6.5 16.5 3 17l.5-3.5 10-10Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                Desktop recommended for drawing
              </p>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                Open Actionote on a larger screen to use the full sketch canvas.
              </p>
            </div>
          </div>
        </div>

        {/* Sketches Gallery Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-60 animate-pulse rounded-2xl border border-slate-200/70 bg-white dark:border-white/10 dark:bg-[#151a24]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {/* Start New Sketch Card (Desktop) */}
            <Link
              to="/dashboard/draw/startedNewDrawing"
              className="group hidden h-60 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 p-5 text-center transition hover:border-blue-600 hover:bg-blue-50/40 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-blue-500 dark:hover:bg-blue-500/[0.05] lg:flex"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-500/10 dark:text-blue-400">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M13.5 3.5a2.12 2.12 0 0 1 3 3L6.5 16.5 3 17l.5-3.5 10-10Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                Start a new sketch
              </span>
              <span className="mt-1 text-xs text-slate-400">
                Freehand canvas, shapes &amp; visual notes
              </span>
            </Link>

            {filteredDrawings.map((project) => (
              <PrevDrawsCard key={project._id} project={project} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && prevDrawings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center dark:border-white/10">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No saved sketches yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Create your first visual board to see it appear here.
            </p>
          </div>
        )}

        {!loading && prevDrawings.length > 0 && filteredDrawings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center dark:border-white/10">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No matching sketches found
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
            >
              Clear search
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default DrawHome;