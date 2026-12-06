import MonthlyGoalService from "@/Services/monthlyGoal.service";
import TodoService from "@/Services/todo.service";
import React, { useState } from "react";
import { useSelector } from "react-redux";

function AddMGTab({ onSuccess }) {
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const accessToken = useSelector((state) => state.auth.accessToken);
  const tags = useSelector((state) => state.tags.tags || []);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState(false);
  const [month, setMonth] = useState(currentMonthStr);
  const [priority, setPriority] = useState("medium");
  const [selectedTags, setSelectedTags] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [taskIds, setTaskIds] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    TodoService.getAgenda(undefined, undefined, accessToken).then((items) => setTasks(items.filter((item) => item.type === "task"))).catch(() => {});
  }, [accessToken]);

  const toggleTag = (tagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStatus(false);
    setMonth(currentMonthStr);
    setPriority("medium");
    setSelectedTags([]);
    setTaskIds([]);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Goal title is required.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await MonthlyGoalService.addGoal(
        {
          title: title.trim(),
          description: description.trim(),
          status,
          month,
          priority,
          tags: selectedTags,
          taskIds,
        },
        accessToken
      );
      resetForm();
      onSuccess?.();
    } catch (err) {
      setError("Failed to add goal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
          {error}
        </p>
      )}

      {/* Goal Title */}
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Goal Title <span className="text-blue-600">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Ship v2 workspace redesign"
          className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-blue-500"
        />
      </div>

      {/* Priority & Month */}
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
            Target Month
          </label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-1.5 text-xs text-slate-900 outline-none transition focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          />
        </div>
      </div>

      {/* Status */}
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Status
        </label>
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-[#f7f9fc] p-1 dark:border-white/10 dark:bg-white/[0.04]">
          {[
            { label: "In Progress", val: false },
            { label: "Achieved", val: true },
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

      {tasks.length > 0 && <div><label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Tasks contributing to this goal</label><select multiple value={taskIds} onChange={(e) => setTaskIds(Array.from(e.target.selectedOptions, (option) => option.value))} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#151a24]"><option disabled value="">Select tasks (Ctrl/Cmd for multiple)</option>{tasks.map((task) => <option key={task._id} value={task._id}>{task.title}</option>)}</select></div>}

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
          Milestones & Notes
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Break down what success looks like..."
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
          disabled={loading}
          className="w-2/3 rounded-full bg-[#101c32] py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          {loading ? "Adding..." : "Add Goal"}
        </button>
      </div>
    </form>
  );
}

export default AddMGTab;