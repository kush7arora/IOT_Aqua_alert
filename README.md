# 🌊 AquaAlert — IoT Water Quality Intelligence Dashboard

An IoT-powered **real-time water quality monitoring and alerting system** built for smart water treatment plants. AquaAlert simulates sensor data from an ESP32-based setup, calculates a **Water Quality Index (WQI)**, triggers alerts, recommends treatments, and sends email notifications — all visualized through a modern, interactive dashboard.

---

## 📸 Features

- **Real-Time Sensor Monitoring** — Live tracking of TDS, pH, Turbidity, Temperature, ORP, and Water Level via WebSocket
- **Water Quality Index (WQI)** — Composite score calculated from all sensor readings with status classification (Excellent → Hazardous)
- **Automated Alerts** — Threshold-based alerts with severity levels (Warning / Critical / Emergency)
- **Treatment Suggestions** — Smart recommendations based on current water quality parameters
- **Email Notifications** — Automated email alerts when WQI drops below safe levels
- **System Health Monitoring** — Live status of sensors, network, database, and processing pipeline
- **Water Treatment Simulation** — Interactive 4-column schematic showing the full water treatment pipeline (Supply → Sensors → ESP32 Processing → Solenoid Valves)
- **Analytics Dashboard** — Historical trends, charts, and data visualizations using Recharts
- **Settings Panel** — Configurable thresholds and notification preferences

---

## 🛠️ Tech Stack

| Layer        | Technology                                                |
| ------------ | --------------------------------------------------------- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS 4, Recharts      |
| **Backend**  | Node.js, Express, Socket.IO, Prisma ORM                  |
| **Database** | SQLite (via Prisma)                                       |
| **Email**    | Nodemailer / EmailJS                                      |
| **Realtime** | Socket.IO (WebSocket)                                     |

---

## 📁 Project Structure

```
IOT_Aqua_alert/
├── backend/
│   ├── prisma/              # Database schema & migrations
│   ├── routes/              # Express API routes (sensors, alerts, system)
│   ├── services/            # Business logic (WQI, alerts, treatment, email, health)
│   ├── simulation/          # Sensor data simulator
│   ├── server.js            # Main Express + Socket.IO server
│   └── .env                 # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components (Sidebar, Navbar, etc.)
│   │   ├── pages/           # Page views (Dashboard, Alerts, Simulation, etc.)
│   │   ├── services/        # API & Socket client services
│   │   ├── App.tsx          # Root app with routing
│   │   └── types.ts         # TypeScript type definitions
│   ├── index.html           # Entry point
│   └── vite.config.ts       # Vite configuration
├── package.json             # Root scripts (concurrent dev)
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### 1. Clone the Repository

```bash
git clone https://github.com/kush7arora/IOT_Aqua_alert.git
cd IOT_Aqua_alert
```

### 2. Install Dependencies

```bash
npm run install:all
```

This installs root, backend, and frontend dependencies and generates the Prisma client.

### 3. Set Up the Database

```bash
npm run db:setup
```

### 4. Configure Environment Variables

Create a `backend/.env` file (or edit the existing one):

```env
DATABASE_URL="file:./dev.db"
PORT=5000
SIMULATION_INTERVAL=3000

# Email configuration (optional)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
ALERT_RECIPIENT=recipient@example.com
```

### 5. Run the Application

```bash
npm run dev
```

This starts both the backend (port **5000**) and frontend (Vite dev server) concurrently.

Open your browser at **http://localhost:5173** to view the dashboard.

---

## 📡 API Endpoints

| Method | Endpoint              | Description                     |
| ------ | --------------------- | ------------------------------- |
| GET    | `/api/health`         | Server health check             |
| GET    | `/api/sensors`        | Fetch sensor readings           |
| GET    | `/api/alerts`         | Fetch alert history             |
| GET    | `/api/system/health`  | Get system health status        |

**WebSocket Events:**

| Event        | Direction       | Description                        |
| ------------ | --------------- | ---------------------------------- |
| `sensorData` | Server → Client | Real-time sensor + WQI + alerts    |

---

## 🧪 Sensor Parameters

| Parameter     | Unit  | Safe Range     |
| ------------- | ----- | -------------- |
| TDS           | ppm   | 50 – 500       |
| pH            | —     | 6.5 – 8.5      |
| Turbidity     | NTU   | 0 – 5          |
| Temperature   | °C    | 10 – 35        |
| ORP           | mV    | 200 – 800      |
| Water Level   | %     | 20 – 95        |

---

## 👥 Authors

- **Kush Arora** — [GitHub](https://github.com/kush7arora)

---

## 📄 License

This project is developed as part of an **IoT Semester 6** academic project.
