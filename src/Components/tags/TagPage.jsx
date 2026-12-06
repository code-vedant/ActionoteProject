import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import TagPageTagBox from "./TagPageTagBox";
import TagsService from "@/Services/tags.service";
import { setTags as setTagsRedux } from "@/Store/tags.store";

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

function TagPage() {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const dispatch = useDispatch();

  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // New tag form state
  const [tagName, setTagName] = useState("");
  const [selectedColor, setSelectedColor] = useState("#2563eb");
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    document.title = "Tags & Labels | Actionote";
  }, []);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3000);
  };

  const fetchUserTags = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const res = await TagsService.getUserTags(accessToken);
      const list = Array.isArray(res?.data) ? res.data : [];
      setTags(list);
      dispatch(setTagsRedux(list));
    } catch (err) {
      console.error("Error fetching tags:", err);
    } finally {
      setLoading(false);
    }
  }, [accessToken, dispatch]);

  useEffect(() => {
    fetchUserTags();
  }, [fetchUserTags]);

  const handleCreateTag = async (e) => {
    e.preventDefault();
    const trimmed = tagName.trim();
    if (!trimmed) {
      showNotice("error", "Please enter a tag name.");
      return;
    }

    const duplicate = tags.some(
      (t) => t.name?.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      showNotice("error", `A tag named "${trimmed}" already exists.`);
      return;
    }

    setCreating(true);
    setNotice(null);
    try {
      const res = await TagsService.createTag(
        { name: trimmed, color: selectedColor },
        accessToken
      );
      const created = res?.data;

      if (created && created._id) {
        const nextList = [created, ...tags];
        setTags(nextList);
        dispatch(setTagsRedux(nextList));
      } else {
        await fetchUserTags();
      }

      setTagName("");
      showNotice("success", `Tag "${trimmed}" created.`);
    } catch (err) {
      console.error("Error creating tag:", err);
      showNotice("error", "Could not create tag. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const filteredTags = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter((t) => t.name?.toLowerCase().includes(q));
  }, [tags, searchQuery]);

  return (
    <section className="min-h-[calc(100vh-4rem)] w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Studio Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="h-0.5 w-3 bg-blue-600" /> Workspace Taxonomy
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Manage{" "}
              <span className="font-medium italic text-blue-600">tags</span>
            </h1>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-4 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs dark:border-white/10 dark:bg-[#151a24] dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            <span>
              {tags.length} {tags.length === 1 ? "tag" : "tags"} active
            </span>
          </div>
        </div>

        {/* Main Two-Column Grid: Create Tag Card + Existing Tags Library */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Create New Tag Card */}
          <form
            onSubmit={handleCreateTag}
            className="flex h-fit flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#151a24] lg:col-span-5"
          >
            <div>
              <div className="mb-4 border-b border-slate-100 pb-3.5 dark:border-white/10">
                <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                  Create new tag
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Color-code notes, todos, and boards for instant filtering
                </p>
              </div>

              {/* Live Badge Preview */}
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-[#f7f9fc] px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Preview
                </span>
                <span
                  style={{
                    backgroundColor: `${selectedColor}18`,
                    borderColor: `${selectedColor}55`,
                    color: selectedColor,
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: selectedColor }}
                  />
                  {tagName.trim() || "Design Sprint"}
                </span>
              </div>

              {/* Tag Name Input */}
              <div className="mb-4">
                <label
                  htmlFor="new-tag-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Tag name
                </label>
                <input
                  id="new-tag-name"
                  type="text"
                  maxLength={32}
                  value={tagName}
                  onChange={(e) => setTagName(e.target.value)}
                  placeholder="e.g., Product, Urgent, Personal..."
                  className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                />
              </div>

              {/* Swatch Picker + Custom Color */}
              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Label color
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
            </div>

            {notice && (
              <p
                className={`mb-3 text-xs font-semibold ${
                  notice.type === "error"
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {notice.text}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-full bg-[#101c32] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {creating ? "Adding tag..." : "Add tag"}
            </button>
          </form>

          {/* Right Column: Existing Tags Library */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#151a24] lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-white/10">
              <div>
                <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                  Your tags
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Click any tag to edit or remove it
                </p>
              </div>

              {tags.length > 0 && (
                <div className="relative w-full sm:w-56">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter tags..."
                    className="w-full rounded-full border border-slate-200 bg-[#f7f9fc] py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                  <svg
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    viewBox="0 0 20 20"
                    fill="none"
                  >
                    <circle
                      cx="9"
                      cy="9"
                      r="5.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="m13.2 13.2 3.3 3.3"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex flex-wrap gap-3 py-4">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-10 w-28 animate-pulse rounded-full bg-slate-100 dark:bg-white/10"
                  />
                ))}
              </div>
            ) : filteredTags.length === 0 ? (
              <div className="my-10 rounded-2xl border border-dashed border-slate-200 p-8 text-center dark:border-white/10">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {tags.length === 0
                    ? "No tags created yet"
                    : `No tags matching "${searchQuery}"`}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {tags.length === 0
                    ? "Create your first color-coded tag on the left to organize your workspace."
                    : "Try a different search term or clear your filter."}
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-start gap-3">
                {filteredTags.map((tag) => (
                  <TagPageTagBox
                    key={tag._id || tag.name}
                    tag={tag}
                    accessToken={accessToken}
                    onRefresh={fetchUserTags}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default TagPage;