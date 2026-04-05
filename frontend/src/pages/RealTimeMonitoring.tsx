import { useEffect, useState, useRef } from 'react';
import SensorCard from '../components/SensorCard';
import { socketService } from '../services/socket';
import type { RealTimePayload, SensorKey } from '../types';

export default function RealTimeMonitoring() {
    const [latest, setLatest] = useState<RealTimePayload | null>(null);
    const [readingCount, setReadingCount] = useState(0);
    const countRef = useRef(0);

    useEffect(() => {
        socketService.connect();
        const unsub = socketService.subscribe('sensorData', (data: RealTimePayload) => {
            setLatest(data);
            countRef.current += 1;
            setReadingCount(countRef.current);
        });
        return () => { unsub(); };
    }, []);

    const sensorKeys: SensorKey[] = ['tds', 'ph', 'turbidity', 'temperature', 'orp', 'waterLevel'];

    return (
        <div className="space-y-5 fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-white">📡 Real-Time Monitoring</h1>
                    <p className="text-xs mt-0.5" style={{ color: '#4b5c77' }}>
                        Live sensor readings — updated every 3 seconds
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="px-3 py-1.5 rounded-lg text-center" style={{ background: '#131d35', border: '1px solid rgba(51,65,85,0.3)' }}>
                        <span className="text-[10px] block" style={{ color: '#4b5c77' }}>Readings</span>
                        <p className="text-sm font-bold" style={{ color: '#22d3ee' }}>{readingCount}</p>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: '#131d35', border: '1px solid rgba(51,65,85,0.3)' }}>
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot"></span>
                        <span className="text-xs font-medium" style={{ color: '#7b8ca6' }}>
                            {latest ? new Date(latest.timestamp).toLocaleTimeString() : 'Connecting...'}
                        </span>
                    </div>
                </div>
            </div>

            {/* WQI Strip */}
            {latest && (
                <div className="glass-card px-5 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg flex items-center justify-center text-base font-bold"
                            style={{ background: `${latest.wqi.color}15`, color: latest.wqi.color }}>
                            {latest.wqi.score.toFixed(0)}
                        </div>
                        <div>
                            <p className="text-sm font-semibold" style={{ color: latest.wqi.color }}>{latest.wqi.status}</p>
                            <p className="text-[10px]" style={{ color: '#4b5c77' }}>Water Quality Index</p>
                        </div>
                    </div>
                    {latest.alerts.length > 0 && (
                        <div className="text-right">
                            <p className="text-sm font-bold text-red-400">{latest.alerts.length}</p>
                            <p className="text-[10px]" style={{ color: '#4b5c77' }}>Active Alerts</p>
                        </div>
                    )}
                </div>
            )}

            {/* Sensor Grid */}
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
    );
}
