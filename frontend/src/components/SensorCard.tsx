import { SENSOR_CONFIG, type SensorKey } from '../types';

interface SensorCardProps {
    sensorKey: SensorKey;
    value: number;
    trend?: string;
    compact?: boolean;
}

export default function SensorCard({ sensorKey, value, trend, compact }: SensorCardProps) {
    const config = SENSOR_CONFIG[sensorKey];
    const percentage = ((value - config.min) / (config.max - config.min)) * 100;
    const isSafe = value >= config.safeMin && value <= config.safeMax;
    const isWarning = !isSafe && (
        (value >= config.safeMin * 0.8 && value < config.safeMin) ||
        (value > config.safeMax && value <= config.safeMax * 1.2)
    );

    const statusColor = isSafe ? '#10b981' : isWarning ? '#f59e0b' : '#ef4444';
    const statusLabel = isSafe ? 'Safe' : isWarning ? 'Warning' : 'Critical';

    const trendArrow = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→';
    const trendColor = trend === 'up'
        ? (sensorKey === 'orp' || sensorKey === 'waterLevel' ? '#10b981' : '#ef4444')
        : trend === 'down'
            ? (sensorKey === 'orp' || sensorKey === 'waterLevel' ? '#ef4444' : '#10b981')
            : '#64748b';

    if (compact) {
        return (
            <div className="glass-card p-3.5 fade-in">
                <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium" style={{ color: '#8896ab' }}>{config.icon} {config.label}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold"
                        style={{ background: `${statusColor}15`, color: statusColor }}>
                        {statusLabel}
                    </span>
                </div>
                <div className="flex items-end gap-1.5">
                    <span className="text-xl font-bold" style={{ color: config.color }}>{value}</span>
                    <span className="text-[10px] mb-0.5" style={{ color: '#4b5c77' }}>{config.unit}</span>
                    <span className="text-xs ml-auto font-bold" style={{ color: trendColor }}>{trendArrow}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-5 fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                        style={{ background: `${config.color}12` }}>
                        {config.icon}
                    </div>
                    <h3 className="text-sm font-semibold text-white">{config.label}</h3>
                </div>
                <span className="text-[11px] px-2 py-1 rounded-md font-semibold tracking-wide"
                    style={{ background: `${statusColor}15`, color: statusColor }}>
                    {statusLabel}
                </span>
            </div>

            {/* Value */}
            <div className="flex items-end gap-1.5 mb-5">
                <span className="text-3xl font-extrabold leading-none" style={{ color: config.color }}>{value}</span>
                <span className="text-xs mb-0.5 font-medium" style={{ color: '#4b5c77' }}>{config.unit}</span>
                <div className="ml-auto flex items-center gap-1">
                    <span className="text-base font-bold" style={{ color: trendColor }}>{trendArrow}</span>
                </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 rounded-full overflow-hidden mb-2" style={{ background: '#0f1729' }}>
                <div className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                        width: `${Math.min(100, Math.max(0, percentage))}%`,
                        background: `linear-gradient(90deg, ${config.color}90, ${statusColor})`,
                    }}
                />
            </div>

            {/* Range info */}
            <div className="flex justify-between">
                <span className="text-[10px] font-medium" style={{ color: '#3b4a63' }}>{config.min}</span>
                <span className="text-[10px] font-medium" style={{ color: '#4b5c77' }}>Safe: {config.safeMin}–{config.safeMax}</span>
                <span className="text-[10px] font-medium" style={{ color: '#3b4a63' }}>{config.max}</span>
            </div>
        </div>
    );
}
