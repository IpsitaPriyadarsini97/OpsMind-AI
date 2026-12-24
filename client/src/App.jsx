import AISummary from "./AISummary";
import { useEffect, useState } from "react";
import IncidentForm from "./IncidentForm";
import EditIncident from "./EditIncident";
import { apiUrl, parseJsonResponse } from "./api.js";
import "./App.css";

function App() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [updateMessage, setUpdateMessage] = useState("");
  const [editingIncident, setEditingIncident] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchIncidents() {
      try {
        const response = await fetch(apiUrl("/api/incidents"), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load incidents");
        }

        const result = await parseJsonResponse(response);

        setIncidents(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Cannot load incidents. Check the backend.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchIncidents();

    return () => controller.abort();
  }, []);

  function clearFilters() {
    setSearch("");
    setStatusFilter("All");
    setSeverityFilter("All");
  }

  function handleCreated(incident) {
    setIncidents((previous) => [incident, ...previous]);
    clearFilters();
    setUpdateMessage("Incident created successfully!");
  }

  function handleUpdated(updatedIncident) {
    setIncidents((previous) =>
      previous.map((incident) =>
        incident._id === updatedIncident._id ? updatedIncident : incident,
      ),
    );

    setEditingIncident(null);
    setUpdateMessage("Incident updated successfully!");
  }

  async function updateStatus(id, status) {
    setUpdatingId(id);
    setUpdateMessage("");

    try {
      const response = await fetch(apiUrl(`/api/incidents/${id}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const result = await parseJsonResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Update failed");
      }

      setIncidents((previous) =>
        previous.map((incident) =>
          incident._id === id ? result.data : incident,
        ),
      );

      setUpdateMessage("Status updated successfully!");
    } catch (err) {
      setUpdateMessage(err.message || "Update failed");
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteIncident(id) {
    if (!window.confirm("Delete this incident permanently?")) {
      return;
    }

    setUpdatingId(id);
    setUpdateMessage("");

    try {
      const response = await fetch(apiUrl(`/api/incidents/${id}`), {
        method: "DELETE",
      });

      const result = await parseJsonResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Delete failed");
      }

      setIncidents((previous) =>
        previous.filter((incident) => incident._id !== id),
      );

      setUpdateMessage("Incident deleted successfully!");
    } catch (err) {
      setUpdateMessage(err.message || "Delete failed");
    } finally {
      setUpdatingId(null);
    }
  }

  async function sendChatMessage(event) {
    event.preventDefault();

    const message = chatInput.trim();

    if (!message || chatLoading) return;

    setChatError("");
    setChatLoading(true);

    setChatMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    setChatInput("");

    try {
      const response = await fetch(apiUrl("/api/chat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          messages: chatMessages,
        }),
      });

      const result = await parseJsonResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not generate a response.");
      }

      const reply = result.data?.message;

      if (!reply) {
        throw new Error("Empty response from AI.");
      }

      setChatMessages((previous) => [
        ...previous,
        { role: "assistant", content: reply },
      ]);
    } catch (err) {
      setChatError(err.message || "Could not generate a response.");
    } finally {
      setChatLoading(false);
    }
  }

  const openCount = incidents.filter(
    (incident) => incident.status === "Open",
  ).length;

  const investigatingCount = incidents.filter(
    (incident) => incident.status === "Investigating",
  ).length;

  const resolvedCount = incidents.filter(
    (incident) => incident.status === "Resolved",
  ).length;

  const severityStats = ["Critical", "High", "Medium", "Low"].map(
    (severity) => ({
      name: severity,
      count: incidents.filter((incident) => incident.severity === severity)
        .length,
    }),
  );

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch = [
      incident.title,
      incident.service,
      incident.description,
    ].some((value) =>
      (value || "").toLowerCase().includes(search.trim().toLowerCase()),
    );

    const matchesStatus =
      statusFilter === "All" || incident.status === statusFilter;

    const matchesSeverity =
      severityFilter === "All" || incident.severity === severityFilter;

    return matchesSearch && matchesStatus && matchesSeverity;
  });

  return (
    <main className="app-layout">
      <aside className="sidebar">
        <h2>⚡ OpsMind AI</h2>

        <nav>
          <a href="#overview">Dashboard</a>
          <a href="#analytics">Analytics</a>
          <a href="#ai-chat">AI Assistant</a>
          <a href="#add-incident">Add Incident</a>
          <a href="#incidents">Incidents</a>
        </nav>
      </aside>

      <div className="dashboard">
        <header id="overview">
          <h1>Operations Dashboard</h1>
          <p>Monitor and manage your incidents.</p>
        </header>

        {loading && <p>Loading dashboard...</p>}
        {error && <p role="alert">{error}</p>}

        {/* Dashboard Cards */}
        <section className="cards">
          <article className="card total">
            <h2>Total Incidents</h2>
            <strong>{incidents.length}</strong>
          </article>

          <article className="card open">
            <h2>Open</h2>
            <strong>{openCount}</strong>
          </article>

          <article className="card investigating">
            <h2>Investigating</h2>
            <strong>{investigatingCount}</strong>
          </article>

          <article className="card resolved">
            <h2>Resolved</h2>
            <strong>{resolvedCount}</strong>
          </article>
        </section>

        <section id="ai-chat" className="card ai-chat">
          <h2>AI Assistant</h2>
          <p className="chat-description">
            Ask for incident summaries, troubleshooting suggestions, or
            operational insights.
          </p>

          <div className="chat-messages" aria-live="polite">
            {chatMessages.length === 0 && (
              <p className="chat-empty">
                Start a conversation with the OpsMind AI assistant.
              </p>
            )}
            {chatMessages.map((item, index) => (
              <div
                className={`chat-message ${item.role}`}
                key={`${item.role}-${index}`}
              >
                <strong>{item.role === "user" ? "You" : "OpsMind AI"}</strong>
                <p>{item.content}</p>
              </div>
            ))}
            {chatLoading && (
              <div className="chat-message assistant">
                <strong>OpsMind AI</strong>
                <p>Generating response...</p>
              </div>
            )}
          </div>

          {chatError && (
            <p className="chat-error" role="alert">
              {chatError}
            </p>
          )}

          <form className="chat-form" onSubmit={sendChatMessage}>
            <input
              aria-label="Message OpsMind AI"
              placeholder="Ask about your incidents..."
              value={chatInput}
              maxLength={4000}
              disabled={chatLoading}
              onChange={(event) => setChatInput(event.target.value)}
            />
            <button type="submit" disabled={chatLoading || !chatInput.trim()}>
              {chatLoading ? "Sending..." : "Send"}
            </button>
          </form>
        </section>

        {/* Severity Analytics */}
        <section id="analytics" className="card analytics">
          <h2>Incidents by Severity</h2>

          {severityStats.map((item) => (
            <div className="chart-row" key={item.name}>
              <div className="chart-label">
                <span>{item.name}</span>
                <span>{item.count}</span>
              </div>

              <div className="chart-track">
                <div
                  className={`chart-bar ${item.name.toLowerCase()}`}
                  style={{
                    width: `${
                      incidents.length
                        ? (item.count / incidents.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </section>

        {/* Add Incident */}
        <section id="add-incident">
          <IncidentForm onCreated={handleCreated} />
        </section>

        {/* Edit Incident */}
        {editingIncident && (
          <section id="edit-incident">
            <EditIncident
              key={editingIncident._id}
              incident={editingIncident}
              onUpdated={handleUpdated}
              onCancel={() => setEditingIncident(null)}
            />
          </section>
        )}

        {/* Incident List */}
        <section id="incidents">
          <h2>Recent Incidents</h2>

          {/* Search and Filters */}
          <div className="filters">
            <input
              aria-label="Search incidents"
              placeholder="Search incidents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Investigating">Investigating</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              aria-label="Filter by severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <button type="button" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>

          {updateMessage && <p role="status">{updateMessage}</p>}

          {!loading && !error && filteredIncidents.length === 0 && (
            <p>
              {incidents.length === 0
                ? "No incidents yet."
                : "No matching incidents."}
            </p>
          )}

          {!loading &&
            !error &&
            filteredIncidents.map((incident) => (
              <article className="card incident-card" key={incident._id}>
                <h3>{incident.title}</h3>

                <p>{incident.description}</p>
                <p>Service: {incident.service}</p>
                <p>Severity: {incident.severity}</p>
                <p>Assigned to: {incident.assignedTo}</p>

                <span
                  className={`badge ${(incident.status || "Open").toLowerCase()}`}
                >
                  {incident.status}
                </span>

                <div className="actions">
                  <label>
                    Change Status{" "}
                    <select
                      value={incident.status}
                      disabled={updatingId !== null || editingIncident !== null}
                      onChange={(e) =>
                        updateStatus(incident._id, e.target.value)
                      }
                    >
                      <option value="Open">Open</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    disabled={updatingId !== null || editingIncident !== null}
                    onClick={() => {
                      setEditingIncident(incident);
                      setUpdateMessage("");

                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }}
                  >
                    Edit Incident
                  </button>

                  {incident.status !== "Resolved" && (
                    <button
                      type="button"
                      disabled={updatingId !== null || editingIncident !== null}
                      onClick={() => updateStatus(incident._id, "Resolved")}
                    >
                      Resolve Incident
                    </button>
                  )}

                  <button
                    type="button"
                    className="delete-button"
                    disabled={updatingId !== null || editingIncident !== null}
                    onClick={() => deleteIncident(incident._id)}
                  >
                    {updatingId === incident._id
                      ? "Processing..."
                      : "Delete Incident"}
                  </button>
                </div>
                <AISummary
                  key={`${incident._id}-${incident.updatedAt}`}
                  incidentId={incident._id}
                />
              </article>
            ))}
        </section>
      </div>
    </main>
  );
}

export default App;
