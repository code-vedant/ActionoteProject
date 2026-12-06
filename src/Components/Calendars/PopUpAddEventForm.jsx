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

function PopUpAddEventForm({
  handleFormVisibility,
  accessToken,
  onEventCreated,
}) {
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState(() =>
    toDateTimeLocalValue(new Date())
  );
  const [endDate, setEndDate] = useState(() => {
    const end = new Date();
    end.setHours(end.getHours() + 1);
    return toDateTimeLocalValue(end);
  });
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#2563eb");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const addEvent = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter an event title.");
      return;
    }

    const startObj = new Date(startDate);
    const endObj = new Date(endDate || startDate);

    if (endObj < startObj) {
      setError("End time cannot be earlier than start time.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const eventData = {
        title: title.trim(),
        description: description.trim(),
        startDate: startObj.toISOString(),
        endDate: endObj.toISOString(),
        color,
      };
      await CalendarService.saveEvent(eventData, accessToken);
      onEventCreated?.();
      handleFormVisibility();
    } catch (err) {
      console.error("Error adding event:", err);
      setError("Failed to add event. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-[92vw] max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/10 dark:bg-[#151a24] dark:text-slate-100">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/10">
        <div>
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
            Add event
          </h2>
          <p className="text-xs text-slate-400">
            Schedule a new item on your calendar
          </p>
        </div>
        <button
          type="button"
          onClick={handleFormVisibility}
          aria-label="Close"
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
        >
          ✕
        </button>
      </div>

      {/* Form */}
      <form onSubmit={addEvent} className="space-y-4">
        <div>
          <label
            htmlFor="popup-event-title"
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            Title
          </label>
          <input
            type="text"
            id="popup-event-title"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Team sync, focus block..."
            className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          />
        </div>

        {/* Color Swatches */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Tag color
          </span>
          <div className="flex items-center gap-1.5">
            {EVENT_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.label}
                onClick={() => setColor(c.hex)}
                style={{ backgroundColor: c.hex }}
                className={`h-5 w-5 rounded-full transition ${
                  color === c.hex
                    ? "scale-110 ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-[#151a24]"
                    : "opacity-75 hover:opacity-100"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="popup-start-date"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Starts
            </label>
            <input
              type="datetime-local"
              id="popup-start-date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="popup-end-date"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Ends
            </label>
            <input
              type="datetime-local"
              id="popup-end-date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="popup-description"
            className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            Description
          </label>
          <textarea
            id="popup-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Notes, agenda, or meeting link..."
            className="w-full resize-none rounded-xl border border-slate-200 bg-[#f7f9fc] p-3 text-xs text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          />
        </div>

        {error && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-[#101c32] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {saving ? "Adding event..." : "Add event"}
          </button>
          <button
            type="button"
            onClick={handleFormVisibility}
            className="w-full rounded-full px-5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default PopUpAddEventForm;