// System Health Monitor - Simulated infrastructure status

let systemState = {
  pump: { status: 'Running', healthy: true },
  valve1: { status: 'Open', healthy: true },
  valve2: { status: 'Closed', healthy: true },
  uvModule: { status: 'Active', healthy: true },
  sensors: { status: 'Operational', healthy: true },
  lastUpdated: new Date().toISOString(),
};

function getSystemHealth() {
  // Simulate occasional issues (5% chance per call)
  const updated = { ...systemState };

  // Randomly fluctuate minor states
  if (Math.random() < 0.05) {
    updated.pump = { status: 'Standby', healthy: true };
  } else {
    updated.pump = { status: 'Running', healthy: true };
  }

  if (Math.random() < 0.02) {
    updated.sensors = { status: 'Reconnecting...', healthy: false };
  } else {
    updated.sensors = { status: 'Operational', healthy: true };
  }

  updated.lastUpdated = new Date().toISOString();
  systemState = updated;

  const overallHealthy = Object.values(updated)
    .filter(v => typeof v === 'object' && v !== null && 'healthy' in v)
    .every(v => v.healthy);

  return {
    components: {
      pump: updated.pump,
      valve1: updated.valve1,
      valve2: updated.valve2,
      uvModule: updated.uvModule,
      sensors: updated.sensors,
    },
    overallHealthy,
    lastUpdated: updated.lastUpdated,
  };
}

function updateComponentStatus(component, status, healthy) {
  if (systemState[component]) {
    systemState[component] = { status, healthy };
  }
}

module.exports = { getSystemHealth, updateComponentStatus };
