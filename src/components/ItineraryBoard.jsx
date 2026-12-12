import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DayColumn from "./DayColumn";
import { useTrip } from "../context/TripContext";

export default function ItineraryBoard({
  query,
  selectedTags,
  currency,
  onOpenActivity,
  onAddActivity,
  onDeleteActivity,
}) {
  const { days, activities, hydrated, moveActivity, renameDay, archiveDay } =
    useTrip();
  const [announcement, setAnnouncement] = useState("");
  const dataRef = useRef({ days, activities });
  const focusIdRef = useRef(null);

  useEffect(() => {
    dataRef.current = { days, activities };
  }, [days, activities]);

  useEffect(() => {
    const activityId = focusIdRef.current;
    if (!activityId) return;

    focusIdRef.current = null;
    const button = document.querySelector(
      `[data-activity-id="${activityId}"] button`,
    );
    if (button) button.focus();
  }, [days]);

  const activeDays = useMemo(() => days.filter((day) => !day.archived), [days]);
  const archivedDays = useMemo(
    () => days.filter((day) => day.archived),
    [days],
  );

  const activitiesByDay = useMemo(() => {
    const result = {};

    days.forEach((day) => {
      result[day.id] = day.activityIds
        .map((id) => activities[id])
        .filter(Boolean);
    });

    return result;
  }, [days, activities]);

  const handleDragStart = useCallback((activityId) => {
    const activity = dataRef.current.activities[activityId];
    if (activity) setAnnouncement(`Picked up ${activity.title}`);
  }, []);

  const handleKeyboardMove = useCallback(
    (activityId, direction) => {
      const latest = dataRef.current;
      const activity = latest.activities[activityId];
      if (!activity) return;

      const columns = latest.days.filter((day) => !day.archived);
      const columnIndex = columns.findIndex((day) => day.id === activity.dayId);
      const column = columns[columnIndex];
      const position = column.activityIds.indexOf(activityId);

      let targetColumn = column;
      let toIndex = position;

      if (direction === "up") toIndex = position - 1;
      if (direction === "down") toIndex = position + 1;
      if (direction === "left") targetColumn = columns[columnIndex - 1];
      if (direction === "right") targetColumn = columns[columnIndex + 1];

      const noColumn = !targetColumn;
      const outOfRange =
        targetColumn === column &&
        (toIndex < 0 || toIndex >= column.activityIds.length);

      if (noColumn || outOfRange) {
        setAnnouncement("Can't move further in that direction");
        return;
      }

      if (targetColumn !== column) {
        toIndex = Math.min(position, targetColumn.activityIds.length);
      }

      moveActivity(activityId, targetColumn.id, toIndex);
      focusIdRef.current = activityId;
      setAnnouncement(
        `Moved ${activity.title} to ${targetColumn.title}, position ${toIndex + 1}`,
      );
    },
    [moveActivity],
  );

  if (!hydrated) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading itinerary"
        className="mx-auto flex max-w-7xl gap-4 overflow-x-auto p-4"
      >
        {[1, 2, 3].map((number) => (
          <div
            key={number}
            className="h-96 w-80 shrink-0 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700"
          />
        ))}
      </div>
    );
  }

  return (
    <section aria-label="Itinerary board" className="mx-auto max-w-7xl p-4">
      <p id="move-hint" className="sr-only">
        Press Alt plus an arrow key to move this activity.
      </p>
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {activeDays.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-500 p-8 text-center text-slate-700 dark:text-slate-200">
          No days yet. Add a day to start planning your trip.
        </p>
      )}

      {activeDays.length > 0 && (
        <div className="flex items-start gap-4 overflow-x-auto pb-4">
          {activeDays.map((day) => (
            <DayColumn
              key={day.id}
              day={day}
              dayActivities={activitiesByDay[day.id]}
              query={query}
              selectedTags={selectedTags}
              currency={currency}
              onRenameDay={renameDay}
              onArchiveDay={archiveDay}
              onAddActivity={onAddActivity}
              onOpenActivity={onOpenActivity}
              onDeleteActivity={onDeleteActivity}
              onMoveActivity={moveActivity}
              onKeyboardMove={handleKeyboardMove}
              onDragStart={handleDragStart}
              onAnnounce={setAnnouncement}
            />
          ))}
        </div>
      )}

      {archivedDays.length > 0 && (
        <section aria-label="Archived days" className="mt-6">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Archived days
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {archivedDays.map((day) => (
              <li
                key={day.id}
                className="flex items-center gap-2 rounded-lg border border-slate-400 px-3 py-1 text-sm text-slate-800 dark:text-slate-100"
              >
                <span>{day.title}</span>
                <button
                  type="button"
                  onClick={() => archiveDay(day.id, false)}
                  aria-label={`Restore ${day.title}`}
                  className="rounded px-2 text-blue-800 underline focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-blue-300"
                >
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
