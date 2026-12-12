import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import ActivityCard from "./ActivityCard";
import InlineEditor from "./InlineEditor";
import {
  formatDuration,
  formatMoney,
  isOverpacked,
  matchesFilters,
} from "../utils/helpers";
import { validateDayTitle } from "../utils/validators";

const VIRTUAL_THRESHOLD = 30;
const CARD_HEIGHT = 144;
const CARD_GAP = 8;
const ROW_HEIGHT = CARD_HEIGHT + CARD_GAP;
const LIST_HEIGHT = 520;
const OVERSCAN = 3;

function DayColumn({
  day,
  dayActivities,
  query,
  selectedTags,
  currency,
  onRenameDay,
  onArchiveDay,
  onAddActivity,
  onOpenActivity,
  onDeleteActivity,
  onMoveActivity,
  onKeyboardMove,
  onDragStart,
  onAnnounce,
}) {
  const [isOver, setIsOver] = useState(false);
  const [dropIndex, setDropIndex] = useState(null);
  const [scrollTop, setScrollTop] = useState(0);
  const latest = useRef({ day, visible: [] });

  const totals = useMemo(() => {
    let duration = 0;
    let cost = 0;

    dayActivities.forEach((activity) => {
      duration += Number(activity.duration);
      cost += Number(activity.cost);
    });

    return { duration, cost };
  }, [dayActivities]);

  const visible = useMemo(
    () =>
      dayActivities.filter((activity) =>
        matchesFilters(activity, query, selectedTags),
      ),
    [dayActivities, query, selectedTags],
  );

  useEffect(() => {
    latest.current = { day, visible };
  }, [day, visible]);

  const handleDropOnCard = useCallback(
    (draggedId, visibleIndex) => {
      const current = latest.current;
      const target = current.visible[visibleIndex];

      setDropIndex(null);
      setIsOver(false);

      if (!target || target.id === draggedId) return;

      const otherIds = current.day.activityIds.filter((id) => id !== draggedId);
      const toIndex = otherIds.indexOf(target.id);

      onMoveActivity(draggedId, current.day.id, toIndex);
      onAnnounce(
        `Activity moved to ${current.day.title}, position ${toIndex + 1}`,
      );
    },
    [onMoveActivity, onAnnounce],
  );

  function handleDragOver(event) {
    event.preventDefault();
    setIsOver(true);

    const overCard = event.target.closest("article");
    if (!overCard) setDropIndex(null);
  }

  function handleDragLeave(event) {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsOver(false);
    setDropIndex(null);
  }

  function handleColumnDrop(event) {
    event.preventDefault();
    setIsOver(false);
    setDropIndex(null);

    const draggedId = event.dataTransfer.getData("text/plain");
    if (!draggedId) return;

    const otherIds = day.activityIds.filter((id) => id !== draggedId);

    onMoveActivity(draggedId, day.id, otherIds.length);
    onAnnounce(
      `Activity moved to ${day.title}, position ${otherIds.length + 1}`,
    );
  }

  const isVirtual = visible.length > VIRTUAL_THRESHOLD;
  let startIndex = 0;
  let endIndex = visible.length;

  if (isVirtual) {
    startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
    endIndex = Math.min(
      visible.length,
      Math.ceil((scrollTop + LIST_HEIGHT) / ROW_HEIGHT) + OVERSCAN,
    );
  }

  const shownCards = visible.slice(startIndex, endIndex);
  const overpacked = isOverpacked(totals.duration);
  const columnColor = isOver
    ? "bg-blue-100 ring-2 ring-blue-600 dark:bg-blue-900/40"
    : "bg-slate-200 dark:bg-slate-700";

  function renderCard(activity, index) {
    return (
      <ActivityCard
        activity={activity}
        index={index}
        currency={currency}
        isDropTarget={dropIndex === index}
        onOpen={onOpenActivity}
        onDelete={onDeleteActivity}
        onKeyboardMove={onKeyboardMove}
        onDragStart={onDragStart}
        onDragOverCard={setDropIndex}
        onDropOnCard={handleDropOnCard}
      />
    );
  }

  return (
    <section
      aria-label={`${day.title} column`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleColumnDrop}
      className={`flex w-80 shrink-0 flex-col rounded-xl p-3 ${columnColor}`}
    >
      <div className="flex items-start justify-between gap-2">
        <InlineEditor
          value={day.title}
          label="day"
          onSave={(title) => onRenameDay(day.id, title)}
          validate={validateDayTitle}
        />
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={() => onAddActivity(day.id)}
            aria-label={`Add activity to ${day.title}`}
            className="rounded px-2 py-1 text-sm font-medium text-blue-900 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-blue-200 dark:hover:bg-slate-600"
          >
            + Add
          </button>
          <button
            type="button"
            onClick={() => onArchiveDay(day.id, true)}
            aria-label={`Archive ${day.title}`}
            className="rounded px-2 py-1 text-sm text-slate-800 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-slate-200 dark:hover:bg-slate-600"
          >
            Archive
          </button>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-sm font-medium text-slate-800 dark:text-slate-100">
        <span>{formatDuration(totals.duration)}</span>
        <span>{formatMoney(totals.cost, currency)}</span>
      </div>

      <div role="status">
        {overpacked && (
          <p className="mt-2 inline-flex items-center gap-1 rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-900 dark:bg-red-900/50 dark:text-red-100">
            <span aria-hidden="true">⚠</span> Overpacked Day
          </p>
        )}
      </div>

      <div className="mt-3">
        {dayActivities.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-500 p-4 text-center text-sm text-slate-700 dark:text-slate-200">
            No activities yet. Add one or drag a card here.
          </p>
        )}

        {dayActivities.length > 0 && visible.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-500 p-4 text-center text-sm text-slate-700 dark:text-slate-200">
            No activities match your filters.
          </p>
        )}

        {visible.length > 0 && !isVirtual && (
          <div className="flex flex-col gap-2">
            {shownCards.map((activity, i) => (
              <div key={activity.id}>
                {renderCard(activity, startIndex + i)}
              </div>
            ))}
          </div>
        )}

        {isVirtual && (
          <div
            onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
            style={{ height: LIST_HEIGHT }}
            className="overflow-y-auto"
          >
            <div
              style={{
                height: visible.length * ROW_HEIGHT,
                position: "relative",
              }}
            >
              {shownCards.map((activity, i) => {
                const index = startIndex + i;
                return (
                  <div
                    key={activity.id}
                    style={{
                      position: "absolute",
                      top: index * ROW_HEIGHT,
                      left: 0,
                      right: 0,
                      height: CARD_HEIGHT,
                    }}
                  >
                    {renderCard(activity, index)}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function sameItems(first, second) {
  return (
    first.length === second.length &&
    first.every((item, i) => item === second[i])
  );
}

function haveSameProps(previous, next) {
  return Object.keys(next).every((key) => {
    if (key === "dayActivities")
      return sameItems(previous.dayActivities, next.dayActivities);
    return previous[key] === next[key];
  });
}

export default memo(DayColumn, haveSameProps);
