import React, { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { PomodoService } from "@/Services/pomodoro.service";
import TodoService from "@/Services/todo.service";

const PRESETS = [
  { label: "Classic 25/5", focus: 25, shortBreak: 5, longBreak: 15, rounds: 4 },
  { label: "Deep 50/10", focus: 50, shortBreak: 10, longBreak: 20, rounds: 3 },
  { label: "Sprint 15/3", focus: 15, shortBreak: 3, longBreak: 10, rounds: 4 },
];

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.08, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.5);
    });
  } catch {
    // Ignore audio context restrictions if blocked
  }
}

const PomodoroTimer = () => {
  const accessToken = useSelector((state) => state.auth.accessToken);

  // Session Configuration
  const [projectName, setProjectName] = useState("");
  const [availableTasks, setAvailableTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [roundBreak, setRoundBreak] = useState(5);
  const [sessionBreak, setSessionBreak] = useState(15);
  const [rounds, setRounds] = useState(4);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Active Countdown State (stored in total seconds for drift-free ticking)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [phaseTotalSeconds, setPhaseTotalSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [currentRound, setCurrentRound] = useState(1);
  const [phase, setPhase] = useState("focus"); // 'focus' | 'shortBreak' | 'longBreak'

  // Persistence & History
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savedBanner, setSavedBanner] = useState(false);

  const completedSessionRef = useRef(false);

  useEffect(() => {
    let active = true;
    TodoService.getAgenda(undefined, undefined, accessToken)
      .then((items) => { if (active) setAvailableTasks(items.filter((item) => item.type === "task" && !item.status)); })
      .catch((error) => console.error("Unable to load tasks for focus session", error));
    return () => { active = false; };
  }, [accessToken]);

  // Sync page title with live countdown
  useEffect(() => {
    const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const secs = String(secondsLeft % 60).padStart(2, "0");
    document.title = isRunning
      ? `${mins}:${secs} · ${phase === "focus" ? "Focus" : "Break"} | Actionote`
      : "Pomodoro Focus | Actionote";
  }, [secondsLeft, isRunning, phase]);

  const saveSessionToBackend = useCallback(async () => {
    const title = projectName.trim() || "Focus Session";
    const sessionData = {
      title,
      description: "",
      duration: `${String(focusMinutes).padStart(2, "0")}:00`,
      shortBreak: roundBreak,
      longBreak: sessionBreak,
      cycles: rounds,
      taskId: selectedTaskId || undefined,
    };

    try {
      setIsLoading(true);
      setError(null);
      const res = await PomodoService.createPomodoSession(
        sessionData,
        accessToken
      );
      const savedItem = res?.data || res || sessionData;
      setHistory((prev) => [
        {
          ...savedItem,
          title: savedItem.title || title,
          duration: savedItem.duration || sessionData.duration,
          cycles: savedItem.cycles ?? rounds,
          completedAt: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...prev,
      ]);
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    } catch (err) {
      console.error("Error saving session:", err);
      setError("Could not save session to history. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [projectName, focusMinutes, roundBreak, sessionBreak, rounds, accessToken, selectedTaskId]);

  const resetTimerState = useCallback(
    (nextFocusMins = focusMinutes) => {
      setIsRunning(false);
      setPhase("focus");
      setCurrentRound(1);
      const total = Math.max(1, nextFocusMins) * 60;
      setSecondsLeft(total);
      setPhaseTotalSeconds(total);
    },
    [focusMinutes]
  );

  // Main countdown loop
  useEffect(() => {
    if (!isRunning) return;

    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Phase reached 0 -> transition phase or finish session
        playCompletionChime();

        if (phase === "focus") {
          if (currentRound >= rounds) {
            if (!completedSessionRef.current) {
              completedSessionRef.current = true;
              saveSessionToBackend();
            }
            if (sessionBreak > 0) {
              setPhase("longBreak");
              const nextSec = sessionBreak * 60;
              setPhaseTotalSeconds(nextSec);
              return nextSec;
            }
            setIsRunning(false);
            setCurrentRound(1);
            const resetSec = Math.max(1, focusMinutes) * 60;
            setPhaseTotalSeconds(resetSec);
            return resetSec;
          }

          if (roundBreak > 0) {
            setPhase("shortBreak");
            const nextSec = roundBreak * 60;
            setPhaseTotalSeconds(nextSec);
            return nextSec;
          }

          setCurrentRound((r) => r + 1);
          const nextFocusSec = Math.max(1, focusMinutes) * 60;
          setPhaseTotalSeconds(nextFocusSec);
          return nextFocusSec;
        }

        if (phase === "shortBreak") {
          setPhase("focus");
          setCurrentRound((r) => r + 1);
          const nextFocusSec = Math.max(1, focusMinutes) * 60;
          setPhaseTotalSeconds(nextFocusSec);
          return nextFocusSec;
        }

        // longBreak finished -> session complete
        setIsRunning(false);
        setPhase("focus");
        setCurrentRound(1);
        const nextFocusSec = Math.max(1, focusMinutes) * 60;
        setPhaseTotalSeconds(nextFocusSec);
        return nextFocusSec;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [
    isRunning,
    phase,
    currentRound,
    rounds,
    roundBreak,
    sessionBreak,
    focusMinutes,
    saveSessionToBackend,
  ]);

  const handleApplyPreset = (preset) => {
    if (isRunning) return;
    setFocusMinutes(preset.focus);
    setRoundBreak(preset.shortBreak);
    setSessionBreak(preset.longBreak);
    setRounds(preset.rounds);
    setPhase("focus");
    setCurrentRound(1);
    const total = preset.focus * 60;
    setSecondsLeft(total);
    setPhaseTotalSeconds(total);
  };

  const handleFocusDurationChange = (val) => {
    const parsed = val === "" ? 0 : Math.min(180, parseInt(val, 10) || 0);
    setFocusMinutes(parsed);
    if (!isRunning && phase === "focus") {
      const total = Math.max(1, parsed) * 60;
      setSecondsLeft(total);
      setPhaseTotalSeconds(total);
    }
  };

  const handleStartOrResume = () => {
    if (focusMinutes <= 0) return;
    completedSessionRef.current = false;
    setError(null);
    setIsRunning(true);
  };

  const handleCompleteAndSave = async () => {
    await saveSessionToBackend();
    resetTimerState(focusMinutes);
  };

  const displayMinutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const displaySeconds = String(secondsLeft % 60).padStart(2, "0");
  const progressRatio =
    phaseTotalSeconds > 0
      ? Math.min(1, Math.max(0, 1 - secondsLeft / phaseTotalSeconds))
      : 0;

  const radius = 128;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const phaseMeta = {
    focus: {
      badge: "Deep Focus",
      ringColor: "#2563eb",
      pillClass:
        "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    },
    shortBreak: {
      badge: "Short Break",
      ringColor: "#10b981",
      pillClass:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
    },
    longBreak: {
      badge: "Long Recovery",
      ringColor: "#8b5cf6",
      pillClass:
        "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300",
    },
  }[phase];

  return (
    <section className="min-h-full w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header & Quick Presets */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="h-0.5 w-3 bg-blue-600" /> Focus Studio
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Pomodoro{" "}
              <span className="font-medium italic text-blue-600">timer</span>
            </h1>
          </div>

          {/* Preset Pills */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-slate-200/90 bg-white p-1 shadow-2xs dark:border-white/10 dark:bg-[#151a24]">
            {PRESETS.map((preset) => {
              const isSelected =
                focusMinutes === preset.focus &&
                roundBreak === preset.shortBreak &&
                rounds === preset.rounds;
              return (
                <button
                  key={preset.label}
                  type="button"
                  disabled={isRunning}
                  onClick={() => handleApplyPreset(preset)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    isSelected
                      ? "bg-[#101c32] text-white dark:bg-blue-600"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Workspace Grid: Timer Card + Session History */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left / Center: Active Focus Card */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#151a24] sm:p-8 lg:col-span-8">
            {/* Session Intention Bar */}
            <div className="rounded-2xl border border-slate-200/80 bg-[#f7f9fc] p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    Working on
                  </span>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Deep work session..."
                    className="min-w-[160px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 outline-none transition focus:border-blue-600 dark:border-white/10 dark:bg-[#151a24] dark:text-white sm:text-sm"
                  />
                  <select value={selectedTaskId} onChange={(e) => { setSelectedTaskId(e.target.value); const task = availableTasks.find((item) => item._id === e.target.value); if (task) setProjectName(task.title); }} disabled={isRunning} className="min-w-[150px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 dark:border-white/10 dark:bg-[#151a24] dark:text-white">
                    <option value="">No linked task</option>
                    {availableTasks.map((task) => <option key={task._id} value={task._id}>{task.title}</option>)}
                  </select>
                  <span className="font-medium text-slate-500 dark:text-slate-400">for</span>
                  <div className="inline-flex items-center gap-1.5">
                    <input
                      type="number"
                      min="1"
                      max="180"
                      disabled={isRunning}
                      value={focusMinutes === 0 ? "" : focusMinutes}
                      onChange={(e) => handleFocusDurationChange(e.target.value)}
                      placeholder="25"
                      className="w-16 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-center text-xs font-bold text-slate-900 outline-none transition focus:border-blue-600 disabled:opacity-50 dark:border-white/10 dark:bg-[#151a24] dark:text-white sm:text-sm"
                    />
                    <span className="font-medium text-slate-500 dark:text-slate-400">
                      min
                    </span>
                  </div>
                </div>

                {/* Toggle Interval Settings */}
                <button
                  type="button"
                  onClick={() => setShowAdvanced((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-300"
                >
                  <span>Intervals</span>
                  <svg
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      showAdvanced ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 20 20"
                    fill="none"
                  >
                    <path
                      d="m5 7.5 5 5 5-5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* Collapsible Break & Cycles Inputs */}
              {showAdvanced && (
                <div className="mt-3 grid grid-cols-3 gap-3 border-t border-slate-200/80 pt-3 dark:border-white/10">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Short break (min)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="60"
                      disabled={isRunning}
                      value={roundBreak}
                      onChange={(e) =>
                        setRoundBreak(Math.max(0, parseInt(e.target.value, 10) || 0))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-center text-xs font-semibold text-slate-900 outline-none focus:border-blue-600 disabled:opacity-50 dark:border-white/10 dark:bg-[#151a24] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Long break (min)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="60"
                      disabled={isRunning}
                      value={sessionBreak}
                      onChange={(e) =>
                        setSessionBreak(
                          Math.max(0, parseInt(e.target.value, 10) || 0)
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-center text-xs font-semibold text-slate-900 outline-none focus:border-blue-600 disabled:opacity-50 dark:border-white/10 dark:bg-[#151a24] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Rounds
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      disabled={isRunning}
                      value={rounds}
                      onChange={(e) =>
                        setRounds(Math.max(1, parseInt(e.target.value, 10) || 1))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-center text-xs font-semibold text-slate-900 outline-none focus:border-blue-600 disabled:opacity-50 dark:border-white/10 dark:bg-[#151a24] dark:text-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Radial Progress Dial & Digital Clock */}
            <div className="my-8 flex flex-col items-center justify-center">
              <div className="relative flex h-72 w-72 items-center justify-center">
                <svg
                  className="-rotate-90 h-full w-full"
                  viewBox="0 0 280 280"
                  aria-hidden="true"
                >
                  <circle
                    cx="140"
                    cy="140"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-slate-100 dark:text-white/[0.06]"
                  />
                  <circle
                    cx="140"
                    cy="140"
                    r={radius}
                    fill="none"
                    stroke={phaseMeta.ringColor}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset] duration-500 ease-out"
                  />
                </svg>

                {/* Center Clock Readout */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${phaseMeta.pillClass}`}
                  >
                    {phaseMeta.badge}
                  </span>

                  <div className="mt-2 font-mono text-5xl font-bold tracking-tight text-slate-950 tabular-nums dark:text-white sm:text-6xl">
                    {displayMinutes}:{displaySeconds}
                  </div>

                  {/* Round Dots Indicator */}
                  <div className="mt-3 flex items-center gap-1.5">
                    {Array.from({ length: Math.min(rounds, 10) }).map((_, i) => {
                      const idx = i + 1;
                      const done = idx < currentRound;
                      const active = idx === currentRound;
                      return (
                        <span
                          key={idx}
                          className={`h-2 rounded-full transition-all ${
                            active
                              ? "w-5 bg-blue-600"
                              : done
                              ? "w-2 bg-emerald-500"
                              : "w-2 bg-slate-200 dark:bg-white/15"
                          }`}
                        />
                      );
                    })}
                    <span className="ml-1 text-[11px] font-semibold text-slate-400">
                      Round {currentRound}/{rounds}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Transport Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {!isRunning ? (
                <button
                  type="button"
                  onClick={handleStartOrResume}
                  disabled={focusMinutes <= 0}
                  className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded-full bg-[#101c32] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M6.5 4.8a.8.8 0 0 1 1.2-.68l8.2 5.2a.8.8 0 0 1 0 1.36l-8.2 5.2a.8.8 0 0 1-1.2-.68V4.8Z" />
                  </svg>
                  <span>
                    {secondsLeft < phaseTotalSeconds ? "Resume" : "Start focus"}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsRunning(false)}
                  className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded-full bg-amber-500 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <rect x="5.5" y="4.5" width="3" height="11" rx="1" />
                    <rect x="11.5" y="4.5" width="3" height="11" rx="1" />
                  </svg>
                  <span>Pause</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCompleteAndSave}
                disabled={isLoading || (secondsLeft === phaseTotalSeconds && !isRunning)}
                className="rounded-full border border-slate-200/90 bg-white px-5 py-3 text-xs font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
              >
                {isLoading ? "Saving..." : "Log & Reset"}
              </button>

              <button
                type="button"
                onClick={() => resetTimerState(focusMinutes)}
                className="rounded-full px-4 py-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                Reset
              </button>
            </div>

            {/* Status Feedback */}
            {savedBanner && (
              <p className="mt-4 text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Session logged to your focus history.
              </p>
            )}
            {error && (
              <p className="mt-4 text-center text-xs font-semibold text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}
          </div>

          {/* Right Column: Completed Sessions Log */}
          <aside className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#151a24] lg:col-span-4">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/10">
                <div>
                  <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                    Session Log
                  </h2>
                  <p className="text-xs text-slate-400">
                    Completed focus blocks today
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  {history.length}
                </span>
              </div>

              {history.length === 0 ? (
                <div className="my-12 rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-white/10">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    No completed sessions yet
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Finish a focus timer or click &ldquo;Log &amp; Reset&rdquo; to record your progress.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
                  {history.map((session, index) => (
                    <li
                      key={session._id || index}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#f7f9fc] p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {session.title || "Focus Session"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {session.cycles || rounds}{" "}
                          {(session.cycles || rounds) === 1 ? "round" : "rounds"}
                          {session.completedAt ? ` · ${session.completedAt}` : ""}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-2.5 py-1 font-mono text-xs font-bold text-blue-600 shadow-2xs dark:bg-white/10 dark:text-blue-400">
                        {session.duration}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4 rounded-2xl bg-[#f7f9fc] p-3.5 text-[11px] text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
              Tip: Short breaks recharge attention between rounds; long breaks trigger automatically after the final round.
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default PomodoroTimer;