import { useState } from "react";
import InlineEditor from "./InlineEditor";
import { CURRENCIES, formatMoney } from "../utils/helpers";
import { validateBudget } from "../utils/validators";
import { getServerMode, setServerMode } from "../mocks/handlers";

export default function Header({
  trip,
  totals,
  currency,
  theme,
  canUndo,
  canRedo,
  pendingCount,
  onCurrencyChange,
  onToggleTheme,
  onSetBudget,
  onUndo,
  onRedo,
  onLoadSeed,
}) {
  const [serverMode, setServerModeState] = useState(getServerMode());

  const isOverBudget = trip.budget > 0 && totals.cost > trip.budget;
  const percentUsed =
    trip.budget > 0 ? Math.min((totals.cost / trip.budget) * 100, 100) : 0;
  const barColor = isOverBudget ? "bg-red-700" : "bg-green-700";

  function handleServerModeChange(event) {
    setServerMode(event.target.value);
    setServerModeState(event.target.value);
  }

  function handleBudgetSave(value) {
    onSetBudget(Number(value));
  }

  return (
    <header className="bg-white p-4 shadow-md dark:bg-slate-800">
      <div className="mx-auto flex max-w-7xl flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Smart Trip Planner
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo"
              className="rounded-lg border border-slate-400 px-3 py-1 text-sm text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo"
              className="rounded-lg border border-slate-400 px-3 py-1 text-sm text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Redo
            </button>

            <label htmlFor="currency-select" className="sr-only">
              Display currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(event) => onCurrencyChange(event.target.value)}
              className="rounded-lg border border-slate-400 px-2 py-1 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-700 dark:text-white"
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={theme === "dark"}
              className="rounded-lg border border-slate-400 px-3 py-1 text-sm text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase text-slate-600 dark:text-slate-300">
              Total spend
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              {formatMoney(totals.cost, currency)}
              <span className="text-sm font-normal text-slate-600 dark:text-slate-300">
                {" "}
                of {formatMoney(trip.budget, currency)}
              </span>
            </p>
            <div className="mt-1 h-2 w-full rounded bg-slate-200 dark:bg-slate-600">
              <div
                className={`h-2 rounded ${barColor}`}
                style={{ width: `${percentUsed}%` }}
              />
            </div>
            <p
              role="status"
              className="mt-1 text-xs font-semibold text-red-700 dark:text-red-400"
            >
              {isOverBudget ? "Over budget" : ""}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-slate-600 dark:text-slate-300">
              Trip budget (L.E.)
            </p>
            <InlineEditor
              value={String(trip.budget)}
              label="trip budget"
              onSave={handleBudgetSave}
              validate={validateBudget}
            />
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-slate-600 dark:text-slate-300">
              Scheduled activities
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              {totals.count}
            </p>
            {pendingCount > 0 && (
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {pendingCount} change{pendingCount === 1 ? "" : "s"} waiting to
                sync
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-600">
          <label
            htmlFor="server-mode"
            className="text-xs text-slate-700 dark:text-slate-300"
          >
            Mock server mode (dev)
          </label>
          <select
            id="server-mode"
            value={serverMode}
            onChange={handleServerModeChange}
            className="rounded border border-slate-400 px-2 py-1 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-700 dark:text-white"
          >
            <option value="normal">Normal</option>
            <option value="error500">Fail with 500</option>
            <option value="conflict409">Conflict 409</option>
          </select>

          <button
            type="button"
            onClick={onLoadSeed}
            className="ml-auto rounded border border-slate-400 px-2 py-1 text-xs text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Load 500+ seed activities (dev)
          </button>
        </div>
      </div>
    </header>
  );
}
