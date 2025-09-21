"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initHealth = initHealth;
exports.getServiceState = getServiceState;
exports.chooseHealthyInstance = chooseHealthyInstance;
exports.startHealthChecks = startHealthChecks;
exports.overallHealth = overallHealth;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
const states = {};
function initHealth() {
    for (const svc of config_1.config.servicesList) {
        const urls = config_1.config.serviceUrls[svc] || [];
        states[svc] = { name: svc, urls, healthy: new Set(urls), lastChecked: 0 };
    }
}
function getServiceState(name) {
    return states[name];
}
function chooseHealthyInstance(name) {
    const state = states[name];
    if (!state)
        return null;
    if (state.healthy.size === 0)
        return null;
    // simple round-robin by converting set to array and rotating
    const arr = Array.from(state.healthy.values());
    const url = arr[Math.floor(Math.random() * arr.length)];
    return url;
}
async function checkService(state) {
    const results = await Promise.all(state.urls.map(async (url) => {
        try {
            const res = await axios_1.default.get(`${url}/health`, { timeout: 1500 });
            return res.status === 200;
        }
        catch {
            return false;
        }
    }));
    state.healthy.clear();
    results.forEach((ok, idx) => {
        if (ok)
            state.healthy.add(state.urls[idx]);
    });
    state.lastChecked = Date.now();
}
function startHealthChecks() {
    const runAll = () => {
        Object.values(states).forEach(s => {
            checkService(s);
        });
    };
    runAll(); // initial
    setInterval(runAll, config_1.config.healthCheckIntervalMs);
}
function overallHealth() {
    return Object.values(states).map(s => ({
        service: s.name,
        total: s.urls.length,
        healthy: Array.from(s.healthy),
        unhealthy: s.urls.filter(u => !s.healthy.has(u)),
        lastChecked: s.lastChecked
    }));
}
