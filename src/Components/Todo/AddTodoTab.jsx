import React, { useState } from "react";
import TodoService from "@/Services/todo.service";
import MonthlyGoalService from "@/Services/monthlyGoal.service";
import { useSelector } from "react-redux";

function AddTodoTab({ onSuccess }) {
  const todayStr = new Date().toISOString().split("T")[0];
  const accessToken = useSelector((state) => state.auth.accessToken);
  const tags = useSelector((state) => state.tags.tags || []);

  const [content, setContent] = useState("");
  const [status, setStatus] = useState(false);
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState(todayStr);
  const [scheduledStart, setScheduledStart] = useState("");
  const [scheduledEnd, setScheduledEnd] = useState("");
  const [goals, setGoals] = useState([]);
  const [goalIds, setGoalIds] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    MonthlyGoalService.getGoalsByMonth(todayStr.slice(0, 7), accessToken)
      .then((res) => setGoals(Array.isArray(res?.data) ? res.data : []))
      .catch(() => {});
  }, [accessToken, todayStr]);

  const toggleTag = (tagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const resetForm = () => {
    setContent("");
    setStatus(false);
    setPriority("medium");
    setDueDate(todayStr);
    setScheduledStart("");
    setScheduledEnd("");
    setGoalIds([]);
    setSelectedTags([]);
    setDescription("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setError("Task title is required.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await TodoService.createTodo(
        {
          content: content.trim(),
          status,
          priority,
          dueDate,
          scheduledStart: scheduledStart || undefined,
          scheduledEnd: scheduledEnd || undefined,
          goalIds,
          tags: selectedTags,
          description: description.trim(),
        },
        accessToken
      );
      resetForm();
      onSuccess?.();
    } catch (err) {
      setError("Failed to add task. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
          {error}
        </p>
      )}

      {/* Title */}
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Task Title <span className="text-blue-600">*</span>
        </label>
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What needs to get done?"
          className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-blue-500"
        />
      </div>

      {/* Priority & Status Pills */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Priority
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-[#f7f9fc] p-1 dark:border-white/10 dark:bg-white/[0.04]">
            {["low", "medium", "high"].map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setPriority(level)}
                className={`rounded-lg py-1 text-[11px] font-semibold capitalize transition ${
                  priority === level
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Due Date
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-1.5 text-xs text-slate-900 outline-none transition focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div><label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Schedule start</label><input type="datetime-local" value={scheduledStart} onChange={(e) => setScheduledStart(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-2 py-1.5 text-xs dark:border-white/10 dark:bg-white/[0.04]" /></div>
        <div><label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Schedule end</label><input type="datetime-local" value={scheduledEnd} onChange={(e) => setScheduledEnd(e.target.value)} min={scheduledStart || undefined} className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-2 py-1.5 text-xs dark:border-white/10 dark:bg-white/[0.04]" /></div>
      </div>
      {goals.length > 0 && <div><label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Connect to monthly goal</label><select multiple value={goalIds} onChange={(e) => setGoalIds(Array.from(e.target.selectedOptions, (option) => option.value))} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#151a24]"><option disabled value="">Select goals (Ctrl/Cmd for multiple)</option>{goals.map((goal) => <option key={goal._id} value={goal._id}>{goal.title}</option>)}</select></div>}

      {/* Status */}
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Status
        </label>
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-[#f7f9fc] p-1 dark:border-white/10 dark:bg-white/[0.04]">
          {[
            { label: "Pending", val: false },
            { label: "Completed", val: true },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setStatus(opt.val)}
              className={`rounded-lg py-1 text-xs font-semibold transition ${
                status === opt.val
                  ? "bg-[#101c32] text-white dark:bg-blue-600"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tag Chips */}
      {tags.length > 0 && (
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tags
          </label>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => {
              const active = selectedTags.includes(tag._id);
              return (
                <button
                  key={tag._id}
                  type="button"
                  onClick={() => toggleTag(tag._id)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-[#f7f9fc] text-slate-600 hover:border-blue-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                  }`}
                >
                  #{tag.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Description */}
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Notes
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional context or subtasks..."
          className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-2.5 pt-1">
        <button
          type="button"
          onClick={resetForm}
          className="w-1/3 rounded-full border border-slate-300 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
        >
          Reset
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-2/3 rounded-full bg-[#101c32] py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          {isSubmitting ? "Adding..." : "Add Task"}
        </button>
      </div>
    </form>
  );
}

export default AddTodoTab;