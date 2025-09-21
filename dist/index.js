"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const config_1 = require("./config");
const auth_1 = require("./middleware/auth");
const rateLimiter_1 = require("./middleware/rateLimiter");
const healthChecker_1 = require("./health/healthChecker");
const proxyRouter_1 = __importDefault(require("./proxy/proxyRouter"));
const jwt_1 = require("./utils/jwt");
(0, healthChecker_1.initHealth)();
(0, healthChecker_1.startHealthChecks)();
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use(auth_1.authMiddleware);
app.use(rateLimiter_1.rateLimiter);
app.get('/_gateway/health', (_req, res) => {
    res.json({ gateway: 'ok', services: (0, healthChecker_1.overallHealth)() });
});
// Dev helper: issue token for a given user id
app.post('/_gateway/dev/token', (req, res) => {
    const { userId = 'user-1', role = 'user' } = req.body || {};
    const token = (0, jwt_1.sign)({ sub: userId, role });
    res.json({ token });
});
app.use(proxyRouter_1.default);
app.listen(config_1.config.port, () => {
    console.log(`API Gateway listening on port ${config_1.config.port}`);
});
