import React, { useState } from "react";
import CalendarService from "@/Services/calendar.service";

const EVENT_COLORS = [
  { label: "Royal Blue", hex: "#2563eb" },
  { label: "Sky", hex: "#0ea5e9" },
  { label: "Emerald", hex: "#10b981" },
  { label: "Amber", hex: "#f59e0b" },
  { label: "Rose", hex: "#f43f5e" },
  { label: "Violet", hex: "#8b5cf6" },
];

function toDateTimeLocalValue(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const h = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d}T${h}:${min}`;
}

function getDefaultStart() {
  return toDateTimeLocalValue(new Date());
}

function getDefaultEnd() {
  const end = new Date();
  end.setHours(end.getHours() + 1);
  return toDateTimeLocalValue(end);
}

function AddEventForm({ accessToken, onEventCreated }) {
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState(getDefaultStart);
  const [endDate, setEndDate] = useState(getDefaultEnd);
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#2563eb");

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const handleResetForm = () => {
    setTitle("");
    setDescription("");
    setStartDate(getDefaultStart());
    setEndDate(getDefaultEnd());
    setColor("#2563eb");
    setNotice(null);
  };

  const addEvent = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setNotice({ type: "error", text: "Please enter an event title." });
      return;
    }

    const startObj = new Date(startDate);
    const endObj = new Date(endDate || startDate);

    if (endObj < startObj) {
      setNotice({
        type: "error",
        text: "End time cannot be earlier than start time.",
      });
      return;
    }

    try {
      setLoading(true);
      setNotice(null);

      const eventData = {
        title: title.trim(),
        description: description.trim(),
        startDate: startObj.toISOString(),
        endDate: endObj.toISOString(),
        color,
      };

      await CalendarService.saveEvent(eventData, accessToken);
      handleResetForm();
      setNotice({ type: "success", text: "Event added to calendar." });
      setTimeout(() => setNotice(null), 3000);
      onEventCreated?.();
    } catch (error) {
      console.error("Error adding event:", error);
      setNotice({
        type: "error",
        text: "Failed to add event. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-sm dark:border-white/10 dark:bg-[#151a24] dark:text-slate-100">
      <div>
        {/* Card Header */}
        <div className="mb-4 border-b border-slate-100 pb-3.5 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">
            Quick Add Event
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Schedule a new block or reminder
          </p>
        </div>

        {/* Form */}
        <form onSubmit={addEvent} className="space-y-4">
          <div>
            <label
              htmlFor="sidebar-event-title"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Title
            </label>
            <input
              type="text"
              id="sidebar-event-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Sprint planning, client call..."
              className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </div>

          {/* Color Tag Swatches */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Color tag
            </span>
            <div className="flex items-center gap-1.5">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  onClick={() => setColor(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`h-4 w-4 rounded-full transition ${
                    color === c.hex
                      ? "scale-110 ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-[#151a24]"
                      : "opacity-75 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="sidebar-start-date"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Starts
            </label>
            <input
              type="datetime-local"
              id="sidebar-start-date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="sidebar-end-date"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Ends
            </label>
            <input
              type="datetime-local"
              id="sidebar-end-date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="sidebar-description"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Description
            </label>
            <textarea
              id="sidebar-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Agenda, notes, or meeting link..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-[#f7f9fc] p-3 text-xs text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </div>

          {notice && (
            <p
              className={`text-xs font-semibold ${
                notice.type === "error"
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {notice.text}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#101c32] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {loading ? "Adding event..." : "Add event"}
            </button>

            <button
              type="button"
              onClick={handleResetForm}
              className="w-full rounded-full px-4 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              Clear form
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddEventForm;