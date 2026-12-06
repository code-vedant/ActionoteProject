import React, { useEffect, useRef, useState, useCallback } from "react";

function TinyRTE({ initialValue = "", handleEditorChange, className = "" }) {
  const editorRef = useRef(null);
  const lastExternalValue = useRef(initialValue);
  const [activeFormats, setActiveFormats] = useState({});
  const [wordCount, setWordCount] = useState(0);

  const updateStatsAndFormats = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;

    const text = el.innerText || "";
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setWordCount(words);

    try {
      setActiveFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strikeThrough: document.queryCommandState("strikeThrough"),
        insertUnorderedList: document.queryCommandState("insertUnorderedList"),
        insertOrderedList: document.queryCommandState("insertOrderedList"),
        justifyLeft: document.queryCommandState("justifyLeft"),
        justifyCenter: document.queryCommandState("justifyCenter"),
        justifyRight: document.queryCommandState("justifyRight"),
      });
    } catch {
      // Ignore selection state errors when editor is unfocused
    }
  }, []);

  // Sync external initialValue (e.g. when switching notes or loading from API)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (initialValue !== lastExternalValue.current || el.innerHTML === "") {
      el.innerHTML = initialValue || "";
      lastExternalValue.current = initialValue;
      updateStatsAndFormats();
    }
  }, [initialValue, updateStatsAndFormats]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    lastExternalValue.current = html;
    handleEditorChange?.(html);
    updateStatsAndFormats();
  };

  const execCommand = (command, value = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    emitChange();
  };

  const handleInsertLink = () => {
    const url = window.prompt("Enter URL (https://...):");
    if (!url) return;
    const safeUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    execCommand("createLink", safeUrl);
  };

  const handleInsertDivider = () => {
    execCommand("insertHTML", "<hr class='my-4 border-slate-200 dark:border-white/10' /><p><br></p>");
  };

  const ToolbarBtn = ({ active, onClick, title, children }) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      onMouseDown={(e) => {
        // Prevent editor selection loss on click
        e.preventDefault();
        onClick();
      }}
      className={`flex h-8 min-w-[2rem] items-center justify-center rounded-lg px-2 text-xs font-semibold transition ${
        active
          ? "bg-blue-600 text-white shadow-2xs"
          : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
      }`}
    >
      {children}
    </button>
  );

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-200/90 bg-[#f7f9fc] dark:border-white/10 dark:bg-[#0b1018] ${className}`}
    >
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200/80 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#151a24]">
        {/* Block Format Selector */}
        <select
          aria-label="Text style"
          onChange={(e) => {
            execCommand("formatBlock", e.target.value);
            e.target.value = "P";
          }}
          defaultValue="P"
          className="mr-1 rounded-lg border border-slate-200 bg-[#f7f9fc] px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
        >
          <option value="P">Paragraph</option>
          <option value="H1">Heading 1</option>
          <option value="H2">Heading 2</option>
          <option value="H3">Heading 3</option>
          <option value="BLOCKQUOTE">Quote</option>
          <option value="PRE">Code Block</option>
        </select>

        <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/10" />

        {/* Inline Styles */}
        <ToolbarBtn
          title="Bold (Ctrl+B)"
          active={activeFormats.bold}
          onClick={() => execCommand("bold")}
        >
          <span className="font-bold">B</span>
        </ToolbarBtn>
        <ToolbarBtn
          title="Italic (Ctrl+I)"
          active={activeFormats.italic}
          onClick={() => execCommand("italic")}
        >
          <span className="italic font-serif text-sm">I</span>
        </ToolbarBtn>
        <ToolbarBtn
          title="Underline (Ctrl+U)"
          active={activeFormats.underline}
          onClick={() => execCommand("underline")}
        >
          <span className="underline">U</span>
        </ToolbarBtn>
        <ToolbarBtn
          title="Strikethrough"
          active={activeFormats.strikeThrough}
          onClick={() => execCommand("strikeThrough")}
        >
          <span className="line-through">S</span>
        </ToolbarBtn>

        <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/10" />

        {/* Lists */}
        <ToolbarBtn
          title="Bullet List"
          active={activeFormats.insertUnorderedList}
          onClick={() => execCommand("insertUnorderedList")}
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
            <path d="M7 6h9M7 10h9M7 14h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="4" cy="6" r="1" fill="currentColor" />
            <circle cx="4" cy="10" r="1" fill="currentColor" />
            <circle cx="4" cy="14" r="1" fill="currentColor" />
          </svg>
        </ToolbarBtn>
        <ToolbarBtn
          title="Numbered List"
          active={activeFormats.insertOrderedList}
          onClick={() => execCommand("insertOrderedList")}
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
            <path d="M8 6h8M8 10h8M8 14h8M3.5 5.5h1v3M3.5 13.5h1.5v1.5h-1.5v1.5h1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </ToolbarBtn>

        <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/10" />

        {/* Alignment */}
        <ToolbarBtn
          title="Align Left"
          active={activeFormats.justifyLeft}
          onClick={() => execCommand("justifyLeft")}
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
            <path d="M3 5h14M3 9h9M3 13h14M3 17h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </ToolbarBtn>
        <ToolbarBtn
          title="Align Center"
          active={activeFormats.justifyCenter}
          onClick={() => execCommand("justifyCenter")}
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
            <path d="M3 5h14M5.5 9h9M3 13h14M5.5 17h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </ToolbarBtn>

        <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/10" />

        {/* Utilities */}
        <ToolbarBtn title="Insert Link" onClick={handleInsertLink}>
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
            <path d="M8.5 11.5 11.5 8.5M7 9l-1.5 1.5a2.8 2.8 0 0 0 4 4L11 13M13 11l1.5-1.5a2.8 2.8 0 0 0-4-4L9 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </ToolbarBtn>
        <ToolbarBtn title="Horizontal Divider" onClick={handleInsertDivider}>
          —
        </ToolbarBtn>
        <ToolbarBtn title="Undo" onClick={() => execCommand("undo")}>
          ↺
        </ToolbarBtn>
        <ToolbarBtn title="Redo" onClick={() => execCommand("redo")}>
          ↻
        </ToolbarBtn>
        <ToolbarBtn title="Clear Formatting" onClick={() => execCommand("removeFormat")}>
          ✕
        </ToolbarBtn>
      </div>

      {/* Editable Content Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={emitChange}
        onKeyUp={updateStatsAndFormats}
        onMouseUp={updateStatsAndFormats}
        data-placeholder="Start writing your thoughts..."
        className="an-rte min-h-[420px] w-full px-5 py-4 text-sm leading-7 text-slate-800 outline-none dark:text-slate-100 sm:px-7 sm:py-6"
      />

      {/* Scoped Rich-Text Typography Rules */}
      <style>{`
        .an-rte:empty::before {
          content: attr(data-placeholder);
          color: #94a3b8;
          pointer-events: none;
        }
        .an-rte h1 { font-size: 1.75rem; font-weight: 700; margin: 0.75rem 0 0.5rem; line-height: 1.25; }
        .an-rte h2 { font-size: 1.35rem; font-weight: 600; margin: 0.65rem 0 0.4rem; line-height: 1.3; }
        .an-rte h3 { font-size: 1.1rem; font-weight: 600; margin: 0.5rem 0 0.3rem; }
        .an-rte p { margin: 0.35rem 0; }
        .an-rte ul { list-style-type: disc; padding-left: 1.5rem; margin: 0.5rem 0; }
        .an-rte ol { list-style-type: decimal; padding-left: 1.5rem; margin: 0.5rem 0; }
        .an-rte blockquote {
          border-left: 3px solid #2563eb;
          padding-left: 1rem;
          margin: 0.75rem 0;
          font-style: italic;
          color: #64748b;
        }
        .an-rte pre {
          background: rgba(16, 28, 50, 0.06);
          border-radius: 0.75rem;
          padding: 0.75rem 1rem;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 0.8rem;
          overflow-x: auto;
          margin: 0.5rem 0;
        }
        .dark .an-rte pre { background: rgba(255, 255, 255, 0.06); }
        .an-rte a { color: #2563eb; text-decoration: underline; }
      `}</style>

      {/* Bottom Status Bar */}
      <div className="flex items-center justify-between border-t border-slate-200/80 bg-white px-4 py-2 text-[11px] font-medium text-slate-400 dark:border-white/10 dark:bg-[#151a24]">
        <span>Rich Text · HTML</span>
        <span>{wordCount} {wordCount === 1 ? "word" : "words"}</span>
      </div>
    </div>
  );
}

export default TinyRTE;