import React, { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import CalendarService from "../../Services/calendar.service";

const EVENT_COLORS = [
  { label: "Royal Blue", hex: "#2563eb" },
  { label: "Sky", hex: "#0ea5e9" },
  { label: "Emerald", hex: "#10b981" },
  { label: "Amber", hex: "#f59e0b" },
  { label: "Rose", hex: "#f43f5e" },
  { label: "Violet", hex: "#8b5cf6" },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toDateTimeLocalValue(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const h = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d}T${h}:${min}`;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const DEFAULT_FORM = (baseDate = new Date()) => {
  const start = new Date(baseDate);
  start.setHours(9, 0, 0, 0);
  const end = new Date(baseDate);
  end.setHours(10, 0, 0, 0);
  return {
    title: "",
    startDate: toDateTimeLocalValue(start),
    endDate: toDateTimeLocalValue(end),
    description: "",
    location: "",
    allDay: false,
    color: "#2563eb",
    recurrence: "none",
    reminder: 30,
    status: "confirmed",
  };
};

const CalendarPage = () => {
  const accessToken = useSelector((state) => state.auth.accessToken);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [viewMode, setViewMode] = useState("month"); // 'month' | 'week' | 'agenda'

  // Modals & Form State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState(() => DEFAULT_FORM());
  const [formError, setFormError] = useState(null);

  const today = useMemo(() => new Date(), []);

  useEffect(() => {
    document.title = "Event Calendar | Actionote";
  }, []);

  // Fetch Calendar Events
  useEffect(() => {
    if (!accessToken) return;
    let isMounted = true;

    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await CalendarService.getEvents(accessToken);
        const list = Array.isArray(res) ? res : res?.data || [];
        if (isMounted) {
          setEvents(
            list.map((ev) => ({
              ...ev,
              start: new Date(ev.startDate),
              end: new Date(ev.endDate || ev.startDate),
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchEvents();
    return () => {
      isMounted = false;
    };
  }, [accessToken]);

  // Build 42-cell (6x7) Month Grid
  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + idx);
      return d;
    });
  }, [currentDate]);

  // Build 7-day Week Strip around currentDate
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + idx);
      return d;
    });
  }, [currentDate]);

  // Group events by YYYY-MM-DD (spanning multi-day events cleanly)
  const eventsByDay = useMemo(() => {
    const map = {};
    for (const ev of events) {
      if (!ev.start || isNaN(ev.start.getTime())) continue;
      const cursor = new Date(
        ev.start.getFullYear(),
        ev.start.getMonth(),
        ev.start.getDate()
      );
      const endDay =
        ev.end && !isNaN(ev.end.getTime())
          ? new Date(ev.end.getFullYear(), ev.end.getMonth(), ev.end.getDate())
          : cursor;

      let guard = 0;
      while (cursor <= endDay && guard < 60) {
        const key = toDateKey(cursor);
        if (!map[key]) map[key] = [];
        map[key].push(ev);
        cursor.setDate(cursor.getDate() + 1);
        guard++;
      }
    }
    return map;
  }, [events]);

  // Upcoming sorted events for Agenda & Sidebar
  const upcomingEvents = useMemo(() => {
    const startOfToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
    return [...events]
      .filter((ev) => ev.end >= startOfToday)
      .sort((a, b) => a.start - b.start);
  }, [events, today]);

  const handleNavigatePeriod = (delta) => {
    const next = new Date(currentDate);
    if (viewMode === "week") {
      next.setDate(next.getDate() + delta * 7);
    } else {
      next.setMonth(next.getMonth() + delta);
    }
    setCurrentDate(next);
  };

  const openNewEventModal = (slotDate = new Date()) => {
    setFormError(null);
    setFormData(DEFAULT_FORM(slotDate));
    setShowCreateModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormError("Please enter an event title.");
      return;
    }

    const startObj = new Date(formData.startDate);
    const endObj = new Date(formData.endDate || formData.startDate);

    if (endObj < startObj) {
      setFormError("End time cannot be earlier than start time.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        startDate: startObj.toISOString(),
        endDate: endObj.toISOString(),
      };
      const res = await CalendarService.saveEvent(payload, accessToken);
      const saved = res?.data || res || payload;
      const newEvent = {
        ...saved,
        start: new Date(saved.startDate || payload.startDate),
        end: new Date(saved.endDate || payload.endDate),
      };
      setEvents((prev) => [...prev, newEvent]);
      setShowCreateModal(false);
    } catch (error) {
      console.error("Error saving event:", error);
      setFormError("Failed to save event. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const headerLabel =
    viewMode === "week"
      ? `${weekDays[0].toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })} – ${weekDays[6].toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}`
      : currentDate.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        });

  return (
    <section className="min-h-[calc(100vh-4rem)] w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page Header & Primary CTA */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="h-0.5 w-3 bg-blue-600" /> Schedule &amp; Milestones
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Event{" "}
              <span className="font-medium italic text-blue-600">calendar</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => openNewEventModal(new Date())}
            className="group inline-flex w-fit items-center rounded-full bg-[#101c32] p-1 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <span className="pl-4 pr-2.5 text-xs font-semibold">New event</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#101c32] transition group-hover:rotate-90">
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
                <path
                  d="M10 4.5v11M4.5 10h11"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </button>
        </div>

        {/* Main Calendar Layout: Grid + Upcoming Sidebar */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Calendar Surface */}
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm dark:border-white/10 dark:bg-[#151a24] xl:col-span-9">
            {/* Toolbar: Month/Week Switcher & Period Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/10">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavigatePeriod(-1)}
                  aria-label="Previous"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300"
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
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
                  onClick={() => setCurrentDate(new Date())}
                  className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-200"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigatePeriod(1)}
                  aria-label="Next"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300"
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
                    <path
                      d="m7.5 5 5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <h2 className="ml-2 text-base font-semibold text-slate-950 dark:text-white sm:text-lg">
                  {headerLabel}
                </h2>
              </div>

              {/* View Mode Pills */}
              <div className="flex items-center rounded-full border border-slate-200/90 bg-[#f7f9fc] p-1 text-xs font-semibold dark:border-white/10 dark:bg-white/[0.04]">
                {["month", "week", "agenda"].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={`rounded-full px-3 py-1 capitalize transition ${
                      viewMode === mode
                        ? "bg-[#101c32] text-white dark:bg-blue-600"
                        : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* MONTH VIEW */}
            {viewMode === "month" && (
              <div>
                <div className="grid grid-cols-7 border-b border-slate-200/80 bg-[#f7f9fc]/70 dark:border-white/10 dark:bg-white/[0.02]">
                  {WEEKDAYS.map((day) => (
                    <div
                      key={day}
                      className="py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 divide-x divide-y divide-slate-200/70 dark:divide-white/[0.07]">
                  {monthDays.map((dayObj) => {
                    const key = toDateKey(dayObj);
                    const inMonth =
                      dayObj.getMonth() === currentDate.getMonth();
                    const isCurrentDay = isSameDay(dayObj, today);
                    const dayEvents = eventsByDay[key] || [];

                    return (
                      <div
                        key={key}
                        onClick={() => openNewEventModal(dayObj)}
                        className={`group min-h-[104px] cursor-pointer p-2 transition hover:bg-blue-50/40 dark:hover:bg-blue-500/[0.05] sm:min-h-[118px] ${
                          !inMonth
                            ? "bg-slate-50/60 text-slate-400 dark:bg-white/[0.015] dark:text-slate-600"
                            : ""
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                              isCurrentDay
                                ? "bg-blue-600 text-white"
                                : inMonth
                                ? "text-slate-700 dark:text-slate-200"
                                : "text-slate-400 dark:text-slate-600"
                            }`}
                          >
                            {dayObj.getDate()}
                          </span>

                          <span className="text-[10px] font-semibold text-blue-600 opacity-0 transition group-hover:opacity-100">
                            + Add
                          </span>
                        </div>

                        <div className="mt-1.5 space-y-1">
                          {dayEvents.slice(0, 3).map((ev, idx) => (
                            <button
                              key={ev._id || `${key}-${idx}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEvent(ev);
                              }}
                              style={{
                                backgroundColor: `${ev.color || "#2563eb"}18`,
                                borderLeftColor: ev.color || "#2563eb",
                              }}
                              className="block w-full truncate rounded-md border-l-[3px] px-1.5 py-0.5 text-left text-[11px] font-semibold text-slate-800 transition hover:opacity-80 dark:text-slate-100"
                            >
                              {!ev.allDay && (
                                <span className="mr-1 font-normal opacity-75">
                                  {ev.start.toLocaleTimeString([], {
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })}
                                </span>
                              )}
                              {ev.title}
                            </button>
                          ))}
                          {dayEvents.length > 3 && (
                            <p className="px-1 text-[10px] font-semibold text-slate-400">
                              +{dayEvents.length - 3} more
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* WEEK VIEW */}
            {viewMode === "week" && (
              <div className="grid grid-cols-1 divide-y divide-slate-200/70 dark:divide-white/10 md:grid-cols-7 md:divide-x md:divide-y-0">
                {weekDays.map((dayObj) => {
                  const key = toDateKey(dayObj);
                  const isCurrentDay = isSameDay(dayObj, today);
                  const dayEvents = eventsByDay[key] || [];
                  return (
                    <div
                      key={key}
                      onClick={() => openNewEventModal(dayObj)}
                      className="min-h-[380px] cursor-pointer p-3 transition hover:bg-blue-50/30 dark:hover:bg-blue-500/[0.04]"
                    >
                      <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-white/10 md:flex-col md:items-start md:gap-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          {WEEKDAYS[dayObj.getDay()]}
                        </span>
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                            isCurrentDay
                              ? "bg-blue-600 text-white"
                              : "text-slate-800 dark:text-slate-100"
                          }`}
                        >
                          {dayObj.getDate()}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {dayEvents.length === 0 ? (
                          <p className="text-[11px] text-slate-300 dark:text-slate-600">
                            No events
                          </p>
                        ) : (
                          dayEvents.map((ev, idx) => (
                            <button
                              key={ev._id || idx}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEvent(ev);
                              }}
                              style={{
                                borderLeftColor: ev.color || "#2563eb",
                                backgroundColor: `${ev.color || "#2563eb"}15`,
                              }}
                              className="block w-full rounded-xl border-l-4 p-2.5 text-left transition hover:scale-[1.01]"
                            >
                              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                                {ev.title}
                              </p>
                              <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                                {ev.allDay
                                  ? "All day"
                                  : ev.start.toLocaleTimeString([], {
                                      hour: "numeric",
                                      minute: "2-digit",
                                    })}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* AGENDA VIEW */}
            {viewMode === "agenda" && (
              <div className="divide-y divide-slate-200/70 p-5 dark:divide-white/10">
                {loading ? (
                  <p className="py-8 text-center text-xs text-slate-400">
                    Loading schedule...
                  </p>
                ) : upcomingEvents.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      No upcoming events scheduled
                    </p>
                    <button
                      type="button"
                      onClick={() => openNewEventModal(new Date())}
                      className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      + Create your first event
                    </button>
                  </div>
                ) : (
                  upcomingEvents.map((ev, idx) => (
                    <div
                      key={ev._id || idx}
                      onClick={() => setSelectedEvent(ev)}
                      className="flex cursor-pointer items-center justify-between gap-4 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-white/[0.03]"
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: ev.color || "#2563eb" }}
                        />
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {ev.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {ev.start.toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            })}
                            {!ev.allDay &&
                              ` · ${ev.start.toLocaleTimeString([], {
                                hour: "numeric",
                                minute: "2-digit",
                              })}`}
                            {ev.location ? ` · ${ev.location}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold capitalize text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        {ev.status || "confirmed"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar: Upcoming Agenda Highlights */}
          <aside className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#151a24] xl:col-span-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/10">
              <div>
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Upcoming
                </h2>
                <p className="text-[11px] text-slate-400">Next scheduled items</p>
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                {upcomingEvents.length}
              </span>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="my-8 rounded-2xl border border-dashed border-slate-200 p-5 text-center dark:border-white/10">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Clear schedule ahead
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Click any day on the calendar to add an event.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {upcomingEvents.slice(0, 6).map((ev, idx) => (
                  <button
                    key={ev._id || idx}
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    className="flex w-full items-start gap-3 rounded-2xl border border-slate-200/80 bg-[#f7f9fc] p-3 text-left transition hover:border-blue-600 dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <span
                      className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: ev.color || "#2563eb" }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {ev.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {ev.start.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                        {!ev.allDay &&
                          ` · ${ev.start.toLocaleTimeString([], {
                            hour: "numeric",
                            minute: "2-digit",
                          })}`}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Create Event Modal */}
      {showCreateModal && (
        <div
          onClick={() => setShowCreateModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#151a24]"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
                  Schedule event
                </h2>
                <p className="text-xs text-slate-400">
                  Add details, timing, and color tag
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSave}>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Event title
                </label>
                <input
                  type="text"
                  autoFocus
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="Product sync, sprint review, dentist..."
                  className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={formData.allDay}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, allDay: e.target.checked }))
                    }
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                  <span>All-day event</span>
                </label>

                {/* Color Tag Swatches */}
                <div className="flex items-center gap-1.5">
                  {EVENT_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      title={c.label}
                      onClick={() =>
                        setFormData((f) => ({ ...f, color: c.hex }))
                      }
                      style={{ backgroundColor: c.hex }}
                      className={`h-5 w-5 rounded-full transition ${
                        formData.color === c.hex
                          ? "scale-110 ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-[#151a24]"
                          : "opacity-75 hover:opacity-100"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Starts
                  </label>
                  <input
                    type={formData.allDay ? "date" : "datetime-local"}
                    value={
                      formData.allDay
                        ? formData.startDate.slice(0, 10)
                        : formData.startDate
                    }
                    onChange={(e) =>
                      setFormData((f) => ({
                        ...f,
                        startDate: formData.allDay
                          ? `${e.target.value}T00:00`
                          : e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Ends
                  </label>
                  <input
                    type={formData.allDay ? "date" : "datetime-local"}
                    value={
                      formData.allDay
                        ? formData.endDate.slice(0, 10)
                        : formData.endDate
                    }
                    onChange={(e) =>
                      setFormData((f) => ({
                        ...f,
                        endDate: formData.allDay
                          ? `${e.target.value}T23:59`
                          : e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Location (optional)
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, location: e.target.value }))
                    }
                    placeholder="Zoom, Room B, Cafe..."
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Repeat
                  </label>
                  <select
                    value={formData.recurrence}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, recurrence: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  >
                    <option value="none">Does not repeat</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="Agenda or links..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-[#f7f9fc] p-3 text-xs text-slate-900 outline-none focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                />
              </div>

              {formError && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-full px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#101c32] px-6 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {saving ? "Saving..." : "Save event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event Details Preview Modal */}
      {selectedEvent && (
        <div
          onClick={() => setSelectedEvent(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#151a24]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full"
                  style={{ backgroundColor: selectedEvent.color || "#2563eb" }}
                />
                <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
                  {selectedEvent.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p>
                <span className="font-semibold text-slate-400">When: </span>
                {selectedEvent.start.toLocaleString([], {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  hour: selectedEvent.allDay ? undefined : "numeric",
                  minute: selectedEvent.allDay ? undefined : "2-digit",
                })}
              </p>
              {selectedEvent.location && (
                <p>
                  <span className="font-semibold text-slate-400">Where: </span>
                  {selectedEvent.location}
                </p>
              )}
              {selectedEvent.description && (
                <p className="rounded-xl bg-[#f7f9fc] p-3 text-slate-700 dark:bg-white/[0.04] dark:text-slate-200">
                  {selectedEvent.description}
                </p>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="rounded-full bg-[#101c32] px-5 py-2 text-xs font-semibold text-white dark:bg-blue-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default CalendarPage;