import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { TripContext } from "./TripContext";
import { tripReducer, initialState } from "./tripReducer";
import { loadTrip, saveTrip } from "../services/storage";
import { sendChange } from "../services/api";

const SYNC_INTERVAL_MS = 45000;

function getChangeTarget(action) {
  switch (action.type) {
    case "SET_TRIP":
      return { kind: "trip", entityId: "trip" };
    case "ADD_DAY":
    case "RENAME_DAY":
    case "ARCHIVE_DAY":
      return { kind: "day", entityId: action.payload.id };
    default:
      return { kind: "activity", entityId: action.payload.id };
  }
}

function findEntity(data, target) {
  if (target.kind === "trip") return data.trip;
  if (target.kind === "day")
    return data.days.find((day) => day.id === target.entityId);
  return data.activities[target.entityId] || null;
}

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  const [toasts, setToasts] = useState([]);
  const [conflict, setConflict] = useState(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const saved = loadTrip();
    const startData = saved || { data: initialState.present, pendingSync: [] };
    dispatch({ type: "HYDRATE", payload: startData });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    saveTrip(state.present, state.pendingSync);
  }, [state.hydrated, state.present, state.pendingSync]);

  const showToast = useCallback((message, type = "error") => {
    const toast = { id: crypto.randomUUID(), message, type };
    setToasts((previous) => [...previous, toast]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const sendToServer = useCallback(
    async (change, snapshot) => {
      try {
        await sendChange(change);
      } catch (error) {
        if (error.status === 500) {
          dispatch({ type: "ROLLBACK", payload: { snapshot } });
          showToast("Server error. Your last change was undone.");
        } else if (error.status === 409) {
          setConflict({ change, serverEntity: error.serverEntity });
        } else {
          dispatch({ type: "ENQUEUE_SYNC", payload: change });
        }
      }
    },
    [showToast],
  );

  const runAction = useCallback(
    (action) => {
      const snapshot = stateRef.current.present;
      const nextPresent = tripReducer(stateRef.current, action).present;
      dispatch(action);

      const target = getChangeTarget(action);
      const change = {
        id: crypto.randomUUID(),
        ...target,
        action,
        entity: findEntity(nextPresent, target),
      };

      if (!navigator.onLine) {
        dispatch({ type: "ENQUEUE_SYNC", payload: change });
        return;
      }

      sendToServer(change, snapshot);
    },
    [sendToServer],
  );

  const flushQueue = useCallback(async () => {
    const pending = stateRef.current.pendingSync;
    if (pending.length === 0 || !navigator.onLine) return;

    const sentIds = [];

    for (const change of pending) {
      try {
        await sendChange(change);
        sentIds.push(change.id);
      } catch (error) {
        if (error.status === 409) {
          setConflict({ change, serverEntity: error.serverEntity });
          sentIds.push(change.id);
        } else {
          break;
        }
      }
    }

    if (sentIds.length > 0) {
      dispatch({ type: "DEQUEUE_SYNC", payload: { ids: sentIds } });
    }
  }, []);

  useEffect(() => {
    window.addEventListener("online", flushQueue);
    const timer = setInterval(flushQueue, SYNC_INTERVAL_MS);

    return () => {
      window.removeEventListener("online", flushQueue);
      clearInterval(timer);
    };
  }, [flushQueue]);

  const resolveConflict = useCallback(
    (choice) => {
      if (!conflict) return;
      const { change, serverEntity } = conflict;

      if (choice === "server" && change.kind === "activity") {
        dispatch({
          type: "REPLACE_ACTIVITY",
          payload: { activity: serverEntity },
        });
      }

      if (choice === "server" && change.kind === "day") {
        dispatch({ type: "REPLACE_DAY", payload: { day: serverEntity } });
      }

      if (choice === "mine") {
        const forcedChange = {
          ...change,
          id: crypto.randomUUID(),
          force: true,
        };
        sendChange(forcedChange).catch(() => {
          dispatch({ type: "ENQUEUE_SYNC", payload: forcedChange });
        });
      }

      setConflict(null);
    },
    [conflict],
  );

  const setTrip = useCallback(
    (changes) =>
      runAction({ type: "SET_TRIP", payload: { changes, now: Date.now() } }),
    [runAction],
  );

  const addDay = useCallback(
    (title) =>
      runAction({
        type: "ADD_DAY",
        payload: { id: crypto.randomUUID(), title, now: Date.now() },
      }),
    [runAction],
  );

  const renameDay = useCallback(
    (id, title) =>
      runAction({
        type: "RENAME_DAY",
        payload: { id, title, now: Date.now() },
      }),
    [runAction],
  );

  const archiveDay = useCallback(
    (id, archived) =>
      runAction({
        type: "ARCHIVE_DAY",
        payload: { id, archived, now: Date.now() },
      }),
    [runAction],
  );

  const addActivity = useCallback(
    (dayId, fields) =>
      runAction({
        type: "ADD_ACTIVITY",
        payload: { id: crypto.randomUUID(), dayId, fields, now: Date.now() },
      }),
    [runAction],
  );

  const updateActivity = useCallback(
    (id, changes) =>
      runAction({
        type: "UPDATE_ACTIVITY",
        payload: { id, changes, now: Date.now() },
      }),
    [runAction],
  );

  const deleteActivity = useCallback(
    (id) =>
      runAction({ type: "DELETE_ACTIVITY", payload: { id, now: Date.now() } }),
    [runAction],
  );

  const moveActivity = useCallback(
    (id, toDayId, toIndex) =>
      runAction({
        type: "MOVE_ACTIVITY",
        payload: { id, toDayId, toIndex, now: Date.now() },
      }),
    [runAction],
  );

  const loadSeed = useCallback((data) => {
    dispatch({ type: "HYDRATE", payload: { data, pendingSync: [] } });
  }, []);

  const undo = useCallback(() => dispatch({ type: "UNDO" }), []);
  const redo = useCallback(() => dispatch({ type: "REDO" }), []);

  const value = useMemo(
    () => ({
      trip: state.present.trip,
      days: state.present.days,
      activities: state.present.activities,
      hydrated: state.hydrated,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      pendingCount: state.pendingSync.length,
      toasts,
      conflict,
      showToast,
      dismissToast,
      resolveConflict,
      setTrip,
      addDay,
      renameDay,
      archiveDay,
      addActivity,
      updateActivity,
      deleteActivity,
      moveActivity,
      loadSeed,
      undo,
      redo,
    }),
    [
      state,
      toasts,
      conflict,
      showToast,
      dismissToast,
      resolveConflict,
      setTrip,
      addDay,
      renameDay,
      archiveDay,
      addActivity,
      updateActivity,
      deleteActivity,
      moveActivity,
      loadSeed,
      undo,
      redo,
    ],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}
