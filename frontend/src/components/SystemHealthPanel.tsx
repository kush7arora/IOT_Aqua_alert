import type { SystemHealth } from '../types';

interface SystemHealthPanelProps {
    health: SystemHealth | null;
}

const componentLabels: Record<string, { label: string; icon: string }> = {
    pump: { label: 'Water Pump', icon: '🔄' },
    valve1: { label: 'Inlet Valve', icon: '🔵' },
    valve2: { label: 'Outlet Valve', icon: '🟣' },
    uvModule: { label: 'UV Module', icon: '🔬' },
    sensors: { label: 'Sensor Array', icon: '📡' },
};

export default function SystemHealthPanel({ health }: SystemHealthPanelProps) {
    if (!health) {
        return (
            <div className="glass-card p-5 fade-in">
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#5b6b83' }}>System Health</h3>
                <div className="shimmer h-28 rounded-lg"></div>
            </div>
        );
    }

    return (
        <div className="glass-card p-5 fade-in">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#5b6b83' }}>System Health</h3>
                <span className="flex items-center gap-1.5 text-[10px] px-2 py-0.5 rounded-md font-semibold"
                    style={{
                        background: health.overallHealthy ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        color: health.overallHealthy ? '#34d399' : '#f87171',
                    }}>
                    <span className={`w-1.5 h-1.5 rounded-full ${health.overallHealthy ? 'bg-green-400' : 'bg-red-400'} pulse-dot`}></span>
                    {health.overallHealthy ? 'Normal' : 'Issues'}
                </span>
            </div>

            <div className="space-y-1.5">
                {Object.entries(health.components).map(([key, comp]) => {
                    const info = componentLabels[key] || { label: key, icon: '⚙️' };
                    return (
                        <div key={key} className="flex items-center gap-2 px-2.5 py-1.5 rounded-md"
                            style={{ background: 'rgba(11, 17, 32, 0.5)' }}>
                            <span className="text-xs">{info.icon}</span>
                            <span className="flex-1 text-xs font-medium" style={{ color: '#c1cfe0' }}>{info.label}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
                                style={{
                                    background: comp.healthy ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                                    color: comp.healthy ? '#34d399' : '#f87171',
                                }}>
                                {comp.status}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
