import React from "react";
import AddTodoTab from "./AddTodoTab";

const AddTodoForm = ({ handleTodoPopup, onSuccess }) => {
  return (
    <div className="w-[92vw] max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#151a24]">
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          New <span className="italic text-blue-600">Task</span>
        </h2>
        <button
          type="button"
          onClick={handleTodoPopup}
          aria-label="Close modal"
          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
        >
          ✕
        </button>
      </div>
      <AddTodoTab
        onSuccess={() => {
          onSuccess?.();
          handleTodoPopup();
        }}
      />
    </div>
  );
};

export default AddTodoForm;