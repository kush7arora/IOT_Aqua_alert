import type { Alert } from '../types';

interface AlertBannerProps {
    alerts: Alert[];
}

export default function AlertBanner({ alerts }: AlertBannerProps) {
    if (!alerts || alerts.length === 0) return null;

    const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL');
    const warningAlerts = alerts.filter(a => a.severity === 'WARNING');
    const displayAlerts = [...criticalAlerts, ...warningAlerts].slice(0, 2);

    return (
        <div className="space-y-1.5 fade-in">
            {displayAlerts.map((alert, i) => {
                const isCritical = alert.severity === 'CRITICAL';
                return (
                    <div key={`${alert.sensor}-${i}`}
                        className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-[13px]"
                        style={{
                            background: isCritical ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)',
                            border: `1px solid ${isCritical ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)'}`,
                        }}>
                        <span className="text-sm">{isCritical ? '🚨' : '⚠️'}</span>
                        <span className="flex-1 font-medium" style={{ color: isCritical ? '#fca5a5' : '#fcd34d' }}>
                            {alert.message}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider"
                            style={{
                                background: isCritical ? 'rgba(127,29,29,0.5)' : 'rgba(120,53,15,0.5)',
                                color: isCritical ? '#fca5a5' : '#fcd34d',
                            }}>
                            {alert.severity}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}
