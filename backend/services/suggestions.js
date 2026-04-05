// Suggestion Engine - Trend-based maintenance recommendations

async function generateSuggestions(prisma) {
  const suggestions = [];

  // Get readings from last 24 hours
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const readings = await prisma.sensorReading.findMany({
    where: { timestamp: { gte: oneDayAgo } },
    orderBy: { timestamp: 'asc' },
  });

  if (readings.length < 10) return suggestions;

  const recentHalf = readings.slice(Math.floor(readings.length / 2));
  const olderHalf = readings.slice(0, Math.floor(readings.length / 2));

  const avgRecent = calculateAverages(recentHalf);
  const avgOlder = calculateAverages(olderHalf);

  // Turbidity trending up → suggest tank cleaning
  if (avgRecent.turbidity > avgOlder.turbidity * 1.2) {
    suggestions.push({
      id: 'turbidity-trend',
      sensor: 'Turbidity',
      severity: avgRecent.turbidity > 40 ? 'high' : 'medium',
      title: 'Tank Cleaning Recommended',
      explanation: `Turbidity has increased by ${((avgRecent.turbidity / avgOlder.turbidity - 1) * 100).toFixed(0)}% over the last 24 hours.`,
      action: 'Schedule tank cleaning and inspect sediment filter media.',
      icon: '🧹',
    });
  }

  // ORP frequently low → UV lamp inspection
  const lowOrpCount = recentHalf.filter(r => r.orp < 400).length;
  if (lowOrpCount > recentHalf.length * 0.3) {
    suggestions.push({
      id: 'orp-low',
      sensor: 'ORP',
      severity: 'high',
      title: 'UV Lamp Inspection Needed',
      explanation: `ORP has been below 400 mV in ${((lowOrpCount / recentHalf.length) * 100).toFixed(0)}% of recent readings.`,
      action: 'Inspect UV sterilization lamp for degradation and replace if needed.',
      icon: '💡',
    });
  }

  // TDS gradually rising → pipe corrosion
  if (avgRecent.tds > avgOlder.tds * 1.15) {
    suggestions.push({
      id: 'tds-trend',
      sensor: 'TDS',
      severity: avgRecent.tds > 450 ? 'high' : 'medium',
      title: 'Pipe Corrosion Inspection',
      explanation: `TDS has risen by ${((avgRecent.tds / avgOlder.tds - 1) * 100).toFixed(0)}% recently, suggesting mineral buildup.`,
      action: 'Inspect pipes for corrosion and check carbon filter capacity.',
      icon: '🔧',
    });
  }

  // pH instability → calibration needed
  const phVariance = recentHalf.reduce((acc, r) => acc + Math.pow(r.ph - avgRecent.ph, 2), 0) / recentHalf.length;
  if (phVariance > 0.5) {
    suggestions.push({
      id: 'ph-variance',
      sensor: 'pH',
      severity: 'medium',
      title: 'pH Sensor Calibration',
      explanation: 'pH readings show high variance, which may indicate sensor drift.',
      action: 'Calibrate pH sensor using buffer solutions (pH 4.0 and 7.0).',
      icon: '🔬',
    });
  }

  // Water level trending down → leak check
  if (avgRecent.waterLevel < avgOlder.waterLevel * 0.85) {
    suggestions.push({
      id: 'water-level-drop',
      sensor: 'Water Level',
      severity: 'high',
      title: 'Possible Leak Detected',
      explanation: `Water level has dropped by ${((1 - avgRecent.waterLevel / avgOlder.waterLevel) * 100).toFixed(0)}% recently.`,
      action: 'Check for leaks in the tank and connected piping. Inspect float valve.',
      icon: '💧',
    });
  }

  // Temperature trending high
  if (avgRecent.temperature > 32) {
    suggestions.push({
      id: 'temp-high',
      sensor: 'Temperature',
      severity: 'low',
      title: 'Consider Cooling Measures',
      explanation: `Average water temperature is ${avgRecent.temperature.toFixed(1)}°C which may promote bacterial growth.`,
      action: 'Consider adding insulation or shade to the water tank.',
      icon: '🌡️',
    });
  }

  return suggestions;
}

function calculateAverages(readings) {
  const sum = readings.reduce(
    (acc, r) => ({
      tds: acc.tds + r.tds,
      ph: acc.ph + r.ph,
      turbidity: acc.turbidity + r.turbidity,
      temperature: acc.temperature + r.temperature,
      orp: acc.orp + r.orp,
      waterLevel: acc.waterLevel + r.waterLevel,
    }),
    { tds: 0, ph: 0, turbidity: 0, temperature: 0, orp: 0, waterLevel: 0 }
  );

  const count = readings.length;
  return {
    tds: sum.tds / count,
    ph: sum.ph / count,
    turbidity: sum.turbidity / count,
    temperature: sum.temperature / count,
    orp: sum.orp / count,
    waterLevel: sum.waterLevel / count,
  };
}

module.exports = { generateSuggestions };
