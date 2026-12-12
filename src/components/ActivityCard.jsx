import { memo } from "react";
import { formatDuration, formatMoney } from "../utils/helpers";

const MOVE_KEYS = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
};

function ActivityCard({
  activity,
  index,
  currency,
  isDropTarget,
  onOpen,
  onDelete,
  onKeyboardMove,
  onDragStart,
  onDragOverCard,
  onDropOnCard,
}) {
  function handleDragStart(event) {
    event.dataTransfer.setData("text/plain", activity.id);
    event.dataTransfer.effectAllowed = "move";
    onDragStart(activity.id);
  }

  function handleDragOver(event) {
    event.preventDefault();
    onDragOverCard(index);
  }

  function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    const draggedId = event.dataTransfer.getData("text/plain");
    onDropOnCard(draggedId, index);
  }

  function handleTitleKeyDown(event) {
    const direction = MOVE_KEYS[event.key];
    if (event.altKey && direction) {
      event.preventDefault();
      onKeyboardMove(activity.id, direction);
    }
  }

  const dropStyle = isDropTarget ? "border-t-4 border-t-blue-600" : "";

  return (
    <article
      data-activity-id={activity.id}
      draggable="true"
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`flex h-36 cursor-grab flex-col rounded-lg border border-slate-300 bg-white p-3 shadow-sm transition hover:shadow-md active:cursor-grabbing dark:border-slate-600 dark:bg-slate-800 ${dropStyle}`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpen(activity.id)}
          onKeyDown={handleTitleKeyDown}
          aria-describedby="move-hint"
          className="truncate rounded text-left font-semibold text-slate-900 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
        >
          {activity.title}
        </button>
        <button
          type="button"
          onClick={() => onDelete(activity.id)}
          aria-label={`Delete ${activity.title}`}
          className="rounded px-1 text-slate-600 hover:bg-red-100 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-600 dark:text-slate-300 dark:hover:bg-red-900/40"
        >
          ×
        </button>
      </div>

      <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
        {activity.notes}
      </p>

      <div className="mt-auto flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
        <span>{formatDuration(Number(activity.duration))}</span>
        <span>{formatMoney(Number(activity.cost), currency)}</span>
      </div>

      <ul className="mt-2 flex flex-wrap gap-1" aria-label="Tags">
        {activity.tags.map((tag) => (
          <li
            key={tag}
            className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-900 dark:bg-blue-900 dark:text-blue-100"
          >
            {tag}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default memo(ActivityCard);
