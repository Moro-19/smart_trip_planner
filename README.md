# Smart Trip Planner

Offline-first trip itinerary planner built with React, Vite and Tailwind CSS. SW302 Assignment 3.

**Author:** Marwan

## Features

- Day columns and activity cards with full CRUD (add, rename, archive, edit, delete)
- Live duration and cost totals per day, "Overpacked Day" warning above 12 hours
- Trip budget vs. total spend, display currency (L.E., USD, EUR), dark/light theme
- Search and tag filters synced to the URL (`?tag=Food&q=museum`)
- Custom drag and drop between and within columns, plus Alt + arrow keys for keyboard moves
- Undo / redo, optimistic updates with MSW, rollback on errors, conflict resolution, background sync
- Virtualized columns for 30+ cards, lazy-loaded modals, WCAG AA accessibility

## Setup

```
npm install
npm run dev
```

Other scripts:

| Script            | What it does                            |
| ----------------- | --------------------------------------- |
| `npm run dev`     | Start the dev server                    |
| `npm run build`   | Create the production build in `dist/`  |
| `npm run preview` | Preview the production build            |
| `npm run lint`    | Run ESLint (zero errors)                |
| `npm run format`  | Format all files with Prettier          |
| `npm run seed`    | Generate the 500+ activity dataset      |

## Seeding the 500+ activity dataset

1. Run `npm run seed`. This creates `public/seed-data.json` (520 activities across 9 days).
2. Start the app with `npm run dev`.
3. Click **Load 500+ seed activities (dev)** in the header.

## Keyboard shortcuts

- **Ctrl/Cmd + Z**: undo
- **Ctrl/Cmd + Y**: redo
- **Ctrl/Cmd + N** or **Alt + N**: quick-add activity (Chrome reserves Ctrl + N, so Alt + N is the working alternative)
- **Alt + arrow keys** on a focused card: move it between and within columns
- **Esc**: close any dialog

Shortcuts are ignored while typing in an input field.

## Testing the sync features

Use the **Mock server mode (dev)** dropdown in the header:

- **Fail with 500**: the next change is rolled back and an error toast appears
- **Conflict 409**: the next change opens the conflict modal
- To test offline sync, switch the browser to Offline in DevTools, make a change, then go back online

## Docs

- [Production build output](docs/build-output.png)
- [axe-core audit summary](docs/axe-summary.png) (0 critical, 0 serious)
- [React Profiler screenshot](docs/profiler.png)
- [Profiler analysis](docs/profiler-analysis.md)

## Architecture & Engineering Trade-offs

**Component hierarchy.** `main.jsx` starts the MSW worker, then renders `ErrorBoundary` → `TripProvider` → `App`. `App` owns the local UI state and renders `Header` (budget, totals, undo/redo, theme, currency), `Toolbar` (search, tag filters, add day) and `ItineraryBoard`. The board renders one `DayColumn` per active day, and each column renders its `ActivityCard`s. `ActivityDetailModal` and `ConflictModal` are lazy-loaded, while `ConfirmDialog` and `Toast` handle destructive confirmations and feedback.

**State management.** All trip data lives in one `useReducer` inside `TripProvider`, exposed through Context. The state holds `present`, `past`, `future`, a `pendingSync` queue and a `hydrated` flag. Components never change data directly. They call helpers like `addActivity` or `moveActivity`, which dispatch reducer actions. Every undoable action pushes the previous `present` onto `past` (capped at 50), so undo and redo just move a snapshot between the two stacks. Every day and activity has a UUID, a `version` and a `lastModifiedAt`, which the reducer updates on each change. Transient UI state (theme, currency, open modals, drag-over highlights, filters) stays in `useState`, so it does not re-render the whole context. Trip data is saved to localStorage in a `useEffect` and loaded on startup, so the app works fully offline.

**URL synchronization.** The search text and selected tags start from `URLSearchParams` and are written back with `history.replaceState` inside a `useEffect`, with a `popstate` listener for back and forward. They are never dispatched to the reducer, so refreshing or sharing `?tag=Food&q=museum` restores the filtered view without changing stored trip data.

**Optimistic updates and rollback.** `runAction` saves a snapshot of `present`, dispatches the action so the UI updates instantly, then sends the change to the MSW handler. On HTTP 500 it dispatches `ROLLBACK` with the snapshot. Because daily and budget totals are derived with `useMemo` instead of stored, they roll back automatically, and an error toast appears. On HTTP 409 the `ConflictModal` compares the local and server versions and the user picks which to keep. If the browser is offline or the request fails, the change goes into `pendingSync` and is flushed by the `online` event and a 45-second interval.

**Performance.** `ActivityCard` is wrapped in `React.memo`, handlers are stabilized with `useCallback`, and totals and filters use `useMemo`. `DayColumn` uses a custom `memo` comparison, so editing one card only re-renders its own column. Columns with more than 30 cards use custom windowing and render only the visible rows. The two modals are code-split with `React.lazy`, which shows up as separate chunks in the build output.

**Debugging challenge.** After installing Tailwind v4, the page rendered as plain unstyled HTML even though all the app logic worked. The cause was that `vite.config.js` had been edited but the dev server was never restarted, so the Tailwind plugin was not loaded. Saving the file and restarting `npm run dev` fixed it.