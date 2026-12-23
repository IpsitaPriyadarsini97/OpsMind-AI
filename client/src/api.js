export async function parseJsonResponse(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      response.ok
        ? "The server returned an invalid JSON response."
        : `The server returned ${response.status} ${response.statusText}.`,
    );
  }
}
