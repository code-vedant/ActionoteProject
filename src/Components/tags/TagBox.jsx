import React from "react";

function getContrastTextColor(bgColor = "#2563eb") {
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
  return luminance > 150 ? "#0f172a" : "#ffffff";
}

function TagBox({ tag, onClick }) {
  if (!tag?.name) return null;

  const bgColor = tag.color || "#2563eb";
  const textColor = getContrastTextColor(bgColor);

  return (
    <span
      onClick={onClick}
      style={{ backgroundColor: bgColor, color: textColor }}
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight shadow-2xs transition ${
        onClick ? "cursor-pointer hover:opacity-90" : ""
      }`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full opacity-75"
        style={{ backgroundColor: textColor }}
      />
      <span>{tag.name}</span>
    </span>
  );
}

export default TagBox;