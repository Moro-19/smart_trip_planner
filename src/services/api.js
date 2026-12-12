const CHANGES_URL = "/api/changes";

export async function sendChange(change) {
  const response = await fetch(CHANGES_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(change),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));

    const error = new Error(
      body.message || `Request failed (status ${response.status})`,
    );
    error.status = response.status;
    error.serverEntity = body.serverEntity;
    throw error;
  }

  return response.json();
}
