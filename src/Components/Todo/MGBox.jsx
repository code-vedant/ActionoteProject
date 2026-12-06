import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import ContentBarMG from "./ContentBarMG";
import MonthlyGoalService from "@/Services/monthlyGoal.service";

function MGBox({ refreshTrigger = 0 }) {
  const getYearMonth = (date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    return `${year}-${month}`;
  };

  const accessToken = useSelector((state) => state.auth.accessToken);
  const [month, setMonth] = useState(getYearMonth(new Date()));
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchGoals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await MonthlyGoalService.getGoalsByMonth(
        month,
        accessToken
      );
      if (response?.data && Array.isArray(response.data)) {
        setGoals(response.data);
      } else {
        setGoals([]);
      }
    } catch (err) {
      setError("Unable to load monthly goals.");
    } finally {
      setLoading(false);
    }
  }, [month, accessToken]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals, refreshTrigger]);

  const changeMonth = (increment) => {
    const newDate = new Date(month + "-01T00:00:00");
    newDate.setMonth(newDate.getMonth() + increment);
    setMonth(getYearMonth(newDate));
  };

  const formatMonth = (dateString) => {
    const date = new Date(dateString + "-01T00:00:00");
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
  };

  const completedCount = goals.filter((g) => g.status).length;

  return (
    <section className="flex h-[52vh] w-full flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#151a24] lg:h-[78vh]">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/10">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Monthly Milestones
          </span>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {formatMonth(month)}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-blue-500"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
              <path d="M12.5 15l-5-5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-blue-500"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
              <path d="M7.5 5l5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Progress Pill */}
      {goals.length > 0 && (
        <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            {completedCount} of {goals.length} achieved
          </span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${(completedCount / goals.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Goals List */}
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
              onClick={fetchGoals}
              className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : goals.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-white/10">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No goals set for {formatMonth(month)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Define key targets to guide your month.
            </p>
          </div>
        ) : (
          goals.map((goal) => (
            <div key={goal._id || goal.id} className="space-y-2">
              <ContentBarMG task={goal} accessToken={accessToken} onRefresh={fetchGoals} />
              {goal.taskProgress?.total > 0 && <div className="px-1"><div className="mb-1 flex justify-between text-[10px] text-slate-500"><span>{goal.taskProgress.completed}/{goal.taskProgress.total} linked tasks complete</span><span>{goal.taskProgress.percentage}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"><div className="h-full rounded-full bg-blue-600" style={{ width: `${goal.taskProgress.percentage}%` }} /></div></div>}
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default MGBox;