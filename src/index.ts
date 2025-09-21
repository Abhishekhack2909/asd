import express from 'express';
import { config } from './config';
import { authMiddleware } from './middleware/auth';
import { rateLimiter } from './middleware/rateLimiter';
import { initHealth, startHealthChecks, overallHealth } from './health/healthChecker';
import proxyRouter from './proxy/proxyRouter';
import { sign } from './utils/jwt';

initHealth();
startHealthChecks();

const app = express();
app.use(express.json());
app.use(authMiddleware);
app.use(rateLimiter);

app.get('/_gateway/health', (_req, res) => {
  res.json({ gateway: 'ok', services: overallHealth() });
});

// Dev helper: issue token for a given user id
app.post('/_gateway/dev/token', (req, res) => {
  const { userId = 'user-1', role = 'user' } = req.body || {};
  const token = sign({ sub: userId, role });
  res.json({ token });
});

app.use(proxyRouter);

app.listen(config.port, () => {
  console.log(`API Gateway listening on port ${config.port}`);
});
