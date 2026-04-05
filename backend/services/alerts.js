// Alert System - Threshold-based alert generator

const THRESHOLDS = {
  tds: { warning: 400, critical: 500, unit: 'ppm', label: 'TDS' },
  ph: { lowWarning: 6.8, lowCritical: 6.5, highWarning: 8.2, highCritical: 8.5, unit: 'pH', label: 'pH' },
  turbidity: { warning: 30, critical: 50, unit: 'NTU', label: 'Turbidity' },
  temperature: { warning: 35, critical: 40, unit: '°C', label: 'Temperature' },
  orp: { lowWarning: 400, lowCritical: 300, unit: 'mV', label: 'ORP' },
  waterLevel: { lowWarning: 30, lowCritical: 20, unit: '%', label: 'Water Level' },
};

function checkThresholds(reading) {
  const alerts = [];

  // TDS
  if (reading.tds > THRESHOLDS.tds.critical) {
    alerts.push({ sensor: 'TDS', value: reading.tds, severity: 'CRITICAL', message: `TDS level critically high at ${reading.tds.toFixed(1)} ppm (threshold: ${THRESHOLDS.tds.critical} ppm)` });
  } else if (reading.tds > THRESHOLDS.tds.warning) {
    alerts.push({ sensor: 'TDS', value: reading.tds, severity: 'WARNING', message: `TDS level elevated at ${reading.tds.toFixed(1)} ppm` });
  }

  // pH
  if (reading.ph < THRESHOLDS.ph.lowCritical || reading.ph > THRESHOLDS.ph.highCritical) {
    alerts.push({ sensor: 'pH', value: reading.ph, severity: 'CRITICAL', message: `pH critically ${reading.ph < 7 ? 'low' : 'high'} at ${reading.ph.toFixed(2)}` });
  } else if (reading.ph < THRESHOLDS.ph.lowWarning || reading.ph > THRESHOLDS.ph.highWarning) {
    alerts.push({ sensor: 'pH', value: reading.ph, severity: 'WARNING', message: `pH ${reading.ph < 7 ? 'low' : 'high'} at ${reading.ph.toFixed(2)}` });
  }

  // Turbidity
  if (reading.turbidity > THRESHOLDS.turbidity.critical) {
    alerts.push({ sensor: 'Turbidity', value: reading.turbidity, severity: 'CRITICAL', message: `Turbidity critically high at ${reading.turbidity.toFixed(1)} NTU` });
  } else if (reading.turbidity > THRESHOLDS.turbidity.warning) {
    alerts.push({ sensor: 'Turbidity', value: reading.turbidity, severity: 'WARNING', message: `Turbidity elevated at ${reading.turbidity.toFixed(1)} NTU` });
  }

  // Temperature
  if (reading.temperature > THRESHOLDS.temperature.critical) {
    alerts.push({ sensor: 'Temperature', value: reading.temperature, severity: 'CRITICAL', message: `Temperature critically high at ${reading.temperature.toFixed(1)}°C` });
  } else if (reading.temperature > THRESHOLDS.temperature.warning) {
    alerts.push({ sensor: 'Temperature', value: reading.temperature, severity: 'WARNING', message: `Temperature elevated at ${reading.temperature.toFixed(1)}°C` });
  }

  // ORP
  if (reading.orp < THRESHOLDS.orp.lowCritical) {
    alerts.push({ sensor: 'ORP', value: reading.orp, severity: 'CRITICAL', message: `ORP critically low at ${reading.orp.toFixed(1)} mV` });
  } else if (reading.orp < THRESHOLDS.orp.lowWarning) {
    alerts.push({ sensor: 'ORP', value: reading.orp, severity: 'WARNING', message: `ORP low at ${reading.orp.toFixed(1)} mV` });
  }

  // Water Level
  if (reading.waterLevel < THRESHOLDS.waterLevel.lowCritical) {
    alerts.push({ sensor: 'Water Level', value: reading.waterLevel, severity: 'CRITICAL', message: `Water level critically low at ${reading.waterLevel.toFixed(1)}%` });
  } else if (reading.waterLevel < THRESHOLDS.waterLevel.lowWarning) {
    alerts.push({ sensor: 'Water Level', value: reading.waterLevel, severity: 'WARNING', message: `Water level low at ${reading.waterLevel.toFixed(1)}%` });
  }

  return alerts;
}

module.exports = { checkThresholds, THRESHOLDS };
