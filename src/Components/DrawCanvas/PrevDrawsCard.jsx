import { encrypt } from "@/Binders/Encypt";
import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

function PrevDrawsCard({ project }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const raw = project?.drawing;
    const canvas = canvasRef.current;
    if (!raw || !canvas) return;

    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = raw.startsWith("data:") ? raw : `data:image/png;base64,${raw}`;
  }, [project?.drawing]);

  const encryptedId = project?._id ? encrypt(project._id) : "startedNewDrawing";

  const formattedDate = project?.createdAt
    ? new Date(project.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recent";

  const title =
    project?.title?.trim() || project?.name?.trim() || "Untitled Sketch";

  return (
    <Link
      to={`/dashboard/draw/${encryptedId}`}
      className="group flex h-60 w-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/60 hover:shadow-lg hover:shadow-blue-950/5 dark:border-white/10 dark:bg-[#151a24] dark:hover:border-blue-500/50"
    >
      {/* Thumbnail Preview Frame */}
      <div className="relative flex-1 overflow-hidden rounded-xl border border-slate-100 bg-[#f7f9fc] dark:border-white/[0.07] dark:bg-[#0b1018]">
        <canvas
          ref={canvasRef}
          width={480}
          height={270}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      {/* Card Footer */}
      <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
            {title}
          </h3>
          <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {formattedDate}
          </p>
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
    </Link>
  );
}

export default PrevDrawsCard;