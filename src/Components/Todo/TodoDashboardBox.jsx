import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import ContentBarTask from "./ContentBar";
import TodoService from "@/Services/todo.service";

function toLocalDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseLocalDateKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const useFetchTodo = (currentDate, accessToken) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTodo = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const todo = await TodoService.getTodosByDate(currentDate, accessToken);
      const dayList = todo?.data?.[currentDate];
      setTasks(Array.isArray(dayList) ? dayList : []);
    } catch (err) {
      console.error("Error fetching dashboard todos:", err);
      setError("Could not load tasks.");
    } finally {
      setLoading(false);
    }
  }, [currentDate, accessToken]);

  useEffect(() => {
    fetchTodo();
  }, [fetchTodo]);

  return { tasks, loading, error, refetch: fetchTodo };
};

function TodoDashboardBox() {
  const todayKey = useMemo(() => toLocalDateKey(new Date()), []);
  const [currentDate, setCurrentDate] = useState(todayKey);
  const accessToken = useSelector((state) => state.auth.accessToken);

  const { tasks, loading, error, refetch } = useFetchTodo(
    currentDate,
    accessToken
  );

  const completedCount = useMemo(
    () => tasks.filter((t) => Boolean(t.status)).length,
    [tasks]
  );

  const shiftDate = (deltaDays) => {
    const base = parseLocalDateKey(currentDate);
    base.setDate(base.getDate() + deltaDays);
    setCurrentDate(toLocalDateKey(base));
  };

  const formattedDate = useMemo(() => {
    if (currentDate === todayKey) return "Today";
    return parseLocalDateKey(currentDate).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }, [currentDate, todayKey]);

  return (
    <div className="flex h-full w-full flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-sm dark:border-white/10 dark:bg-[#151a24] dark:text-slate-100">
      {/* Header: Title, Date Stepper & Completion Badge */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-white/10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftDate(-1)}
            aria-label="Previous day"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
              <path
                d="M12.5 5 7.5 10l5 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setCurrentDate(todayKey)}
            title="Jump to today"
            className="px-1.5 text-sm font-semibold text-slate-950 transition hover:text-blue-600 dark:text-white dark:hover:text-blue-400 sm:text-base"
          >
            {formattedDate}
          </button>

          <button
            type="button"
            onClick={() => shiftDate(1)}
            aria-label="Next day"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
              <path
                d="m7.5 5 5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          {completedCount}/{tasks.length} done
        </span>
      </div>

      {/* Task List Body */}
      <div className="flex flex-1 flex-col justify-start gap-2 overflow-y-auto pr-1">
        {loading ? (
          <div className="space-y-2.5 py-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-11 w-full animate-pulse rounded-2xl bg-slate-100 dark:bg-white/[0.05]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="my-auto rounded-2xl border border-rose-200/80 bg-rose-50/70 p-4 text-center dark:border-rose-500/20 dark:bg-rose-500/10">
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {error}
            </p>
            <button
              type="button"
              onClick={refetch}
              className="mt-2 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Retry
            </button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="my-auto rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-white/10">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              No tasks scheduled
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Your checklist for {formattedDate.toLowerCase()} is clear.
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <ContentBarTask
              key={task._id}
              task={task}
              accessToken={accessToken}
              onRefresh={refetch}
            />
          ))
        )}
      </div>

      {/* Footer Action */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-white/10">
        <span className="text-[11px] text-slate-400">
          {tasks.length - completedCount} remaining
        </span>
        <Link
          to="todo"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#101c32] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <span>Manage Todos</span>
          <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
            <path
              d="M6 10h8m-3.5-3.5L14 10l-3.5 3.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>
    </div>
  );
}

export default TodoDashboardBox;