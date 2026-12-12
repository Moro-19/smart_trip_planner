import { useState } from "react";
import { CATEGORY_TAGS, validateDayTitle } from "../utils/validators";

export default function Toolbar({
  query,
  selectedTags,
  resultCount,
  onQueryChange,
  onToggleTag,
  onClearFilters,
  onAddDay,
  onAddActivity,
}) {
  const [newDayTitle, setNewDayTitle] = useState("");
  const [dayError, setDayError] = useState("");

  const hasFilters = query.trim() !== "" || selectedTags.length > 0;

  function handleAddDay(event) {
    event.preventDefault();

    const message = validateDayTitle(newDayTitle);
    if (message) {
      setDayError(message);
      return;
    }

    onAddDay(newDayTitle.trim());
    setNewDayTitle("");
    setDayError("");
  }

  return (
    <section
      aria-label="Search and filters"
      className="bg-slate-50 p-4 dark:bg-slate-900"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1 sm:max-w-sm">
            <label
              htmlFor="search-input"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Search activities
            </label>
            <input
              id="search-input"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search by title or notes..."
              className="mt-1 w-full rounded border border-slate-400 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-700 dark:text-white"
            />
          </div>

          <button
            type="button"
            onClick={onAddActivity}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Add activity (Ctrl + N)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
            Filter by tag:
          </span>
          {CATEGORY_TAGS.map((tag) => {
            const isSelected = selectedTags.includes(tag);
            const style = isSelected
              ? "bg-blue-700 text-white"
              : "bg-white text-slate-800 hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600";

            return (
              <button
                key={tag}
                type="button"
                onClick={() => onToggleTag(tag)}
                aria-pressed={isSelected}
                className={`rounded-full border border-slate-400 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 ${style}`}
              >
                {tag}
              </button>
            );
          })}

          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded px-2 py-1 text-sm text-blue-800 underline hover:text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-blue-300"
            >
              Clear filters
            </button>
          )}
        </div>

        <p role="status" className="text-sm text-slate-700 dark:text-slate-300">
          {hasFilters
            ? `${resultCount} activit${resultCount === 1 ? "y" : "ies"} match your filters`
            : ""}
        </p>

        <form
          onSubmit={handleAddDay}
          noValidate
          className="flex flex-wrap items-start gap-3"
        >
          <div>
            <label
              htmlFor="new-day-input"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              New day
            </label>
            <input
              id="new-day-input"
              type="text"
              value={newDayTitle}
              onChange={(event) => setNewDayTitle(event.target.value)}
              placeholder="e.g. Day 2: Alexandria"
              aria-invalid={dayError ? "true" : "false"}
              aria-describedby={dayError ? "new-day-error" : undefined}
              className="mt-1 w-64 max-w-full rounded border border-slate-400 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-700 dark:text-white"
            />
            {dayError && (
              <p
                id="new-day-error"
                className="mt-1 text-xs text-red-700 dark:text-red-400"
              >
                {dayError}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="mt-6 rounded-lg border border-slate-400 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Add day
          </button>
        </form>
      </div>
    </section>
  );
}
