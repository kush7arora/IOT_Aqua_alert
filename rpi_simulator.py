import requests
import time
import random
import json

# ==========================================
# CONFIGURATION
# ==========================================

# Replace with the IPv4 address of your Windows laptop on the local network.
# Do NOT use "localhost" or "127.0.0.1" here, as the Pi must connect out over the network.
# E.g., "192.168.1.100"
LAPTOP_IP = "10.67.230.56" 
PORT = "5000"
ENDPOINT = f"http://{LAPTOP_IP}:{PORT}/api/pi-sensor-data"

# Time to wait between sending readings (in seconds)
INTERVAL = 3.0

# ==========================================
# SENSOR STATE AND LOGIC
# ==========================================

state = {
    'tds': 250.0,
    'ph': 7.2,
    'turbidity': 10.0,
    'temperature': 25.0,
    'orp': 600.0,
    'waterLevel': 75.0
}

def drift(current, min_val, max_val, max_delta):
    # Random walk with mean reversion
    mean = (min_val + max_val) / 2
    reversion_force = (mean - current) * 0.02
    random_delta = (random.random() - 0.5) * 2 * max_delta
    new_value = current + random_delta + reversion_force
    # Constrain to bounds
    return max(min_val, min(max_val, new_value))

def generate_intelligent_reading():
    global state
    
    # 10% chance to simulate a sudden contamination spike
    is_spike = random.random() < 0.10
    
    state['tds'] = drift(state['tds'], 150, 600, 80 if is_spike else 15)
    state['ph'] = drift(state['ph'], 6.0, 9.0, 0.8 if is_spike else 0.15)
    state['turbidity'] = drift(state['turbidity'], 0, 100, 30 if is_spike else 5)
    state['temperature'] = drift(state['temperature'], 18, 40, 3 if is_spike else 0.5)
    state['orp'] = drift(state['orp'], 200, 800, 100 if is_spike else 20)
    state['waterLevel'] = drift(state['waterLevel'], 10, 100, 15 if is_spike else 3)
    
    # Round to realistic precision
    return {
        'tds': round(state['tds'], 1),
        'ph': round(state['ph'], 2),
        'turbidity': round(state['turbidity'], 1),
        'temperature': round(state['temperature'], 1),
        'orp': round(state['orp'], 1),
        'waterLevel': round(state['waterLevel'], 1)
    }

# ==========================================
# MAIN LOOP
# ==========================================

def main():
    print(f"🌊 AquaAlert Pi Simulator Started")
    print(f"📡 Target endpoint: {ENDPOINT}")
    print(f"⏱️  Interval: {INTERVAL} seconds")
    print("-" * 40)
    
    if "YOUR_LAPTOP_IP_HERE" in LAPTOP_IP:
        print("\n❌ ERROR: Please update LAPTOP_IP in the script with your Windows machine's IP.")
        return
        
    while True:
        try:
            reading = generate_intelligent_reading()
            
            # Send HTTP POST to laptop
            response = requests.post(
                ENDPOINT,
                json=reading,
                headers={'Content-Type': 'application/json'},
                timeout=5
            )
            
            if response.status_code == 200:
                print(f"✅ Sent Data: {json.dumps(reading)}")
            else:
                print(f"⚠️ Error {response.status_code}: {response.text}")
                
        except requests.exceptions.RequestException as e:
            print(f"🔴 Connection Failed: Engine fallback activated on laptop. Error: {e}")
            
        time.sleep(INTERVAL)

if __name__ == "__main__":
    main()
