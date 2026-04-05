import { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { Alert as AlertType } from '../types';

export default function Alerts() {
    const [alerts, setAlerts] = useState<AlertType[]>([]);
    const [stats, setStats] = useState({ total: 0, critical: 0, warning: 0, resolved: 0 });
    const [filter, setFilter] = useState<string>('all');
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadAlerts(); }, []);

    async function loadAlerts() {
        setLoading(true);
        try {
            const res = await api.alerts.list(undefined, 200);
            setAlerts(res.data || []);
            setStats(res.stats || stats);
        } catch (e) {
            console.error('Failed to load alerts:', e);
        } finally {
            setLoading(false);
        }
    }

    async function resolveAlert(id: number) {
        await api.alerts.resolve(id);
        loadAlerts();
    }

    const filtered = filter === 'all' ? alerts
        : filter === 'active' ? alerts.filter(a => !a.resolved)
            : alerts.filter(a => a.severity === filter);

    return (
        <div className="space-y-6 fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">🔔 Alert Center</h1>
                    <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                        {stats.total} total alerts • {stats.critical} critical • {stats.warning} warning
                    </p>
                </div>
                <button onClick={loadAlerts} className="px-4 py-2 rounded-xl text-sm font-medium"
                    style={{ background: '#1e293b', color: '#94a3b8', border: '1px solid #334155' }}>
                    ↻ Refresh
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card p-4 text-center cursor-pointer" onClick={() => setFilter('all')}>
                    <p className="text-2xl font-bold text-white">{stats.total}</p>
                    <p className="text-xs" style={{ color: '#64748b' }}>Total</p>
                </div>
                <div className="glass-card p-4 text-center cursor-pointer" onClick={() => setFilter('CRITICAL')}>
                    <p className="text-2xl font-bold text-red-400">{stats.critical}</p>
                    <p className="text-xs" style={{ color: '#64748b' }}>Critical</p>
                </div>
                <div className="glass-card p-4 text-center cursor-pointer" onClick={() => setFilter('WARNING')}>
                    <p className="text-2xl font-bold text-amber-400">{stats.warning}</p>
                    <p className="text-xs" style={{ color: '#64748b' }}>Warning</p>
                </div>
                <div className="glass-card p-4 text-center cursor-pointer" onClick={() => setFilter('active')}>
                    <p className="text-2xl font-bold text-green-400">{stats.resolved}</p>
                    <p className="text-xs" style={{ color: '#64748b' }}>Resolved</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2">
                {['all', 'active', 'CRITICAL', 'WARNING'].map(f => (
                    <button key={f} onClick={() => setFilter(f)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                        style={{
                            background: filter === f ? 'rgba(6,182,212,0.15)' : '#1e293b',
                            color: filter === f ? '#22d3ee' : '#64748b',
                            border: filter === f ? '1px solid rgba(6,182,212,0.3)' : '1px solid #334155',
                        }}>
                        {f === 'all' ? 'All' : f === 'active' ? 'Active' : f}
                    </button>
                ))}
            </div>

            {/* Alert list */}
            <div className="space-y-2">
                {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="glass-card p-4 shimmer h-16 rounded-xl"></div>
                    ))
                ) : filtered.length === 0 ? (
                    <div className="glass-card p-8 text-center">
                        <p className="text-lg" style={{ color: '#475569' }}>No alerts found</p>
                    </div>
                ) : (
                    filtered.map(alert => (
                        <div key={alert.id} className="glass-card p-4 flex items-center gap-4"
                            style={{
                                opacity: alert.resolved ? 0.5 : 1,
                                borderLeft: `3px solid ${alert.severity === 'CRITICAL' ? '#ef4444' : alert.severity === 'WARNING' ? '#f59e0b' : '#3b82f6'}`,
                            }}>
                            <span className="text-xl">
                                {alert.severity === 'CRITICAL' ? '🚨' : alert.severity === 'WARNING' ? '⚠️' : 'ℹ️'}
                            </span>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-white">{alert.message}</p>
                                <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>
                                    {alert.sensor} • {new Date(alert.timestamp).toLocaleString()}
                                </p>
                            </div>
                            <span className="text-xs px-2 py-1 rounded-lg font-semibold"
                                style={{
                                    background: alert.severity === 'CRITICAL' ? '#7f1d1d' : '#78350f',
                                    color: alert.severity === 'CRITICAL' ? '#fca5a5' : '#fcd34d',
                                }}>
                                {alert.severity}
                            </span>
                            {!alert.resolved && (
                                <button onClick={() => resolveAlert(alert.id)}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                                    style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)' }}>
                                    Resolve
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
