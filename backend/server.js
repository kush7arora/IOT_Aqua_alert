require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const { generateReading, getTrend } = require('./simulation/simulator');
const { calculateWQI, getWQIStatus } = require('./services/wqi');
const { checkThresholds } = require('./services/alerts');
const { decideTreatments } = require('./services/treatment');
const { getSystemHealth } = require('./services/systemHealth');
const { checkAndSendAlert } = require('./services/email');

const sensorsRoute = require('./routes/sensors');
const alertsRoute = require('./routes/alerts');
const systemRoute = require('./routes/system');

const prisma = new PrismaClient();
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

const PORT = process.env.PORT || 5000;
const SIMULATION_INTERVAL = parseInt(process.env.SIMULATION_INTERVAL || '3000');

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/sensors', sensorsRoute(prisma));
app.use('/api/alerts', alertsRoute(prisma));
app.use('/api', systemRoute(prisma));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Pi Sensor Data Endpoint
app.post('/api/pi-sensor-data', (req, res) => {
  const { tds, ph, turbidity, temperature, orp, waterLevel } = req.body;
  
  // Basic validation that all parameters exist
  if (
    tds !== undefined && ph !== undefined && turbidity !== undefined &&
    temperature !== undefined && orp !== undefined && waterLevel !== undefined
  ) {
    // Parse to ensure they are numbers
    latestPiReading = {
      tds: parseFloat(tds),
      ph: parseFloat(ph),
      turbidity: parseFloat(turbidity),
      temperature: parseFloat(temperature),
      orp: parseFloat(orp),
      waterLevel: parseFloat(waterLevel)
    };
    lastPiReadingTime = Date.now();
    res.status(200).json({ status: 'success', message: 'Sensor data updated' });
  } else {
    res.status(400).json({ status: 'error', message: 'Missing or invalid sensor data' });
  }
});

// Store previous readings for trend calculation
let previousReading = null;

// Pi Integration State
let latestPiReading = null;
let lastPiReadingTime = 0;

// ============== SIMULATION LOOP ==============
async function simulationTick() {
  try {
    let rawReading;
    const now = Date.now();
    
    // Check if we have recent Pi data (within last 10 seconds)
    if (latestPiReading && (now - lastPiReadingTime < 10000)) {
      rawReading = { ...latestPiReading };
    } else {
      // Fallback to internal simulator
      rawReading = generateReading();
    }

    const wqiScore = calculateWQI(rawReading);

    // Save to database
    const savedReading = await prisma.sensorReading.create({
      data: {
        ...rawReading,
        waterQualityScore: wqiScore,
      },
    });

    // Check thresholds and create alerts
    const alertsGenerated = checkThresholds(rawReading);
    for (const alert of alertsGenerated) {
      await prisma.alert.create({ data: alert });
    }

    // Get treatments
    const treatments = decideTreatments(rawReading);

    // Get system health
    const systemHealth = getSystemHealth();

    // Calculate trends
    const trends = {};
    if (previousReading) {
      trends.tds = getTrend(rawReading.tds, previousReading.tds);
      trends.ph = getTrend(rawReading.ph, previousReading.ph);
      trends.turbidity = getTrend(rawReading.turbidity, previousReading.turbidity);
      trends.temperature = getTrend(rawReading.temperature, previousReading.temperature);
      trends.orp = getTrend(rawReading.orp, previousReading.orp);
      trends.waterLevel = getTrend(rawReading.waterLevel, previousReading.waterLevel);
    }

    // Get WQI status
    const wqiStatus = getWQIStatus(wqiScore);

    // Build the real-time payload
    const payload = {
      reading: savedReading,
      wqi: { score: wqiScore, ...wqiStatus },
      trends,
      alerts: alertsGenerated,
      treatments,
      systemHealth,
      timestamp: new Date().toISOString(),
    };

    // Broadcast to all connected clients
    io.emit('sensorData', payload);

    // Check for email notifications
    await checkAndSendAlert(wqiScore, prisma);

    previousReading = rawReading;
  } catch (error) {
    console.error('[Simulation] Error:', error.message);
  }
}

// ============== SOCKET.IO ==============
io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);

  // Send latest reading immediately on connect
  prisma.sensorReading.findFirst({
    orderBy: { timestamp: 'desc' },
  }).then(async (latest) => {
    if (latest) {
      const wqiScore = latest.waterQualityScore;
      const wqiStatus = getWQIStatus(wqiScore);
      const treatments = decideTreatments(latest);
      const systemHealth = getSystemHealth();

      socket.emit('sensorData', {
        reading: latest,
        wqi: { score: wqiScore, ...wqiStatus },
        trends: {},
        alerts: [],
        treatments,
        systemHealth,
        timestamp: new Date().toISOString(),
      });
    }
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`);
  });
});

// ============== START ==============
async function start() {
  try {
    await prisma.$connect();
    console.log('[DB] Connected to database');

    server.listen(PORT, () => {
      console.log(`\n🌊 AquaAlert Backend running on http://localhost:${PORT}`);
      console.log(`📡 WebSocket server ready`);
      console.log(`⏱️  Simulation interval: ${SIMULATION_INTERVAL}ms\n`);

      // Start simulation
      setInterval(simulationTick, SIMULATION_INTERVAL);
      // Run first tick immediately
      simulationTick();
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error);
    process.exit(1);
  }
}

start();
