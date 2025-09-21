import axios from 'axios';
import { config } from '../config';

export interface ServiceState {
  name: string;
  urls: string[];
  healthy: Set<string>; // currently healthy urls
  lastChecked: number;
}

const states: Record<string, ServiceState> = {};

export function initHealth() {
  for (const svc of config.servicesList) {
    const urls = config.serviceUrls[svc] || [];
    states[svc] = { name: svc, urls, healthy: new Set(urls), lastChecked: 0 };
  }
}

export function getServiceState(name: string): ServiceState | undefined {
  return states[name];
}

export function chooseHealthyInstance(name: string): string | null {
  const state = states[name];
  if (!state) return null;
  if (state.healthy.size === 0) return null;
  // simple round-robin by converting set to array and rotating
  const arr = Array.from(state.healthy.values());
  const url = arr[Math.floor(Math.random() * arr.length)];
  return url;
}

async function checkService(state: ServiceState) {
  const results = await Promise.all(
    state.urls.map(async url => {
      try {
        const res = await axios.get(`${url}/health`, { timeout: 1500 });
        return res.status === 200;
      } catch {
        return false;
      }
    })
  );
  state.healthy.clear();
  results.forEach((ok, idx) => {
    if (ok) state.healthy.add(state.urls[idx]);
  });
  state.lastChecked = Date.now();
}

export function startHealthChecks() {
  const runAll = () => {
    Object.values(states).forEach(s => {
      checkService(s);
    });
  };
  runAll(); // initial
  setInterval(runAll, config.healthCheckIntervalMs);
}

export function overallHealth() {
  return Object.values(states).map(s => ({
    service: s.name,
    total: s.urls.length,
    healthy: Array.from(s.healthy),
    unhealthy: s.urls.filter(u => !s.healthy.has(u)),
    lastChecked: s.lastChecked
  }));
}
