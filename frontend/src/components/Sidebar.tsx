import { NavLink } from 'react-router-dom';

const navItems = [
    { path: '/', label: 'Overview', icon: '📊' },
    { path: '/simulation', label: 'Simulation', icon: '🔬' },
    { path: '/monitoring', label: 'Real-Time', icon: '📡' },
    { path: '/analytics', label: 'Analytics', icon: '📈' },
    { path: '/alerts', label: 'Alerts', icon: '🔔' },
    { path: '/treatment', label: 'Treatment', icon: '🧪' },
    { path: '/system', label: 'System Health', icon: '🖥️' },
    { path: '/suggestions', label: 'Suggestions', icon: '💡' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar() {
    return (
        <aside className="w-[220px] min-w-[220px] h-screen sticky top-0 flex flex-col"
            style={{ background: 'linear-gradient(180deg, #0c1222 0%, #131d35 100%)', borderRight: '1px solid rgba(51,65,85,0.4)' }}>
            {/* Logo */}
            <div className="px-5 py-5 flex items-center gap-2.5" style={{ borderBottom: '1px solid rgba(51,65,85,0.4)' }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center text-base"
                    style={{ background: 'linear-gradient(135deg, #06b6d4, #3b82f6)' }}>
                    💧
                </div>
                <div>
                    <h1 className="text-base font-bold gradient-text leading-tight">AquaAlert</h1>
                    <p className="text-[10px] leading-tight" style={{ color: '#4b5c77' }}>Water Intelligence</p>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto">
                {navItems.map(item => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 ${isActive ? 'text-white' : 'hover:bg-white/5'
                            }`
                        }
                        style={({ isActive }) => isActive ? {
                            background: 'linear-gradient(135deg, rgba(6,182,212,0.12), rgba(59,130,246,0.12))',
                            color: '#22d3ee',
                        } : { color: '#7b8ca6' }}
                    >
                        <span className="text-base">{item.icon}</span>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="px-5 py-3" style={{ borderTop: '1px solid rgba(51,65,85,0.4)' }}>
                <div className="flex items-center gap-2 text-[11px]" style={{ color: '#4b5c77' }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot"></span>
                    System Online
                </div>
            </div>
        </aside>
    );
}
