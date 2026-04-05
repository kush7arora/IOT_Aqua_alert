import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import RealTimeMonitoring from './pages/RealTimeMonitoring';
import Analytics from './pages/Analytics';
import Alerts from './pages/Alerts';
import TreatmentActions from './pages/TreatmentActions';
import SystemHealth from './pages/SystemHealth';
import Suggestions from './pages/Suggestions';
import Settings from './pages/Settings';
import Simulation from './pages/Simulation';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen" style={{ background: '#0b1120' }}>
        <Sidebar />
        <main className="flex-1 min-w-0 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto px-8 py-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/simulation" element={<Simulation />} />
              <Route path="/monitoring" element={<RealTimeMonitoring />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/treatment" element={<TreatmentActions />} />
              <Route path="/system" element={<SystemHealth />} />
              <Route path="/suggestions" element={<Suggestions />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
