const HISTORY_LIMIT = 50;

const UNDOABLE_ACTIONS = [
  "SET_TRIP",
  "ADD_DAY",
  "RENAME_DAY",
  "ARCHIVE_DAY",
  "ADD_ACTIVITY",
  "UPDATE_ACTIVITY",
  "DELETE_ACTIVITY",
  "MOVE_ACTIVITY",
];

export function createInitialTrip() {
  const now = Date.now();

  return {
    trip: { name: "My Trip", budget: 0, version: 1, lastModifiedAt: now },
    days: [
      {
        id: crypto.randomUUID(),
        title: "Unscheduled Ideas",
        archived: false,
        activityIds: [],
        version: 1,
        lastModifiedAt: now,
      },
    ],
    activities: {},
  };
}

export const initialState = {
  present: createInitialTrip(),
  past: [],
  future: [],
  pendingSync: [],
  hydrated: false,
};

function markChanged(item, now) {
  return { ...item, version: item.version + 1, lastModifiedAt: now };
}

function changeDay(days, dayId, changeFn) {
  return days.map((day) => (day.id === dayId ? changeFn(day) : day));
}

function setTrip(data, payload) {
  const trip = { ...markChanged(data.trip, payload.now), ...payload.changes };
  return { ...data, trip };
}

function addDay(data, payload) {
  const newDay = {
    id: payload.id,
    title: payload.title,
    archived: false,
    activityIds: [],
    version: 1,
    lastModifiedAt: payload.now,
  };

  return { ...data, days: [...data.days, newDay] };
}

function renameDay(data, payload) {
  const days = changeDay(data.days, payload.id, (day) => ({
    ...markChanged(day, payload.now),
    title: payload.title,
  }));

  return { ...data, days };
}

function archiveDay(data, payload) {
  const days = changeDay(data.days, payload.id, (day) => ({
    ...markChanged(day, payload.now),
    archived: payload.archived,
  }));

  return { ...data, days };
}

function addActivity(data, payload) {
  const newActivity = {
    title: "",
    notes: "",
    duration: 0,
    cost: 0,
    tags: [],
    ...payload.fields,
    id: payload.id,
    dayId: payload.dayId,
    version: 1,
    lastModifiedAt: payload.now,
  };

  const days = changeDay(data.days, payload.dayId, (day) => ({
    ...markChanged(day, payload.now),
    activityIds: [...day.activityIds, payload.id],
  }));

  return {
    ...data,
    days,
    activities: { ...data.activities, [payload.id]: newActivity },
  };
}

function updateActivity(data, payload) {
  const activity = data.activities[payload.id];
  if (!activity) return data;

  const updated = { ...markChanged(activity, payload.now), ...payload.changes };

  return {
    ...data,
    activities: { ...data.activities, [payload.id]: updated },
  };
}

function deleteActivity(data, payload) {
  const activity = data.activities[payload.id];
  if (!activity) return data;

  const activities = { ...data.activities };
  delete activities[payload.id];

  const days = changeDay(data.days, activity.dayId, (day) => ({
    ...markChanged(day, payload.now),
    activityIds: day.activityIds.filter((id) => id !== payload.id),
  }));

  return { ...data, days, activities };
}

function moveActivity(data, payload) {
  const activity = data.activities[payload.id];
  if (!activity) return data;

  const days = data.days.map((day) => {
    const isOldDay = day.id === activity.dayId;
    const isNewDay = day.id === payload.toDayId;
    if (!isOldDay && !isNewDay) return day;

    const ids = day.activityIds.filter((id) => id !== payload.id);
    if (isNewDay) {
      ids.splice(payload.toIndex, 0, payload.id);
    }

    return { ...markChanged(day, payload.now), activityIds: ids };
  });

  const moved = {
    ...markChanged(activity, payload.now),
    dayId: payload.toDayId,
  };

  return {
    ...data,
    days,
    activities: { ...data.activities, [payload.id]: moved },
  };
}

function replaceActivity(data, payload) {
  const serverActivity = payload.activity;
  const oldActivity = data.activities[serverActivity.id];
  const oldDayId = oldActivity ? oldActivity.dayId : null;

  const days = data.days.map((day) => {
    let ids = day.activityIds;

    if (day.id === oldDayId && oldDayId !== serverActivity.dayId) {
      ids = ids.filter((id) => id !== serverActivity.id);
    }

    if (day.id === serverActivity.dayId && !ids.includes(serverActivity.id)) {
      ids = [...ids, serverActivity.id];
    }

    return { ...day, activityIds: ids };
  });

  return {
    ...data,
    days,
    activities: { ...data.activities, [serverActivity.id]: serverActivity },
  };
}

function replaceDay(data, payload) {
  const days = changeDay(data.days, payload.day.id, () => payload.day);
  return { ...data, days };
}

function changeTrip(data, action) {
  switch (action.type) {
    case "SET_TRIP":
      return setTrip(data, action.payload);
    case "ADD_DAY":
      return addDay(data, action.payload);
    case "RENAME_DAY":
      return renameDay(data, action.payload);
    case "ARCHIVE_DAY":
      return archiveDay(data, action.payload);
    case "ADD_ACTIVITY":
      return addActivity(data, action.payload);
    case "UPDATE_ACTIVITY":
      return updateActivity(data, action.payload);
    case "DELETE_ACTIVITY":
      return deleteActivity(data, action.payload);
    case "MOVE_ACTIVITY":
      return moveActivity(data, action.payload);
    case "REPLACE_ACTIVITY":
      return replaceActivity(data, action.payload);
    case "REPLACE_DAY":
      return replaceDay(data, action.payload);
    default:
      return data;
  }
}

function saveToHistory(state, newPresent) {
  const past = [...state.past, state.present].slice(-HISTORY_LIMIT);
  return { ...state, present: newPresent, past, future: [] };
}

function undo(state) {
  if (state.past.length === 0) return state;

  const previous = state.past[state.past.length - 1];

  return {
    ...state,
    present: previous,
    past: state.past.slice(0, -1),
    future: [state.present, ...state.future],
  };
}

function redo(state) {
  if (state.future.length === 0) return state;

  const next = state.future[0];

  return {
    ...state,
    present: next,
    past: [...state.past, state.present].slice(-HISTORY_LIMIT),
    future: state.future.slice(1),
  };
}

export function tripReducer(state, action) {
  switch (action.type) {
    case "HYDRATE":
      return {
        ...state,
        present: action.payload.data,
        pendingSync: action.payload.pendingSync || [],
        past: [],
        future: [],
        hydrated: true,
      };

    case "UNDO":
      return undo(state);

    case "REDO":
      return redo(state);

    case "ROLLBACK":
      return { ...state, present: action.payload.snapshot };

    case "REPLACE_ACTIVITY":
    case "REPLACE_DAY":
      return { ...state, present: changeTrip(state.present, action) };

    case "ENQUEUE_SYNC":
      return { ...state, pendingSync: [...state.pendingSync, action.payload] };

    case "DEQUEUE_SYNC":
      return {
        ...state,
        pendingSync: state.pendingSync.filter(
          (mutation) => !action.payload.ids.includes(mutation.id),
        ),
      };

    default: {
      if (!UNDOABLE_ACTIONS.includes(action.type)) return state;

      const newPresent = changeTrip(state.present, action);
      if (newPresent === state.present) return state;

      return saveToHistory(state, newPresent);
    }
  }
}
