// Water Quality Index Calculator
// Score from 0-100 based on sensor values

function calculateWQI(reading) {
  // Normalize each parameter to a 0-25 scale (lower is worse)
  const tdsScore = normalizeTDS(reading.tds);
  const turbidityScore = normalizeTurbidity(reading.turbidity);
  const phScore = normalizePH(reading.ph);
  const orpScore = normalizeORP(reading.orp);

  const score = Math.max(0, Math.min(100,
    100 - tdsScore - turbidityScore - phScore - orpScore
  ));

  return Math.round(score * 10) / 10;
}

function normalizeTDS(tds) {
  // Ideal: 0-300 ppm, Bad: >600 ppm
  if (tds <= 300) return 0;
  if (tds >= 600) return 25;
  return ((tds - 300) / 300) * 25;
}

function normalizeTurbidity(turbidity) {
  // Ideal: 0-5 NTU, Bad: >50 NTU
  if (turbidity <= 5) return 0;
  if (turbidity >= 50) return 25;
  return ((turbidity - 5) / 45) * 25;
}

function normalizePH(ph) {
  // Ideal: 7.0, acceptable: 6.5-8.5
  const deviation = Math.abs(ph - 7.0);
  if (deviation <= 0.5) return 0;
  if (deviation >= 2.0) return 25;
  return ((deviation - 0.5) / 1.5) * 25;
}

function normalizeORP(orp) {
  // Ideal: >650 mV, Bad: <300 mV
  if (orp >= 650) return 0;
  if (orp <= 300) return 25;
  return ((650 - orp) / 350) * 25;
}

function getWQIStatus(score) {
  if (score >= 90) return { status: 'Excellent', color: '#10b981' };
  if (score >= 70) return { status: 'Good', color: '#3b82f6' };
  if (score >= 50) return { status: 'Acceptable', color: '#f59e0b' };
  return { status: 'Unsafe', color: '#ef4444' };
}

module.exports = { calculateWQI, getWQIStatus };
