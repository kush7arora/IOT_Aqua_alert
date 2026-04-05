import { useState, useEffect, useRef, useCallback } from 'react';
import { socketService } from '../services/socket';
import type { RealTimePayload, SensorReading, Treatments } from '../types';
import './Simulation.css';

interface SampleEntry {
    id: number;
    time: string;
    wqiScore: number;
    status: string;
}

// Sensor display config matching the schematic
const SENSOR_PINS = [
    { key: 'temperature', name: 'DS18B20', pin: 'GPIO4 · OneWire', unit: '°C', safeMin: 15, safeMax: 35, warnMax: 40 },
    { key: 'ph', name: 'PH-4502C', pin: 'GPIO36 · Analog', unit: 'pH', safeMin: 6.5, safeMax: 8.5, warnMax: 9.0 },
    { key: 'orp', name: 'ORP Sensor', pin: 'GPIO39 · Analog', unit: 'mV', safeMin: 400, safeMax: 800, warnMax: 1000 },
    { key: 'tds', name: 'TDS Meter', pin: 'GPIO34 · Analog', unit: 'ppm', safeMin: 0, safeMax: 400, warnMax: 600 },
    { key: 'turbidity', name: 'TS-300B', pin: 'GPIO35 · Analog', unit: 'NTU', safeMin: 0, safeMax: 30, warnMax: 50 },
    { key: 'waterLevel', name: 'Water Level', pin: 'GPIO32 · Analog', unit: '%', safeMin: 30, safeMax: 100, warnMax: 100 },
] as const;

// Valve / Actuator configuration
const VALVE_CONFIG = [
    { key: 'sedimentFilter', name: 'Sediment Filter', desc: 'Solenoid Valve 1 · GPIO25', icon: '🔧', trigger: 'Turbidity > 30 NTU' },
    { key: 'carbonFilter', name: 'Carbon Filter', desc: 'Solenoid Valve 2 · GPIO26', icon: '⚫', trigger: 'TDS > 400 ppm' },
    { key: 'phBalancing', name: 'pH Balancing', desc: 'Solenoid Valve 3 · GPIO27', icon: '⚗️', trigger: 'pH < 6.8 or > 8.2' },
    { key: 'uvSterilization', name: 'UV Sterilization', desc: 'UV Module · GPIO14', icon: '🔬', trigger: 'ORP < 400 mV' },
] as const;

function getSensorStatus(key: string, value: number) {
    const cfg = SENSOR_PINS.find(s => s.key === key);
    if (!cfg) return 'safe';
    // Special handling for sensors where low is bad
    if (key === 'orp' || key === 'waterLevel') {
        if (value < cfg.safeMin) return 'critical';
        if (value < cfg.safeMin + (cfg.safeMax - cfg.safeMin) * 0.15) return 'warning';
        return 'safe';
    }
    if (key === 'ph') {
        if (value < 6.5 || value > 8.5) return 'critical';
        if (value < 6.8 || value > 8.2) return 'warning';
        return 'safe';
    }
    if (value > cfg.warnMax) return 'critical';
    if (value > cfg.safeMax) return 'warning';
    return 'safe';
}

function getWQIStatusLabel(score: number) {
    if (score >= 90) return { status: 'Excellent', color: '#22d3ee' };
    if (score >= 70) return { status: 'Good', color: '#10b981' };
    if (score >= 50) return { status: 'Acceptable', color: '#f59e0b' };
    return { status: 'Unsafe', color: '#ef4444' };
}

