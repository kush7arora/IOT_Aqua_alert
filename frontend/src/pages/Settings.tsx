import { useState, useEffect } from 'react';

export default function Settings() {
    const [recipient, setRecipient] = useState('');
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('http://localhost:5000/api/settings/recipient')
            .then(r => r.json())
            .then(res => {
                setRecipient(res.data?.email || '');
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    async function handleSave() {
        try {
            const res = await fetch('http://localhost:5000/api/settings/recipient', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: recipient }),
            });
            if (res.ok) {
                setSaved(true);
                setTimeout(() => setSaved(false), 3000);
            }
        } catch (e) {
            console.error('Failed to save:', e);
        }
    }

    return (
        <div className="space-y-5 fade-in max-w-3xl">
            <div>
                <h1 className="text-xl font-bold text-white">⚙️ Settings</h1>
                <p className="text-xs mt-0.5" style={{ color: '#4b5c77' }}>
                    Configure email notifications and system preferences
                </p>
            </div>

            {/* Email Recipient */}
            <div className="glass-card p-6">
                <h3 className="text-base font-semibold text-white mb-1">📧 Email Notifications</h3>
                <p className="text-xs mb-5" style={{ color: '#4b5c77' }}>
                    Enter the email address that should receive water quality alerts.
                    An email is sent when WQI remains below 50 for 10+ consecutive readings.
                </p>

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: '#5b6b83' }}>
                            Recipient Email
                        </label>
                        <input
                            type="email"
                            value={recipient}
                            placeholder="recipient@example.com"
                            onChange={(e) => setRecipient(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg text-sm outline-none focus:ring-1 focus:ring-cyan-500/30 transition-all"
                            style={{ background: '#0b1120', color: '#e8edf5', border: '1px solid rgba(51,65,85,0.3)' }}
                            disabled={loading}
                        />
                    </div>

                    <button onClick={handleSave}
                        disabled={!recipient || loading}
                        className="px-5 py-2 rounded-lg text-sm font-semibold transition-all disabled:opacity-40"
                        style={{
                            background: saved ? 'rgba(16,185,129,0.15)' : 'linear-gradient(135deg, #06b6d4, #3b82f6)',
                            color: saved ? '#34d399' : 'white',
                        }}>
                        {saved ? '✓ Saved' : 'Save Recipient'}
                    </button>
                </div>
            </div>

            {/* Alert Thresholds */}
            <div className="glass-card p-6">
                <h3 className="text-base font-semibold text-white mb-1">🎯 Alert Thresholds</h3>
                <p className="text-xs mb-4" style={{ color: '#4b5c77' }}>
                    Current threshold values for generating alerts.
                </p>

                <div className="space-y-1.5">
                    {[
                        { sensor: 'TDS', condition: '> 500 ppm', severity: 'CRITICAL' },
                        { sensor: 'pH', condition: '< 6.5 or > 8.5', severity: 'CRITICAL' },
                        { sensor: 'Turbidity', condition: '> 50 NTU', severity: 'CRITICAL' },
                        { sensor: 'Temperature', condition: '> 40°C', severity: 'CRITICAL' },
                        { sensor: 'ORP', condition: '< 300 mV', severity: 'CRITICAL' },
                        { sensor: 'Water Level', condition: '< 20%', severity: 'CRITICAL' },
                    ].map(t => (
                        <div key={t.sensor} className="flex items-center justify-between px-3 py-2.5 rounded-lg"
                            style={{ background: 'rgba(11,17,32,0.5)' }}>
                            <span className="text-sm font-medium text-white">{t.sensor}</span>
                            <span className="text-xs" style={{ color: '#7b8ca6' }}>{t.condition}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-bold" style={{ background: 'rgba(127,29,29,0.5)', color: '#fca5a5' }}>
                                {t.severity}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* About */}
            <div className="glass-card p-6">
                <h3 className="text-base font-semibold text-white mb-2">ℹ️ About</h3>
                <div className="space-y-1 text-xs" style={{ color: '#7b8ca6' }}>
                    <p><strong className="text-white">AquaAlert Dashboard</strong> v1.0.0</p>
                    <p>IoT Water Quality Intelligence Platform</p>
                    <p>Built with React, Express, Socket.IO, Prisma, and EmailJS</p>
                    <p className="mt-3 text-[10px]" style={{ color: '#3b4a63' }}>
                        Designed for ESP32-based water quality monitoring. Currently in simulation mode.
                    </p>
                </div>
            </div>
        </div>
    );
}
