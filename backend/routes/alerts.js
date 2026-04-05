const express = require('express');
const router = express.Router();

module.exports = function(prisma) {
  // GET /api/alerts - all alerts with optional filters
  router.get('/', async (req, res) => {
    try {
      const { severity, resolved, limit = 100 } = req.query;
      const where = {};

      if (severity) where.severity = severity;
      if (resolved !== undefined) where.resolved = resolved === 'true';

      const alerts = await prisma.alert.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: parseInt(limit),
      });

      const stats = {
        total: await prisma.alert.count(),
        critical: await prisma.alert.count({ where: { severity: 'CRITICAL', resolved: false } }),
        warning: await prisma.alert.count({ where: { severity: 'WARNING', resolved: false } }),
        resolved: await prisma.alert.count({ where: { resolved: true } }),
      };

      res.json({ data: alerts, stats });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // PATCH /api/alerts/:id/resolve - resolve an alert
  router.patch('/:id/resolve', async (req, res) => {
    try {
      const alert = await prisma.alert.update({
        where: { id: parseInt(req.params.id) },
        data: { resolved: true },
      });
      res.json({ data: alert });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};
