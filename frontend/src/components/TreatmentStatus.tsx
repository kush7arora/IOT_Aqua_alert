import type { Treatments } from '../types';

interface TreatmentStatusProps {
    treatments: Treatments | null;
}

export default function TreatmentStatus({ treatments }: TreatmentStatusProps) {
    if (!treatments) {
        return (
            <div className="glass-card p-5 fade-in">
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#5b6b83' }}>Treatments</h3>
                <p className="text-xs" style={{ color: '#3b4a63' }}>Waiting for data...</p>
            </div>
        );
    }

    const items = Object.values(treatments);

    return (
        <div className="glass-card p-5 fade-in">
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#5b6b83' }}>Active Treatments</h3>
            <div className="space-y-1.5">
                {items.map(t => (
                    <div key={t.name}
                        className="flex items-center gap-2 px-2.5 py-2 rounded-md transition-all duration-300"
                        style={{
                            background: t.active ? 'rgba(16,185,129,0.06)' : 'transparent',
                            border: `1px solid ${t.active ? 'rgba(16,185,129,0.12)' : 'rgba(51,65,85,0.2)'}`,
                        }}>
                        <span className="text-sm">{t.icon}</span>
                        <div className="flex-1 min-w-0">
                            <span className="text-xs font-medium block truncate" style={{ color: t.active ? '#a7f3d0' : '#4b5c77' }}>
                                {t.name}
                            </span>
                            {t.active && t.reason && (
                                <p className="text-[10px] truncate" style={{ color: '#4b5c77' }}>{t.reason}</p>
                            )}
                        </div>
                        <span className="text-sm flex-shrink-0">{t.active ? '✅' : '⬜'}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
