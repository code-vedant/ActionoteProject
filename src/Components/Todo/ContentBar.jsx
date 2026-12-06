import React, { useState } from "react";
import TagBar from "../tags/TagBar";
import TodoService from "../../Services/todo.service";

const priorityBadge = {
  high: "bg-rose-50 text-rose-600 border-rose-200/70 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
  medium:
    "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
  low: "bg-slate-100 text-slate-600 border-slate-200/70 dark:bg-white/[0.06] dark:text-slate-400 dark:border-white/10",
};

function ContentBarTask({ task, accessToken, onRefresh }) {
  const [isChecked, setIsChecked] = useState(Boolean(task.status));
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.content || "");
  const [deleted, setDeleted] = useState(false);

  const handleCheckboxChange = async () => {
    const nextStatus = !isChecked;
    setIsChecked(nextStatus);
    try {
      await TodoService.updateTodoStatus(
        task._id,
        { status: nextStatus },
        accessToken
      );
      onRefresh?.();
    } catch (error) {
      setIsChecked(!nextStatus);
      console.error("Failed to update task completion", error);
    }
  };

  const handleSaveEdit = async () => {
    const trimmed = editText.trim();
    if (!trimmed || trimmed === task.content) {
      setIsEditing(false);
      setEditText(task.content);
      return;
    }
    try {
      await TodoService.editTodo(
        task._id,
        { ...task, content: trimmed },
        accessToken
      );
      setIsEditing(false);
      onRefresh?.();
    } catch (error) {
      console.error("Failed to edit task", error);
    }
  };

  const handleDelete = async () => {
    setDeleted(true);
    try {
      await TodoService.deleteTodo(task._id, accessToken);
      onRefresh?.();
    } catch (error) {
      setDeleted(false);
      console.error("Failed to delete task", error);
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
      {/* Circular Checkbox */}
      <button
        type="button"
        onClick={handleCheckboxChange}
        aria-label={isChecked ? "Mark as pending" : "Mark as completed"}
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

      {/* Content & Tags */}
      <div className="min-w-0 flex-1">
        {isEditing ? (
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveEdit();
              if (e.key === "Escape") {
                setIsEditing(false);
                setEditText(task.content);
              }
            }}
            autoFocus
            className="w-full rounded-lg border border-blue-500 bg-white px-2 py-0.5 text-sm text-slate-900 outline-none dark:bg-[#0b1018] dark:text-white"
          />
        ) : (
          <div className="flex items-center gap-2">
            <h4
              className={`truncate text-sm font-medium ${
                isChecked
                  ? "text-slate-400 line-through dark:text-slate-500"
                  : "text-slate-800 dark:text-slate-100"
              }`}
            >
              {editText}
            </h4>
            {task.priority && (
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                  priorityBadge[task.priority] || priorityBadge.low
                }`}
              >
                {task.priority}
              </span>
            )}
          </div>
        )}

        {Array.isArray(task.tags) && task.tags.length > 0 && (
          <div className="mt-1">
            <TagBar tags={task.tags} />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
        {isEditing ? (
          <button
            type="button"
            onClick={handleSaveEdit}
            aria-label="Save task"
            className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
              <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            aria-label="Edit task"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/60 hover:text-blue-600 dark:hover:bg-white/10 dark:hover:text-blue-400"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
              <path d="M13.5 3.5a2.12 2.12 0 0 1 3 3L6.5 16.5 3 17l.5-3.5 10-10Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}

        <button
          type="button"
          onClick={handleDelete}
          aria-label="Delete task"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
            <path d="M4 6h12M8 6V4h4v2m-5 3v6m4-6v6M5 6l1 11h8l1-11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default ContentBarTask;