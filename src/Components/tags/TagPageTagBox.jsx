import React, { useState } from "react";
import TagsService from "@/Services/tags.service";

const COLOR_OPTIONS = [
  { label: "Royal Blue", hex: "#2563eb" },
  { label: "Sky", hex: "#0ea5e9" },
  { label: "Emerald", hex: "#10b981" },
  { label: "Mint", hex: "#14b8a6" },
  { label: "Amber", hex: "#f59e0b" },
  { label: "Orange", hex: "#f97316" },
  { label: "Coral", hex: "#ef4444" },
  { label: "Rose", hex: "#ec4899" },
  { label: "Violet", hex: "#8b5cf6" },
  { label: "Indigo", hex: "#6366f1" },
  { label: "Lime", hex: "#84cc16" },
  { label: "Slate", hex: "#475569" },
];

function getTextColor(bgColor = "#2563eb") {
  let hex = String(bgColor).replace("#", "").trim();
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (hex.length !== 6) return "#ffffff";

  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 145 ? "#0f172a" : "#ffffff";
}

function EditTagModal({ tag, accessToken, onClose, onSaved }) {
  const [name, setName] = useState(tag?.name || "");
  const [selectedColor, setSelectedColor] = useState(tag?.color || "#2563eb");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Tag name is required.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await TagsService.updateTag(
        tag._id,
        { name: trimmed, color: selectedColor },
        accessToken
      );
      await onSaved?.();
      onClose();
    } catch (err) {
      console.error("Error updating tag:", err);
      setError("Failed to update tag. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/10 dark:bg-[#151a24] dark:text-slate-100"
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/10">
          <div>
            <h3 className="text-base font-semibold text-slate-950 dark:text-white">
              Edit tag
            </h3>
            <p className="text-xs text-slate-400">
              Update label name or color badge
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Live Preview */}
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-[#f7f9fc] px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Preview
          </span>
          <span
            style={{
              backgroundColor: selectedColor,
              color: getTextColor(selectedColor),
            }}
            className="rounded-full px-3.5 py-1 text-xs font-semibold shadow-2xs"
          >
            {name.trim() || "Tag"}
          </span>
        </div>

        {/* Name Input */}
        <div className="mb-4">
          <label
            htmlFor={`edit-tag-${tag._id}`}
            className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            Tag name
          </label>
          <input
            id={`edit-tag-${tag._id}`}
            type="text"
            maxLength={32}
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tag name"
            className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          />
        </div>

        {/* Color Swatches */}
        <div className="mb-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Color
            </span>
            <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400">
              <input
                type="color"
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span>Custom</span>
            </label>
          </div>

          <div className="grid grid-cols-6 gap-2.5">
            {COLOR_OPTIONS.map((c) => {
              const active =
                selectedColor.toLowerCase() === c.hex.toLowerCase();
              return (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  aria-label={c.label}
                  onClick={() => setSelectedColor(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`h-8 w-8 rounded-full transition hover:scale-110 ${
                    active
                      ? "scale-110 ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-[#151a24]"
                      : "opacity-85 hover:opacity-100"
                  }`}
                />
              );
            })}
          </div>
        </div>

        {error && (
          <p className="mb-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#101c32] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

function TagPageTagBox({ tag, accessToken, onRefresh }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const bgColor = tag?.color || "#2563eb";
  const textColor = getTextColor(bgColor);

  const handleDeleteTag = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await TagsService.deleteTag(tag._id, accessToken);
      await onRefresh?.();
    } catch (error) {
      console.error("Error deleting tag:", error);
      setDeleting(false);
    }
  };

  return (
    <>
      {editOpen && (
        <EditTagModal
          tag={tag}
          accessToken={accessToken}
          onClose={() => setEditOpen(false)}
          onSaved={onRefresh}
        />
      )}

      <div
        style={{ backgroundColor: bgColor, color: textColor }}
        className={`group inline-flex items-center gap-3 rounded-full py-2 pl-4 pr-2.5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
          deleting ? "opacity-50" : ""
        }`}
      >
        <span className="text-sm font-semibold tracking-tight">
          {tag?.name}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            title="Edit tag"
            aria-label={`Edit ${tag?.name}`}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 transition hover:bg-black/25"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
              <path
                d="M13.5 3.5a2.12 2.12 0 0 1 3 3L6.5 16.5 3 17l.5-3.5 10-10Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleDeleteTag}
            disabled={deleting}
            title="Delete tag"
            aria-label={`Delete ${tag?.name}`}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
              <path
                d="M4.5 6h11M8 6V4.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V6m2 0v9.5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 6 15.5V6"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}

export default TagPageTagBox;