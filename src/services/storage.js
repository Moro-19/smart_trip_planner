const TRIP_KEY = "smartTripData";
const SYNC_KEY = "smartTripPendingSync";
const THEME_KEY = "smartTripTheme";
const CURRENCY_KEY = "smartTripCurrency";

export function loadTrip() {
  const rawTrip = localStorage.getItem(TRIP_KEY);
  if (!rawTrip) return null;

  try {
    const data = JSON.parse(rawTrip);
    const rawSync = localStorage.getItem(SYNC_KEY);
    const pendingSync = rawSync ? JSON.parse(rawSync) : [];
    return { data, pendingSync };
  } catch (error) {
    console.error("Could not read saved trip:", error);
    return null;
  }
}

export function saveTrip(data, pendingSync) {
  try {
    localStorage.setItem(TRIP_KEY, JSON.stringify(data));
    localStorage.setItem(SYNC_KEY, JSON.stringify(pendingSync));
  } catch (error) {
    console.error("Could not save trip:", error);
  }
}

export function getTheme() {
  return localStorage.getItem(THEME_KEY) || "light";
}

export function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

export function getCurrency() {
  return localStorage.getItem(CURRENCY_KEY) || "EGP";
}

export function setCurrency(currency) {
  localStorage.setItem(CURRENCY_KEY, currency);
}
