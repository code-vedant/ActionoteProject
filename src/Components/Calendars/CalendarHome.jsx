import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import CalendarComponent from "./CalendarComponent";
import PopUpAddEventForm from "./PopUpAddEventForm";
import PopupHolder from "../Popups/PopupHolder";
import AddEventForm from "./AddEventForm";

function CalendarHome() {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const [formVisible, setFormVisible] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    document.title = "Calendar | Actionote";
  }, []);

  const handleFormVisibility = useCallback(() => {
    setFormVisible((prev) => !prev);
  }, []);

  const handleEventAdded = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  return (
    <section className="min-h-[calc(100vh-4rem)] w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        {/* Top Studio Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="h-0.5 w-3 bg-blue-600" /> Schedule &amp; Timeblocks
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Personal{" "}
              <span className="font-medium italic text-blue-600">calendar</span>
            </h1>
          </div>

          {/* Mobile / Tablet Quick-Add Trigger */}
          <button
            type="button"
            onClick={handleFormVisibility}
            className="group inline-flex w-fit items-center rounded-full bg-[#101c32] p-1 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 lg:hidden"
          >
            <span className="pl-4 pr-2.5 text-xs font-semibold">Add event</span>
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

        {/* Main Workspace Split: Interactive Calendar + Desktop Event Form */}
        <main className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Calendar Panel */}
          <section className="min-h-[68vh] w-full overflow-hidden lg:col-span-8 xl:col-span-9">
            <CalendarComponent key={refreshKey} />
          </section>

          {/* Desktop Sidebar Event Form */}
          <aside className="hidden w-full lg:col-span-4 lg:block xl:col-span-3">
            <AddEventForm
              accessToken={accessToken}
              onEventCreated={handleEventAdded}
            />
          </aside>
        </main>
      </div>

      {/* Mobile Add-Event Modal */}
      {formVisible && (
        <PopupHolder>
          <PopUpAddEventForm
            handleFormVisibility={handleFormVisibility}
            accessToken={accessToken}
            onEventCreated={handleEventAdded}
          />
        </PopupHolder>
      )}
    </section>
  );
}

export default CalendarHome;