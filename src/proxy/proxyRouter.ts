import { Router, Request, Response } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { chooseHealthyInstance } from '../health/healthChecker';

const router = Router();

router.use('/api/:service/*', (req: Request, res: Response, next) => {
  const service = req.params.service;
  const target = chooseHealthyInstance(service);
  if (!target) {
    res.status(503).json({ error: 'Service unavailable', service });
    return;
  }
  const restPath = req.originalUrl.replace(`/api/${service}`, '');
  const proxy = createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: (_path, _req) => restPath,
    logLevel: 'warn'
  });
  proxy(req, res, next);
});

export default router;
