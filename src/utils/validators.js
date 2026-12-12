export const CATEGORY_TAGS = ["Transit", "Food", "Sightseeing", "Hotel"];

const MAX_TITLE_LENGTH = 100;
const MAX_NOTES_LENGTH = 500;
const MAX_DURATION_MINUTES = 1440;

export function validateActivity(fields) {
  const errors = {};

  const title = fields.title.trim();
  if (title === "") {
    errors.title = "Title is required.";
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or less.`;
  }

  if (fields.notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Notes must be ${MAX_NOTES_LENGTH} characters or less.`;
  }

  const duration = Number(fields.duration);
  if (fields.duration === "" || Number.isNaN(duration)) {
    errors.duration = "Duration must be a number.";
  } else if (!Number.isInteger(duration) || duration < 0) {
    errors.duration = "Duration must be a whole number of minutes.";
  } else if (duration > MAX_DURATION_MINUTES) {
    errors.duration = "Duration can't be more than 24 hours.";
  }

  const cost = Number(fields.cost);
  if (fields.cost === "" || Number.isNaN(cost)) {
    errors.cost = "Cost must be a number.";
  } else if (cost < 0) {
    errors.cost = "Cost can't be negative.";
  }

  const hasUnknownTag = fields.tags.some((tag) => !CATEGORY_TAGS.includes(tag));
  if (hasUnknownTag) {
    errors.tags = "Pick tags from the list only.";
  }

  return errors;
}

export function validateDayTitle(title) {
  const trimmed = title.trim();
  if (trimmed === "") return "Day name is required.";
  if (trimmed.length > MAX_TITLE_LENGTH) {
    return `Day name must be ${MAX_TITLE_LENGTH} characters or less.`;
  }
  return "";
}

export function validateBudget(value) {
  const budget = Number(value);
  if (value === "" || Number.isNaN(budget)) return "Budget must be a number.";
  if (budget < 0) return "Budget can't be negative.";
  return "";
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
