const express = require('express');
const router = express.Router();

module.exports = function(prisma) {
  // GET /api/sensors/latest - latest sensor reading
  router.get('/latest', async (req, res) => {
    try {
      const latest = await prisma.sensorReading.findFirst({
        orderBy: { timestamp: 'desc' },
      });
      if (!latest) {
        return res.json({ message: 'No readings yet', data: null });
      }
      res.json({ data: latest });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/sensors/history?period=hour|day|week|month
  router.get('/history', async (req, res) => {
    try {
      const period = req.query.period || 'hour';
      const limit = parseInt(req.query.limit) || 500;

      let since;
      const now = new Date();
      switch (period) {
        case 'hour':
          since = new Date(now.getTime() - 60 * 60 * 1000);
          break;
        case 'day':
          since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case 'week':
          since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          since = new Date(now.getTime() - 60 * 60 * 1000);
      }

      const readings = await prisma.sensorReading.findMany({
        where: { timestamp: { gte: since } },
        orderBy: { timestamp: 'asc' },
        take: limit,
      });

      // Calculate analytics
      const analytics = calculateAnalytics(readings);

      res.json({ data: readings, analytics, period, count: readings.length });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

function calculateAnalytics(readings) {
  if (readings.length === 0) return null;

  const avg = (arr, key) => arr.reduce((sum, r) => sum + r[key], 0) / arr.length;
  const max = (arr, key) => Math.max(...arr.map(r => r[key]));
  const min = (arr, key) => Math.min(...arr.map(r => r[key]));

  // Find worst WQI period (lowest average in any 10-reading window)
  let worstPeriod = null;
  if (readings.length >= 10) {
    let worstAvg = 100;
    let worstStart = 0;
    for (let i = 0; i <= readings.length - 10; i++) {
      const windowAvg = readings.slice(i, i + 10).reduce((s, r) => s + r.waterQualityScore, 0) / 10;
      if (windowAvg < worstAvg) {
        worstAvg = windowAvg;
        worstStart = i;
        worstPeriod = {
          start: readings[i].timestamp,
          end: readings[Math.min(i + 9, readings.length - 1)].timestamp,
          avgWqi: Math.round(windowAvg * 10) / 10,
        };
      }
    }
  }

  return {
    averageWqi: Math.round(avg(readings, 'waterQualityScore') * 10) / 10,
    highestTurbidity: Math.round(max(readings, 'turbidity') * 10) / 10,
    lowestWqi: Math.round(min(readings, 'waterQualityScore') * 10) / 10,
    averagePh: Math.round(avg(readings, 'ph') * 100) / 100,
    averageTds: Math.round(avg(readings, 'tds') * 10) / 10,
    averageORP: Math.round(avg(readings, 'orp') * 10) / 10,
    worstPeriod,
  };
}
