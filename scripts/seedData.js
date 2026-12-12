import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";

const PLACES = {
  Transit: [
    "Airport transfer",
    "Metro ride downtown",
    "Train to Alexandria",
    "Taxi to the hotel",
    "Ferry across the Nile",
    "Bus to the pyramids",
    "Rental car pickup",
    "Domestic flight",
  ],
  Food: [
    "Koshary lunch",
    "Breakfast at the hotel",
    "Seafood dinner by the sea",
    "Street food tour",
    "Coffee at a local cafe",
    "Fresh juice stop",
    "Traditional ful and falafel",
    "Rooftop dinner",
  ],
  Sightseeing: [
    "Egyptian Museum visit",
    "Pyramids of Giza",
    "Khan el-Khalili bazaar",
    "Citadel of Saladin",
    "Library of Alexandria",
    "Sunset felucca ride",
    "Old Cairo walking tour",
    "Karnak Temple",
  ],
  Hotel: [
    "Hotel check-in",
    "Hotel check-out",
    "Luggage drop-off",
    "Spa session at the hotel",
    "Room upgrade request",
    "Hostel check-in",
  ],
};

const NOTES = [
  "Book ahead to avoid queues.",
  "Bring cash, cards may not be accepted.",
  "Best to go early in the morning.",
  "Check opening hours before leaving.",
  "Ask the hotel for a recommendation.",
  "Keep passports and tickets handy.",
  "Weather permitting.",
  "Good spot for photos.",
];

const DURATIONS = [15, 30, 45, 60, 90, 120];

const COST_RANGES = {
  Transit: [20, 300],
  Food: [50, 600],
  Sightseeing: [100, 800],
  Hotel: [800, 3000],
};

const DAY_PLAN = [
  { title: "Unscheduled Ideas", count: 200 },
  { title: "Day 1: Arrival", count: 40 },
  { title: "Day 2: Cairo", count: 40 },
  { title: "Day 3: Giza", count: 40 },
  { title: "Day 4: Alexandria", count: 40 },
  { title: "Day 5: Luxor", count: 40 },
  { title: "Day 6: Aswan", count: 40 },
  { title: "Day 7: Red Sea", count: 40 },
  { title: "Day 8: Departure", count: 40 },
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeActivity(dayId, now) {
  const mainTag = pick(Object.keys(PLACES));
  const tags = [mainTag];

  if (Math.random() < 0.25) {
    const extraTag = pick(Object.keys(PLACES));
    if (extraTag !== mainTag) tags.push(extraTag);
  }

  const [minCost, maxCost] = COST_RANGES[mainTag];

  return {
    id: randomUUID(),
    dayId,
    title: pick(PLACES[mainTag]),
    notes: pick(NOTES),
    duration: pick(DURATIONS),
    cost: randomBetween(minCost, maxCost),
    tags,
    version: 1,
    lastModifiedAt: now,
  };
}

function makeSeedData() {
  const now = Date.now();
  const days = [];
  const activities = {};

  DAY_PLAN.forEach((plan) => {
    const day = {
      id: randomUUID(),
      title: plan.title,
      archived: false,
      activityIds: [],
      version: 1,
      lastModifiedAt: now,
    };

    for (let i = 0; i < plan.count; i++) {
      const activity = makeActivity(day.id, now);
      activities[activity.id] = activity;
      day.activityIds.push(activity.id);
    }

    days.push(day);
  });

  return {
    trip: {
      name: "Egypt Grand Tour",
      budget: 150000,
      version: 1,
      lastModifiedAt: now,
    },
    days,
    activities,
  };
}

const data = makeSeedData();
writeFileSync("public/seed-data.json", JSON.stringify(data));

console.log(
  `Created public/seed-data.json with ${Object.keys(data.activities).length} activities.`,
);
