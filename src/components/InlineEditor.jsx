import { useEffect, useRef, useState } from "react";

export default function InlineEditor({ value, label, onSave, validate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  function startEditing() {
    setDraft(value);
    setError("");
    setIsEditing(true);
  }

  function cancel() {
    setError("");
    setIsEditing(false);
  }

  function save() {
    const message = validate ? validate(draft) : "";
    if (message) {
      setError(message);
      return;
    }

    const trimmed = draft.trim();
    if (trimmed !== value) onSave(trimmed);
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") save();
    if (event.key === "Escape") cancel();
  }

  if (!isEditing) {
    return (
      <button
        type="button"
        onClick={startEditing}
        aria-label={`Rename ${label}: ${value}`}
        className="truncate rounded px-1 text-left font-semibold text-slate-900 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-white dark:hover:bg-slate-700"
      >
        {value}
      </button>
    );
  }

  return (
    <div className="flex flex-col">
      <input
        ref={inputRef}
        type="text"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={save}
        aria-label={`New name for ${label}`}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? "inline-editor-error" : undefined}
        className="rounded border border-slate-400 px-2 py-1 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-700 dark:text-white"
      />
      {error && (
        <p
          id="inline-editor-error"
          className="mt-1 text-xs text-red-700 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}
