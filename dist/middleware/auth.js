"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const jwt_1 = require("../utils/jwt");
function authMiddleware(req, _res, next) {
    const header = req.headers['authorization'];
    if (header && header.startsWith('Bearer ')) {
        const token = header.substring(7);
        const user = (0, jwt_1.verify)(token);
        if (user) {
            req.user = user;
        }
    }
    // Gateway is permissive here: routes can enforce auth explicitly if needed.
    next();
}
