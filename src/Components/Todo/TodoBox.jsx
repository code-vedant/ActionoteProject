import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import ContentBarTask from "./ContentBar";
import TodoService from "@/Services/todo.service";

function TodoBox({ refreshTrigger = 0 }) {
  const todayStr = new Date().toISOString().split("T")[0];
  const [currentDate, setCurrentDate] = useState(todayStr);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const accessToken = useSelector((state) => state.auth.accessToken);

  const fetchTodo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const todo = await TodoService.getTodosByDate(currentDate, accessToken);
      if (todo?.data && Array.isArray(todo.data[currentDate])) {
        setTasks(todo.data[currentDate]);
      } else {
        setTasks([]);
      }
    } catch (err) {
      setError("Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, [currentDate, accessToken]);

  useEffect(() => {
    fetchTodo();
  }, [fetchTodo, refreshTrigger]);

  const changeDate = (increment) => {
    const newDate = new Date(currentDate + "T00:00:00");
    newDate.setDate(newDate.getDate() + increment);
    setCurrentDate(newDate.toISOString().split("T")[0]);
  };

  const formattedDate = new Date(currentDate + "T00:00:00").toLocaleDateString(
    "en-US",
    { weekday: "short", month: "short", day: "numeric" }
  );

  const completedCount = tasks.filter((t) => t.status).length;

  return (
    <section className="flex h-[52vh] w-full flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#151a24] lg:h-[78vh]">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/10">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Daily Tasks
          </span>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {currentDate === todayStr ? `Today · ${formattedDate}` : formattedDate}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          {currentDate !== todayStr && (
            <button
              onClick={() => setCurrentDate(todayStr)}
              className="mr-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-600 transition hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400"
            >
              Today
            </button>
          )}
          <button
            onClick={() => changeDate(-1)}
            aria-label="Previous day"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-blue-500"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
              <path d="M12.5 15l-5-5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            onClick={() => changeDate(+1)}
            aria-label="Next day"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-blue-500"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
              <path d="M7.5 5l5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Progress Pill */}
      {tasks.length > 0 && (
        <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            {completedCount} of {tasks.length} completed
          </span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${(completedCount / tasks.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Task List */}
      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {loading ? (
          <div className="space-y-2.5 pt-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-white/[0.04]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-rose-500">{error}</p>
            <button
              onClick={fetchTodo}
              className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-white/10">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No tasks scheduled
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Add a task to organize your priorities for this day.
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <ContentBarTask
              task={task}
              key={task._id}
              accessToken={accessToken}
              onRefresh={fetchTodo}
            />
          ))
        )}
      </div>
    </section>
  );
}

export default TodoBox;