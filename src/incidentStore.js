/**
 * incidentStore.js
 * Lightweight module-level shared state for managing incidents.
 * No Redux or Context needed — uses a simple subscriber pattern.
 */

let incidents = [];
let subscribers = [];
let nextId = 1;

export function addIncident(geminiResult) {
  const incident = {
    id: nextId++,
    timestamp: new Date().toISOString(),
    status: "Pending",
    ...geminiResult,
  };
  incidents = [incident, ...incidents]; // newest first
  _notify();
  return incident;
}

export function updateIncidentStatus(id, status) {
  incidents = incidents.map((inc) =>
    inc.id === id ? { ...inc, status } : inc
  );
  _notify();
}

export function getIncidents() {
  return incidents;
}

export function subscribeToIncidents(cb) {
  subscribers.push(cb);
  return () => {
    subscribers = subscribers.filter((s) => s !== cb);
  };
}

function _notify() {
  subscribers.forEach((cb) => cb([...incidents]));
}
