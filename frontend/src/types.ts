export interface SensorReading {
    id: number;
    timestamp: string;
    tds: number;
    ph: number;
    turbidity: number;
    temperature: number;
    orp: number;
    waterLevel: number;
    waterQualityScore: number;
}

export interface Alert {
    id: number;
    timestamp: string;
    sensor: string;
    value: number;
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    message: string;
    resolved: boolean;
}

export interface WQIData {
    score: number;
    status: string;
    color: string;
}

export interface Trends {
    tds?: string;
    ph?: string;
    turbidity?: string;
    temperature?: string;
    orp?: string;
    waterLevel?: string;
}

export interface Treatment {
    name: string;
    active: boolean;
    reason: string;
    icon: string;
}

export interface Treatments {
    sedimentFilter: Treatment;
    carbonFilter: Treatment;
    phBalancing: Treatment;
    uvSterilization: Treatment;
}

export interface SystemComponent {
    status: string;
    healthy: boolean;
}

export interface SystemHealth {
    components: {
        pump: SystemComponent;
        valve1: SystemComponent;
        valve2: SystemComponent;
        uvModule: SystemComponent;
        sensors: SystemComponent;
    };
    overallHealthy: boolean;
    lastUpdated: string;
}

export interface RealTimePayload {
    reading: SensorReading;
    wqi: WQIData;
    trends: Trends;
    alerts: Alert[];
    treatments: Treatments;
    systemHealth: SystemHealth;
    timestamp: string;
}

export interface Suggestion {
    id: string;
    sensor: string;
    severity: 'low' | 'medium' | 'high';
    title: string;
    explanation: string;
    action: string;
    icon: string;
}

export interface Analytics {
    averageWqi: number;
    highestTurbidity: number;
    lowestWqi: number;
    averagePh: number;
    averageTds: number;
    averageORP: number;
    worstPeriod: {
        start: string;
        end: string;
        avgWqi: number;
    } | null;
}

export type SensorKey = 'tds' | 'ph' | 'turbidity' | 'temperature' | 'orp' | 'waterLevel';

export const SENSOR_CONFIG: Record<SensorKey, {
    label: string;
    unit: string;
    min: number;
    max: number;
    safeMin: number;
    safeMax: number;
    color: string;
    icon: string;
}> = {
    tds: { label: 'TDS', unit: 'ppm', min: 0, max: 700, safeMin: 0, safeMax: 400, color: '#06b6d4', icon: '💧' },
    ph: { label: 'pH', unit: 'pH', min: 0, max: 14, safeMin: 6.5, safeMax: 8.5, color: '#8b5cf6', icon: '⚗️' },
    turbidity: { label: 'Turbidity', unit: 'NTU', min: 0, max: 100, safeMin: 0, safeMax: 30, color: '#f59e0b', icon: '🌊' },
    temperature: { label: 'Temperature', unit: '°C', min: 0, max: 50, safeMin: 15, safeMax: 35, color: '#ef4444', icon: '🌡️' },
    orp: { label: 'ORP', unit: 'mV', min: 0, max: 1000, safeMin: 400, safeMax: 800, color: '#10b981', icon: '⚡' },
    waterLevel: { label: 'Water Level', unit: '%', min: 0, max: 100, safeMin: 30, safeMax: 100, color: '#3b82f6', icon: '🏊' },
};
