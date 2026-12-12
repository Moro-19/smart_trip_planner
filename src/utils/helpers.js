export const OVERPACKED_MINUTES = 720;

const CURRENCY_RATES = {
  EGP: 1,
  USD: 0.021,
  EUR: 0.019,
};

const CURRENCY_LABELS = {
  EGP: "L.E.",
  USD: "$",
  EUR: "€",
};

export const CURRENCIES = Object.keys(CURRENCY_RATES);

export function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function formatMoney(amountInEgp, currency) {
  const converted = (amountInEgp * CURRENCY_RATES[currency]).toFixed(2);
  const label = CURRENCY_LABELS[currency];

  if (currency === "EGP") return `${converted} ${label}`;
  return `${label}${converted}`;
}

export function getDayTotals(day, activities) {
  let duration = 0;
  let cost = 0;

  day.activityIds.forEach((id) => {
    const activity = activities[id];
    if (!activity) return;
    duration += Number(activity.duration);
    cost += Number(activity.cost);
  });

  return { duration, cost, count: day.activityIds.length };
}

export function getTripTotals(days, activities) {
  let duration = 0;
  let cost = 0;
  let count = 0;

  days
    .filter((day) => !day.archived)
    .forEach((day) => {
      const dayTotals = getDayTotals(day, activities);
      duration += dayTotals.duration;
      cost += dayTotals.cost;
      count += dayTotals.count;
    });

  return { duration, cost, count };
}

export function isOverpacked(totalMinutes) {
  return totalMinutes > OVERPACKED_MINUTES;
}

export function matchesFilters(activity, query, selectedTags) {
  const searchTerm = query.trim().toLowerCase();

  const matchesSearch =
    !searchTerm ||
    activity.title.toLowerCase().includes(searchTerm) ||
    activity.notes.toLowerCase().includes(searchTerm);

  const matchesTags =
    selectedTags.length === 0 ||
    activity.tags.some((tag) => selectedTags.includes(tag));

  return matchesSearch && matchesTags;
}

export function readFiltersFromUrl(search) {
  const params = new URLSearchParams(search);

  return {
    query: params.get("q") || "",
    tags: params.getAll("tag"),
  };
}

export function buildFilterSearch(query, tags) {
  const params = new URLSearchParams();

  if (query.trim()) params.set("q", query.trim());
  tags.forEach((tag) => params.append("tag", tag));

  const search = params.toString();
  return search ? `?${search}` : "";
}

export function isTypingInField(element) {
  if (!element) return false;

  const tag = element.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    element.isContentEditable
  );
}

export function trapFocus(event, container) {
  if (event.key !== "Tab" || !container) return;

  const focusable = container.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  );
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
