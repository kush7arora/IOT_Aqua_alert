import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { SENSOR_CONFIG, type SensorKey, type SensorReading } from '../types';

interface TrendChartProps {
    data: SensorReading[];
    sensorKey: SensorKey;
    height?: number;
    showGrid?: boolean;
}

export default function TrendChart({ data, sensorKey, height = 200, showGrid = true }: TrendChartProps) {
    const config = SENSOR_CONFIG[sensorKey];

    const chartData = data.map(r => ({
        time: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        value: r[sensorKey] as number,
    }));

    return (
        <div className="glass-card p-4 fade-in">
            <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold" style={{ color: '#94a3b8' }}>
                    {config.icon} {config.label} ({config.unit})
                </h4>
                {chartData.length > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#1e293b', color: '#64748b' }}>
                        {chartData.length} readings
                    </span>
                )}
            </div>

            {chartData.length === 0 ? (
                <div className="flex items-center justify-center" style={{ height }}>
                    <span className="text-sm" style={{ color: '#475569' }}>No data available</span>
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={height}>
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id={`gradient-${sensorKey}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={config.color} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={config.color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />}
                        <XAxis dataKey="time" tick={{ fill: '#475569', fontSize: 11 }} axisLine={{ stroke: '#334155' }} />
                        <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={{ stroke: '#334155' }}
                            domain={[config.min, config.max]} />
                        <Tooltip
                            contentStyle={{
                                background: '#1e293b',
                                border: '1px solid #334155',
                                borderRadius: '12px',
                                color: '#e2e8f0',
                                fontSize: '13px',
                            }}
                            labelStyle={{ color: '#94a3b8' }}
                            formatter={(value: any) => [`${value} ${config.unit}`, config.label]}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke={config.color}
                            fill={`url(#gradient-${sensorKey})`}
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4, fill: config.color }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}


// Multi-sensor comparison chart
interface ComparisonChartProps {
    data: SensorReading[];
    sensors: SensorKey[];
    height?: number;
}

export function ComparisonChart({ data, sensors, height = 300 }: ComparisonChartProps) {
    const chartData = data.map(r => {
        const point: any = {
            time: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        };
        sensors.forEach(key => {
            // Normalize to 0-100 range for comparison
            const config = SENSOR_CONFIG[key];
            point[key] = ((r[key] as number - config.min) / (config.max - config.min)) * 100;
        });
        return point;
    });

    return (
        <div className="glass-card p-5 fade-in">
            <h4 className="text-sm font-semibold mb-3" style={{ color: '#94a3b8' }}>Multi-Sensor Comparison (Normalized)</h4>
            <ResponsiveContainer width="100%" height={height}>
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" tick={{ fill: '#475569', fontSize: 11 }} axisLine={{ stroke: '#334155' }} />
                    <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={{ stroke: '#334155' }}
                        domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                    <Tooltip
                        contentStyle={{
                            background: '#1e293b',
                            border: '1px solid #334155',
                            borderRadius: '12px',
                            color: '#e2e8f0',
                            fontSize: '13px',
                        }}
                        formatter={(value: any, name: any) => {
                            const config = SENSOR_CONFIG[name as SensorKey];
                            return [`${Number(value).toFixed(1)}%`, config?.label || name];
                        }}
                    />
                    {sensors.map(key => (
                        <Line
                            key={key}
                            type="monotone"
                            dataKey={key}
                            stroke={SENSOR_CONFIG[key].color}
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 3 }}
                        />
                    ))}
                </LineChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 mt-3 justify-center">
                {sensors.map(key => (
                    <span key={key} className="flex items-center gap-1.5 text-xs" style={{ color: SENSOR_CONFIG[key].color }}>
                        <span className="w-3 h-0.5 rounded-sm" style={{ background: SENSOR_CONFIG[key].color }}></span>
                        {SENSOR_CONFIG[key].label}
                    </span>
                ))}
            </div>
        </div>
    );
}
