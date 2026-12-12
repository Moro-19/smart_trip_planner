import { http, HttpResponse, delay } from "msw";

const LATENCY_MS = 800;

let serverMode = "normal";

export function setServerMode(mode) {
  serverMode = mode;
}

export function getServerMode() {
  return serverMode;
}

function makeServerVersion(entity) {
  const serverVersion = {
    ...entity,
    title: entity.title + " (edited elsewhere)",
    version: entity.version + 1,
    lastModifiedAt: Date.now(),
  };

  if (entity.cost !== undefined) {
    serverVersion.cost = entity.cost + 100;
    serverVersion.duration = entity.duration + 30;
  }

  return serverVersion;
}

export const handlers = [
  http.post("/api/changes", async ({ request }) => {
    const change = await request.json();
    await delay(LATENCY_MS);

    if (change.force) {
      return HttpResponse.json({ ok: true });
    }

    if (serverMode === "error500") {
      return HttpResponse.json(
        { message: "Simulated server error" },
        { status: 500 },
      );
    }

    const canConflict = change.kind !== "trip" && change.entity;

    if (serverMode === "conflict409" && canConflict) {
      return HttpResponse.json(
        {
          message: "Version conflict",
          serverEntity: makeServerVersion(change.entity),
        },
        { status: 409 },
      );
    }

    return HttpResponse.json({ ok: true });
  }),
];
