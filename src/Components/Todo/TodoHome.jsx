import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import PopupHolder from "../Popups/PopupHolder";
import AddTodoForm from "./AddTodoForm";
import AddMonthlyGoalForm from "./AddMontlyGoals";
import TabNavigation from "./TagNavigation";
import TodoBox from "./TodoBox";
import MGBox from "./MGBox";

const TodoPage = () => {
  const [todoPopup, setTodoPopup] = useState(false);
  const [mntPopup, setMntPopup] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const accessToken = useSelector((state) => state.auth.accessToken);

  useEffect(() => {
    document.title = "Tasks & Monthly Goals | Actionote";
  }, []);

  const triggerRefresh = () => setRefreshTrigger((prev) => prev + 1);
  const handleTodoPopup = () => setTodoPopup((prev) => !prev);
  const handleMntPopup = () => setMntPopup((prev) => !prev);

  return (
    <div className="min-h-full w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      {todoPopup && (
        <PopupHolder>
          <AddTodoForm
            accessToken={accessToken}
            handleTodoPopup={handleTodoPopup}
            onSuccess={triggerRefresh}
          />
        </PopupHolder>
      )}
      {mntPopup && (
        <PopupHolder>
          <AddMonthlyGoalForm
            accessToken={accessToken}
            handleMntPopup={handleMntPopup}
            onSuccess={triggerRefresh}
          />
        </PopupHolder>
      )}

      {/* Header */}
      <div className="mx-auto mb-6 flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="h-0.5 w-3 bg-blue-600" /> Workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            Tasks &{" "}
            <span className="font-medium italic text-blue-600">
              monthly goals
            </span>
          </h1>
        </div>

        {/* Mobile Quick Actions */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <button
            onClick={handleTodoPopup}
            className="inline-flex items-center gap-2 rounded-full bg-[#101c32] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <span>+ Add Task</span>
          </button>
          <button
            onClick={handleMntPopup}
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200"
          >
            <span>+ Add Goal</span>
          </button>
        </div>
      </div>

      {/* Main 3-Column Bento Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <MGBox refreshTrigger={refreshTrigger} />
        </div>
        <div className="lg:col-span-4">
          <TodoBox refreshTrigger={refreshTrigger} />
        </div>
        <div className="hidden lg:col-span-4 lg:block">
          <TabNavigation onSuccess={triggerRefresh} />
        </div>
      </div>
    </div>
  );
};

export default TodoPage;