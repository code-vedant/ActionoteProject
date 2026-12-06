import React, { useState } from "react";
import AddMGTab from "./AddMGTab";
import AddTodoTab from "./AddTodoTab";

function TabNavigation({ onSuccess }) {
  const [activeTab, setActiveTab] = useState("addTodo");

  return (
    <section className="flex h-[78vh] w-full flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#151a24]">
      {/* Segmented Pill Switcher */}
      <div className="mb-4 grid grid-cols-2 rounded-full bg-slate-100 p-1 dark:bg-white/[0.06]">
        <button
          type="button"
          onClick={() => setActiveTab("addTodo")}
          className={`rounded-full py-2 text-xs font-semibold transition ${
            activeTab === "addTodo"
              ? "bg-[#101c32] text-white shadow-sm dark:bg-blue-600"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          }`}
        >
          New Task
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("addGoals")}
          className={`rounded-full py-2 text-xs font-semibold transition ${
            activeTab === "addGoals"
              ? "bg-[#101c32] text-white shadow-sm dark:bg-blue-600"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          }`}
        >
          New Monthly Goal
        </button>
      </div>

      {/* Active Form */}
      <div className="flex-1 overflow-y-auto pr-1">
        {activeTab === "addTodo" ? (
          <AddTodoTab onSuccess={onSuccess} />
        ) : (
          <AddMGTab onSuccess={onSuccess} />
        )}
      </div>
    </section>
  );
}

export default TabNavigation;