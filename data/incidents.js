const incidents = [
  {
    id: "inc-aegis-001",
    title: "Unusual outbound traffic spike",
    severity: "high",
    status: "open",
    source: "AEGIS monitor",
    details: "Traffic volume exceeded the normal outbound baseline for edge gateway traffic.",
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
  {
    id: "inc-aegis-002",
    title: "CPU saturation on API node",
    severity: "medium",
    status: "investigating",
    source: "AEGIS monitor",
    details: "Current load remained elevated above threshold long enough to trigger an alert.",
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  },
];

let uuidModulePromise;

async function createIncidentId() {
  uuidModulePromise ??= import("uuid");
  const { v4 } = await uuidModulePromise;

  return `inc-${v4()}`;
}

function getIncidents() {
  return incidents;
}

function getIncidentById(id) {
  return incidents.find((incident) => incident.id === id) ?? null;
}

async function createIncident(payload = {}) {
  const timestamp = new Date().toISOString();
  const incident = {
    id: await createIncidentId(),
    title: payload.title || "Suspicious activity detected",
    severity: payload.severity || "medium",
    status: payload.status || "open",
    source: payload.source || "AEGIS monitor",
    details: payload.details || "Incident created from the AEGIS backend scaffold.",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  incidents.unshift(incident);

  return incident;
}

module.exports = {
  createIncident,
  getIncidentById,
  getIncidents,
};
