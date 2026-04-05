import { useEffect, useState } from 'react';
import SystemHealthPanel from '../components/SystemHealthPanel';
import { socketService } from '../services/socket';
import type { RealTimePayload, SystemHealth as SystemHealthType } from '../types';

export default function SystemHealth() {
    const [health, setHealth] = useState<SystemHealthType | null>(null);
    const [history, setHistory] = useState<{ time: string; healthy: boolean }[]>([]);

    useEffect(() => {
        socketService.connect();
        const unsub = socketService.subscribe('sensorData', (data: RealTimePayload) => {
            setHealth(data.systemHealth);
            setHistory(prev => [...prev.slice(-29), {
                time: new Date().toLocaleTimeString(),
                healthy: data.systemHealth.overallHealthy,
            }]);
        });
        return () => { unsub(); };
    }, []);

    const uptime = history.filter(h => h.healthy).length;
    const total = history.length;
    const uptimePercent = total > 0 ? ((uptime / total) * 100).toFixed(1) : '100.0';

    return (
        <div className="space-y-6 fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">🖥️ System Health</h1>
                    <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                        Infrastructure monitoring and diagnostics
                    </p>
                </div>
                <div className="px-4 py-2 rounded-xl" style={{ background: '#1e293b' }}>
                    <span className="text-xs" style={{ color: '#64748b' }}>Uptime</span>
                    <p className="text-xl font-bold" style={{ color: '#10b981' }}>{uptimePercent}%</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <SystemHealthPanel health={health} />

                {/* System Details */}
                <div className="glass-card p-5">
                    <h3 className="text-sm font-semibold mb-4" style={{ color: '#94a3b8' }}>System Information</h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Controller', value: 'ESP32-WROOM-32', status: 'Connected' },
                            { label: 'Firmware', value: 'v2.1.4', status: 'Up to date' },
                            { label: 'Protocol', value: 'WebSocket / REST API', status: 'Active' },
                            { label: 'Database', value: 'SQLite', status: 'Healthy' },
                            { label: 'Simulation', value: '3s interval', status: 'Running' },
                        ].map(item => (
                            <div key={item.label} className="flex items-center justify-between px-3 py-2 rounded-lg"
                                style={{ background: 'rgba(15, 23, 42, 0.5)' }}>
                                <span className="text-sm" style={{ color: '#94a3b8' }}>{item.label}</span>
                                <div className="text-right">
                                    <span className="text-sm font-medium text-white">{item.value}</span>
                                    <span className="ml-2 text-xs px-2 py-0.5 rounded-full"
                                        style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>
                                        {item.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Uptime Timeline */}
            <div className="glass-card p-5">
                <h3 className="text-sm font-semibold mb-4" style={{ color: '#94a3b8' }}>Recent Health Timeline</h3>
                <div className="flex gap-1 items-end h-16">
                    {history.map((h, i) => (
                        <div key={i} className="flex-1 rounded-sm transition-all duration-200"
                            style={{
                                height: h.healthy ? '100%' : '40%',
                                background: h.healthy ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)',
                                minWidth: '8px',
                            }}
                            title={`${h.time}: ${h.healthy ? 'Healthy' : 'Issue'}`}
                        />
                    ))}
                    {history.length === 0 && (
                        <p className="text-sm w-full text-center" style={{ color: '#475569' }}>Collecting data...</p>
                    )}
                </div>
            </div>
        </div>
    );
}
