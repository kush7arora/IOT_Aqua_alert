const API_BASE = 'http://localhost:5000/api';

async function fetchJson(url: string) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const api = {
    sensors: {
        latest: () => fetchJson(`${API_BASE}/sensors/latest`),
        history: (period: string = 'hour', limit: number = 500) =>
            fetchJson(`${API_BASE}/sensors/history?period=${period}&limit=${limit}`),
    },
    alerts: {
        list: (severity?: string, limit: number = 100) => {
            const params = new URLSearchParams({ limit: String(limit) });
            if (severity) params.set('severity', severity);
            return fetchJson(`${API_BASE}/alerts?${params}`);
        },
        resolve: async (id: number) => {
            const res = await fetch(`${API_BASE}/alerts/${id}/resolve`, { method: 'PATCH' });
            return res.json();
        },
    },
    system: {
        status: () => fetchJson(`${API_BASE}/system-status`),
        suggestions: () => fetchJson(`${API_BASE}/suggestions`),
        treatments: () => fetchJson(`${API_BASE}/treatments`),
    },
};
