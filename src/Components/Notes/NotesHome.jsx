import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import NotesService from "../../Services/notes.service";
import { useSelector } from "react-redux";
import NotesBox from "./NotesBox";
import { encrypt } from "@/Binders/Encypt";

function NotesHome() {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const [notesData, setNotesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");

  useEffect(() => {
    document.title = "Notes | Actionote";
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    let isMounted = true;

    const fetchNotes = async () => {
      setLoading(true);
      try {
        const response = await NotesService.getAllNotes(accessToken);
        if (isMounted) {
          setNotesData(Array.isArray(response?.data) ? response.data : []);
        }
      } catch (error) {
        console.error("Error fetching notes:", error.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchNotes();
    return () => {
      isMounted = false;
    };
  }, [accessToken]);

  const availableTags = useMemo(() => {
    const tagSet = new Set();
    notesData.forEach((note) => {
      if (Array.isArray(note?.tags)) {
        note.tags.forEach((t) => {
          const name = typeof t === "string" ? t : t?.name;
          if (name) tagSet.add(name);
        });
      }
    });
    return Array.from(tagSet);
  }, [notesData]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notesData.filter((note) => {
      const matchesTag =
        selectedTag === "all" ||
        (Array.isArray(note?.tags) &&
          note.tags.some(
            (t) => (typeof t === "string" ? t : t?.name) === selectedTag
          ));

      if (!matchesTag) return false;
      if (!q) return true;

      const title = (note?.title || "").toLowerCase();
      const plainContent = (note?.content || "")
        .replace(/<[^>]*>/g, " ")
        .toLowerCase();
      return title.includes(q) || plainContent.includes(q);
    });
  }, [notesData, searchQuery, selectedTag]);

  return (
    <section className="min-h-full w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header & Primary Action */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="h-0.5 w-3 bg-blue-600" /> Knowledge Base
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Your{" "}
              <span className="font-medium italic text-blue-600">notes</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Pill */}
            <div className="relative">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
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
                  d="m13.5 13.5 3.5 3.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes..."
                className="w-48 rounded-full border border-slate-200/90 bg-white py-2 pl-9 pr-4 text-xs text-slate-800 outline-none transition focus:w-60 focus:border-blue-600 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-100 dark:focus:border-blue-500 sm:w-56"
              />
            </div>

            {/* New Note Pill CTA */}
            <Link
              to="/dashboard/notes/new"
              className="group inline-flex items-center rounded-full bg-[#101c32] p-1 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <span className="pl-4 pr-2.5 text-xs font-semibold">
                New note
              </span>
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
            </Link>
          </div>
        </div>

        {/* Tag Filter Pills */}
        {availableTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedTag === "all"
                  ? "bg-[#101c32] text-white dark:bg-blue-600"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-blue-500 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-300"
              }`}
            >
              All ({notesData.length})
            </button>
            {availableTags.map((tagName) => (
              <button
                key={tagName}
                type="button"
                onClick={() => setSelectedTag(tagName)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  selectedTag === tagName
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-blue-500 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-300"
                }`}
              >
                #{tagName}
              </button>
            ))}
          </div>
        )}

        {/* Notes Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-56 animate-pulse rounded-2xl border border-slate-200/70 bg-white dark:border-white/10 dark:bg-[#151a24]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {/* Create Note Card */}
            <Link
              to="/dashboard/notes/new"
              className="group flex h-56 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 p-5 text-center transition hover:border-blue-600 hover:bg-blue-50/40 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-blue-500 dark:hover:bg-blue-500/[0.05]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-500/10 dark:text-blue-400">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M10 4.5v11M4.5 10h11"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                Create a new note
              </span>
              <span className="mt-1 text-xs text-slate-400">
                Capture ideas, outlines & thoughts
              </span>
            </Link>

            {filteredNotes.map((note, index) => (
              <Link
                to={`/dashboard/notes/${encrypt(note?._id)}`}
                key={note?._id || index}
                className="block w-full"
              >
                <NotesBox note={note} />
              </Link>
            ))}
          </div>
        )}

        {!loading && notesData.length > 0 && filteredNotes.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center dark:border-white/10">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No matching notes found
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedTag("all");
              }}
              className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default NotesHome;