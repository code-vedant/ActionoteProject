import React, { useState } from "react";
import TagBar from "../tags/TagBar";
import MonthlyGoalService from "@/Services/monthlyGoal.service";

function ContentBarMG({ task, accessToken, onRefresh }) {
  const [isChecked, setIsChecked] = useState(Boolean(task.status));
  const [deleted, setDeleted] = useState(false);

  const handleCheckboxChange = async () => {
    const nextStatus = !isChecked;
    setIsChecked(nextStatus);
    try {
      await MonthlyGoalService.updateGoal(
        task._id,
        { status: nextStatus },
        accessToken
      );
      onRefresh?.();
    } catch (error) {
      setIsChecked(!nextStatus);
      console.error("Failed to update goal completion", error);
    }
  };

  const handleDelete = async () => {
    setDeleted(true);
    try {
      await MonthlyGoalService.deleteGoal(task._id, accessToken);
      onRefresh?.();
    } catch (error) {
      setDeleted(false);
      console.error("Failed to delete goal", error);
    }
  };

  if (deleted) return null;

  return (
    <div
      className={`group flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition ${
        isChecked
          ? "border-slate-100 bg-slate-50/70 dark:border-white/[0.05] dark:bg-white/[0.02]"
          : "border-slate-200/80 bg-[#f7f9fc] hover:border-blue-300 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-blue-500/40"
      }`}
    >
      <button
        type="button"
        onClick={handleCheckboxChange}
        aria-label={isChecked ? "Mark goal incomplete" : "Mark goal complete"}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
          isChecked
            ? "border-blue-600 bg-blue-600 text-white"
            : "border-slate-300 bg-white hover:border-blue-600 dark:border-slate-600 dark:bg-transparent"
        }`}
      >
        {isChecked && (
          <svg className="h-3 w-3" viewBox="0 0 20 20" fill="none">
            <path
              d="m4 10 4 4 8-8"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      <div className="min-w-0 flex-1">
        <h4
          className={`truncate text-sm font-medium ${
            isChecked
              ? "text-slate-400 line-through dark:text-slate-500"
              : "text-slate-800 dark:text-slate-100"
          }`}
        >
          {task.title}
        </h4>
        {Array.isArray(task.tags) && task.tags.length > 0 && (
          <div className="mt-1">
            <TagBar tags={task.tags} />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleDelete}
        aria-label="Delete goal"
        className="shrink-0 rounded-lg p-1.5 text-slate-400 opacity-100 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 sm:opacity-0 sm:group-hover:opacity-100"
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
          <path d="M4 6h12M8 6V4h4v2m-5 3v6m4-6v6M5 6l1 11h8l1-11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

export default ContentBarMG;