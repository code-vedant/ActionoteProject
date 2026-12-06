import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import DiaryService from "@/Services/diary.service";

// Format any Date object to YYYY-MM-DD in local/IST timezone
function toDateKey(dateObj) {
  const options = {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  };
  const parts = dateObj.toLocaleDateString("en-IN", options).split("/");
  if (parts.length === 3) {
    const [day, month, year] = parts;
    return `${year}-${month}-${day}`;
  }
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(dateObj, delta) {
  const next = new Date(dateObj);
  next.setDate(next.getDate() + delta);
  return next;
}

function getDayOfYear(dateObj) {
  const start = new Date(dateObj.getFullYear(), 0, 0);
  const diff = dateObj - start;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

const DiaryHome = () => {
  const accessToken = useSelector((state) => state.auth.accessToken);

  const todayKey = useMemo(() => toDateKey(new Date()), []);
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [flipDirection, setFlipDirection] = useState("none"); // 'prev' | 'next' | 'none'
  const [flipTick, setFlipTick] = useState(0);

  // Dictionary of all saved entries keyed by YYYY-MM-DD
  const [entriesByDate, setEntriesByDate] = useState({});
  const [draftText, setDraftText] = useState("");
  const [flipMode, setFlipMode] = useState("calendar"); // 'calendar' | 'written'

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);

  const selectedDate = useMemo(() => parseDateKey(selectedKey), [selectedKey]);
  const isToday = selectedKey === todayKey;
  const savedEntryForDay = entriesByDate[selectedKey] || "";
  const isDirty = draftText !== savedEntryForDay;

  useEffect(() => {
    document.title = "Diary | Personal Journal | Actionote";
  }, []);

  const showNotice = (type, text) => {
    setStatusNotice({ type, text });
    setTimeout(() => setStatusNotice(null), 3000);
  };

  // Load all entries once and index by YYYY-MM-DD
  useEffect(() => {
    if (!accessToken) return;
    let isMounted = true;

    const loadAllEntries = async () => {
      setLoading(true);
      try {
        const [allRes, todayRes] = await Promise.allSettled([
          DiaryService.getDiaries(accessToken),
          DiaryService.getTodayDiary(accessToken),
        ]);

        if (!isMounted) return;

        const map = {};
        if (allRes.status === "fulfilled" && Array.isArray(allRes.value?.data)) {
          for (const item of allRes.value.data) {
            if (!item?.date) continue;
            const key = item.date.includes("T")
              ? toDateKey(new Date(item.date))
              : item.date.slice(0, 10);
            map[key] = item.entry || "";
          }
        }

        if (
          todayRes.status === "fulfilled" &&
          todayRes.value?.data?.entry !== undefined
        ) {
          map[todayKey] = todayRes.value.data.entry || "";
        }

        setEntriesByDate(map);
        setDraftText(map[todayKey] || "");
      } catch (error) {
        console.error("Error loading diary:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAllEntries();
    return () => {
      isMounted = false;
    };
  }, [accessToken, todayKey]);

  // Sorted list of dates that actually have written text
  const writtenKeys = useMemo(
    () =>
      Object.keys(entriesByDate)
        .filter((k) => entriesByDate[k]?.trim().length > 0)
        .sort(),
    [entriesByDate]
  );

  // Navigate to a specific date key with page-turn animation
  const goToDateKey = useCallback(
    (targetKey) => {
      if (!targetKey || targetKey > todayKey || targetKey === selectedKey) return;
      setFlipDirection(targetKey < selectedKey ? "prev" : "next");
      setFlipTick((t) => t + 1);
      setSelectedKey(targetKey);
      setDraftText(entriesByDate[targetKey] || "");
      setStatusNotice(null);
    },
    [selectedKey, todayKey, entriesByDate]
  );

  // Flip Left (Earlier page)
  const handleFlipPrev = useCallback(() => {
    if (flipMode === "written") {
      const earlier = writtenKeys.filter((k) => k < selectedKey);
      if (earlier.length > 0) {
        goToDateKey(earlier[earlier.length - 1]);
      }
      return;
    }
    const prevKey = toDateKey(addDays(selectedDate, -1));
    goToDateKey(prevKey);
  }, [flipMode, writtenKeys, selectedKey, selectedDate, goToDateKey]);

  // Flip Right (Newer page, capped at Today)
  const handleFlipNext = useCallback(() => {
    if (isToday) return;
    if (flipMode === "written") {
      const later = writtenKeys.filter((k) => k > selectedKey);
      if (later.length > 0) {
        goToDateKey(later[0]);
      } else {
        goToDateKey(todayKey);
      }
      return;
    }
    const nextKey = toDateKey(addDays(selectedDate, 1));
    goToDateKey(nextKey > todayKey ? todayKey : nextKey);
  }, [isToday, flipMode, writtenKeys, selectedKey, selectedDate, todayKey, goToDateKey]);

  // Keyboard Page Flipping (Alt + ArrowLeft / ArrowRight, or Arrow keys when outside textarea)
  useEffect(() => {
    const onKeyDown = (e) => {
      const inTextarea = e.target.tagName === "TEXTAREA";
      if (inTextarea && !e.altKey) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleFlipPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleFlipNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleFlipPrev, handleFlipNext]);

  const handleSave = async (e) => {
    e?.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed) {
      showNotice("error", "Write something before saving this page.");
      return;
    }

    setSaving(true);
    try {
      await DiaryService.saveDiary(
        { date: selectedKey, entry: draftText },
        accessToken
      );
      setEntriesByDate((prev) => ({ ...prev, [selectedKey]: draftText }));
      showNotice("success", "Page saved.");
    } catch (error) {
      console.error("Error saving diary entry:", error);
      showNotice("error", error?.message || "Could not save page.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await DiaryService.deleteDiary(selectedKey, accessToken);
      setEntriesByDate((prev) => {
        const copy = { ...prev };
        delete copy[selectedKey];
        return copy;
      });
      setDraftText("");
      showNotice("success", "Page cleared from journal.");
    } catch (error) {
      console.error("Error deleting diary entry:", error);
      showNotice("error", error?.message || "Could not delete entry.");
    } finally {
      setSaving(false);
    }
  };

  const wordCount = useMemo(() => {
    const t = draftText.trim();
    return t ? t.split(/\s+/).length : 0;
  }, [draftText]);

  const formattedWeekday = selectedDate.toLocaleDateString("en-US", {
    weekday: "long",
  });
  const formattedFullDate = selectedDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const canFlipPrev =
    flipMode === "calendar"
      ? true
      : writtenKeys.some((k) => k < selectedKey);

  return (
    <section className="min-h-[calc(100vh-4rem)] w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-4xl flex-col gap-5">
        {/* Top Journal Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="h-0.5 w-3 bg-blue-600" /> Personal Journal
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Daily{" "}
              <span className="font-medium italic text-blue-600">diary</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Flip Mode Switch: Every Day vs Written Entries Only */}
            <div className="flex items-center rounded-full border border-slate-200/90 bg-white p-1 text-xs font-semibold dark:border-white/10 dark:bg-[#151a24]">
              <button
                type="button"
                onClick={() => setFlipMode("calendar")}
                className={`rounded-full px-3 py-1 transition ${
                  flipMode === "calendar"
                    ? "bg-[#101c32] text-white dark:bg-blue-600"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                }`}
              >
                All Days
              </button>
              <button
                type="button"
                onClick={() => setFlipMode("written")}
                className={`rounded-full px-3 py-1 transition ${
                  flipMode === "written"
                    ? "bg-[#101c32] text-white dark:bg-blue-600"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                }`}
              >
                Written ({writtenKeys.length})
              </button>
            </div>

            {!isToday && (
              <button
                type="button"
                onClick={() => goToDateKey(todayKey)}
                className="rounded-full bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white dark:bg-blue-500/10 dark:text-blue-400"
              >
                Jump to Today
              </button>
            )}
          </div>
        </div>

        {/* Physical Book Page Container with Left/Right Flip Triggers */}
        <div className="relative flex items-stretch gap-2 sm:gap-4">
          {/* Flip Left Button (Previous Day) */}
          <button
            type="button"
            onClick={handleFlipPrev}
            disabled={!canFlipPrev || loading}
            title="Previous page (Left Arrow)"
            aria-label="Previous diary page"
            className="flex w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200/90 bg-white text-slate-600 shadow-xs transition hover:-translate-x-0.5 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-35 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-300 sm:w-12"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
              <path
                d="M12.5 4.5 7 10l5.5 5.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Diary Sheet */}
          <form
            key={flipTick}
            onSubmit={handleSave}
            className={`relative flex min-h-[66vh] flex-1 flex-col justify-between overflow-hidden rounded-r-3xl rounded-l-xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5 dark:border-white/10 dark:bg-[#151a24] ${
              flipDirection === "prev"
                ? "animate-[pageFlipPrev_240ms_ease-out]"
                : flipDirection === "next"
                ? "animate-[pageFlipNext_240ms_ease-out]"
                : ""
            }`}
          >
            {/* Subtle Left Book Spine Shading */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-slate-900/[0.06] to-transparent dark:from-black/40"
            />

            {/* Page Header: Weekday, Date Picker & Day Number */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-6 py-4 pl-8 dark:border-white/10 sm:px-8">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {formattedWeekday}
                  </span>
                  {isToday && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                      Today
                    </span>
                  )}
                  {isDirty && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                      Unsaved changes
                    </span>
                  )}
                </div>
                <h2 className="mt-0.5 text-lg font-semibold text-slate-950 dark:text-white sm:text-xl">
                  {formattedFullDate}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                  Day {getDayOfYear(selectedDate)}
                </span>
                <input
                  type="date"
                  value={selectedKey}
                  max={todayKey}
                  onChange={(e) => goToDateKey(e.target.value)}
                  aria-label="Jump to date"
                  className="rounded-full border border-slate-200 bg-[#f7f9fc] px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                />
              </div>
            </div>

            {/* Ruled Writing Area */}
            <div className="relative flex-1 px-6 py-5 pl-8 sm:px-8">
              {loading ? (
                <div className="space-y-3 py-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-white/10" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-white/10" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100 dark:bg-white/10" />
                </div>
              ) : (
                <textarea
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder={
                    isToday
                      ? "Write about today's moments, thoughts, and wins..."
                      : `No entry was written on ${formattedFullDate}. Start writing to backfill this page...`
                  }
                  className="diary-ruled h-full min-h-[44vh] w-full resize-none bg-transparent text-sm leading-8 text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100 sm:text-[15px]"
                />
              )}
            </div>

            {/* Page Footer: Word Count & Save/Clear/Delete Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-[#f7f9fc]/70 px-6 py-3.5 pl-8 dark:border-white/10 dark:bg-white/[0.02] sm:px-8">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>
                  {wordCount} {wordCount === 1 ? "word" : "words"}
                </span>
                {statusNotice && (
                  <span
                    className={`font-semibold ${
                      statusNotice.type === "error"
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    · {statusNotice.text}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {draftText && (
                  <button
                    type="button"
                    onClick={() => setDraftText("")}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10"
                  >
                    Clear
                  </button>
                )}

                {savedEntryForDay && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    className="rounded-full border border-rose-200 bg-rose-50/70 px-3.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400"
                  >
                    Delete
                  </button>
                )}

                <button
                  type="submit"
                  disabled={saving || !draftText.trim()}
                  className="rounded-full bg-[#101c32] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {saving ? "Saving..." : savedEntryForDay ? "Update page" : "Save page"}
                </button>
              </div>
            </div>
          </form>

          {/* Flip Right Button (Next Day) */}
          <button
            type="button"
            onClick={handleFlipNext}
            disabled={isToday || loading}
            title={
              isToday
                ? "You are on today's page"
                : "Next page (Right Arrow)"
            }
            aria-label="Next diary page"
            className="flex w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200/90 bg-white text-slate-600 shadow-xs transition hover:translate-x-0.5 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-35 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-300 sm:w-12"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
              <path
                d="M7.5 4.5 13 10l-5.5 5.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {/* Bottom Ribbon: Recent Bookmarked Pages */}
        {writtenKeys.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Bookmarks:
            </span>
            {[...writtenKeys]
              .reverse()
              .slice(0, 12)
              .map((key) => {
                const active = key === selectedKey;
                const d = parseDateKey(key);
                const label =
                  key === todayKey
                    ? "Today"
                    : d.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      });
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => goToDateKey(key)}
                    className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "border-[#101c32] bg-[#101c32] text-white dark:border-blue-600 dark:bg-blue-600"
                        : "border-slate-200/90 bg-white text-slate-600 hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
          </div>
        )}
      </div>

      {/* Ruled Lines & Subtle Page-Flip Keyframes */}
      <style>{`
        .diary-ruled {
          background-image: repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 31px,
            rgba(148, 163, 184, 0.16) 32px
          );
          background-attachment: local;
        }
        @keyframes pageFlipPrev {
          0% { opacity: 0.45; transform: translateX(-18px) rotateY(4deg); }
          100% { opacity: 1; transform: translateX(0) rotateY(0deg); }
        }
        @keyframes pageFlipNext {
          0% { opacity: 0.45; transform: translateX(18px) rotateY(-4deg); }
          100% { opacity: 1; transform: translateX(0) rotateY(0deg); }
        }
      `}</style>
    </section>
  );
};

export default DiaryHome;