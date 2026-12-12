import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Header from "./components/Header";
import Toolbar from "./components/Toolbar";
import ItineraryBoard from "./components/ItineraryBoard";
import ConfirmDialog from "./components/ConfirmDialog";
import Toast from "./components/Toast";
import { useTrip } from "./context/TripContext";
import {
  getTheme,
  setTheme,
  getCurrency,
  setCurrency,
} from "./services/storage";
import {
  buildFilterSearch,
  getTripTotals,
  isTypingInField,
  matchesFilters,
  readFiltersFromUrl,
} from "./utils/helpers";

const ActivityDetailModal = lazy(
  () => import("./components/ActivityDetailModal"),
);
const ConflictModal = lazy(() => import("./components/ConflictModal"));

function ModalFallback() {
  return (
    <div
      role="status"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 text-white"
    >
      Loading dialog...
    </div>
  );
}

export default function App() {
  const {
    trip,
    days,
    activities,
    canUndo,
    canRedo,
    pendingCount,
    conflict,
    showToast,
    resolveConflict,
    setTrip,
    addDay,
    addActivity,
    updateActivity,
    deleteActivity,
    loadSeed,
    undo,
    redo,
  } = useTrip();

  const [theme, updateTheme] = useState(getTheme());
  const [currency, updateCurrency] = useState(getCurrency());
  const [query, setQuery] = useState(
    () => readFiltersFromUrl(window.location.search).query,
  );
  const [selectedTags, setSelectedTags] = useState(
    () => readFiltersFromUrl(window.location.search).tags,
  );
  const [modal, setModal] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const totals = useMemo(
    () => getTripTotals(days, activities),
    [days, activities],
  );

  const resultCount = useMemo(() => {
    let count = 0;

    days
      .filter((day) => !day.archived)
      .forEach((day) => {
        day.activityIds.forEach((id) => {
          const activity = activities[id];
          if (activity && matchesFilters(activity, query, selectedTags))
            count += 1;
        });
      });

    return count;
  }, [days, activities, query, selectedTags]);

  const openAdd = useCallback(
    (dayId) => setModal({ activityId: null, dayId }),
    [],
  );
  const openActivity = useCallback(
    (activityId) => setModal({ activityId, dayId: null }),
    [],
  );
  const closeModal = useCallback(() => setModal(null), []);
  const askDelete = useCallback(
    (activityId) => setPendingDeleteId(activityId),
    [],
  );
  const cancelDelete = useCallback(() => setPendingDeleteId(null), []);

  const quickAdd = useCallback(() => {
    const firstDay = days.find((day) => !day.archived);
    if (!firstDay) {
      showToast("Add a day first.");
      return;
    }
    openAdd(firstDay.id);
  }, [days, openAdd, showToast]);

  const isDialogOpen =
    modal !== null || pendingDeleteId !== null || conflict !== null;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    setTheme(theme);

    return () => document.documentElement.classList.remove("dark");
  }, [theme]);

  useEffect(() => {
    setCurrency(currency);
  }, [currency]);

  useEffect(() => {
    const search = buildFilterSearch(query, selectedTags);
    if (search === window.location.search) return;

    window.history.replaceState(null, "", window.location.pathname + search);
  }, [query, selectedTags]);

  useEffect(() => {
    function handlePopState() {
      const filters = readFiltersFromUrl(window.location.search);
      setQuery(filters.query);
      setSelectedTags(filters.tags);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      const key = event.key.toLowerCase();
      const hasCtrl = event.ctrlKey || event.metaKey;

      const isUndo = hasCtrl && key === "z";
      const isRedo = hasCtrl && key === "y";
      const isQuickAdd =
        (hasCtrl && key === "n") || (event.altKey && event.code === "KeyN");

      if (!isUndo && !isRedo && !isQuickAdd) return;
      if (isTypingInField(document.activeElement)) return;
      if (isDialogOpen) return;

      event.preventDefault();

      if (isUndo) undo();
      if (isRedo) redo();
      if (isQuickAdd) quickAdd();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDialogOpen, undo, redo, quickAdd]);

  function handleToggleTag(tag) {
    setSelectedTags((previous) =>
      previous.includes(tag)
        ? previous.filter((item) => item !== tag)
        : [...previous, tag],
    );
  }

  function handleClearFilters() {
    setQuery("");
    setSelectedTags([]);
  }

  function handleSaveActivity(fields) {
    if (modal.activityId) {
      updateActivity(modal.activityId, fields);
    } else {
      addActivity(modal.dayId, fields);
    }

    showToast("Activity saved.", "success");
    closeModal();
  }

  async function handleLoadSeed() {
    try {
      const response = await fetch("/seed-data.json");
      if (!response.ok)
        throw new Error("Seed file not found. Run npm run seed first.");

      const data = await response.json();
      loadSeed(data);
      showToast(
        `Loaded ${Object.keys(data.activities).length} seed activities.`,
        "success",
      );
    } catch (error) {
      showToast(error.message);
    }
  }

  function handleConfirmDelete() {
    deleteActivity(pendingDeleteId);
    showToast("Activity deleted.", "success");
    setPendingDeleteId(null);
  }

  const modalActivity =
    modal && modal.activityId ? activities[modal.activityId] : null;
  const showModal = modal && (!modal.activityId || modalActivity);
  const pendingDeleteActivity = pendingDeleteId
    ? activities[pendingDeleteId]
    : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Header
        trip={trip}
        totals={totals}
        currency={currency}
        theme={theme}
        canUndo={canUndo}
        canRedo={canRedo}
        pendingCount={pendingCount}
        onCurrencyChange={updateCurrency}
        onToggleTheme={() => updateTheme(theme === "dark" ? "light" : "dark")}
        onSetBudget={(budget) => setTrip({ budget })}
        onUndo={undo}
        onRedo={redo}
        onLoadSeed={handleLoadSeed}
      />

      <Toolbar
        query={query}
        selectedTags={selectedTags}
        resultCount={resultCount}
        onQueryChange={setQuery}
        onToggleTag={handleToggleTag}
        onClearFilters={handleClearFilters}
        onAddDay={addDay}
        onAddActivity={quickAdd}
      />

      <main>
        <ItineraryBoard
          query={query}
          selectedTags={selectedTags}
          currency={currency}
          onOpenActivity={openActivity}
          onAddActivity={openAdd}
          onDeleteActivity={askDelete}
        />
      </main>

      {showModal && (
        <Suspense fallback={<ModalFallback />}>
          <ActivityDetailModal
            key={modal.activityId || "new-activity"}
            activity={modalActivity}
            currency={currency}
            onSave={handleSaveActivity}
            onClose={closeModal}
          />
        </Suspense>
      )}

      {conflict && (
        <Suspense fallback={<ModalFallback />}>
          <ConflictModal
            conflict={conflict}
            days={days}
            currency={currency}
            onResolve={resolveConflict}
          />
        </Suspense>
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete activity?"
        message={
          pendingDeleteActivity
            ? `"${pendingDeleteActivity.title}" will be removed. You can undo this with Ctrl + Z.`
            : "This activity will be removed."
        }
        onConfirm={handleConfirmDelete}
        onCancel={cancelDelete}
      />

      <Toast />
    </div>
  );
}
