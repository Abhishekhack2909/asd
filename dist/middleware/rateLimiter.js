"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimiter = rateLimiter;
const config_1 = require("../config");
const buckets = new Map();
const RATE = config_1.config.rateLimitPerMinute;
const REFILL_INTERVAL = 60 * 1000; // 1 minute
function getKey(req) {
    // prefer authenticated user id
    // @ts-ignore
    if (req.user?.sub)
        return `user:${req.user.sub}`;
    // fallback to ip
    const ip = (req.ip || req.socket.remoteAddress || 'unknown').replace(/^::ffff:/, '');
    return `ip:${ip}`;
}
function refill(bucket) {
    const now = Date.now();
    const elapsed = now - bucket.lastRefill;
    if (elapsed >= REFILL_INTERVAL) {
        bucket.tokens = RATE;
        bucket.lastRefill = now;
    }
}
function rateLimiter(req, res, next) {
    const key = getKey(req);
    let bucket = buckets.get(key);
    if (!bucket) {
        bucket = { tokens: RATE, lastRefill: Date.now() };
        buckets.set(key, bucket);
    }
    refill(bucket);
    if (bucket.tokens <= 0) {
        res.status(429).json({ error: 'Rate limit exceeded' });
        return;
    }
    bucket.tokens -= 1;
    res.setHeader('X-RateLimit-Remaining', bucket.tokens.toString());
    next();
}
