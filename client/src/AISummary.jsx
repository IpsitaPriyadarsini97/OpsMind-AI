import { useState } from "react";
import { apiUrl } from "./api.js";
import { parseJsonResponse } from "./api.js";

function AISummary({ incidentId }) {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateSummary() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(apiUrl(`/api/incidents/${incidentId}/summary`), {
        method: "POST",
      });

      const result = await parseJsonResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Summary failed");
      }

      setSummary(result.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ai-summary">
      <button type="button" disabled={loading} onClick={generateSummary}>
        {loading ? "Generating..." : "Generate AI Summary"}
      </button>

      {summary && (
        <div>
          <h4>AI Summary</h4>
          <p>{summary}</p>
        </div>
      )}

      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export default AISummary;
