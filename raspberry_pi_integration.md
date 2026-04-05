# Raspberry Pi 5 Integration Guide

This guide explains how to connect your Raspberry Pi 5 to the AquaAlert Dashboard to provide real-time water quality data.

## 1. Network Configuration

For the Raspberry Pi to send data to your Windows laptop, both devices must be on the **same local network** (e.g., connected to the same Wi-Fi router).

### Find Your Laptop's IP Address (Windows)
1. Open PowerShell or Command Prompt.
2. Run the command: `ipconfig`
3. Look for the `IPv4 Address` under your active connection (Wi-Fi or Ethernet). It will look something like `192.168.x.x` or `10.x.x.x`.

## 2. Raspberry Pi Setup

The Raspberry Pi will run a Python script (`rpi_simulator.py`) that generates intelligent, drifting sensor data and sends it over to the backend via HTTP POST.

### Prerequisites
Make sure Python 3 and the `requests` library are installed on your Raspberry Pi:
```bash
sudo apt update
sudo apt install python3 python3-pip
pip3 install requests
```

### Script Setup
1. Copy the `rpi_simulator.py` file from the main project directory to your Raspberry Pi.
2. Open the file on your Raspberry Pi using a text editor (e.g., `nano`):
   ```bash
   nano rpi_simulator.py
   ```
3. Locate the `LAPTOP_IP` variable inside the script and replace `"YOUR_LAPTOP_IP_HERE"` with the IP address you found in Step 1.
   ```python
   LAPTOP_IP = "192.168.1.100" # <-- Replace with your actual IP
   ```
4. Save and exit (for `nano`, press `Ctrl+O`, `Enter`, then `Ctrl+X`).

## 3. Running the System

### Start the Dashboard (Windows)
Always start the main AquaAlert backend/frontend first on your laptop.
```bash
npm run dev
```

### Start the Pi Data Feeder (Raspberry Pi)
Run the script on your Raspberry Pi:
```bash
python3 rpi_simulator.py
```

### Checking the Flow
- You should see `✅ Sent Data: {...}` appearing every 3 seconds in the Raspberry Pi terminal.
- The AquaAlert Dashboard on your laptop will instantly update with this incoming data rather than relying on its internal simulator.

## 4. Fallback Mechanism (Automatic Built-in)

The backend is designed for resilience. If the Raspberry Pi 5 disconnects, powers down, or stops sending data:
1. The backend will wait for up to **10 seconds** without new data.
2. After 10 seconds, the backend automatically activates the built-in Node.js simulator (`simulation/simulator.js`).
3. The dashboard continues rendering seamlessly with local simulated values until the Raspberry Pi connection is restored.
