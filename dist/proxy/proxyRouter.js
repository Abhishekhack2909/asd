"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const http_proxy_middleware_1 = require("http-proxy-middleware");
const healthChecker_1 = require("../health/healthChecker");
const router = (0, express_1.Router)();
router.use('/api/:service/*', (req, res, next) => {
    const service = req.params.service;
    const target = (0, healthChecker_1.chooseHealthyInstance)(service);
    if (!target) {
        res.status(503).json({ error: 'Service unavailable', service });
        return;
    }
    const restPath = req.originalUrl.replace(`/api/${service}`, '');
    const proxy = (0, http_proxy_middleware_1.createProxyMiddleware)({
        target,
        changeOrigin: true,
        pathRewrite: (_path, _req) => restPath,
        logLevel: 'warn'
    });
    proxy(req, res, next);
});
exports.default = router;
