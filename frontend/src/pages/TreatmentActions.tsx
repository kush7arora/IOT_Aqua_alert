import { useEffect, useState } from 'react';
import { socketService } from '../services/socket';
import type { RealTimePayload, Treatments as TreatmentsType } from '../types';

export default function TreatmentActions() {
    const [treatments, setTreatments] = useState<TreatmentsType | null>(null);
    const [reading, setReading] = useState<any>(null);

    useEffect(() => {
        socketService.connect();
        const unsub = socketService.subscribe('sensorData', (data: RealTimePayload) => {
            setTreatments(data.treatments);
            setReading(data.reading);
        });
        return () => { unsub(); };
    }, []);

    const treatmentDetails = [
        {
            key: 'sedimentFilter',
            name: 'Sediment Filtration',
            icon: '🪨',
            description: 'Removes suspended particles and sediment from water through a multi-layer filter media.',
            triggerSensor: 'Turbidity',
            triggerCondition: '> 30 NTU',
        },
        {
            key: 'carbonFilter',
            name: 'Carbon Filtration',
            icon: '⚫',
            description: 'Activated carbon filter absorbs dissolved organic compounds and reduces TDS levels.',
            triggerSensor: 'TDS',
            triggerCondition: '> 400 ppm',
        },
        {
            key: 'phBalancing',
            name: 'pH Balancing',
            icon: '⚗️',
            description: 'Chemical dosing system that adjusts water pH to the optimal 6.8-8.2 range.',
            triggerSensor: 'pH',
            triggerCondition: '< 6.8 or > 8.2',
        },
        {
            key: 'uvSterilization',
            name: 'UV Sterilization',
            icon: '🔬',
            description: 'Ultraviolet light destroys microorganisms and ensures disinfection without chemicals.',
            triggerSensor: 'ORP',
            triggerCondition: '< 400 mV',
        },
    ];

    const activeCount = treatments
        ? Object.values(treatments).filter(t => t.active).length
        : 0;

    return (
        <div className="space-y-6 fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">🧪 Treatment Actions</h1>
                    <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                        Automated treatment system based on sensor readings
                    </p>
                </div>
                <div className="px-4 py-2 rounded-xl" style={{ background: '#1e293b' }}>
                    <span className="text-xs" style={{ color: '#64748b' }}>Active Treatments</span>
                    <p className="text-xl font-bold" style={{ color: activeCount > 0 ? '#f59e0b' : '#10b981' }}>
                        {activeCount} / {treatmentDetails.length}
                    </p>
                </div>
            </div>

            {/* Treatment Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {treatmentDetails.map(td => {
                    const treatment = treatments?.[td.key as keyof TreatmentsType];
                    const isActive = treatment?.active ?? false;

                    return (
                        <div key={td.key} className="glass-card p-6 transition-all duration-300"
                            style={{
                                borderLeft: `4px solid ${isActive ? '#10b981' : '#334155'}`,
                                background: isActive ? 'rgba(16, 185, 129, 0.05)' : undefined,
                            }}>
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{td.icon}</span>
                                    <h3 className="text-lg font-semibold text-white">{td.name}</h3>
                                </div>
                                <span className="text-xl">{isActive ? '✅' : '⬜'}</span>
                            </div>

                            <p className="text-sm mb-4" style={{ color: '#94a3b8' }}>{td.description}</p>

                            <div className="flex items-center gap-4 mb-3 text-xs" style={{ color: '#64748b' }}>
                                <span>Trigger: <strong style={{ color: '#94a3b8' }}>{td.triggerSensor} {td.triggerCondition}</strong></span>
                            </div>

                            <div className="px-3 py-2 rounded-lg"
                                style={{ background: isActive ? 'rgba(16,185,129,0.1)' : 'rgba(15,23,42,0.5)' }}>
                                <p className="text-sm font-medium"
                                    style={{ color: isActive ? '#a7f3d0' : '#475569' }}>
                                    Status: {isActive ? 'ACTIVE' : 'STANDBY'}
                                </p>
                                {treatment?.reason && (
                                    <p className="text-xs mt-1" style={{ color: '#64748b' }}>{treatment.reason}</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Treatment Flow Diagram */}
            <div className="glass-card p-6">
                <h3 className="text-sm font-semibold mb-4" style={{ color: '#94a3b8' }}>Treatment Pipeline</h3>
                <div className="flex items-center justify-center gap-3 overflow-x-auto py-4">
                    {['Water Intake', '🪨 Sediment', '⚫ Carbon', '⚗️ pH', '🔬 UV', 'Clean Water'].map((step, i) => (
                        <div key={step} className="flex items-center gap-3">
                            <div className="px-4 py-3 rounded-xl text-sm font-medium whitespace-nowrap"
                                style={{
                                    background: i === 0 || i === 5
                                        ? 'rgba(6,182,212,0.15)'
                                        : (treatments && Object.values(treatments)[i - 1]?.active)
                                            ? 'rgba(16,185,129,0.15)'
                                            : '#1e293b',
                                    color: i === 0 || i === 5 ? '#22d3ee'
                                        : (treatments && Object.values(treatments)[i - 1]?.active) ? '#a7f3d0' : '#64748b',
                                    border: `1px solid ${i === 0 || i === 5 ? 'rgba(6,182,212,0.3)' : '#334155'}`,
                                }}>
                                {step}
                            </div>
                            {i < 5 && <span style={{ color: '#475569' }}>→</span>}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
