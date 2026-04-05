import { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { Suggestion } from '../types';

export default function Suggestions() {
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadSuggestions(); }, []);

    async function loadSuggestions() {
        setLoading(true);
        try {
            const res = await api.system.suggestions();
            setSuggestions(res.data || []);
        } catch (e) {
            console.error('Failed to load suggestions:', e);
        } finally {
            setLoading(false);
        }
    }

    const severityConfig = {
        high: { bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', color: '#fca5a5', label: 'High Priority' },
        medium: { bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', color: '#fcd34d', label: 'Medium Priority' },
        low: { bg: 'rgba(59,130,246,0.1)', border: 'rgba(59,130,246,0.3)', color: '#93c5fd', label: 'Low Priority' },
    };

    return (
        <div className="space-y-6 fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">💡 Maintenance Suggestions</h1>
                    <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                        AI-driven recommendations based on sensor trends
                    </p>
                </div>
                <button onClick={loadSuggestions} className="px-4 py-2 rounded-xl text-sm font-medium"
                    style={{ background: '#1e293b', color: '#94a3b8', border: '1px solid #334155' }}>
                    ↻ Refresh
                </button>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="glass-card p-6 shimmer h-32 rounded-xl"></div>
                    ))}
                </div>
            ) : suggestions.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <span className="text-4xl mb-4 block">✅</span>
                    <h3 className="text-lg font-semibold text-white mb-2">All Systems Optimal</h3>
                    <p className="text-sm" style={{ color: '#64748b' }}>
                        No maintenance recommendations at this time. The system will automatically generate
                        suggestions when sensor trends indicate potential issues.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {suggestions.map(s => {
                        const sc = severityConfig[s.severity];
                        return (
                            <div key={s.id} className="glass-card p-6" style={{ borderLeft: `4px solid ${sc.border}` }}>
                                <div className="flex items-start gap-4">
                                    <span className="text-2xl mt-1">{s.icon}</span>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-semibold text-white">{s.title}</h3>
                                            <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                                                style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                                                {sc.label}
                                            </span>
                                        </div>
                                        <p className="text-sm mb-3" style={{ color: '#94a3b8' }}>{s.explanation}</p>
                                        <div className="px-4 py-3 rounded-xl" style={{ background: 'rgba(15,23,42,0.5)' }}>
                                            <p className="text-xs font-semibold mb-1" style={{ color: '#64748b' }}>RECOMMENDED ACTION</p>
                                            <p className="text-sm font-medium" style={{ color: '#e2e8f0' }}>{s.action}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
