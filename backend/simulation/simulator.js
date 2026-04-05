// Sensor Data Simulation Engine
// Generates realistic water quality sensor readings every 3 seconds

let previousValues = {
  tds: 250,
  ph: 7.2,
  turbidity: 10,
  temperature: 25,
  orp: 600,
  waterLevel: 75,
};

let forceSpike = false;

function triggerSpike() {
  forceSpike = true;
}

function generateReading() {
  const isSpike = forceSpike || Math.random() < 0.10; // 10% chance of contamination spike, or forced
  
  if (isSpike) {
    if (forceSpike) forceSpike = false; // Reset after one use
    const reading = {
      tds: previousValues.tds + 250, // Massive spike in TDS
      ph: previousValues.ph - 1.5, // Sudden acidification
      turbidity: previousValues.turbidity + 40, // Very murky
      temperature: previousValues.temperature, 
      orp: previousValues.orp - 300, // Dangerous drop
      waterLevel: Math.max(10, previousValues.waterLevel - 5), // Simulation of sudden drain/contamination event
    };
    
    // Bounds and rounding
    reading.tds = round(Math.min(reading.tds, 600), 1);
    reading.ph = round(Math.max(reading.ph, 4.0), 2);
    reading.turbidity = round(Math.min(reading.turbidity, 100), 1);
    reading.temperature = round(reading.temperature, 1);
    reading.orp = round(Math.max(reading.orp, 100), 1);
    reading.waterLevel = round(reading.waterLevel, 1);

    previousValues = { ...reading };
    return reading;
  }

  // Normal drift logic
  const reading = {
    tds: drift(previousValues.tds, 150, 600, 15),
    ph: drift(previousValues.ph, 6.0, 9.0, 0.15),
    turbidity: drift(previousValues.turbidity, 0, 100, 5),
    temperature: drift(previousValues.temperature, 18, 40, 0.5),
    orp: drift(previousValues.orp, 200, 800, 20),
    waterLevel: drift(previousValues.waterLevel, 10, 100, 3),
  };

  // Round values
  reading.tds = round(reading.tds, 1);
  reading.ph = round(reading.ph, 2);
  reading.turbidity = round(reading.turbidity, 1);
  reading.temperature = round(reading.temperature, 1);
  reading.orp = round(reading.orp, 1);
  reading.waterLevel = round(reading.waterLevel, 1);

  previousValues = { ...reading };
  return reading;
}

function drift(current, min, max, maxDelta) {
  // Random walk with mean reversion
  const mean = (min + max) / 2;
  const reversionForce = (mean - current) * 0.02; // Slight pull toward center
  const randomDelta = (Math.random() - 0.5) * 2 * maxDelta;
  const newValue = current + randomDelta + reversionForce;
  return Math.max(min, Math.min(max, newValue));
}

function round(value, decimals) {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function getTrend(current, previous) {
  if (!previous) return 'stable';
  const diff = current - previous;
  if (Math.abs(diff) < 0.01 * Math.abs(current || 1)) return 'stable';
  return diff > 0 ? 'up' : 'down';
}

module.exports = { generateReading, getTrend, triggerSpike };
