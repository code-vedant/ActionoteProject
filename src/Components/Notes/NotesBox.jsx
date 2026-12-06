import React from "react";

function stripHtml(html = "") {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function NotesBox({ note }) {
  const titleText =
    note?.title?.trim() || stripHtml(note?.content || "").slice(0, 42) || "Untitled Note";

  const previewText = stripHtml(note?.content || "");

  const formattedDate = note?.updatedAt || note?.createdAt
    ? new Date(note.updatedAt || note.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <article className="group relative flex h-56 w-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/60 hover:shadow-lg hover:shadow-blue-950/5 dark:border-white/10 dark:bg-[#151a24] dark:hover:border-blue-500/50">
      {/* Top Accent Bar & Date */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <span className="h-1.5 w-8 rounded-full bg-blue-600 transition-all duration-200 group-hover:w-12" />
          {formattedDate && (
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {formattedDate}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="line-clamp-2 text-base font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
          {titleText}
        </h3>

        {/* Snippet */}
        {previewText && (
          <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
            {previewText}
          </p>
        )}
      </div>

      {/* Footer: Tags + Open Arrow */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/[0.07]">
        <div className="flex flex-wrap items-center gap-1.5 overflow-hidden">
          {Array.isArray(note?.tags) && note.tags.length > 0 ? (
            note.tags.slice(0, 2).map((tag, idx) => {
              const label = typeof tag === "string" ? tag : tag?.name;
              if (!label) return null;
              return (
                <span
                  key={tag?._id || idx}
                  className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
                >
                  #{label}
                </span>
              );
            })
          ) : (
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              Note
            </span>
          )}
        </div>

        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition group-hover:bg-[#101c32] group-hover:text-white dark:bg-white/[0.06] dark:text-slate-300 dark:group-hover:bg-blue-600">
          <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
            <path
              d="M5 10h10m-4-4 4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </article>
  );
}

export default NotesBox;