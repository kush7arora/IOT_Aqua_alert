import type { WQIData } from '../types';

interface WqiGaugeProps {
    data: WQIData | null;
}

export default function WqiGauge({ data }: WqiGaugeProps) {
    const score = data?.score ?? 0;
    const status = data?.status ?? 'N/A';
    const color = data?.color ?? '#64748b';

    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const arcLength = (270 / 360) * circumference;
    const filledLength = (score / 100) * arcLength;

    return (
        <div className="glass-card p-5 flex flex-col items-center fade-in">
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#5b6b83' }}>
                Water Quality Index
            </h3>

            <div className="relative">
                <svg width="170" height="120" viewBox="0 0 170 120">
                    <circle
                        cx="85" cy="95" r={radius}
                        fill="none"
                        stroke="#131d35"
                        strokeWidth="10"
                        strokeDasharray={`${arcLength} ${circumference}`}
                        strokeDashoffset="0"
                        strokeLinecap="round"
                        transform="rotate(-225, 85, 95)"
                    />
                    <circle
                        cx="85" cy="95" r={radius}
                        fill="none"
                        stroke={color}
                        strokeWidth="10"
                        strokeDasharray={`${filledLength} ${circumference}`}
                        strokeDashoffset="0"
                        strokeLinecap="round"
                        transform="rotate(-225, 85, 95)"
                        style={{ transition: 'stroke-dasharray 1s ease, stroke 0.8s ease', filter: `drop-shadow(0 0 6px ${color}40)` }}
                    />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ top: '10px' }}>
                    <span className="text-4xl font-extrabold" style={{ color }}>{score.toFixed(0)}</span>
                    <span className="text-xs font-semibold mt-0.5" style={{ color }}>{status}</span>
                </div>
            </div>

            <div className="flex gap-3 mt-1 text-[10px] font-medium" style={{ color: '#4b5c77' }}>
                {[
                    { label: 'Excellent', c: '#10b981' },
                    { label: 'Good', c: '#3b82f6' },
                    { label: 'Acceptable', c: '#f59e0b' },
                    { label: 'Unsafe', c: '#ef4444' },
                ].map(item => (
                    <span key={item.label} className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: item.c }}></span>
                        {item.label}
                    </span>
                ))}
            </div>
        </div>
    );
}
