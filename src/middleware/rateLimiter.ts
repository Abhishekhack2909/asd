import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

interface Bucket {
  tokens: number;
  lastRefill: number; // epoch ms
}

const buckets = new Map<string, Bucket>();
const RATE = config.rateLimitPerMinute;
const REFILL_INTERVAL = 60 * 1000; // 1 minute

function getKey(req: Request) {
  // prefer authenticated user id
  // @ts-ignore
  if ((req as any).user?.sub) return `user:${(req as any).user.sub}`;
  // fallback to ip
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').replace(/^::ffff:/, '');
  return `ip:${ip}`;
}

function refill(bucket: Bucket) {
  const now = Date.now();
  const elapsed = now - bucket.lastRefill;
  if (elapsed >= REFILL_INTERVAL) {
    bucket.tokens = RATE;
    bucket.lastRefill = now;
  }
}

export function rateLimiter(req: Request, res: Response, next: NextFunction) {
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
