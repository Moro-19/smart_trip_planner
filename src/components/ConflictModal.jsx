import { useEffect, useRef } from "react";
import { formatDuration, formatMoney, trapFocus } from "../utils/helpers";

function getDayTitle(days, dayId) {
  const day = days.find((item) => item.id === dayId);
  return day ? day.title : "Unknown day";
}

function getRows(kind, local, server, days, currency) {
  if (kind === "day") {
    return [
      { label: "Title", mine: local.title, theirs: server.title },
      {
        label: "Archived",
        mine: local.archived ? "Yes" : "No",
        theirs: server.archived ? "Yes" : "No",
      },
    ];
  }

  return [
    { label: "Title", mine: local.title, theirs: server.title },
    {
      label: "Duration",
      mine: formatDuration(Number(local.duration)),
      theirs: formatDuration(Number(server.duration)),
    },
    {
      label: "Cost",
      mine: formatMoney(Number(local.cost), currency),
      theirs: formatMoney(Number(server.cost), currency),
    },
    {
      label: "Day",
      mine: getDayTitle(days, local.dayId),
      theirs: getDayTitle(days, server.dayId),
    },
  ];
}

export default function ConflictModal({ conflict, days, currency, onResolve }) {
  const dialogRef = useRef(null);
  const keepMineRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    keepMineRef.current.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onResolve("mine");
        return;
      }
      trapFocus(event, dialogRef.current);
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus) previousFocus.focus();
    };
  }, [onResolve]);

  const { change, serverEntity } = conflict;
  const rows = getRows(
    change.kind,
    change.entity,
    serverEntity,
    days,
    currency,
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="conflict-title"
        aria-describedby="conflict-description"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl dark:bg-slate-800"
      >
        <h2
          id="conflict-title"
          className="text-xl font-bold text-slate-900 dark:text-white"
        >
          Version conflict
        </h2>
        <p
          id="conflict-description"
          className="mt-2 text-sm text-slate-700 dark:text-slate-300"
        >
          This item was changed somewhere else. Choose which version to keep.
          Rows in yellow are different.
        </p>

        <table className="mt-4 w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            Your version compared with the server version
          </caption>
          <thead>
            <tr className="border-b border-slate-300 text-slate-900 dark:border-slate-600 dark:text-white">
              <th scope="col" className="p-2">
                Field
              </th>
              <th scope="col" className="p-2">
                Your version
              </th>
              <th scope="col" className="p-2">
                Server version
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isDifferent = row.mine !== row.theirs;
              const rowStyle = isDifferent
                ? "bg-yellow-100 font-semibold text-slate-900 dark:bg-yellow-900/40 dark:text-white"
                : "text-slate-800 dark:text-slate-200";

              return (
                <tr
                  key={row.label}
                  className={`border-b border-slate-200 dark:border-slate-700 ${rowStyle}`}
                >
                  <th scope="row" className="p-2">
                    {row.label}
                    {isDifferent && (
                      <span className="sr-only"> (different)</span>
                    )}
                  </th>
                  <td className="p-2">{row.mine}</td>
                  <td className="p-2">{row.theirs}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => onResolve("server")}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Use Server Version
          </button>
          <button
            ref={keepMineRef}
            type="button"
            onClick={() => onResolve("mine")}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Keep My Version
          </button>
        </div>
      </div>
    </div>
  );
}