export default function Simulation() {
    const [isRunning, setIsRunning] = useState(false);
    const [reading, setReading] = useState<SensorReading | null>(null);
    const [wqi, setWqi] = useState<{ score: number; status: string; color: string } | null>(null);
    const [treatments, setTreatments] = useState<Treatments | null>(null);
    const [samples, setSamples] = useState<SampleEntry[]>([]);
    const sampleCount = useRef(0);

    const handleData = useCallback((data: RealTimePayload) => {
        setReading(data.reading);
        setWqi(data.wqi);
        setTreatments(data.treatments);

        sampleCount.current += 1;
        const time = new Date(data.timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
        });
        const wqiInfo = getWQIStatusLabel(data.wqi.score);

        setSamples(prev => [{
            id: sampleCount.current,
            time,
            wqiScore: data.wqi.score,
            status: wqiInfo.status,
        }, ...prev].slice(0, 50));
    }, []);

    const startSimulation = () => {
        socketService.connect();
        const unsub = socketService.subscribe('sensorData', handleData);
        setIsRunning(true);
        return unsub;
    };

    const stopSimulation = () => {
        socketService.disconnect();
        setIsRunning(false);
    };

    useEffect(() => {
        return () => {
            socketService.disconnect();
        };
    }, []);

    const wqiInfo = wqi ? getWQIStatusLabel(wqi.score) : null;

    return (
        <div className="fade-in" style={{ margin: '-24px', marginTop: '-24px' }}>
            {/* Header */}
            <div className="sim-header">
                <div className="sim-header-left">
                    <div className="sim-header-icon">💧</div>
                    <h1>
                        AquaAlert Monitoring
                        <span>Real-time Water Quality Simulation & Sensor Data</span>
                    </h1>
                </div>
                <div className={`sim-status-badge ${isRunning ? '' : 'offline'}`}>
                    <span className="dot" />
                    {isRunning ? 'Analysis Running' : 'System Idle'}
                </div>
            </div>

            {/* Tabs */}
            <div className="sim-tabs">
                <button className="sim-tab active">Simulation</button>
                <button className="sim-tab">Data Log</button>
                <button className="sim-tab">Model Analytics</button>
            </div>

            {/* Body */}
            <div className="sim-body">
                {/* ── Schematic area ── */}
                <div className="sim-schematic">
                    <div className="sim-columns">

                        {/* Column 1 — Water Supply */}
                        <div>
                            <div className="sim-col-label">Water Supply</div>
                            <div className="sim-tank-wrapper">
                                <div className="sim-tank">
                                    <div className="sim-tank-fill" style={{ height: `${reading?.waterLevel ?? 75}%` }} />
                                    <div className="sim-tank-pct">{reading?.waterLevel?.toFixed(0) ?? '—'}%</div>
                                </div>
                                <div className="sim-tank-label">Main Storage</div>
                                <div className="sim-sample-label">Sample</div>
                            </div>
                        </div>

                        {/* Column 2 — Sensors */}
                        <div>
                            <div className="sim-col-label">Sensors</div>
                            <div className="sim-sensors">
                                {SENSOR_PINS.map(sensor => {
                                    const val = reading ? (reading as any)[sensor.key] : null;
                                    const status = val !== null ? getSensorStatus(sensor.key, val) : 'safe';
                                    return (
                                        <div key={sensor.key} className={`sim-sensor-card ${status}`}>
                                            <div className="sim-sensor-name">{sensor.name}</div>
                                            <div className="sim-sensor-pin">{sensor.pin}</div>
                                            <div className={`sim-sensor-value ${status}`}>
                                                {val !== null ? (
                                                    typeof val === 'number'
                                                        ? (sensor.key === 'ph' ? val.toFixed(2) : val.toFixed(1))
                                                        : '—'
                                                ) : '—'}
                                                <span style={{ fontSize: 11, fontWeight: 500, marginLeft: 4, opacity: 0.7 }}>{sensor.unit}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Column 3 — Processing */}
                        <div>
                            <div className="sim-col-label">Processing</div>
                            <div className="sim-processing">
                                <div className="sim-esp32-block">
                                    <div className="sim-esp32-chip">ESP32</div>
                                    <div className="sim-esp32-title">ESP32</div>
                                    <div className="sim-esp32-sub">Microcontroller</div>
                                    <div className="sim-esp32-sub" style={{ marginTop: 4, color: '#22d3ee', fontSize: 9 }}>
                                        Wi-Fi · Bluetooth · 240MHz
                                    </div>
                                </div>

                                <div className="sim-wires-label">Sensor Data →</div>

                                <div className="sim-ml-block">
                                    <div className="sim-ml-title">🤖 ML Model</div>
                                    <div className="sim-ml-sub">WQI Score Algorithm</div>
                                    <div style={{ marginTop: 6, fontSize: 11, fontWeight: 700, color: wqiInfo?.color ?? '#4b5c77' }}>
                                        {wqi ? `Score: ${wqi.score}` : 'Waiting...'}
                                    </div>
                                </div>

                                <div className="sim-wires-label">Control Signals →</div>

                                <div className="sim-node-status">
                                    <span className="dot" style={{ background: isRunning ? '#10b981' : '#64748b' }} />
                                    ESP32 — {isRunning ? 'connected' : 'idle'}
                                </div>
                            </div>
                        </div>

                        {/* Column 4 — Actuators (Solenoid Valves) */}
                        <div>
                            <div className="sim-col-label">Actuators</div>
                            <div className="sim-actuators">
                                {VALVE_CONFIG.map(valve => {
                                    const treatment = treatments ? (treatments as any)[valve.key] : null;
                                    const isOpen = treatment?.active ?? false;
                                    return (
                                        <div key={valve.key} className={`sim-valve-card ${isOpen ? 'open' : 'closed'}`}>
                                            <div className="sim-valve-icon">{valve.icon}</div>
                                            <div className="sim-valve-info">
                                                <div className="sim-valve-name">{valve.name}</div>
                                                <div className="sim-valve-desc">{valve.desc}</div>
                                                {isOpen && treatment?.reason && (
                                                    <div className="sim-valve-reason">{treatment.reason}</div>
                                                )}
                                                {!isOpen && (
                                                    <div className="sim-valve-desc" style={{ color: '#334155', marginTop: 3 }}>
                                                        Trigger: {valve.trigger}
                                                    </div>
                                                )}
                                            </div>
                                            <div className={`sim-valve-status ${isOpen ? 'open' : 'closed'}`}>
                                                <span className="status-dot" />
                                                {isOpen ? 'OPEN' : 'CLOSED'}
                                            </div>
                                            {isOpen && <div className="sim-valve-flow" />}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                    </div>

                    {/* Legend */}
                    <div className="sim-legend">
                        <div className="sim-legend-item">
                            <span className="sim-legend-line" style={{ borderColor: '#22d3ee' }} />
                            Sensor Data
                        </div>
                        <div className="sim-legend-item">
                            <span className="sim-legend-line" style={{ borderColor: '#10b981' }} />
                            Control Signal
                        </div>
                        <div className="sim-legend-item">
                            <span className="sim-legend-line" style={{ borderColor: '#f59e0b' }} />
                            Warning
                        </div>
                        <div className="sim-legend-item">
                            <span className="sim-legend-line" style={{ borderColor: '#ef4444' }} />
                            Critical Alert
                        </div>
                    </div>
                </div>

                {/* ── Sidebar ── */}
                <div className="sim-sidebar">

                    {/* Simulation Controls */}
                    <div className="sim-panel">
                        <div className="sim-panel-title">Simulation Controls</div>
                        <div className="sim-controls" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {!isRunning ? (
                                <button className="sim-btn start" onClick={startSimulation}>
                                    ▶ Start Simulation
                                </button>
                            ) : (
                                <>
                                    <button className="sim-btn stop" onClick={stopSimulation}>
                                        ■ Stop & Analyze
                                    </button>
                                    <button className="sim-btn" style={{ background: '#ef4444', opacity: 0.9 }} onClick={() => fetch('http://localhost:5000/api/simulate', { method: 'POST' })}>
                                        ⚠️ Inject Contamination
                                    </button>
                                </>
                            )}
                        </div>
                        <div className="sim-counter" style={{ marginTop: 10 }}>
                            <span>Samples collected</span>
                            <span className="sim-counter-value">{sampleCount.current} samples</span>
                        </div>
                        <div className="sim-node-status" style={{ marginTop: 4 }}>
                            <span className="dot" style={{ background: isRunning ? '#10b981' : '#64748b' }} />
                            ESP32 — {isRunning ? 'connected' : 'idle'}
                        </div>
                    </div>

                    {/* Live Sensor Readings */}
                    <div className="sim-panel">
                        <div className="sim-panel-title">Live Sensor Readings</div>
                        <div className="sim-readings-grid">
                            {SENSOR_PINS.map(sensor => {
                                const val = reading ? (reading as any)[sensor.key] : null;
                                const status = val !== null ? getSensorStatus(sensor.key, val) : 'safe';
                                const colors: Record<string, string> = { safe: '#10b981', warning: '#f59e0b', critical: '#ef4444' };
                                return (
                                    <div key={sensor.key} className="sim-reading-cell">
                                        <div className="sim-reading-label">{sensor.name}</div>
                                        <div className="sim-reading-value" style={{ color: colors[status] }}>
                                            {val !== null ? (sensor.key === 'ph' ? val.toFixed(2) : val.toFixed(1)) : '—'}
                                            <span style={{ fontSize: 10, fontWeight: 500, marginLeft: 3, opacity: 0.6 }}>{sensor.unit}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* WQI Prediction */}
                    <div className="sim-panel">
                        <div className="sim-panel-title">WQI Prediction</div>
                        <div className="sim-wqi-display">
                            <div className="sim-wqi-score" style={{ color: wqiInfo?.color ?? '#4b5c77' }}>
                                {wqi ? wqi.score.toFixed(1) : '—'}
                            </div>
                            {wqiInfo && (
                                <div className="sim-wqi-label" style={{
                                    background: `${wqiInfo.color}18`,
                                    color: wqiInfo.color,
                                }}>
                                    {wqiInfo.status}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Valve Status Summary */}
                    <div className="sim-panel">
                        <div className="sim-panel-title">Valve Status</div>
                        {VALVE_CONFIG.map(valve => {
                            const treatment = treatments ? (treatments as any)[valve.key] : null;
                            const isOpen = treatment?.active ?? false;
                            return (
                                <div key={valve.key} style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    padding: '6px 0', borderBottom: '1px solid rgba(51,65,85,0.2)',
                                }}>
                                    <span style={{ fontSize: 11, color: '#94a3b8' }}>{valve.name}</span>
                                    <span style={{
                                        fontSize: 10, fontWeight: 700, color: isOpen ? '#10b981' : '#ef4444',
                                        display: 'flex', alignItems: 'center', gap: 4,
                                    }}>
                                        <span style={{
                                            width: 6, height: 6, borderRadius: '50%',
                                            background: isOpen ? '#10b981' : '#ef4444',
                                            boxShadow: isOpen ? '0 0 6px rgba(16,185,129,0.5)' : 'none',
                                        }} />
                                        {isOpen ? 'OPEN' : 'CLOSED'}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {/* Sample Log */}
                    <div className="sim-panel" style={{ flex: 1, minHeight: 0 }}>
                        <div className="sim-panel-title">Sample Log ({samples.length})</div>
                        <div className="sim-log">
                            {samples.length === 0 ? (
                                <div style={{ fontSize: 11, color: '#334155', textAlign: 'center', padding: 16 }}>
                                    Start simulation to see sample log
                                </div>
                            ) : (
                                samples.map(entry => (
                                    <div key={entry.id} className="sim-log-entry">
                                        <span className="sim-log-id">#{entry.id}</span>
                                        <span className="sim-log-time">{entry.time}</span>
                                        <span className={`sim-log-badge ${entry.status.toLowerCase()}`}>
                                            {entry.status}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
