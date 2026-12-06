import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import TodoService from "@/Services/todo.service";
import { useSelector } from "react-redux";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function CalendarComponent() {
  const [apiEvents, setApiEvents] = useState([]);
  const accessToken = useSelector((state) => state.auth.accessToken);
  const [loading, setLoading] = useState(true);

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [view, setView] = useState("month"); // 'month' | 'week' | 'day' | 'agenda'
  const [selectedEvent, setSelectedEvent] = useState(null);

  const today = useMemo(() => new Date(), []);

  useEffect(() => {
    let isMounted = true;

    const fetchEvents = async () => {
      setLoading(true);
      try {
        const list = await TodoService.getAgenda(undefined, undefined, accessToken);
        if (isMounted) {
          setApiEvents(
            list.map((event) => ({
              id: event._id || event.id,
              type: event.type || "event",
              title: event.title || event.content,
              start: new Date(event.startDate || event.scheduledStart || event.dueDate),
              end: new Date(event.endDate || event.scheduledEnd || event.startDate || event.dueDate),
              color: event.type === "task" ? (event.status ? "#16a34a" : "#7c3aed") : (event.color || "#2563eb"),
              location: event.location || "",
              description: event.description || "",
              allDay: Boolean(event.allDay || (event.type === "task" && !event.scheduledStart)),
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

  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + idx);
      return d;
    });
  }, [currentDate]);

  const eventsByDay = useMemo(() => {
    const map = {};
    for (const ev of apiEvents) {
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
  }, [apiEvents]);

  const handleNavigate = (action) => {
    if (action === "TODAY") {
      setCurrentDate(new Date());
      return;
    }
    const delta = action === "NEXT" ? 1 : -1;
    const next = new Date(currentDate);
    if (view === "day") {
      next.setDate(next.getDate() + delta);
    } else if (view === "week") {
      next.setDate(next.getDate() + delta * 7);
    } else {
      next.setMonth(next.getMonth() + delta);
    }
    setCurrentDate(next);
  };

  const label = useMemo(() => {
    if (view === "day") {
      return currentDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    }
    if (view === "week") {
      return `${weekDays[0].toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })} – ${weekDays[6].toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })}`;
    }
    return currentDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [view, currentDate, weekDays]);

  const sortedEvents = useMemo(
    () => [...apiEvents].sort((a, b) => a.start - b.start),
    [apiEvents]
  );

  const selectedDayKey = toDateKey(currentDate);
  const selectedDayEvents = eventsByDay[selectedDayKey] || [];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-sm dark:border-white/10 dark:bg-[#151a24] dark:text-slate-100">
      {/* Custom Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200/80 px-4 py-3 dark:border-white/10">
        {/* Navigation Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleNavigate("PREV")}
            aria-label="Previous"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300"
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
            onClick={() => handleNavigate("TODAY")}
            className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-200"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => handleNavigate("NEXT")}
            aria-label="Next"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300"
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

          <h3 className="ml-1.5 text-sm font-semibold text-slate-950 dark:text-white sm:text-base">
            {label}
          </h3>
        </div>

        {/* View Switcher + Open Full Calendar Link */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full border border-slate-200/90 bg-[#f7f9fc] p-0.5 text-[11px] font-semibold dark:border-white/10 dark:bg-white/[0.04]">
            {["month", "week", "day", "agenda"].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded-full px-2.5 py-1 capitalize transition ${
                  view === v
                    ? "bg-[#101c32] text-white dark:bg-blue-600"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <Link
            to="/dashboard/calendar"
            title="Open full calendar"
            className="hidden rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-blue-600 transition hover:border-blue-600 dark:border-white/10 dark:text-blue-400 sm:inline-block"
          >
            Manage
          </Link>
        </div>
      </div>

      {/* MONTH VIEW */}
      {view === "month" && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-200/70 bg-[#f7f9fc]/70 dark:border-white/10 dark:bg-white/[0.02]">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid flex-1 grid-cols-7 grid-rows-6 divide-x divide-y divide-slate-200/60 dark:divide-white/[0.06]">
            {monthDays.map((dayObj) => {
              const key = toDateKey(dayObj);
              const inMonth = dayObj.getMonth() === currentDate.getMonth();
              const isWeekend = dayObj.getDay() === 0 || dayObj.getDay() === 6;
              const isTodayDate = isSameDay(dayObj, today);
              const dayEvents = eventsByDay[key] || [];

              return (
                <div
                  key={key}
                  onClick={() => {
                    setCurrentDate(dayObj);
                    if (dayEvents.length === 1) {
                      setSelectedEvent(dayEvents[0]);
                    } else if (dayEvents.length > 1) {
                      setView("day");
                    }
                  }}
                  className={`flex min-h-[56px] cursor-pointer flex-col p-1.5 transition hover:bg-blue-50/40 dark:hover:bg-blue-500/[0.05] ${
                    !inMonth
                      ? "bg-slate-50/70 text-slate-400 dark:bg-white/[0.01] dark:text-slate-600"
                      : isWeekend
                      ? "bg-[#f7f9fc]/60 dark:bg-white/[0.02]"
                      : ""
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                      isTodayDate
                        ? "bg-blue-600 text-white"
                        : inMonth
                        ? isWeekend
                          ? "text-slate-400 dark:text-slate-400"
                          : "text-slate-700 dark:text-slate-200"
                        : "text-slate-400 dark:text-slate-600"
                    }`}
                  >
                    {dayObj.getDate()}
                  </span>

                  <div className="mt-1 space-y-0.5 overflow-hidden">
                    {dayEvents.slice(0, 2).map((ev, idx) => (
                      <button
                        key={ev.id || `${key}-${idx}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(ev);
                        }}
                        style={{ backgroundColor: ev.color || "#2563eb" }}
                        className="block w-full truncate rounded px-1.5 py-0.5 text-left text-[10px] font-semibold text-white shadow-2xs transition hover:opacity-90"
                      >
                        {ev.title}
                      </button>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="block px-1 text-[9px] font-semibold text-blue-600 dark:text-blue-400">
                        +{dayEvents.length - 2} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEK VIEW */}
      {view === "week" && (
        <div className="grid flex-1 grid-cols-1 divide-y divide-slate-200/70 overflow-y-auto dark:divide-white/10 sm:grid-cols-7 sm:divide-x sm:divide-y-0">
          {weekDays.map((dayObj) => {
            const key = toDateKey(dayObj);
            const isTodayDate = isSameDay(dayObj, today);
            const dayEvents = eventsByDay[key] || [];
            return (
              <div key={key} className="p-2.5">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-1.5 dark:border-white/10 sm:flex-col sm:items-start">
                  <span className="text-[10px] font-semibold uppercase text-slate-400">
                    {WEEKDAYS[dayObj.getDay()]}
                  </span>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      isTodayDate
                        ? "bg-blue-600 text-white"
                        : "text-slate-800 dark:text-slate-100"
                    }`}
                  >
                    {dayObj.getDate()}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {dayEvents.map((ev, idx) => (
                    <button
                      key={ev.id || idx}
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      style={{ backgroundColor: ev.color || "#2563eb" }}
                      className="block w-full rounded-lg p-2 text-left text-[11px] font-semibold text-white shadow-2xs transition hover:opacity-90"
                    >
                      <p className="truncate">{ev.title}</p>
                      {!ev.allDay && (
                        <p className="mt-0.5 text-[10px] opacity-80">
                          {ev.start.toLocaleTimeString([], {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DAY VIEW */}
      {view === "day" && (
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {selectedDayEvents.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                No events scheduled for this day
              </p>
              <Link
                to="/dashboard/calendar"
                className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
              >
                + Add an event
              </Link>
            </div>
          ) : (
            selectedDayEvents.map((ev, idx) => (
              <button
                key={ev.id || idx}
                type="button"
                onClick={() => setSelectedEvent(ev)}
                style={{ borderLeftColor: ev.color || "#2563eb" }}
                className="flex w-full items-center justify-between rounded-xl border border-l-4 border-slate-200/80 bg-[#f7f9fc] p-3 text-left transition hover:border-blue-600 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {ev.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {ev.allDay
                      ? "All day"
                      : `${ev.start.toLocaleTimeString([], {
                          hour: "numeric",
                          minute: "2-digit",
                        })} – ${ev.end.toLocaleTimeString([], {
                          hour: "numeric",
                          minute: "2-digit",
                        })}`}
                  </p>
                </div>
                <span className="text-xs font-semibold text-blue-600">View</span>
              </button>
            ))
          )}
        </div>
      )}

      {/* AGENDA VIEW */}
      {view === "agenda" && (
        <div className="flex-1 divide-y divide-slate-200/70 overflow-y-auto px-4 py-2 dark:divide-white/10">
          {loading ? (
            <p className="py-8 text-center text-xs text-slate-400">
              Loading events...
            </p>
          ) : sortedEvents.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No events found.
            </p>
          ) : (
            sortedEvents.map((ev, idx) => (
              <button
                key={ev.id || idx}
                type="button"
                onClick={() => setSelectedEvent(ev)}
                className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition hover:bg-slate-50/70 dark:hover:bg-white/[0.03]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: ev.color || "#2563eb" }}
                  />
                  <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                    {ev.title}
                  </span>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {ev.start.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {/* Inline Event Detail Popover */}
      {selectedEvent && (
        <div
          onClick={() => setSelectedEvent(null)}
          className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-2xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#151a24]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: selectedEvent.color || "#2563eb" }}
                />
                <h4 className="text-sm font-semibold text-slate-950 dark:text-white">
                  {selectedEvent.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="flex h-6 w-6 items-center justify-center rounded-full text-xs text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              {selectedEvent.start.toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
              {!selectedEvent.allDay &&
                ` · ${selectedEvent.start.toLocaleTimeString([], {
                  hour: "numeric",
                  minute: "2-digit",
                })}`}
            </p>

            {selectedEvent.location && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Location: {selectedEvent.location}
              </p>
            )}

            {selectedEvent.description && (
              <p className="mt-2.5 rounded-xl bg-[#f7f9fc] p-2.5 text-xs text-slate-700 dark:bg-white/[0.04] dark:text-slate-200">
                {selectedEvent.description}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <Link
                to="/dashboard/calendar"
                className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-200"
              >
                Open Calendar
              </Link>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="rounded-full bg-[#101c32] px-4 py-1.5 text-xs font-semibold text-white dark:bg-blue-600"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CalendarComponent;