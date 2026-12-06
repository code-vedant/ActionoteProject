import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import TodoService from "@/Services/todo.service";
import MonthlyGoalService from "@/Services/monthlyGoal.service";
import TagsService from "@/Services/tags.service";
import { setTags } from "@/Store/tags.store";
import TodoDashboardBox from "@/Components/Todo/TodoDashboardBox";
import UnifiedAgenda from "@/Components/Dashboard/UnifiedAgenda";

const FALLBACK_QUOTES = [
  {
    quote: "Focus on being productive instead of busy.",
    author: "Tim Ferriss",
  },
  {
    quote: "Small daily improvements over time lead to stunning results.",
    author: "Robin Sharma",
  },
  {
    quote: "You do not rise to the level of your goals. You fall to the level of your systems.",
    author: "James Clear",
  },
  {
    quote: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
  },
];

/* Zero-dependency grouped bar chart matching Homepage ProductPreview aesthetic */
function ActivityChart({ title, subtitle, data, labelKey }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const maxVal = Math.max(
    4,
    ...data.map((d) => Math.max(d.total || 0, d.completed || 0))
  );

  const formatAxisLabel = (raw) => {
    if (!raw) return "";
    if (labelKey === "date") {
      const d = new Date(raw + "T00:00:00");
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
    const d = new Date(raw + "-01T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short" });
  };

  const totalSum = data.reduce((acc, item) => acc + (item.total || 0), 0);
  const completedSum = data.reduce(
    (acc, item) => acc + (item.completed || 0),
    0
  );

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#151a24]">
      {/* Header & Legend */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-white/10">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            {subtitle}
          </span>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
            Planned ({totalSum})
          </span>
          <span className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-white">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
            Completed ({completedSum})
          </span>
        </div>
      </div>

      {/* Bars Grid */}
      <div className="relative flex h-44 items-end justify-between gap-3 pt-6">
        {/* Subtle horizontal reference lines */}
        <div className="pointer-events-none absolute inset-x-0 bottom-7 top-4 flex flex-col justify-between">
          {[0, 1, 2].map((line) => (
            <div
              key={line}
              className="w-full border-b border-dashed border-slate-100 dark:border-white/[0.06]"
            />
          ))}
        </div>

        {data.map((item, idx) => {
          const totalPct = Math.round(((item.total || 0) / maxVal) * 100);
          const completedPct = Math.round(
            ((item.completed || 0) / maxVal) * 100
          );
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={item[labelKey] || idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="group relative flex h-full flex-1 flex-col items-center justify-end"
            >
              {/* Floating Tooltip */}
              {isHovered && (
                <div className="pointer-events-none absolute -top-2 z-10 whitespace-nowrap rounded-lg bg-[#101c32] px-2.5 py-1 text-[11px] font-medium text-white shadow-lg dark:bg-slate-800">
                  {item.completed}/{item.total} done
                </div>
              )}

              {/* Grouped Bar Pair */}
              <div className="flex h-[calc(100%-1.75rem)] w-full max-w-[44px] items-end justify-center gap-1.5">
                <div
                  style={{ height: `${Math.max(totalPct, item.total > 0 ? 8 : 4)}%` }}
                  className="w-1/2 rounded-t-md bg-slate-200 transition-all duration-300 group-hover:bg-slate-300 dark:bg-white/15 dark:group-hover:bg-white/25"
                />
                <div
                  style={{
                    height: `${Math.max(completedPct, item.completed > 0 ? 8 : 4)}%`,
                  }}
                  className="w-1/2 rounded-t-md bg-blue-600 transition-all duration-300 group-hover:bg-blue-500"
                />
              </div>

              {/* X-Axis Label */}
              <span className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {formatAxisLabel(item[labelKey])}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const quickActions = [
  { link: "notes/new", label: "New Note", icon: "▤" },
  { link: "draw/startedNewDrawing", label: "Canvas", icon: "⌁" },
  { link: "diary", label: "Diary", icon: "✎" },
  { link: "calendar", label: "Calendar", icon: "▦" },
];

const DashboardHome = () => {
  const [todoData, setTodoData] = useState([]);
  const [goalData, setGoalData] = useState([]);
  const [quoteObj, setQuoteObj] = useState(FALLBACK_QUOTES[0]);
  const [quoteLoading, setQuoteLoading] = useState(false);

  const accessToken = useSelector((state) => state.auth.accessToken);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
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

  useEffect(() => {
    const fetchStats = async () => {
      const today = new Date();
      const todoSummary = [];
      const goalSummary = [];

      for (let i = 5; i >= 0; i--) {
        // Last 6 days for Todos
        const dDate = new Date(today);
        dDate.setDate(today.getDate() - i);
        const dateStr = dDate.toISOString().split("T")[0];

        try {
          const res = await TodoService.getTodosByDate(dateStr, accessToken);
          const items = Array.isArray(res?.data?.[dateStr])
            ? res.data[dateStr]
            : [];
          todoSummary.push({
            date: dateStr,
            total: items.length,
            completed: items.filter((item) => item.status === true).length,
          });
        } catch {
          todoSummary.push({ date: dateStr, total: 0, completed: 0 });
        }

        // Last 6 months for Monthly Goals
        const mDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthStr = `${mDate.getFullYear()}-${String(
          mDate.getMonth() + 1
        ).padStart(2, "0")}`;

        try {
          const res = await MonthlyGoalService.getGoalsByMonth(
            monthStr,
            accessToken
          );
          const items = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.data?.[monthStr])
            ? res.data[monthStr]
            : [];
          goalSummary.push({
            month: monthStr,
            total: items.length,
            completed: items.filter((item) => item.status === true).length,
          });
        } catch {
          goalSummary.push({ month: monthStr, total: 0, completed: 0 });
        }
      }

      setTodoData(todoSummary);
      setGoalData(goalSummary);
    };

    fetchStats();
  }, [accessToken]);

  const getQuote = async () => {
    setQuoteLoading(true);
    try {
      const response = await fetch("https://dummyjson.com/quotes/random");
      if (!response.ok) throw new Error("Failed");
      const data = await response.json();
      setQuoteObj({ quote: data.quote, author: data.author });
    } catch {
      const next =
        FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
      setQuoteObj(next);
    } finally {
      setQuoteLoading(false);
    }
  };

  return (
    <div className="min-h-full w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="h-0.5 w-3 bg-blue-600" /> Overview
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Welcome back
              {user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""} —{" "}
              <span className="font-medium italic text-blue-600">
                let&apos;s focus.
              </span>
            </h1>
          </div>

          {/* Quick Jump Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {quickActions.map(({ link, label, icon }) => (
              <Link
                key={link}
                to={link}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:-translate-y-0.5 hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-200 dark:hover:border-blue-500"
              >
                <span className="text-blue-600 dark:text-blue-400">{icon}</span>
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </div>

        <UnifiedAgenda />

        {/* Main Bento Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left 7 Columns: Statistics */}
          <div className="space-y-5 lg:col-span-7">
            <ActivityChart
              title="Daily Task Momentum"
              subtitle="Last 6 Days"
              data={todoData}
              labelKey="date"
            />
            <ActivityChart
              title="Monthly Goal Progress"
              subtitle="Last 6 Months"
              data={goalData}
              labelKey="month"
            />
          </div>

          {/* Right 5 Columns: Today's Priorities + Navy Quote Card */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div className="flex-1">
              <TodoDashboardBox />
            </div>

            {/* Navy Focus Quote Card (matches Homepage CTA & How It Works section) */}
            <div className="relative overflow-hidden rounded-2xl bg-[#101c32] p-6 text-white shadow-lg">
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-blue-600/25 blur-2xl" />

              <div className="relative">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                    <span className="h-0.5 w-3 bg-blue-500" /> Daily Note
                  </span>
                  <button
                    type="button"
                    onClick={getQuote}
                    disabled={quoteLoading}
                    className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-blue-600 hover:text-white disabled:opacity-50"
                  >
                    {quoteLoading ? "Refreshing..." : "New quote"}
                  </button>
                </div>

                <blockquote className="text-sm font-medium leading-6 text-slate-100">
                  &ldquo;{quoteObj.quote}&rdquo;
                </blockquote>
                {quoteObj.author && (
                  <p className="mt-2 text-xs italic text-blue-300">
                    — {quoteObj.author}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;