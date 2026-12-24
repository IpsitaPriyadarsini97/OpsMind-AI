import { useState } from "react";
import { apiUrl } from "./api.js";
import { parseJsonResponse } from "./api.js";

function EditIncident({ incident, onUpdated, onCancel }) {
  const [form, setForm] = useState({
    title: incident.title || "",
    description: incident.description || "",
    service: incident.service || "",
    severity: incident.severity || "Medium",
    assignedTo: incident.assignedTo || "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(apiUrl(`/api/incidents/${incident._id}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await parseJsonResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Update failed");
      }

      onUpdated(result.data);
    } catch (err) {
      setError(err.message || "Unable to update incident");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card incident-form edit-form" onSubmit={handleSubmit}>
      <h2>Edit Incident</h2>

      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          minLength={3}
          maxLength={120}
          required
        />
      </label>

      <label>
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          maxLength={2000}
          required
        />
      </label>

      <label>
        Service
        <input
          name="service"
          value={form.service}
          onChange={handleChange}
          maxLength={120}
          required
        />
      </label>

      <label>
        Severity
        <select name="severity" value={form.severity} onChange={handleChange}>
          <option>Critical</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </label>

      <label>
        Assigned To
        <input
          name="assignedTo"
          value={form.assignedTo}
          onChange={handleChange}
        />
      </label>

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </button>

      <button type="button" disabled={saving} onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
}

export default EditIncident;
