import { useEffect, useState, useRef } from 'react';
import SensorCard from '../components/SensorCard';
import WqiGauge from '../components/WqiGauge';
import AlertBanner from '../components/AlertBanner';
import TreatmentStatus from '../components/TreatmentStatus';
import SystemHealthPanel from '../components/SystemHealthPanel';
import TrendChart from '../components/TrendChart';
import { socketService } from '../services/socket';
import type { RealTimePayload, SensorReading, SensorKey } from '../types';

export default function Dashboard() {
    const [latest, setLatest] = useState<RealTimePayload | null>(null);
    const [history, setHistory] = useState<SensorReading[]>([]);
    const historyRef = useRef<SensorReading[]>([]);

    useEffect(() => {
        socketService.connect();
        const unsub = socketService.subscribe('sensorData', (data: RealTimePayload) => {
            setLatest(data);
            historyRef.current = [...historyRef.current.slice(-59), data.reading];
            setHistory([...historyRef.current]);
        });
        return () => { unsub(); };
    }, []);

    const sensorKeys: SensorKey[] = ['tds', 'ph', 'turbidity', 'temperature', 'orp', 'waterLevel'];

    return (
        <div className="space-y-5 fade-in">
            {/* Header bar */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-white">Dashboard Overview</h1>
                    <p className="text-xs mt-0.5" style={{ color: '#4b5c77' }}>
                        Real-time water quality intelligence
                    </p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: '#131d35', border: '1px solid rgba(51,65,85,0.3)' }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot"></span>
                    <span className="text-xs font-medium" style={{ color: '#7b8ca6' }}>
                        Live • {latest ? new Date(latest.timestamp).toLocaleTimeString() : 'Connecting...'}
                    </span>
                </div>
            </div>

            {/* Alerts */}
            {latest && <AlertBanner alerts={latest.alerts} />}

            {/* Top row: WQI + System Health + Treatments */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <WqiGauge data={latest?.wqi ?? null} />
                <SystemHealthPanel health={latest?.systemHealth ?? null} />
                <TreatmentStatus treatments={latest?.treatments ?? null} />
            </div>

            {/* Sensor grid */}
            <div>
                <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <span style={{ color: '#22d3ee' }}>●</span> Sensor Readings
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {sensorKeys.map(key => (
                        <SensorCard
                            key={key}
                            sensorKey={key}
                            value={latest?.reading?.[key] ?? 0}
                            trend={latest?.trends?.[key]}
                        />
                    ))}
                </div>
            </div>

            {/* Charts */}
            {history.length > 5 && (
                <div>
                    <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                        <span style={{ color: '#3b82f6' }}>●</span> Recent Trends
                    </h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                        <TrendChart data={history} sensorKey="tds" height={160} />
                        <TrendChart data={history} sensorKey="ph" height={160} />
                    </div>
                </div>
            )}
        </div>
    );
}
