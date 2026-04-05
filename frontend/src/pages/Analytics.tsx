import { useEffect, useState } from 'react';
import TrendChart, { ComparisonChart } from '../components/TrendChart';
import { api } from '../services/api';
import type { SensorReading, Analytics as AnalyticsType, SensorKey } from '../types';

type Period = 'hour' | 'day' | 'week' | 'month';

export default function Analytics() {
    const [data, setData] = useState<SensorReading[]>([]);
    const [analytics, setAnalytics] = useState<AnalyticsType | null>(null);
    const [period, setPeriod] = useState<Period>('hour');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [period]);

    async function loadData() {
        setLoading(true);
        try {
            const res = await api.sensors.history(period);
            setData(res.data || []);
            setAnalytics(res.analytics || null);
        } catch (e) {
            console.error('Failed to load analytics:', e);
        } finally {
            setLoading(false);
        }
    }

    const sensorKeys: SensorKey[] = ['tds', 'ph', 'turbidity', 'temperature', 'orp', 'waterLevel'];
    const periods: { value: Period; label: string }[] = [
        { value: 'hour', label: 'Last Hour' },
        { value: 'day', label: 'Last Day' },
        { value: 'week', label: 'Last Week' },
        { value: 'month', label: 'Last Month' },
    ];

    return (
        <div className="space-y-6 fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">📈 Historical Analytics</h1>
                    <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                        {data.length} readings in the selected period
                    </p>
                </div>

                {/* Time filter */}
                <div className="flex gap-2">
                    {periods.map(p => (
                        <button
                            key={p.value}
                            onClick={() => setPeriod(p.value)}
                            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                            style={{
                                background: period === p.value
                                    ? 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(59,130,246,0.2))'
                                    : '#1e293b',
                                color: period === p.value ? '#22d3ee' : '#64748b',
                                border: period === p.value ? '1px solid rgba(6,182,212,0.3)' : '1px solid #334155',
                            }}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Analytics Summary */}
            {analytics && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="glass-card p-4">
                        <p className="text-xs" style={{ color: '#64748b' }}>Avg WQI</p>
                        <p className="text-2xl font-bold" style={{ color: '#22d3ee' }}>{analytics.averageWqi}</p>
                    </div>
                    <div className="glass-card p-4">
                        <p className="text-xs" style={{ color: '#64748b' }}>Highest Turbidity</p>
                        <p className="text-2xl font-bold" style={{ color: '#f59e0b' }}>{analytics.highestTurbidity} NTU</p>
                    </div>
                    <div className="glass-card p-4">
                        <p className="text-xs" style={{ color: '#64748b' }}>Lowest WQI</p>
                        <p className="text-2xl font-bold" style={{ color: '#ef4444' }}>{analytics.lowestWqi}</p>
                    </div>
                    <div className="glass-card p-4">
                        <p className="text-xs" style={{ color: '#64748b' }}>Avg pH</p>
                        <p className="text-2xl font-bold" style={{ color: '#8b5cf6' }}>{analytics.averagePh}</p>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="glass-card p-4">
                            <div className="shimmer h-48 rounded-xl"></div>
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    {/* Individual charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {sensorKeys.map(key => (
                            <TrendChart key={key} data={data} sensorKey={key} height={200} />
                        ))}
                    </div>

                    {/* Comparison chart */}
                    {data.length > 0 && (
                        <ComparisonChart data={data} sensors={sensorKeys} height={350} />
                    )}
                </>
            )}
        </div>
    );
}
