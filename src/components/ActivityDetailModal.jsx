import { useEffect, useRef, useState } from "react";
import {
  CATEGORY_TAGS,
  validateActivity,
  hasErrors,
} from "../utils/validators";
import { formatDuration, formatMoney, trapFocus } from "../utils/helpers";

function makeDraft(activity) {
  if (!activity) {
    return { title: "", notes: "", duration: "60", cost: "0", tags: [] };
  }

  return {
    title: activity.title,
    notes: activity.notes,
    duration: String(activity.duration),
    cost: String(activity.cost),
    tags: activity.tags,
  };
}

export default function ActivityDetailModal({
  activity,
  currency,
  onSave,
  onClose,
}) {
  const [isEditing, setIsEditing] = useState(!activity);
  const [draft, setDraft] = useState(makeDraft(activity));
  const [errors, setErrors] = useState({});
  const dialogRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      trapFocus(event, dialogRef.current);
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus) previousFocus.focus();
    };
  }, [onClose]);

  useEffect(() => {
    const firstField = dialogRef.current.querySelector("input, button");
    if (firstField) firstField.focus();
  }, [isEditing]);

  function handleChange(event) {
    const { name, value } = event.target;
    setDraft({ ...draft, [name]: value });
  }

  function handleTagToggle(tag) {
    const hasTag = draft.tags.includes(tag);
    const tags = hasTag
      ? draft.tags.filter((t) => t !== tag)
      : [...draft.tags, tag];
    setDraft({ ...draft, tags });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validateActivity(draft);
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    onSave({
      title: draft.title.trim(),
      notes: draft.notes,
      duration: Number(draft.duration),
      cost: Number(draft.cost),
      tags: draft.tags,
    });
  }

  function handleCancelEdit() {
    if (!activity) {
      onClose();
      return;
    }
    setDraft(makeDraft(activity));
    setErrors({});
    setIsEditing(false);
  }

  const heading = !activity
    ? "Add activity"
    : isEditing
      ? "Edit activity"
      : activity.title;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl dark:bg-slate-800"
      >
        <h2
          id="activity-modal-title"
          className="text-xl font-bold text-slate-900 dark:text-white"
        >
          {heading}
        </h2>

        {!isEditing && (
          <div className="mt-4 space-y-3 text-sm text-slate-800 dark:text-slate-200">
            <p>{activity.notes || "No notes."}</p>
            <p>
              <span className="font-semibold">Duration:</span>{" "}
              {formatDuration(Number(activity.duration))}
            </p>
            <p>
              <span className="font-semibold">Estimated cost:</span>{" "}
              {formatMoney(Number(activity.cost), currency)}
            </p>
            <ul className="flex flex-wrap gap-1" aria-label="Tags">
              {activity.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-900 dark:bg-blue-900 dark:text-blue-100"
                >
                  {tag}
                </li>
              ))}
            </ul>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
              >
                Edit
              </button>
            </div>
          </div>
        )}

        {isEditing && (
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="activity-title"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Title
              </label>
              <input
                id="activity-title"
                name="title"
                type="text"
                value={draft.title}
                onChange={handleChange}
                aria-invalid={errors.title ? "true" : "false"}
                aria-describedby={
                  errors.title ? "activity-title-error" : undefined
                }
                className="mt-1 w-full rounded border border-slate-400 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-700 dark:text-white"
              />
              {errors.title && (
                <p
                  id="activity-title-error"
                  className="mt-1 text-xs text-red-700 dark:text-red-400"
                >
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="activity-notes"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Notes
              </label>
              <textarea
                id="activity-notes"
                name="notes"
                rows="3"
                value={draft.notes}
                onChange={handleChange}
                aria-invalid={errors.notes ? "true" : "false"}
                aria-describedby={
                  errors.notes ? "activity-notes-error" : undefined
                }
                className="mt-1 w-full rounded border border-slate-400 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-700 dark:text-white"
              />
              {errors.notes && (
                <p
                  id="activity-notes-error"
                  className="mt-1 text-xs text-red-700 dark:text-red-400"
                >
                  {errors.notes}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="activity-duration"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Duration (minutes)
                </label>
                <input
                  id="activity-duration"
                  name="duration"
                  type="number"
                  min="0"
                  value={draft.duration}
                  onChange={handleChange}
                  aria-invalid={errors.duration ? "true" : "false"}
                  aria-describedby={
                    errors.duration ? "activity-duration-error" : undefined
                  }
                  className="mt-1 w-full rounded border border-slate-400 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-700 dark:text-white"
                />
                {errors.duration && (
                  <p
                    id="activity-duration-error"
                    className="mt-1 text-xs text-red-700 dark:text-red-400"
                  >
                    {errors.duration}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="activity-cost"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Estimated cost (L.E.)
                </label>
                <input
                  id="activity-cost"
                  name="cost"
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.cost}
                  onChange={handleChange}
                  aria-invalid={errors.cost ? "true" : "false"}
                  aria-describedby={
                    errors.cost ? "activity-cost-error" : undefined
                  }
                  className="mt-1 w-full rounded border border-slate-400 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-700 dark:text-white"
                />
                {errors.cost && (
                  <p
                    id="activity-cost-error"
                    className="mt-1 text-xs text-red-700 dark:text-red-400"
                  >
                    {errors.cost}
                  </p>
                )}
              </div>
            </div>

            <fieldset>
              <legend className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Tags
              </legend>
              <div className="mt-2 flex flex-wrap gap-3">
                {CATEGORY_TAGS.map((tag) => (
                  <label
                    key={tag}
                    className="flex items-center gap-1 text-sm text-slate-800 dark:text-slate-200"
                  >
                    <input
                      type="checkbox"
                      checked={draft.tags.includes(tag)}
                      onChange={() => handleTagToggle(tag)}
                      className="h-4 w-4 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    {tag}
                  </label>
                ))}
              </div>
              {errors.tags && (
                <p className="mt-1 text-xs text-red-700 dark:text-red-400">
                  {errors.tags}
                </p>
              )}
            </fieldset>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
              >
                Save
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
