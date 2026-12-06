import React, { useEffect, useState } from "react";
import TinyRTE from "./RTE";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import NotesService from "@/Services/notes.service";
import TodoService from "@/Services/todo.service";
import TagBar from "../tags/TagBar";
import { decrypt, encrypt } from "@/Binders/Encypt";
import PopupHolder from "../Popups/PopupHolder";

function NotePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const accessToken = useSelector((state) => state.auth.accessToken);
  const allTags = useSelector((state) => state.tags.tags || []);

  const [prevData, setPrevData] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [taskOptions, setTaskOptions] = useState([]);
  const [linkedTodo, setLinkedTodo] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);

  useEffect(() => {
    let active = true;
    TodoService.getAgenda(undefined, undefined, accessToken).then((items) => { if (active) setTaskOptions(items.filter((item) => item.type === "task")); }).catch(() => {});
    return () => { active = false; };
  }, [accessToken]);

  useEffect(() => {
    document.title = `${title.trim() || "Untitled Note"} | Notes | Actionote`;
  }, [title]);

  useEffect(() => {
    const fetchNote = async () => {
      if (id !== "new") {
        try {
          setLoading(true);
          const decryptedId = decrypt(id);
          const res = await NotesService.getNoteById(decryptedId, accessToken);
          const note = res.data;
          setPrevData(note);
          setTitle(note?.title || "");
          setContent(note?.content || "");
          setLinkedTodo(note?.linkedTodo?._id || note?.linkedTodo || "");
          setSelectedTagIds(
            Array.isArray(note?.tags)
              ? note.tags.map((t) => (typeof t === "string" ? t : t._id))
              : []
          );
        } catch (error) {
          console.error("Error fetching note:", error.message);
          setStatusNotice({ type: "error", text: "Unable to load note." });
        } finally {
          setLoading(false);
        }
      } else {
        setPrevData(null);
        setTitle("");
        setContent("");
        setSelectedTagIds([]);
        setLinkedTodo("");
      }
    };

    fetchNote();
  }, [id, accessToken]);

  const toggleTag = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((item) => item !== tagId)
        : [...prev, tagId]
    );
  };

  const handleSaveNew = async (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) {
      setStatusNotice({
        type: "error",
        text: "Add a title or write some content before saving.",
      });
      return;
    }

    try {
      setLoading(true);
      setStatusNotice(null);
      const payload = {
        title: title.trim() || "Untitled Note",
        content,
        tags: selectedTagIds,
        linkedTodo: linkedTodo || null,
      };
      const response = await NotesService.saveNote(payload, accessToken);
      setStatusNotice({ type: "success", text: "Note saved." });
      navigate(`/dashboard/notes/${encrypt(response.data._id)}`, {
        replace: true,
      });
    } catch (error) {
      console.error("Error saving note:", error);
      setStatusNotice({ type: "error", text: "Failed to save note." });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      setStatusNotice(null);
      const decryptedId = decrypt(id);
      const payload = {
        ...prevData,
        title: title.trim() || "Untitled Note",
        content,
        tags: selectedTagIds,
        linkedTodo: linkedTodo || null,
      };
      await NotesService.updateNote(decryptedId, payload, accessToken);
      setPrevData((prev) => ({
        ...prev,
        title: payload.title,
        content: payload.content,
        tags: allTags.filter((t) => selectedTagIds.includes(t._id)),
      }));
      setStatusNotice({ type: "success", text: "Changes saved." });
    } catch (error) {
      console.error("Error updating note:", error);
      setStatusNotice({ type: "error", text: "Failed to update note." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      const decryptedId = decrypt(id);
      await NotesService.deleteNote(decryptedId, accessToken);
      navigate("/dashboard/notes");
    } catch (error) {
      console.error("Error deleting note:", error);
      setStatusNotice({ type: "error", text: "Failed to delete note." });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      {loading && (
        <PopupHolder>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xl dark:border-white/10 dark:bg-[#151a24]">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Syncing note...
            </span>
          </div>
        </PopupHolder>
      )}

      <form
        onSubmit={handleSaveNew}
        className="mx-auto max-w-4xl space-y-5"
      >
        <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#151a24]">
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">Link note to task</label>
          <select value={linkedTodo} onChange={(e) => setLinkedTodo(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0b1018]">
            <option value="">No linked task</option>
            {taskOptions.map((task) => <option key={task._id} value={task._id}>{task.title}</option>)}
          </select>
        </div>
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/dashboard/notes")}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:bg-[#151a24] dark:text-slate-200 dark:hover:border-blue-500"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
              <path
                d="M15 10H5m5-5-5 5 5 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>All notes</span>
          </button>

          <div className="flex items-center gap-2.5">
            {statusNotice && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  statusNotice.type === "error"
                    ? "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
                    : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                }`}
              >
                {statusNotice.text}
              </span>
            )}

            {id === "new" ? (
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full bg-[#101c32] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <span>Save note</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={loading}
                  className="rounded-full border border-rose-200 bg-rose-50/70 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500 dark:hover:text-white"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={handleUpdate}
                  disabled={loading}
                  className="rounded-full bg-[#101c32] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  Update note
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main Document Sheet */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#151a24] sm:p-8">
          {/* Note Title Input */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled note..."
            className="w-full border-b border-slate-100 bg-transparent pb-3 text-2xl font-semibold tracking-tight text-slate-950 placeholder-slate-300 outline-none transition focus:border-blue-600 dark:border-white/10 dark:text-white dark:placeholder-slate-600 sm:text-3xl"
          />

          {/* Interactive Tag Picker */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4 dark:border-white/10">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tags:
            </span>

            {allTags.length > 0 ? (
              allTags.map((tag) => {
                const active = selectedTagIds.includes(tag._id);
                return (
                  <button
                    key={tag._id}
                    type="button"
                    onClick={() => toggleTag(tag._id)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 bg-[#f7f9fc] text-slate-600 hover:border-blue-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                    }`}
                  >
                    #{tag.name}
                  </button>
                );
              })
            ) : (
              prevData?.tags?.length > 0 && <TagBar tags={prevData.tags} />
            )}
          </div>

          {/* Editor Canvas */}
          <div className="mt-5">
            <TinyRTE
              className="w-full"
              initialValue={content}
              handleEditorChange={(nextContent) => setContent(nextContent)}
            />
          </div>
        </div>
      </form>
    </div>
  );
}

export default NotePage;