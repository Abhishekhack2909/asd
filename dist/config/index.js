"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    port: parseInt(process.env.PORT || '3000', 10),
    jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_me',
    rateLimitPerMinute: parseInt(process.env.RATE_LIMIT_PER_MINUTE || '60', 10),
    servicesList: (process.env.SERVICES || 'service-a,service-b')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
    serviceUrls: (() => {
        const map = {};
        (process.env.SERVICES || 'service-a,service-b')
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
            .forEach(svc => {
            const envName = `SERVICE_${svc.replace(/-/g, '_').toUpperCase()}_URLS`;
            const raw = process.env[envName];
            if (raw)
                map[svc] = raw.split(',').map(u => u.trim());
        });
        return map;
    })(),
    healthCheckIntervalMs: parseInt(process.env.HEALTH_CHECK_INTERVAL_MS || '5000', 10)
};
