const DEVELOPMENT_API_URL = "http://localhost:5000";
const PRODUCTION_API_URL = "https://opsmind-ai-5rbd.onrender.com";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? DEVELOPMENT_API_URL : PRODUCTION_API_URL)
)
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export function apiUrl(path) {
  return `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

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
