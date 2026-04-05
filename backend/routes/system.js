const express = require('express');
const router = express.Router();
const { getSystemHealth } = require('../services/systemHealth');
const { generateSuggestions } = require('../services/suggestions');
const { decideTreatments } = require('../services/treatment');
const { getEmailStatus, setRecipientEmail, getRecipientEmail } = require('../services/email');

module.exports = function(prisma) {
  // GET /api/system-status
  router.get('/system-status', (req, res) => {
    try {
      const health = getSystemHealth();
      const emailStatus = getEmailStatus();
      res.json({ data: { ...health, emailStatus } });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/suggestions
  router.get('/suggestions', async (req, res) => {
    try {
      const suggestions = await generateSuggestions(prisma);
      res.json({ data: suggestions });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/treatments
  router.get('/treatments', async (req, res) => {
    try {
      const latest = await prisma.sensorReading.findFirst({
        orderBy: { timestamp: 'desc' },
      });
      if (!latest) {
        return res.json({ data: null, message: 'No readings available' });
      }
      const treatments = decideTreatments(latest);
      res.json({ data: treatments });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // POST /api/simulate - trigger manual simulation reading
  router.post('/simulate', async (req, res) => {
    try {
      const { triggerSpike } = require('../simulation/simulator');
      triggerSpike();
      res.json({ message: 'Contamination spike triggered successfully!' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/settings/recipient
  router.get('/settings/recipient', (req, res) => {
    res.json({ data: { email: getRecipientEmail() } });
  });

  // POST /api/settings/recipient
  router.post('/settings/recipient', (req, res) => {
    const { email } = req.body;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Valid email is required' });
    }
    setRecipientEmail(email.trim());
    res.json({ data: { email: getRecipientEmail() }, message: 'Recipient email updated' });
  });

  return router;
};
