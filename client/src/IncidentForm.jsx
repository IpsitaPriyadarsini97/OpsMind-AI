import { useState } from "react";
import { apiUrl } from "./api.js";
import { parseJsonResponse } from "./api.js";

const initialForm = {
  title: "",
  description: "",
  service: "",
  severity: "Medium",
  status: "Open",
  assignedTo: "",
};

function IncidentForm({ onCreated }) {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(apiUrl("/api/incidents"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          assignedTo: form.assignedTo.trim() || "Unassigned",
        }),
      });

      const result = await parseJsonResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Incident save failed");
      }

      onCreated(result.data);
      setForm(initialForm);
      setMessage("Incident created successfully!");
    } catch (error) {
      setMessage(error.message || "Incident save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card incident-form" onSubmit={handleSubmit}>
      <h2>Add Incident</h2>

      <input
        name="title"
        placeholder="Incident title"
        value={form.title}
        onChange={handleChange}
        minLength={3}
        maxLength={120}
        required
      />

      <textarea
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleChange}
        maxLength={2000}
        required
      />

      <input
        name="service"
        placeholder="Affected service"
        value={form.service}
        onChange={handleChange}
        maxLength={120}
        required
      />

      <select name="severity" value={form.severity} onChange={handleChange}>
        {["Critical", "High", "Medium", "Low"].map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>

      <select name="status" value={form.status} onChange={handleChange}>
        {["Open", "Investigating", "Resolved"].map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>

      <input
        name="assignedTo"
        placeholder="Assigned to (optional)"
        value={form.assignedTo}
        onChange={handleChange}
      />

      <button disabled={saving} type="submit">
        {saving ? "Saving..." : "Add Incident"}
      </button>

      {message && <p>{message}</p>}
    </form>
  );
}

export default IncidentForm;
